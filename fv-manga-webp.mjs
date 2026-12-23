import {getDocument, GlobalWorkerOptions, PDFDataRangeTransport} from './fv-pdf.min.mjs';
GlobalWorkerOptions.workerSrc = new URL('./fv-pdf.worker.min.mjs', import.meta.url).href;
const chunk = 512 * 1024;
const arabic = new Intl.NumberFormat('ar-EG', {useGrouping:false});
export async function showManga({area,length,signal,read,individual,onFatal}){
 const tasks = new Map();
 const opening = new Set();
 const canvases = new Map();
 const waiting = [];
 const webp=individual?.format==='image/webp';
 const held=new Map();
 const inView = new Set();
 let task,rendering=false,observer,resize,resizeTimer,stopped=false;
 const fatal=err=>{ if(stopped||signal.aborted)return; stop();onFatal(err); };
 function stop(){
  if(stopped)return;
  stopped=true;clearTimeout(resizeTimer);observer?.disconnect();resize?.disconnect();
  for(const x of tasks.values())x.cancel();
  for(const item of held.values())if(item.url)URL.revokeObjectURL(item.url);
  held.clear();waiting.length=0;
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
 function stored(i){
  if(!held.has(i)){
   const entry={ready:false,promise:null,url:null};
   entry.promise=individual.read(i,signal).then(v=>{
    if(stopped||signal.aborted)throw new DOMException('Aborted','AbortError');
    entry.ready=true;
    if(webp){entry.url=URL.createObjectURL(new Blob([v],{type:'image/webp'}));return entry.url;}
    return v;
   }).catch(e=>{held.delete(i);throw e;});
   entry.promise.catch(()=>{});held.set(i,entry);
  }
  return held.get(i).promise;
 }
 async function warm(from){
  if(!individual||stopped)return;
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
 function schedule(i){
  if(stopped||canvases.has(i)||waiting.includes(i)||tasks.has(i))return;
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
    if(webp){
     const url=await stored(i);if(stopped)break;
     const img=document.createElement('img');
     img.setAttribute('aria-hidden','true');img.alt='';img.draggable=false;
     img.style.cssText='display:block;width:100%;height:auto';
     img.src=url;await img.decode();if(stopped)break;
     const expected=individual.sizes[i-1];
     if(img.naturalWidth!==expected[0]||img.naturalHeight!==expected[1])throw Error('INVALID');
     slot.replaceChildren(img);slot.dataset.rendered='true';canvases.set(i,img);
    }else{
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
    }
    for(const j of canvases.keys())if(!inView.has(j)&&Math.abs(j-i)>(webp?4:2))evict(j);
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
   if(r.isIntersecting){inView.add(i);schedule(i);void warm(i);}
   else{inView.delete(i);const k=waiting.indexOf(i);if(k>=0)waiting.splice(k,1);if(!webp&&canvases.size>5)evict(i);}
  }
 },{root:area,rootMargin:'35% 0px',threshold:0});
 for(const slot of pages)observer.observe(slot);
 inView.add(1);
 if(individual){
  void stored(1).then(()=>{
   firstReceived=true;
   if(!webp)void warm(1);
  }).catch(()=>{});
 }
 if(webp)void warm(1);
 schedule(1);
 let last=stack.clientWidth;
 resize=new ResizeObserver(()=>{
  const w=stack.clientWidth;if(Math.abs(w-last)<30)return;last=w;
  clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{
   for(const i of [...canvases.keys()])evict(i);
   for(const i of inView)schedule(i);
  },220);
 });
 resize.observe(stack);
}
