import {getDocument, GlobalWorkerOptions, PDFDataRangeTransport} from './fv-pdf.min.mjs';
GlobalWorkerOptions.workerSrc = new URL('./fv-pdf.worker.min.mjs', import.meta.url).href;
const chunk = 512 * 1024;
const arabic = new Intl.NumberFormat('ar-EG', {useGrouping:false});
export async function showManga({area,length,signal,read,onFatal}){
 const tasks = new Map();
 const canvases = new Map();
 const waiting = [];
 const inView = new Set();
 let task,rendering=false,observer,resize,resizeTimer,stopped=false;
 const fatal=err=>{ if(stopped||signal.aborted)return; stop();onFatal(err); };
 function stop(){
  if(stopped)return;
  stopped=true;clearTimeout(resizeTimer);observer?.disconnect();resize?.disconnect();
  for(const x of tasks.values())x.cancel();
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
 const range=new Ranges();
 task=getDocument({range,length,rangeChunkSize:chunk,disableAutoFetch:true,disableStream:true,
  isEvalSupported:false,enableXfa:false,useSystemFonts:true,disableFontFace:false});
 const doc=await task.promise;
 if(stopped)return;
 if(!doc.numPages||doc.numPages>500)throw Error('INVALID');
 const first=await doc.getPage(1);
 if(stopped)return;
 const v=first.getViewport({scale:1});
 const stack=document.createElement('div');stack.className='manga-page-stack';
 const pages=[];
 for(let i=1;i<=doc.numPages;i++){
  const slot=document.createElement('div');slot.className='manga-page-slot';slot.dataset.page=String(i);
  slot.style.aspectRatio=v.width+' / '+v.height;
  slot.setAttribute('role','img');slot.setAttribute('aria-label','صفحة '+arabic.format(i)+' من '+arabic.format(doc.numPages));
  pages.push(slot);stack.append(slot);
 }
 area.replaceChildren(stack);
 function evict(index){
  const slot=pages[index-1],canvas=canvases.get(index);
  if(!canvas||tasks.has(index))return;
  canvas.remove();canvas.width=0;canvas.height=0;canvases.delete(index);slot.removeAttribute('data-rendered');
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
    const page=i===1?first:await doc.getPage(i);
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
   }
  }catch(e){if(e?.name!=='RenderingCancelledException')fatal(e);}
  finally{rendering=false;}
 }
 observer=new IntersectionObserver(records=>{
  for(const r of records){
   const i=Number(r.target.dataset.page);
   if(r.isIntersecting){inView.add(i);schedule(i);}
   else{inView.delete(i);const k=waiting.indexOf(i);if(k>=0)waiting.splice(k,1);if(canvases.size>5)evict(i);}
  }
 },{root:area,rootMargin:'35% 0px',threshold:0});
 for(const slot of pages)observer.observe(slot);
 inView.add(1);schedule(1);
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
