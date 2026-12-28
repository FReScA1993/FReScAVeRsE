async function reader(id,kind,chapter,q){
 const p={id,kind,...(kind==='manga'?{chapter:Number(chapter)}:{})};
 const stage=shell('document-inline');
 const mast=n('div','document-mast'), back=b(kind==='manga'?'رجوع للفصول':'رجوع للعمل',()=>go('work/'+id+(kind==='manga'?'/manga':'')),'back');
 const area=n('div','document-field');
 add(stage,mast,area);mast.append(back);
 let timer,finished=false,blobSrc;const ctl=new AbortController();
 if(kind==='manga')fvMangaPinch(area,ctl.signal,mast);
 cleanup=()=>{finished=true;ctl.abort();clearInterval(timer);area.replaceChildren();if(blobSrc)URL.revokeObjectURL(blobSrc)};
 try{
  if(kind==='manga'&&usesPackedManga(id,p.chapter)){
   area.classList.add('manga-progressive');
   const earlyText=n('p','quiet','جاري تجهيز أول صفحة…');earlyText.style.padding='1rem';area.replaceChildren(earlyText);
   const borrowed=fvColdPacked?.id===id&&fvColdPacked.chapter===p.chapter?fvColdPacked:null;
   if(borrowed){fvColdPacked=null;ctl.signal.addEventListener('abort',()=>borrowed.ctl.abort(),{once:true});}
   const accessFailure=e=>['DENIED','REVOKED','NO_ACCESS','LOGIN'].includes(e?.message);
   const retry=e=>{
    if(finished||q!==epoch)return;
    if(accessFailure(e)){clean();fail(e);return}
    const notice=n('div','quiet'), message=n('p',null,'الفصل ما اتحمّلش بالكامل.');
    notice.setAttribute('role','status');notice.style.padding='1rem';
    add(notice,message,b('جرّب تاني',()=>go(route,false),'back'));
    if(area.dataset.fastVisible==='true')area.append(notice);
    else area.replaceChildren(notice);
   };
   try{
    const first=await (borrowed?.result||rpc('packedChapterOpen',p,ctl.signal));
    if(finished||q!==epoch)return;
    if(!first)throw Error('UNAVAILABLE');
    mast.prepend(display(first.title,'ch-'+p.chapter,id,'h1'));
    const before=cleanup;
    await PACKED_READER.mountPacked({area,meta:first,ctl,onCleanup:dispose=>{cleanup=()=>{before();dispose()}},active:()=>!finished&&q===epoch,
     fetchPart:(group,signal)=>rpc('packedChapterPart',{...p,rev:first.rev,group},signal),onError:retry});
   }catch(e){retry(e)}
   return;
  }
  const meta=await privateDocument(p);
  if(finished||q!==epoch)return;
  mast.prepend(display(meta.title,kind==='manga'?'ch-'+p.chapter:'work-'+id,id,'h1'));
  if(kind==='manga'&&meta.length>0){
   area.classList.add('manga-progressive');
   const {showManga}=await import(siteAsset('fv-manga-webp.mjs?v=whole-chapter'));
   if(finished||q!==epoch)return;
   const failure=e=>{if(!finished&&q===epoch){clean();fail(e)}};
   let individual=null;
   if(meta.pagePack?.format==='image/webp'&&Number.isInteger(meta.pagePack.count)&&Array.isArray(meta.pagePack.sizes)){
    individual={...meta.pagePack,read:async(page,signal)=>{const r=await rpc('pageMedia',{...p,rev:meta.rev,page},signal);return bytes(r.base64);}};
   }
   if(finished||q!==epoch)return;
   await showManga({area,length:meta.length,individual,signal:ctl.signal,onFatal:failure,read:async(begin,end,signal)=>{
    const data=await rpc('pdfPart',{...p,rev:meta.rev,begin,end},signal);return bytes(data.base64);
   }});
   if(!finished)timer=setInterval(async()=>{try{
    const d=await rpc('readerCheck',p);if(!finished&&d.rev!==meta.rev){privateDocMemo.delete(JSON.stringify(p));go(route,false)}
   }catch(e){if(!finished){clean();fail(e)}}},12000);
   return;
  }
  if(kind==='novel'&&meta.direct&&meta.length<=16*1048576&&usesCanvasNovel(id)){
   area.classList.add('fv-novel-field');
   const before=cleanup;
   const dispose=await FRESCA_NOVEL.mountFrescaNovel({host:area,signal:ctl.signal,title:meta.title,readingKey:fvReadingViewer?'fv-novel-place-v1:'+fvReadingViewer+':'+id:'',
    getBytes:async signal=>new Uint8Array(await (await documentBlob(meta,p,signal)).arrayBuffer()),
    onError:e=>{if(!finished&&q===epoch){clean();fail(e)}}});
   if(finished||q!==epoch){dispose?.();return}
   cleanup=()=>{dispose?.();before()};
   const bar=area.querySelector('.fv-novel-header');if(bar){const caption=back.textContent;back.classList.add('fv-reader-back');back.setAttribute('aria-label',caption);back.title=caption;
     const arrow=S('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false'});
     arrow.append(S('path',{d:'M4 12h15m-6-6 6 6-6 6'}));back.replaceChildren(n('span',null,caption),arrow);bar.prepend(back);
     const current=bar.querySelector('.fv-novel-title');if(current){const branded=display(meta.title,'work-'+id,id,'h1');branded.classList.add('fv-novel-title');current.replaceWith(branded)}
    }
   timer=setInterval(async()=>{try{
    const d=await rpc('readerCheck',p);if(!finished&&d.rev!==meta.rev){privateDocMemo.delete(JSON.stringify(p));go(route,false)}
   }catch(e){if(!finished){clean();fail(e)}}},12000);
   return;
  }
  const frame=n('iframe','document-preview');frame.title=meta.title;frame.referrerPolicy='no-referrer';
  if(meta.direct){
   const file=await documentBlob(meta,p,ctl.signal);
   if(finished||q!==epoch)return;
   blobSrc=URL.createObjectURL(file);frame.src=blobSrc;
  }else if(meta.stream){
   const inline=await startPdfStream(meta,p,ctl.signal);
   if(finished||q!==epoch)return;
   frame.src=inline;
  }else frame.src=meta.preview;
  area.append(frame);
  timer=setInterval(async()=>{try{
   const d=await rpc('readerCheck',p);if(!finished&&d.rev!==meta.rev){privateDocMemo.delete(JSON.stringify(p));go(route,false)}
  }catch(e){if(!finished){clean();fail(e)}}},9000);
 }catch(e){if(!finished&&q===epoch)fail(e)}
}
