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

const chapterOrdinal=['','الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
async function manga(id,q){
 const x=shell();add(x,n('p','quiet','جاري تحميل الفصول…'));
 const primed=id==='master'?primeCoverShelf([1,2,3,4].map(chapter=>({kind:'chapter',id,chapter}))):null;
 const w=await rpc('work',{id});if(q!==epoch)return;
 const g=n('div','chapter-grid cover-shelf'),observe=coverShelf(q,primed,true);
 for(const c of [...w.manga].sort((a,b)=>Number(a.number)-Number(b.number))){
  const i=Number(c.number);if(!Number.isSafeInteger(i)||i<1||i>999)continue;
  const a=coverCard({className:'chapter',title:c.title,ordinal:'الفصل '+(chapterOrdinal[i]||coverNumerals.format(i)),observe,ordinalArt:chapterOrdinal[i]?'type-ordinal-'+i+'.webp':'',titleArt:chapterTitleArt(id,i,c.title),
   payload:c.cover===true?{kind:'chapter',id,chapter:i}:null,onClick:()=>go('work/'+id+'/manga/'+i)});
  if(id==='master'&&i===1)a.dataset.coverFit='top';
  if(id==='master'&&i===2)a.dataset.coverFit='edge';
  g.append(a);
  const warm=()=>{if(q===epoch&&session&&owner)privateDocument({id,kind:'manga',chapter:i}).catch(()=>{})};
  a.addEventListener('pointerenter',warm,{once:true,passive:true});a.addEventListener('focus',warm,{once:true});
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
