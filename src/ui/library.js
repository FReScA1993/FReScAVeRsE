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
 const silsoDescription=n('small','silso-description','قصص مصرية مصوّرة');
 silsoDescription.id='silso-description';silsoButton.setAttribute('aria-describedby',silsoDescription.id);
 add(side,b('رجوع للعالم',()=>go('home'),'back'),display(w.title,'work-'+w.id,w.id),synopsis(w,q,synopsisArt,synopsisWidth),
 add(n('div','work-actions'),shape('رواية',id,()=>go('work/'+id+'/novel'),!w.novel),add(n('div','silso-action'),silsoButton,silsoDescription)),
 !w.manga.length?n('small','quiet','السِلسو مش متاحة للقراءة حاليًا.'):null);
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
function coverCard({className,title,ordinal='',enabled=true,payload=null,onClick,observe,artNumber=0,titleArt=artNumber?'type-title-'+artNumber+'.webp':''}){
 const card=b('',onClick,className+' cover-card');card.disabled=!enabled;
 const img=n('span','cover-face');img.setAttribute('aria-hidden','true');
 add(img,add(n('span','cover-placeholder'),
  n('span','cover-placeholder-mark',ordinal?ordinal.replace(/^الفصل /,''):'✦'),
  n('span',null,enabled?(ordinal?'غلاف الفصل':'ملصق العمل'):'العمل غير متاح')));
 const bar=n('span','cover-strip');
 if(ordinal)bar.append(brandText(n('span','cover-ordinal',ordinal),ordinal,artNumber>0&&artNumber<100?'type-ordinal-'+artNumber+'.webp':''));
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
  const a=coverCard({className:'chapter',title:c.title,ordinal:'الفصل '+(chapterOrdinal[i]||coverNumerals.format(i)),observe,artNumber:id==='master'&&i<=12?i:0,titleArt:chapterTitleArt(id,i,c.title),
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
