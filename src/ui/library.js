// Pre-rendered Thmanyah Display controls with stylistic alternates.
const silsoLabelArt=Object.freeze({"format":"data:image/webp;base64,UklGRi4FAABXRUJQVlA4TCIFAAAv20AaEH8gEEjyJ95ghakf/olI6DigRW3/2rb5GcLpOSpjcjTmzBlzkjGnDFdc9zJUpngdY5nB6ZidMc/pmF3m1mcpUzQI29J3If1/khX/B3cR/Z8A+l//E59UxsEvlUNyUZJyCUEuzXJRdbnUQS6tcgkYcmmAXNrlokAyhmR0ySTlQrJJSKZTMh3/atol0yaZ1n81LZJplszfkjkkmUbJ/C6ZLV1H6d4lNrvkE78t9ZUzTev6dIEGdwQwyE7gJADE+7mv3h0hLLRzDJbxDNfVuWMLNB9vI4QL01MLkMdSEiLkuG2ROxJAOesdMBe6LeQKFUCM1cFBhssqXRECAD9jMNiFLhh8N2ecK7aYchhbeGEXNIQ5g13RYipgtPM0b+oaWaUp6mHRaSoXKQYP2c51FzRHOIHUKL9mEpFqmGpFlbBZ6NyxG63a3FOKbCKqhDksarBTwau7iJMosuqMclR7ytMeRgh+IqqziIj+thPhtYYZqpFnoSR5hq0QshgNcQ8RqUlTVNQG7YtZU2Z8ctoq7uGo+i2Mwci2UI0YS7d1KO5lHIqSeZONROwaDxFR4GXDBB9nEbIZi+C3KEXMw1DsJWqJ2VproSQBRARKUyYJq3VTFqdZ8zA2a16LSmispJ3BKOB0llvQVgBhQWAsMR8y5TKUZC0xm2NkWQ/4GJSwswUZDMUotAoYQK1gXDcObQOQz6hEAactbLUFyE5Be5SYpci1omZgrCBUyFISQAGjERmcxFirQ0ARpwNABiOAck4IFwlCwC2CRRUs2gQUMTpjxFSN6F0eUwsQ9TDaAeQw6pHLaYC27nyPiRIoENRpWSxVxy2iUmj3MAYD+G3WuUTtAG5ktAK4hdGKDT7GIQB46y4vETUiV4TYNR4GNaNEULwTwNyeVuoumLU370oA0O7xWCltALTzrZQaA4he67FaoJuA38b0pEpkMoA3ZwXFO7BwcjA4PTj9NR3m+FNX9+hePO0k7H7x5JTpwemr9sGsrZ05fUpw1T5Yvjn6nO7dh31sQByb3SvpZaVaazLg9qYm2NR+I+EiF6S2ySEHF4pCXWyNW8pFlW7TkjaGu6VAVOq2eBsvHnBLjkgxXBY9xAsruksyRJRw2cLNvBLqcIfmZbS6bGyIl09/uyNCzC0uKwrwsqjeuU8NTgWn0rG1PE2URx0czUulnEgnK0a3fmyILudQwil/B+v8R09ZZdMWTpSIOhhFdaxyIip7xbDKZ211KEKVnDCRUvOTAcBPAZ0xlog2MbKpg5NF5uKPdFMWS006U0T0DSObzMM+NjQP0VeMgUSkJgVxDw3WRRUkLHtZB/wsWuxI2EtE3wvuI2HZDCJSdgmeI/NGK+0iIqrSraI+EVFgxa8eHi09bUub6yMiUpadAXDwHrKrfnAGQHyu14Je1AF8cQGZh+w1AO0ZH/HPIruB4UHhh5FgMDjyXBKqw4N3+MjB4hHBkb1IXDY5eLWXrJXbJo88l9x7uIRkOhjdpHIEOTKpBPwSUToRI4l+A9Smm9tSsQRAYXop/mFhCqp0ANnpRFmeRK5zVToAzZtGJpwEYh7HFugAsJDSZvFHBoCbyWHlJVgWpAvl0SQAbbbXoaF7YZ2ZLnYCiD/di5wt+9iAdYzS5DhAm3MuOVo86UcD4pJ00ao93Zuc/fYM2NlpQn36XHK6DeyYJ02kskpnlVD6H5/kZEmABneKIiTFwAlBgRxIPW6h+SRByvemsSRN5QMAWfIgehERkuqSAXL5nxU=","description":"data:image/webp;base64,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","unavailable":"data:image/webp;base64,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"});
function shape(txt,id,fn,disabled=false){
 const x=b('',fn,'shape');x.append(add(S('svg',{viewBox:'0 0 200 56',preserveAspectRatio:'none','aria-hidden':'true'}),S('path',{d:shapes[id]||shapes.master})),n('span',null,txt));x.disabled=disabled;return x;
}
async function work(id,q){
 const x=shell('work '+id);add(x,n('p','shell quiet','جاري فتح العمل…'));
 const synopsisWidth=[280,360,460,540].find(v=>v>=Math.min(540,Math.max(200,innerWidth-24)))||540;
 const synopsisArt=workType[id]?rpc('cardArt',{kind:'synopsis',id,width:synopsisWidth}).catch(()=>null):null;
 const w=await rpc('work',{id});if(q!==epoch)return;
 const root=n('section','workhero'),side=n('div','work-copy'),im=n('img','scene'), logo=n('img');im.alt='';logo.alt='';
 if(!w.art)im.hidden=true;
 if(w.art){const prev=BOOT_BRAND.workPreview[id];if(prev){im.src=prev;im.classList.add('ready')}loadImage(im,asset(w.art,id)).catch(()=>{});}
 if(id==='master'){logo.className='work-emblem master-approved-emblem';logo.decoding='async';side.append(logo);loadImage(logo,Promise.resolve(siteAsset('master-code-zero-dark.webp'))).catch(()=>{})}
 else if(w.logo){logo.className='work-emblem';loadImage(logo,asset(w.logo,id)).catch(()=>{});side.append(logo)}
 const silsoButton=shape('سِلسو',id,()=>go('work/'+id+'/manga'),!w.manga.length);
 brandText(silsoButton.lastElementChild,'سِلسو',silsoLabelArt.format);
 const silsoDescription=brandText(n('small','silso-description','قصص مصرية مصوّرة'),'قصص مصرية مصوّرة',silsoLabelArt.description);
 silsoDescription.id='silso-description';silsoButton.setAttribute('aria-describedby',silsoDescription.id);
 add(side,b('رجوع للعالم',()=>go('home'),'back'),display(w.title,'work-'+w.id,w.id),synopsis(w,q,synopsisArt,synopsisWidth),
 add(n('div','work-actions'),shape('رواية',id,()=>go('work/'+id+'/novel'),!w.novel),add(n('div','silso-action'),silsoButton,silsoDescription)),
 !w.manga.length?brandText(n('small','quiet','السِلسو مش متاحة للقراءة حاليًا.'),'السِلسو مش متاحة للقراءة حاليًا.',silsoLabelArt.unavailable):null);
 if(id==='mahwoos'){
  const poster=n('div','mahwoos-poster'),rails=(viewBox,kind,cut,edge)=>{
   const a=S('svg',{viewBox,class:'chromarails '+kind,'aria-hidden':'true',preserveAspectRatio:'none'});
   a.append(S('path',{d:cut,fill:'#253760'}),S('path',{d:edge,fill:'none',stroke:'#B49750','stroke-width':2,'vector-effect':'non-scaling-stroke'}));
   return a;
  };
  poster.append(im,
   rails('0 0 855 650','rails-wide','M770 10H790L581 624H561Z','M795 26L594 622'),
   rails('0 0 430 353','rails-tall','M331 20H345L229 320H215Z','M350 30L238 320'));
  root.append(poster);
 }else root.append(im);
 root.append(side);x.replaceChildren(root);
 if(w.novel&&owner){const warm=()=>{if(q===epoch&&session)privateDocument({id,kind:'novel'}).catch(()=>{})};if(window.requestIdleCallback)requestIdleCallback(warm,{timeout:450});else setTimeout(warm,120)}
}

const workType={master:995,hunter:996,ghoul:997,mahwoos:998};
function brandText(target,label,art){
 if(!art)return target;
 const im=n('img','brand-type-art');im.src=art.startsWith('data:image/webp;base64,')?art:'/FReScAVeRsE/'+art;im.alt='';im.decoding='async';
 im.decode().then(()=>{target.replaceChildren(n('span','sr',label),im)}).catch(()=>{});
 return target;
}
function synopsis(w,q,art,variant){
 const p=n('p','work-synopsis');
 if(!art){p.textContent=w.desc;return p}
 p.append(n('span','sr',w.desc),n('span','synopsis-loading'));
 p.lastChild.setAttribute('aria-hidden','true');
 p.setAttribute('aria-busy','true');
 const fallback=()=>{if(q===epoch&&p.isConnected){p.removeAttribute('aria-busy');p.textContent=w.desc}};
 let timer;
 const deadline=new Promise(resolve=>{timer=setTimeout(()=>resolve(null),6500)});
 Promise.race([art,deadline]).then(async result=>{
  if(q!==epoch||!p.isConnected)return;
  if(!result||result.type!=='image/webp'||typeof result.base64!=='string'||result.base64.length>140000){fallback();return}
  const payload=bytes(result.base64);if(!coverImageBytes(payload,result.type)){fallback();return}
  const src=URL.createObjectURL(new Blob([payload],{type:result.type})),im=n('img');
  im.src=src;im.alt='';im.style.maxWidth=variant+'px';
  try{await im.decode();if(q===epoch&&p.isConnected){p.removeAttribute('aria-busy');p.replaceChildren(n('span','sr',w.desc),im);}}
  catch(_){fallback()}
  finally{URL.revokeObjectURL(src)}
 }).catch(fallback).finally(()=>clearTimeout(timer));
 return p;
}
const coverNumerals=new Intl.NumberFormat('ar',{numberingSystem:'arab',useGrouping:false});
const coverMimes=new Set(['image/webp','image/jpeg','image/png']);
function coverImageBytes(buf,type){
 if(type==='image/jpeg')return buf.length>=3&&buf[0]===255&&buf[1]===216&&buf[2]===255;
 if(type==='image/png')return buf.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>buf[i]===v);
 return buf.length>=12&&[82,73,70,70,0,0,0,0,87,69,66,80].every((v,i)=>(i>=4&&i<=7)||buf[i]===v);
}
function coverArtKey(p){return p.kind==='library'?'library:'+p.id:'chapter:'+p.id+':'+p.chapter}
function primeCoverShelf(items){
 const controller=new AbortController(),prior=cleanup;
 const stop=()=>controller.abort();
 cleanup=()=>{stop();prior()};
 const keys=new Map(items.map((p,i)=>[coverArtKey(p),i]));
 const ready=rpc('cardArtBatch',{items},controller.signal)
  .then(r=>Array.isArray(r?.arts)&&r.arts.length===items.length?r.arts:null).catch(()=>null);
 return {keys,ready,stop};
}
function coverShelf(q,primed=null,ordered=false){
 const abort=new AbortController(),targets=new Map(),queue=[],urls=new Set();
 let active=0,closed=false;
 const obs=!ordered&&typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){const item=targets.get(e.target);obs.unobserve(e.target);targets.delete(e.target);if(item)queue.push(item)}
  pump();
 },{rootMargin:'160px'}):null;
 function close(){
  closed=true;primed?.stop();abort.abort();obs?.disconnect();targets.clear();queue.length=0;
  for(const src of urls)URL.revokeObjectURL(src);urls.clear();
 }
 cleanup=close;
 const valid=()=>!closed&&q===epoch&&!!session;
 let canBatch=true;
 const bucket=p=>p.kind==='library'?'library':p.kind==='chapter'&&p.id==='master'&&p.chapter<=12?'master-'+Math.ceil(p.chapter/4):'';
 async function render(x,data){
  let src;
  try{
   if(!valid()||!coverMimes.has(data?.type)||typeof data?.base64!=='string'||data.base64.length>699052)return;
   const body=bytes(data.base64);
   if(body.length>524288||!coverImageBytes(body,data.type))return;
   src=URL.createObjectURL(new Blob([body],{type:data.type}));urls.add(src);
   const img=n('img');img.alt='';img.setAttribute('aria-hidden','true');img.decoding='async';img.src=src;
   await img.decode();
   if(valid()&&x.frame.isConnected){x.frame.replaceChildren(img);x.frame.dataset.art='ready';src=null;return true;}
  }catch(_){}
  finally{if(src){URL.revokeObjectURL(src);urls.delete(src)}}
 }
 async function renderOrdered(){
  if(active||!valid())return;
  active++;
  try{
   while(valid()&&queue.length){
    const first=queue.shift(),group=[first],key=canBatch?bucket(first.payload):'';
    while(key&&group.length<4&&queue.length&&bucket(queue[0].payload)===key)group.push(queue.shift());
    let arts;
    const indexes=group.map(x=>primed?.keys.get(coverArtKey(x.payload)));
    if(indexes.every(i=>i!==undefined)){
     const ready=await primed.ready;
     if(ready)arts=indexes.map(i=>ready[i]);
    }
    if(!valid())return;
    if(!arts&&key)try{
     const r=await rpc('cardArtBatch',{items:group.map(x=>x.payload)},abort.signal);
     if(!Array.isArray(r?.arts)||r.arts.length!==group.length)throw Error('INVALID');
     arts=r.arts;
    }catch(e){
     if(!valid()||['LOGIN','REVOKED','DENIED'].includes(e.message))return;
     canBatch=false;
    }
    if(!arts)arts=await Promise.all(group.map(x=>rpc('cardArt',x.payload,abort.signal).catch(()=>null)));
    for(let i=0;i<group.length&&valid();i++)await render(group[i],arts[i]);
   }
  }finally{active--}
 }
 function pump(){
  while(valid()&&active<3&&queue.length){
   const x=queue.shift(),group=[x],key=canBatch?bucket(x.payload):'';
   if(key)for(let i=0;i<queue.length&&group.length<4;){
    if(bucket(queue[i].payload)===key)group.push(queue.splice(i,1)[0]);else i++;
   }
   active++;
   (async()=>{
    if(key){
     try{
      const r=await rpc('cardArtBatch',{items:group.map(y=>y.payload)},abort.signal);
      if(!Array.isArray(r?.arts)||r.arts.length!==group.length)throw Error('INVALID');
      await Promise.all(group.map((item,i)=>render(item,r.arts[i])));return;
     }catch(e){
      if(!valid()||['LOGIN','REVOKED','DENIED'].includes(e.message))return;
      canBatch=false;queue.unshift(...group);return;
     }
    }
    await render(x,await rpc('cardArt',x.payload,abort.signal));
   })().catch(()=>{}).finally(()=>{active--;pump()});
  }
 }
 return (frame,payload)=>{
  if(!payload)return;
  const x={frame,payload};
  if(ordered){queue.push(x);if(queue.length===1&&!active)queueMicrotask(()=>renderOrdered().catch(()=>{}));return;}
  const enqueue=()=>{if(!valid())return;if(obs){targets.set(frame,x);obs.observe(frame)}else{queue.push(x);pump()}};
  const first=primed?.keys.get(coverArtKey(payload));
  if(first===undefined)enqueue();
  else primed.ready.then(async data=>{if(!valid())return;if(!await render(x,data?.[first]))enqueue()}).catch(enqueue);
 };
}
function coverCard({className,title,ordinal='',enabled=true,payload=null,onClick,observe,artNumber=0,ordinalArt='',titleArt=artNumber?'type-title-'+artNumber+'.webp':''}){
 const card=b('',onClick,className+' cover-card');card.disabled=!enabled;
 const img=n('span','cover-face');img.setAttribute('aria-hidden','true');
 add(img,add(n('span','cover-placeholder'),
  n('span','cover-placeholder-mark',ordinal?ordinal.replace(/^الفصل /,''):'✦'),
  n('span',null,enabled?(ordinal?'غلاف الفصل':'ملصق العمل'):'العمل غير متاح')));
 const bar=n('span','cover-strip');
 if(ordinal)bar.append(brandText(n('span','cover-ordinal',ordinal),ordinal,ordinalArt));
 bar.append(brandText(n('span','cover-name',title),title,titleArt));
 if(!enabled)bar.append(n('span','cover-status','مش مسموح بفتحه'));
 add(card,img,bar);
 if(enabled&&payload)observe(img,payload);
 return card;
}

const silsoTierArt={"high":"data:image/webp;base64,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","ultra":"data:image/webp;base64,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"};
const normalSilsoTierArt="data:image/webp;base64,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";
const chapterOrdinal=['','الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
async function manga(id,q){
 const x=shell();add(x,n('p','quiet','جاري تحميل الفصول…'));
 const primed=id==='master'?primeCoverShelf([1,2,3,4].map(chapter=>({kind:'chapter',id,chapter}))):null;
 const w=await rpc('work',{id});if(q!==epoch)return;
 const g=n('div','chapter-grid cover-shelf'),observe=coverShelf(q,primed,true);
 let closeOpenChooser=null;
 for(const c of [...w.manga].sort((a,b)=>Number(a.number)-Number(b.number))){
  const i=Number(c.number);if(!Number.isSafeInteger(i)||i<1||i>999)continue;
  const target='work/'+id+'/manga/'+i;
  const frame=n('div','fv-silso-chooser-card');
  const trigger=coverCard({className:'chapter',title:c.title,ordinal:'الفصل '+(chapterOrdinal[i]||coverNumerals.format(i)),observe,ordinalArt:chapterOrdinal[i]?'type-ordinal-'+i+'.webp':'',titleArt:chapterTitleArt(id,i,c.title),
   payload:c.cover===true?{kind:'chapter',id,chapter:i}:null,onClick:showQuality});
  if(id==='master'&&i===1)trigger.dataset.coverFit='top';
  if(id==='master'&&i===2)trigger.dataset.coverFit='edge';
  const chooserId='fv-silso-quality-'+id+'-'+i;
  trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');
  trigger.setAttribute('aria-controls',chooserId);
  const layer=n('div','fv-silso-chooser-layer');layer.hidden=true;layer.id=chooserId;
  layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-label','جودة قراءة الفصل');
  let closeThis=null;
  function showQuality(){
   if(q!==epoch||!session)return;
   if(closeThis){closeThis();return;}
   closeOpenChooser?.(false);
   const ctl=new AbortController(),opts={signal:ctl.signal};
   const panel=n('div','fv-silso-chooser-panel');
   layer.replaceChildren(panel);layer.hidden=false;trigger.setAttribute('aria-expanded','true');
   const close=(restore=true)=>{
    if(ctl.signal.aborted)return;ctl.abort();layer.hidden=true;layer.replaceChildren();trigger.setAttribute('aria-expanded','false');
    if(closeOpenChooser===close)closeOpenChooser=null;
    closeThis=null;if(restore&&trigger.isConnected)trigger.focus({preventScroll:true});
   };
   closeThis=closeOpenChooser=close;
   const dismiss=b('×',()=>close(),'fv-silso-chooser-dismiss');dismiss.setAttribute('aria-label','اقفل اختيارات الجودة');layer.append(dismiss);
   const option=(mode,label,locked=false)=>{
    const control=n('button','fv-silso-chooser-option');control.type='button';const image=silsoTierArt[mode]||normalSilsoTierArt;
    const text=brandText(n('span','fv-silso-chooser-label',label),label,image);
    text.style.setProperty('--fv-quality-glyph','url("'+image+'")');control.append(text);
    if(locked){control.disabled=true;control.setAttribute('aria-label',label+'، مقفولة');}
    else control.addEventListener('click',()=>{if(q!==epoch||!session)return;close(false);go(target,true,'',mode)},opts);
    panel.append(control);return control;
   };
   const normal=option('','جودة عادية');
   option('high','جودة عالية',c.highQuality!==true||c.highQualityLocked===true);
   option('ultra','جودة خارقة',c.ultraQuality!==true||c.ultraQualityLocked===true);
   document.addEventListener('click',e=>{
    if(panel.contains(e.target)||dismiss.contains(e.target))return;
    e.preventDefault();e.stopImmediatePropagation();close();
   },{...opts,capture:true});
   window.addEventListener('fv:nav-reset',()=>close(false),opts);
   frame.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return;}
    if(!['Tab','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
    const choices=[...layer.querySelectorAll('button:not(:disabled)')],current=choices.indexOf(document.activeElement);
    const step=e.key==='ArrowUp'||e.key==='Tab'&&e.shiftKey?-1:1;
    const next=e.key==='Home'?0:e.key==='End'?choices.length-1:(current+step+choices.length)%choices.length;
    e.preventDefault();choices[next]?.focus();
   },opts);
   normal.focus({preventScroll:true});
  }
  frame.append(trigger,layer);g.append(frame);
 }
 const title=display(w.title,'work-'+w.id,w.id);if(id==='master')title.classList.add('manga-master-title');
 x.replaceChildren(b('رجوع للعمل',()=>go('work/'+id),'back'),title,display('فصول المانجا','chapters','','h2'),g.children.length?g:n('p','quiet','مفيش فصول متاحة حاليًا.'));
}
async function library(q){
 const x=shell(),primed=primeCoverShelf(Object.keys(workType).map(id=>({kind:'library',id})));
 const data=await rpc('state');if(q!==epoch)return;
 const groups=new Map(),observe=coverShelf(q,primed,true);
 for(const w of data.rows.filter(x=>x.on)){
  const phase=phaseFor(w.id);
  if(!groups.has(phase))groups.set(phase,n('div','library cover-shelf'));
  const enabled=!!w.open;
  groups.get(phase).append(coverCard({className:'tile',title:w.title,enabled,observe,artNumber:workType[w.id]||0,
   payload:enabled&&w.poster===true?{kind:'library',id:w.id}:null,onClick:()=>go('work/'+w.id)}));
 }
 const phases=new Map([[PHASE_ONE_ATLAS.libraryPhase,PHASE_ONE_ATLAS.title]]);
 const sections=[...groups].map(([phase,list])=>{
  const title=n('h2','library-phase-title',phases.get(phase)||phase);
  title.id=phase;title.tabIndex=-1;
  const section=add(n('section','library-phase'),title,list);
  section.setAttribute('aria-labelledby',phase);
  return section;
 });
 x.replaceChildren(display('المكتبة','library'),...sections);
}
function about(){const x=shell(),title=n('h1','about-wordmark'),logo=n('img');title.lang='en';logo.src=BOOT_BRAND.word;logo.alt='FReScAVeRsE';logo.width=1500;logo.height=522;title.append(logo);add(x,title,n('p',null,'عالم واحد. حكايات من أبواب مختلفة.'),b('رجوع للعالم',()=>go('home'),'back'))}
const privateDocMemo=new Map();
