import {getDocument, GlobalWorkerOptions, PDFDataRangeTransport} from './fv-pdf.min.mjs';
GlobalWorkerOptions.workerSrc = new URL('./fv-pdf.worker.min.mjs', import.meta.url).href;
const chunk = 512 * 1024;
const arabic = new Intl.NumberFormat('ar-EG', {useGrouping:false});
export async function showManga({area,length,signal,read,individual,onFatal,demandOnly=false}){
 signal.throwIfAborted();
 const tasks = new Map();
 const opening = new Set();
 const canvases = new Map();
 const waiting = [];
 const webp=individual?.format==='image/webp'||(demandOnly&&individual?.format==='image/png');
 const held=new Map();
 const inView = new Set(), imageJobs=new Set(), pendingReads=new Map();
 let activeReads=0,coverShown=false,scrollFrame=0;
 const maxDecoded=12;
 let task,rendering=false,observer,resize,resizeTimer,stopped=false;
 const fatal=err=>{ if(stopped||signal.aborted)return; stop();onFatal(err); };
 function stop(){
  if(stopped)return;
  stopped=true;clearTimeout(resizeTimer);cancelAnimationFrame(scrollFrame);observer?.disconnect();resize?.disconnect();
  for(const x of tasks.values())x.cancel();
  for(const item of held.values())if(item.url)URL.revokeObjectURL(item.url);
  held.clear();waiting.length=0;
  for(const job of pendingReads.values())if(!job.started)job.reject(new DOMException('Aborted','AbortError'));
  pendingReads.clear();
  for(const node of canvases.values()){
   if(node instanceof HTMLImageElement)node.removeAttribute('src');
   else{node.width=0;node.height=0;}
   node.remove();
  }
  canvases.clear();inView.clear();
  for(const pending of opening)Promise.resolve(pending.destroy()).catch(()=>{});
  Promise.resolve(task?.destroy()).catch(()=>{});
 }
 signal.addEventListener('abort',stop,{once:true});
 class Ranges extends PDFDataRangeTransport{
  constructor(){super(length,new Uint8Array(),false);this.controllers=new Set();}
  abort(){for(const c of this.controllers)c.abort();this.controllers.clear();}
  requestDataRange(begin,end){
   const c=new AbortController();this.controllers.add(c);
   const forward=()=>c.abort();
   if(signal.aborted)forward();else signal.addEventListener('abort',forward,{once:true});
   (async()=>{
    const whole=new Uint8Array(end-begin);
    for(let at=begin;at<end;){
     if(c.signal.aborted)throw new DOMException('Aborted','AbortError');
     const until=Math.min(at+4*1024*1024,end);
     const data=await read(at,until,c.signal);
     if(!(data instanceof Uint8Array)||data.byteLength!==until-at)throw Error('MISSING');
     whole.set(data,at-begin);at=until;
    }
    if(!c.signal.aborted)this.onDataRange(begin,whole);
   })().catch(err=>{if(!c.signal.aborted)fatal(err);}).finally(()=>{this.controllers.delete(c);signal.removeEventListener('abort',forward);});
  }
 }
 const baseOptions={isEvalSupported:false,enableXfa:false,useSystemFonts:true,disableFontFace:false};
 let doc, first, count, v;
 let front=0,warming=false,firstReceived=webp;
 function pump(){
  if(stopped)return;
  for(;;){
   const next=[...pendingReads.values()].filter(x=>!x.started).sort((a,b)=>b.priority-a.priority||a.page-b.page)[0];
   if(!next||activeReads>=(demandOnly?1:coverShown?(next.priority?3:2):1))break;
   next.started=true;activeReads++;
   Promise.resolve().then(()=>individual.read(next.page,signal)).then(next.resolve,next.reject).finally(()=>{
    activeReads--;pendingReads.delete(next.page);pump();
   });
  }
 }
 function queueRead(page,priority){
  let job=pendingReads.get(page);
  if(!job){
   job={page,priority,started:false};
   job.promise=new Promise((resolve,reject)=>{job.resolve=resolve;job.reject=reject;});
   pendingReads.set(page,job);
  }else job.priority=Math.max(job.priority,priority);
  pump();return job.promise;
 }
 function preloadAll(){
  if(stopped||coverShown)return;
  coverShown=true;
  if(!demandOnly)for(let page=2;page<=count;page++)void stored(page,0).catch(()=>{});
  else queueDemand();
 }
 function stored(i,priority=0){
  if(webp&&pendingReads.has(i)){const job=pendingReads.get(i);job.priority=Math.max(job.priority,priority);pump();}
  if(!held.has(i)){
   const entry={ready:false,promise:null,url:null};
   entry.promise=(webp?queueRead(i,priority):individual.read(i,signal)).then(async v=>{
    if(stopped||signal.aborted)throw new DOMException('Aborted','AbortError');
    entry.ready=true;
    if(webp){entry.url=URL.createObjectURL(new Blob([v],{type:individual.format}));return entry.url;}
    return v;
   }).catch(e=>{held.delete(i);throw e;});
   entry.promise.catch(()=>{});held.set(i,entry);
  }
  return held.get(i).promise;
 }
 async function warm(from){
  if(!individual||stopped||webp)return;
  front=from;
  if(!firstReceived)return;
  if(!webp)for(const i of held.keys())if(i<from-2||i>from+5){if(held.get(i)?.ready)held.delete(i);}
  if(warming)return;
  warming=true;
  try{
   let i=from+1;
   while(!stopped&&i<=count&&i<=front+4){
    if(i<front)i=front+1;
    if(i>count)break;
    try{await stored(i);}catch(_){break;}
    i++;
   }
  }finally{warming=false;}
 }
 if(individual){
  count=individual.count;v={width:individual.width,height:individual.height};
 }else{
  const range=new Ranges();
  task=getDocument({...baseOptions,range,length,rangeChunkSize:chunk,disableAutoFetch:true,disableStream:true});
  doc=await task.promise;
  if(stopped)return;
  count=doc.numPages;first=await doc.getPage(1);
  if(stopped)return;
  v=first.getViewport({scale:1});
 }
 if(!Number.isInteger(count)||count<1||count>500||!v.width||!v.height)throw Error('INVALID');
 const stack=document.createElement('div');stack.className='manga-page-stack';
 const pages=[];
 for(let i=1;i<=count;i++){
  const slot=document.createElement('div');slot.className='manga-page-slot';slot.dataset.page=String(i);
  const size=individual?.sizes?.[i-1]||[v.width,v.height];
  slot.style.aspectRatio=size[0]+' / '+size[1];
  if(webp)slot.style.contentVisibility='auto';
  slot.setAttribute('role','img');slot.setAttribute('aria-label','صفحة '+arabic.format(i)+' من '+arabic.format(count));
  pages.push(slot);stack.append(slot);
 }
 area.replaceChildren(stack);
 function evict(index){
  const slot=pages[index-1],canvas=canvases.get(index);
  if(!canvas||tasks.has(index))return;
  canvas.remove();
  if(canvas instanceof HTMLImageElement)canvas.removeAttribute('src');else{canvas.width=0;canvas.height=0;}canvases.delete(index);slot.removeAttribute('data-rendered');
 }
 function demandPages(){
  if(!demandOnly)return inView;
  if(!coverShown)return new Set([1]);
  const box=area.getBoundingClientRect(),mid=(box.top+box.bottom)/2;
  const distance=i=>{const r=pages[i-1].getBoundingClientRect();return Math.abs((r.top+r.bottom)/2-mid)};
  return new Set([...inView].sort((a,b)=>distance(a)-distance(b)).slice(0,maxDecoded));
 }
 function queueDemand(){
  if(stopped||scrollFrame)return;
  scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;if(stopped||imageJobs.size)return;
   const next=[...demandPages()].sort((a,b)=>a-b).find(i=>!canvases.has(i));
   if(next!==undefined)schedule(next);
  });
 }
 if(demandOnly)area.addEventListener('scroll',queueDemand,{passive:true,signal});
 function schedule(i){
  if(stopped||canvases.has(i)||waiting.includes(i)||tasks.has(i)||imageJobs.has(i)||(demandOnly&&imageJobs.size))return;
  if(webp){
   imageJobs.add(i);
   (async()=>{
    const url=await stored(i,i===1?30:15);if(stopped)return;
    const [w,h]=individual.sizes?.[i-1]||[v.width,v.height];
    const img=document.createElement('img');img.alt='';img.setAttribute('aria-hidden','true');img.draggable=false;
    img.style.cssText='display:block;width:100%;height:auto';img.src=url;
    await img.decode();if(img.naturalWidth!==w||img.naturalHeight!==h)throw Error('INVALID');
    if(stopped){img.removeAttribute('src');return;}
    // Each image keeps its native source and DOM node until the chapter closes.
    // The browser can manage off-screen decoded pixels without a second fetch or canvas.
    const slot=pages[i-1];slot.replaceChildren(img);slot.dataset.rendered='true';canvases.set(i,img);
    if(i===1)preloadAll();
   })().catch(e=>{if(demandOnly||i===1||inView.has(i))fatal(e);}).finally(()=>{imageJobs.delete(i);if(demandOnly&&!stopped)queueDemand();});
   return;
  }
  waiting.push(i);void render();
 }
 async function render(){
  if(stopped||rendering)return;rendering=true;
  try{
   while(!stopped&&waiting.length){
    const i=waiting.shift(),slot=pages[i-1];
    if(!inView.has(i)&&i!==1)continue;
    let one;
    try{
    let page;
    if(individual){
     const data=(await stored(i)).slice();if(stopped)break;
     one=getDocument({...baseOptions,data});opening.add(one);
     const single=await one.promise;if(single.numPages!==1)throw Error('INVALID');
     page=await single.getPage(1);
    }else page=i===1?first:await doc.getPage(i);
    if(stopped)break;
    const config=page.getViewport({scale:1});
    slot.style.aspectRatio=config.width+' / '+config.height;
    const width=Math.max(1,slot.clientWidth);
    const ratio=Math.min(devicePixelRatio||1,2.5,2300/width,3200/(width*config.height/config.width));
    const vp=page.getViewport({scale:Math.max(.1,width*ratio/config.width)});
    const c=document.createElement('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);
    c.setAttribute('aria-hidden','true');
    const job=page.render({canvas:c,viewport:vp, background:'white'});
    tasks.set(i,job);
    try{await job.promise;}finally{tasks.delete(i);}
    if(stopped)break;
    slot.replaceChildren(c);slot.dataset.rendered='true';canvases.set(i,c);
    for(const j of canvases.keys())if(!inView.has(j)&&Math.abs(j-i)>2)evict(j);
    while(canvases.size>8){
     const oldest=[...canvases.keys()].find(j=>!inView.has(j));
     if(oldest===undefined)break;evict(oldest);
    }
    }finally{if(one){opening.delete(one);await one.destroy().catch(()=>{});}}
   }
  }catch(e){if(e?.name!=='RenderingCancelledException')fatal(e);}
  finally{rendering=false;}
 }
 observer=new IntersectionObserver(records=>{
  for(const r of records){
   const i=Number(r.target.dataset.page);
   if(r.isIntersecting){inView.add(i);if(!demandOnly){schedule(i);void warm(i);}}
   else{inView.delete(i);const k=waiting.indexOf(i);if(k>=0)waiting.splice(k,1);if(!webp&&canvases.size>5)evict(i);}
   if(demandOnly)queueDemand();
  }
 },{root:area,rootMargin:'35% 0px',threshold:0});
 for(const slot of pages)observer.observe(slot);
 inView.add(1);
 if(individual&&!webp){
  void stored(1).then(()=>{
   firstReceived=true;
   void warm(1);
  }).catch(()=>{});
 }
 schedule(1);
 let last=stack.clientWidth;
 resize=new ResizeObserver(()=>{
  if(demandOnly){queueDemand();return;}
  if(webp)return;
  const w=stack.clientWidth;if(Math.abs(w-last)<30)return;last=w;
  clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{
   for(const i of [...canvases.keys()])evict(i);
   for(const i of inView)schedule(i);
  },220);
 });
 resize.observe(stack);
}
