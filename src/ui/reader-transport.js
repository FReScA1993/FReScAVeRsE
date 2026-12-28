function privateDocument(p){
 const key=JSON.stringify(p),current=privateDocMemo.get(key);
 if(current&&current.until>Date.now())return current.value;
 const value=rpc('pdfInfo',{...p,nativeOnly:true,inline:true}).then(m=>{
  if(m.transport==='direct'||m.transport==='stream'){
   if(!Number.isInteger(m.length)||m.length<6||m.length>550000000||m.transport==='direct'&&m.length>96*1048576)throw Error('FILE_TOO_LARGE');
   return {title:m.title,rev:m.rev,length:m.length,pagePack:m.pagePack,direct:m.transport==='direct',stream:m.transport==='stream'};
  }
  throw Error('UNAVAILABLE');
 }).catch(e=>{if(privateDocMemo.get(key)?.value===value)privateDocMemo.delete(key);throw e});
 privateDocMemo.set(key,{until:Date.now()+6500,value});
 return value;
}
async function documentBlob(meta,p,signal){
 const step=meta.length>32*1048576?4*1048576:1048576,parts=Array(Math.ceil(meta.length/step));
 let next=0;
 const worker=async()=>{while(!signal.aborted&&next<parts.length){
   const i=next++,begin=i*step,end=Math.min(meta.length,begin+step);
   const data=await rpc('pdfPart',{...p,rev:meta.rev,begin,end},signal);
   const part=bytes(data.base64);if(part.length!==end-begin)throw Error('MISSING');parts[i]=part;
 }};
 await Promise.all(Array.from({length:Math.min(3,parts.length)},worker));
 if(signal.aborted)throw Error('UNAVAILABLE');
 return new Blob(parts,{type:'application/pdf'});
}
function pdfWorkerMessage(worker,message){
 return bounded(new Promise((resolve,reject)=>{
  const channel=new MessageChannel();
  channel.port1.onmessage=e=>{channel.port1.close();e.data?resolve():reject(Error('UNAVAILABLE'));};
  try{worker.postMessage(message,[channel.port2]);}catch(err){channel.port1.close();reject(err);}
 }),5000);
}
async function startPdfStream(meta,p,signal){
 if(!navigator.serviceWorker)throw Error('UNAVAILABLE');
 const url=new URL('fv-pdf-sw.js',FV_SITE_BASE);
 const base=FV_SITE_BASE;
 const reg=await bounded(navigator.serviceWorker.register(url,{scope:base.pathname}),5000);
 const ready=await bounded(navigator.serviceWorker.ready,6000);
 if(signal.aborted||reg.scope!==ready.scope||!ready.active||ready.active.scriptURL!==url.href)throw Error('UNAVAILABLE');
 const worker=ready.active,key=newNonce(), doc={p,token:session,length:meta.length,until:sessionDeadline,rev:meta.rev};
 const close=()=>{pdfWorkerMessage(worker,{type:'fv-close',key}).catch(()=>{});};
 await pdfWorkerMessage(worker,{type:'fv-open',key,doc});
 if(signal.aborted){close();throw Error('UNAVAILABLE');}
 signal.addEventListener('abort',close,{once:true});
 return new URL('__fv_pdf/'+key+'.pdf',base).href;
}
function fvReaderPinch(scroller,getScale,onChange,onFinish,signal){
 const root=document.documentElement,opts={passive:false,signal};
 let active=null,latest=null,raf=0,touchAt=-10000;
 const enable=()=>{scroller.dataset.fvPinching='true';root.classList.add('fv-reader-gesture')};
 const update=()=>{raf=0;if(latest&&!signal.aborted){const v=latest;latest=null;onChange(v.scale,v.x,v.y)}};
 function queue(scale,x,y){latest={scale,x,y};if(!raf)raf=requestAnimationFrame(update)}
 function end(){
  if(!active)return;active=null;
  if(raf)cancelAnimationFrame(raf);update();delete scroller.dataset.fvPinching;root.classList.remove('fv-reader-gesture');onFinish?.();
 }
 function input(e){
  if(e.touches.length!==2){end();return}
  touchAt=performance.now();
  const [a,b]=e.touches;
  if(!scroller.contains(a.target)||!scroller.contains(b.target))return;
  if(e.cancelable)e.preventDefault();
  const dist=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  if(!active){active={mode:'touch',base:getScale(),dist:Math.max(12,dist)};enable()}
  if(active.mode==='touch')queue(active.base*dist/active.dist,(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2);
 }
 scroller.addEventListener('touchstart',input,opts);scroller.addEventListener('touchmove',input,opts);
 scroller.addEventListener('touchend',e=>{if(e.touches.length<2)end()},opts);
 scroller.addEventListener('touchcancel',end,opts);
 // Older Safari can report the platform GestureEvent alongside its TouchEvents.
 scroller.addEventListener('gesturestart',e=>{
  if(e.cancelable)e.preventDefault();
  if(performance.now()-touchAt<120||active)return;
  active={mode:'gesture',base:getScale()};enable();
 },opts);
 scroller.addEventListener('gesturechange',e=>{
  if(e.cancelable)e.preventDefault();
  if(active?.mode==='gesture'&&Number.isFinite(e.scale))queue(active.base*e.scale,e.clientX,e.clientY);
 },opts);
 scroller.addEventListener('gestureend',e=>{if(e.cancelable)e.preventDefault();if(active?.mode==='gesture')end()},opts);
 signal.addEventListener('abort',()=>{if(raf)cancelAnimationFrame(raf);active=latest=null;delete scroller.dataset.fvPinching;root.classList.remove('fv-reader-gesture')},{once:true});
}
function fvScaleAround(scroll,els,x,y,apply){
 const bounds=scroll.getBoundingClientRect();
 if(!Number.isFinite(x))x=bounds.left+bounds.width*.5;
 if(!Number.isFinite(y))y=bounds.top+bounds.height*.5;
 const a=Array.from(els).find(e=>e.getBoundingClientRect().bottom>=y)||els[els.length-1];
 const old=a?.getBoundingClientRect();apply();
 if(old?.height&&old?.width){
  const next=a.getBoundingClientRect();
  const clamp=n=>Math.min(1,Math.max(0,n));
  scroll.scrollLeft+=next.left+clamp((x-old.left)/old.width)*next.width-x;
  scroll.scrollTop+=next.top+clamp((y-old.top)/old.height)*next.height-y;
 }
}
const silsoPremiumZoomMax={high:5,ultra:10};
function fvMangaPinch(area,signal,mast,quality=''){
 const ipad=/\biPad\b/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const handheld=ipad||/\b(?:iPhone|iPod|Android)\b/i.test(navigator.userAgent);
 const min=handheld?0.20:1,max=silsoPremiumZoomMax[quality]||(handheld?2:2.5);
 let scale=1,controls,minus,plus,areaWidth=area.clientWidth;
 if(ipad)area.classList.add('fv-silso-ipad');
 const base=()=>ipad?area.clientWidth:Math.min(area.clientWidth,950);
 const resizeStack=stack=>{
  if(scale===1)stack.style.removeProperty('--fv-pinch-width');
  else stack.style.setProperty('--fv-pinch-width',Math.round(base()*scale)+'px');
 };
 const sync=()=>{
  area.dataset.zoom=String(scale.toFixed(2));
  if(controls){minus.disabled=scale<=min;plus.disabled=scale>=max;}
 };
 const change=(value,x,y)=>{
  const stack=area.querySelector('.manga-page-stack');if(!stack)return;
  const next=Math.max(min,Math.min(max,value));
  if(Math.abs(next-scale)<.005&&next!==min&&next!==max&&next!==1)return;
  if(next===scale)return;
  fvScaleAround(area,stack.children,x,y,()=>{scale=next;sync();resizeStack(stack);});
 };
 if(handheld){
  controls=n('div','fv-silso-zoom');
  controls.setAttribute('role','group');controls.setAttribute('aria-label','تكبير السِلسو');
  const button=(text,label,fn)=>{
   const el=n('button',null,text);el.type='button';el.title=label;el.setAttribute('aria-label',label);
   el.addEventListener('click',fn,{signal});controls.append(el);return el;
  };
  minus=button('−','تصغير صفحة السِلسو',()=>change(scale/1.22));
  button('⇔','عرض السِلسو بعرض الشاشة',()=>change(1));
  plus=button('+','تكبير صفحة السِلسو',()=>change(scale*1.22));
  mast.append(controls);sync();
  if(window.ResizeObserver){
   const ro=new ResizeObserver(()=>{
    const w=area.clientWidth;if(w===areaWidth)return;areaWidth=w;
    const stack=area.querySelector('.manga-page-stack');
    if(stack&&scale!==1)fvScaleAround(area,stack.children,undefined,undefined,()=>resizeStack(stack));
   });ro.observe(area);signal.addEventListener('abort',()=>ro.disconnect(),{once:true});
  }
 }
 fvReaderPinch(area,()=>scale,change,null,signal);
}
const PACKED_READER=(()=>{function good(n){return Number.isSafeInteger(n)}
function dataOf(s){if(typeof s!=='string'||s.length>8000000)throw Error('INVALID');if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
async function mountPacked({area,meta,ctl,fetchPart,onCleanup,active,onError}){
 const {sizes,offsets,groups,length}=meta, count=sizes?.length;
 if(!good(count)||count<1||count>100||!Array.isArray(offsets)||offsets.length!==count+1||offsets[0]!==0||offsets.at(-1)!==length||!Array.isArray(groups)||groups.length<1||groups.length>100||groups[0]?.[1]!==1||
 !sizes.every(s=>Array.isArray(s)&&s.length===2&&s.every(n=>good(n)&&n>0&&n<=8000)&&s[0]*s[1]<=24000000)||
 !offsets.every((n,i)=>good(n)&&(!i||n-offsets[i-1]>=24)))throw Error('INVALID');
 let previous=0;
 for(const g of groups){
  if(!Array.isArray(g)||g.length!==4||!g.every(good)||g[0]!==previous+1||g[1]<g[0]||g[1]>count||g[1]-g[0]>3||g[2]!==offsets[g[0]-1]||g[3]!==offsets[g[1]]||g[3]-g[2]>6*1048576)throw Error('INVALID');
  previous=g[1];
 }
 if(previous!==count)throw Error('INVALID');
 const urls=[],slots=[],stack=document.createElement('div');stack.className='manga-page-stack';
 const numerals=new Intl.NumberFormat('ar-EG');
 onCleanup(()=>{for(const uri of urls)URL.revokeObjectURL(uri);});
 for(let i=1;i<=count;i++){
  const slot=document.createElement('div');slot.className='manga-page-slot';
  slot.dataset.page=String(i);slot.style.aspectRatio=sizes[i-1].join(' / ');
  slot.setAttribute('role','img');slot.setAttribute('aria-label','صفحة '+numerals.format(i)+' من '+numerals.format(count));
  slots.push(slot);stack.append(slot);
 }
 let attached=0;
 function place(index,base64){
  if(!active())return;
  const [first,last,a,z]=groups[index],b=dataOf(base64);if(b.length!==z-a)throw Error('MISSING');
  for(let page=first;page<=last;page++){
   const x=offsets[page-1]-a,y=offsets[page]-a;
   if(![82,73,70,70,87,69,66,80].every((n,j)=>b[x+(j<4?j:j+4)]===n))throw Error('MISSING');
   const url=URL.createObjectURL(new Blob([b.subarray(x,y)],{type:'image/webp'}));urls.push(url);
   const img=document.createElement('img');img.alt='';img.setAttribute('aria-hidden','true');img.draggable=false;
   img.style.cssText='width:100%;height:auto;display:block';img.loading=page<=4?'eager':'lazy';img.decoding='async';img.src=url;
   slots[page-1].replaceChildren(img);attached++;
  }
  if(attached===count)area.dataset.fastReady='true';
 }
 place(0,meta.cover);meta.cover='';
 if(!active())return;
 let next=1,fault=null;
 async function worker(){while(active()&&!fault&&next<groups.length){
  const i=next++;
  try{
    let r;try{r=await fetchPart(i,ctl.signal)}
    catch(e){if(!active()||['LOGIN','DENIED','REVOKED','NO_ACCESS','UPDATED'].includes(e.message))throw e;
      r=await fetchPart(i,ctl.signal);}
    place(i,r.base64);
  }
  catch(e){if(!active())return;fault=e;}
 }}
 const warm=Promise.all(Array.from({length:Math.min(3,groups.length-1)},worker));
 await slots[0].querySelector('img').decode();
 if(!active())return;
 area.replaceChildren(stack);area.dataset.fastVisible='true';
 await warm;
 if(fault&&active())onError(fault);
}

return {mountPacked};})();
