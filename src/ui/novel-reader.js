const FRESCA_NOVEL=(()=>{
// UI-only pilot. The host supplies the existing authorized PDF bytes; this module has no API endpoints.
async function mountFrescaNovel({
 host, signal, title, readingKey, getBytes,
 pdfModule=siteAsset('fv-pdf.min.mjs'), workerUrl=siteAsset('fv-pdf.worker.min.mjs'),
 onError
}){
 if(!host||typeof getBytes!=='function'||signal?.aborted)return ()=>{};
 const make=(tag,className,text)=>{const e=document.createElement(tag);if(className)e.className=className;if(text)e.textContent=text;return e};
 const ctl=new AbortController(),s=ctl.signal;
 const reader=make('section','fv-novel'), head=make('div','fv-novel-header'), header=make('h1','fv-novel-title',title);
 const tools=make('div','fv-novel-tools'), label=make('label','fv-novel-page-number'), number=make('input');
 const total=make('span',null,' / …'),scroll=make('div','fv-novel-scroll'),stack=make('div','fv-novel-stack');
 const status=make('p','fv-novel-sr'),notice=make('p','fv-novel-notice'),pending=make('div','fv-novel-loading','جاري فتح الرواية…');
 status.setAttribute('role','status');status.setAttribute('aria-live','polite');notice.setAttribute('role','status');notice.setAttribute('aria-atomic','true');pending.setAttribute('role','status');
 reader.dataset.reader='pdfjs-novel';scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label','صفحات الرواية القابلة للتكبير والتحديد');
 number.type='number';number.min='1';number.step='1';number.value='1';number.inputMode='numeric';number.disabled=true;number.setAttribute('aria-label','رقم الصفحة');
 label.append(number,total);tools.append(label);head.append(header,tools);scroll.append(pending);reader.append(head,scroll,status,notice);host.replaceChildren(reader);
 function toolIcon(kind){
  const icon=S('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.65','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false'});
  const path=(d,cls)=>icon.append(S('path',cls?{d,class:cls}:{d}));
  if(kind==='width'){path('M3 6v12m18-12v12M6 12h12m-9-3-3 3 3 3m6-6 3 3-3 3')}
  if(kind==='save'){path('M5 20V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v16l-7-4-7 4Z','fv-mark-body');path('M12 6v6m-3-3h6','fv-mark-plus')}
  if(kind==='return'){path('M4.5 20V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v4m-11 12 5.5-3 5.5 3v-2');path('M21 15v-2a2 2 0 0 0-2-2h-7m2.8-2.8L12 11l2.8 2.8')}
  return icon;
 }
 const buttons=[['−','تصغير الصفحة',()=>setZoom(zoom/1.22)],['عرض الشاشة','عرض الشاشة',()=>setZoom(1)],['+','تكبير الصفحة',()=>setZoom(zoom*1.22)]].map(([txt,h,fn])=>{
  const fit=h==='عرض الشاشة';const b=make('button',fit?'fv-novel-icon':null,fit?'':txt);if(fit)b.append(toolIcon('width'));b.type='button';b.title=h;b.setAttribute('aria-label',h);b.disabled=true;
  b.addEventListener('click',fn,{signal:s});tools.append(b);return b;
 });
 const onIPad=/\biPad\b/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const handheld=onIPad||/\b(?:iPhone|iPod|Android)\b/i.test(navigator.userAgent);
 const minZoom=handheld ? 0.20 : 1,maxZoom=handheld ? 3 : 2.5;
 let task,doc,IO,RO,paintFrame=0,generation=0,zoom=1,base=0,firstView,lib,fatalError=null,closed=false,current=0,previousRenderWidth=0;
 const theme=make('button','fv-novel-theme fv-novel-icon');theme.type='button';theme.disabled=true;
 const themeKey='fresca-novel-paper-v1';
 let night=false;
 try{night=localStorage.getItem(themeKey)==='night';}catch{}
 function paperTheme(){
  reader.dataset.paperTheme=night?'night':'day';
  const action=night?'الوضع النهاري':'الوضع الليلي';
  theme.setAttribute('aria-label',action);theme.title=action;
  const icon=S('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.65','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false'});
  if(night)icon.append(S('circle',{cx:12,cy:12,r:4}),S('path',{d:'M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42M6.35 17.65l-1.42 1.42'}));
  else icon.append(S('path',{d:'M20.6 15.2A8.5 8.5 0 0 1 8.8 3.4 8.5 8.5 0 1 0 20.6 15.2Z'}));
  theme.replaceChildren(icon);
  theme.dataset.target=night?'day':'night';
 }
 paperTheme();tools.append(theme);
 theme.addEventListener('mousedown',e=>{
  const selection=window.getSelection();
  if(selection&&!selection.isCollapsed&&stack.contains(selection.anchorNode))e.preventDefault();
 },{signal:s});
 theme.addEventListener('click',()=>{
  night=!night;paperTheme();
  try{localStorage.setItem(themeKey,night?'night':'day');}catch{}
 },{signal:s});
 const sheets=[],states=new Map(),wanted=new Set();
 const markBtn=make('button','fv-novel-mark fv-novel-icon'),returnBtn=make('button','fv-novel-mark fv-novel-icon');
 for(const [button,action,icon] of [[markBtn,'احفظ مكاني','save'],[returnBtn,'ارجع للعلامة','return']]){
  button.title=action;button.setAttribute('aria-label',action);button.append(toolIcon(icon));
 }
 markBtn.type=returnBtn.type='button';markBtn.disabled=returnBtn.disabled=true;
 if(readingKey)tools.append(markBtn,returnBtn);
 let placeReady=false,placeTimer=0,lastStored='',noticeTimer=0,noticeFrame=0,markPulse;
 function loadPlace(key){try{return readingKey?JSON.parse(localStorage.getItem(readingKey+key)||'null'):null}catch(_){return null}}
 function capturePlace(){
  const i=visibleIndex(0),rect=sheets[i].getBoundingClientRect(),top=scroll.getBoundingClientRect().top;
  return [i+1,Math.round(Math.max(0,Math.min(1,(top-rect.top)/Math.max(1,rect.height)))*1000)/1000];
 }
 function savePlace(key=''){
  if(!placeReady||!readingKey||fatalError||!sheets.length||!host.contains(reader))return false;
  const value=JSON.stringify(capturePlace());if(!key&&value===lastStored)return true;
  try{localStorage.setItem(readingKey+key,value);if(!key)lastStored=value;return true}catch(_){return false}
 }
 function restorePlace(position){
  if(!Array.isArray(position)||!Number.isInteger(position[0])||!Number.isFinite(position[1]))return;
  const n=Math.max(0,Math.min(sheets.length-1,position[0]-1));
  const r=sheets[n].getBoundingClientRect(),f=Math.max(0,Math.min(1,position[1]));
  scroll.scrollTop+=r.top-scroll.getBoundingClientRect().top+r.height*f;current=n;render(n);queuePosition();
 }
 function showSaveNotice(message,error=false){
  clearTimeout(noticeTimer);cancelAnimationFrame(noticeFrame);
  notice.textContent='';notice.dataset.error=String(error);
  noticeFrame=requestAnimationFrame(()=>{notice.textContent=message;noticeTimer=setTimeout(()=>{notice.textContent=''},2300)});
 }
 markBtn.addEventListener('click',()=>{
  if(!savePlace(':mark')){showSaveNotice('المتصفح مش قادر يحفظ العلامة.',true);return}
  returnBtn.disabled=false;markBtn.dataset.saved='true';
  const page=new Intl.NumberFormat('ar-EG').format(loadPlace(':mark')?.[0]??current+1);
  showSaveNotice('اتحفظ مكانك • صفحة '+page);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&markBtn.animate){
   markPulse?.cancel();
   markPulse=markBtn.animate([{transform:'scale(1)',backgroundColor:'#111f2f'},{transform:'scale(1.085)',backgroundColor:'#275076',offset:.33},{transform:'scale(1)',backgroundColor:'#111f2f'}],{duration:320,easing:'ease-out'});
  }
 },{signal:s});
 
 let markReturn=null,markReturnFrame=0,markReturnTimer=0,lastWheel=-Infinity;
 function finishMarkReturn(commit=true){
  if(!markReturn)return;
  cancelAnimationFrame(markReturnFrame);clearTimeout(markReturnTimer);
  delete scroll.dataset.restoring;
  if(commit){pinMarkReturn();savePlace()}
  markReturn=null;
 }
 function pinMarkReturn(){
  if(!markReturn)return;
  const [page,fraction]=markReturn,rect=sheets[page-1].getBoundingClientRect();
  const desired=scroll.scrollTop+rect.top-scroll.getBoundingClientRect().top+rect.height*fraction;
  const top=Math.min(Math.max(0,desired),Math.max(0,scroll.scrollHeight-scroll.clientHeight));
  if(Math.abs(scroll.scrollTop-top)>.75)scroll.scrollTo({top,left:scroll.scrollLeft,behavior:'instant'});
 }
 function returnToMark(){
  const mark=loadPlace(':mark');
  if(!Array.isArray(mark)||!Number.isInteger(mark[0])||!Number.isFinite(mark[1])||!sheets.length)return;
  finishMarkReturn(false);clearTimeout(placeTimer);
  markReturn=[Math.min(sheets.length,Math.max(1,mark[0])),Math.min(1,Math.max(0,mark[1]))];
  scroll.dataset.restoring='';
  pinMarkReturn();render(markReturn[0]-1);queuePosition();
  markReturnFrame=requestAnimationFrame(()=>{
   pinMarkReturn();
   markReturnFrame=requestAnimationFrame(()=>{delete scroll.dataset.restoring;pinMarkReturn();queuePosition()});
  });
  markReturnTimer=setTimeout(()=>finishMarkReturn(),1100);
 }
 returnBtn.addEventListener('click',returnToMark,{signal:s});
 for(const event of ['pointerdown','touchstart','keydown']){
  scroll.addEventListener(event,()=>finishMarkReturn(false),{passive:true,signal:s});
 }
 scroll.addEventListener('wheel',()=>{const now=performance.now();if(now-lastWheel>115)finishMarkReturn(false);lastWheel=now},{passive:true,signal:s});
 window.addEventListener('pagehide',()=>savePlace(),{signal:s});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)savePlace()},{signal:s});
 function cleanup(){
  if(closed)return;finishMarkReturn();savePlace();clearTimeout(placeTimer);clearTimeout(noticeTimer);cancelAnimationFrame(noticeFrame);markPulse?.cancel();closed=true;ctl.abort();signal?.removeEventListener('abort',cleanup);cancelAnimationFrame(paintFrame);
  IO?.disconnect();RO?.disconnect();clearPaint();void task?.destroy()?.catch(()=>{});
 }
 signal?.addEventListener('abort',cleanup,{once:true});
 const open=()=>!s.aborted&&host.contains(reader);
 function fault(e){
  if(s.aborted)return;fatalError=e;pending.textContent='تعذّر فتح الرواية في القارئ. جرّب الرجوع وفتحها مرة تانية.';
  scroll.replaceChildren(pending);reader.dataset.readerError=String(e?.name||'Error');onError?.(e);
 }
 function clearPaint(){
  for(const st of states.values()){st.canvasJob?.cancel();st.textJob?.cancel();st.canvas.remove();st.layer.remove();}
  states.clear();
  for(const sh of sheets)delete sh.dataset.state;
 }
 function fit(){
  if(onIPad)return scroll.clientWidth;
  const outsideGutter=matchMedia('(max-width:760px)').matches?0:24;
  return Math.max(170,Math.min(778,scroll.clientWidth-outsideGutter));
 }
 function selectedPage(sh){const sel=window.getSelection();return !!sel&&!sel.isCollapsed&&sel.rangeCount&&sel.getRangeAt(0).intersectsNode(sh);}
 function nearVisible(sh){const a=scroll.getBoundingClientRect(),b=sh.getBoundingClientRect();return b.bottom>a.top-a.height*.7&&b.top<a.bottom+a.height*.7;}
 function render(n){
  if(!open()||!doc||states.has(n))return;
  const sh=sheets[n],seq=generation,cv=make('canvas'),layer=make('div','textLayer');
  cv.setAttribute('aria-hidden','true');
  const st={canvas:cv,layer,state:'pending',canvasJob:null,textJob:null};states.set(n,st);
  sh.dataset.state='pending';
  (async()=>{
   const page=await doc.getPage(n+1);if(seq!==generation||!open()||states.get(n)!==st)return;
   const raw=page.getViewport({scale:1});const view=page.getViewport({scale:sh.clientWidth/raw.width});
   sh.style.setProperty('--paper-ratio',String(raw.width/raw.height));
   layer.style.setProperty('--total-scale-factor',String(view.scale));layer.style.setProperty('--scale-round-x','1px');layer.style.setProperty('--scale-round-y','1px');
   const dpr=handheld?
    Math.min(devicePixelRatio||1,2,Math.sqrt(5.99e6/(view.width*view.height)),4095/Math.max(view.width,view.height)):
    Math.max(1,Math.min(devicePixelRatio||1,2,Math.sqrt(6e6/(view.width*view.height))));
   cv.width=Math.ceil(view.width*dpr);cv.height=Math.ceil(view.height*dpr);
   const ctx=cv.getContext('2d',{alpha:false});if(!ctx)throw Error('canvas unavailable');
   st.canvasJob=page.render({canvas:cv,canvasContext:ctx,viewport:view,transform:dpr===1?null:[dpr,0,0,dpr,0,0],background:'#fff'});
   await st.canvasJob.promise;
   if(seq!==generation||!open()||states.get(n)!==st)return;
   sh.replaceChildren(cv,layer);sh.dataset.state='visible';st.state='visible';
   reader.dataset.firstPageReady='true';
   st.textJob=new lib.TextLayer({textContentSource:page.streamTextContent({includeMarkedContent:true}),container:layer,viewport:view});
   try{await st.textJob.render();if(open()&&seq===generation&&states.get(n)===st)sh.dataset.state='ready';}
   catch(e){if(open()&&seq===generation&&states.get(n)===st){sh.dataset.state='canvas-only';status.textContent='الصفحة ظاهرة، لكن تحديد النص فيها غير متاح.';}}
  })().catch(e=>{
   if(open()&&seq===generation&&states.get(n)===st&&e?.name!=='RenderingCancelledException'){
    sh.dataset.state='error';sh.setAttribute('aria-label','تعذّر عرض الصفحة '+(n+1));
   }
  });
 }
 function evict(n){
  const sh=sheets[n],st=states.get(n);if(!st||selectedPage(sh)||nearVisible(sh))return;
  states.delete(n);st.canvasJob?.cancel();st.textJob?.cancel();st.canvas.remove();st.layer.remove();delete sh.dataset.state;
 }
 function visibleIndex(offset=null){
  if(!sheets.length)return 0;
  if(offset===null&&scroll.scrollTop>0&&scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<3)return sheets.length-1;
  const a=scroll.getBoundingClientRect();const target=a.top+(offset??Math.min(130,a.height*.24));
  let low=0,hi=sheets.length-1;
  while(low<hi){const m=(low+hi)>>1;if(sheets[m].getBoundingClientRect().bottom<target)low=m+1;else hi=m;}
  return low;
 }
 function markPosition(){
  paintFrame=0;const n=visibleIndex(),changed=current!==n;current=n;
  if(document.activeElement!==number)number.value=String(n+1);
  reader.dataset.currentPage=String(n+1);if(placeReady&&readingKey){clearTimeout(placeTimer);placeTimer=setTimeout(savePlace,220);}
  for(let v=Math.max(0,n-1);v<=Math.min(sheets.length-1,n+2);v++)render(v);
  for(const v of states.keys())if((Math.abs(v-n)>3&&!wanted.has(v))||states.size>9&&v!==n)evict(v);
  if(changed)status.textContent='صفحة '+(n+1)+' من '+sheets.length;
 }
 function queuePosition(){if(!paintFrame)paintFrame=requestAnimationFrame(markPosition);}
 function size(restore=true){
  if(!firstView)return;
  const old=sheets[current]?.getBoundingClientRect();const top=scroll.getBoundingClientRect().top;
  const fraction=old?Math.max(0,Math.min(1,(top-old.top)/Math.max(1,old.height))):0;
  base=fit();const width=Math.round(base*zoom);
  if(previousRenderWidth===width)return;
  previousRenderWidth=width;generation++;clearPaint();
  stack.style.setProperty('--page-width',width+'px');
  if(restore&&old){const now=sheets[current].getBoundingClientRect();scroll.scrollTop+=now.top-top+now.height*fraction;}
  if(width>scroll.clientWidth&&scroll.scrollLeft===0)scroll.scrollLeft=Math.floor((width-scroll.clientWidth)/2);
  render(current);queuePosition();
 }
 function setZoom(v){
  if(!doc||fatalError)return;finishMarkReturn(false);
  zoom=Math.max(minZoom,Math.min(maxZoom,v));reader.dataset.zoom=String(zoom.toFixed(2));buttons[0].disabled=zoom<=minZoom;buttons[2].disabled=zoom>=maxZoom;
  buttons[1].title='عرض الشاشة ('+Math.round(zoom*100)+'٪)';size();
  status.textContent='تكبير '+Math.round(zoom*100)+'٪';
 }
 function jump(){
  if(!doc)return;finishMarkReturn(false);const n=Math.max(1,Math.min(sheets.length,Math.trunc(Number(number.value)||current+1)));
  scroll.scrollTop+=sheets[n-1].getBoundingClientRect().top-scroll.getBoundingClientRect().top;
  current=n-1;number.value=String(n);render(n-1);queuePosition();
 }
 number.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();jump();scroll.focus({preventScroll:true});}},{signal:s});
 number.addEventListener('change',jump,{signal:s});scroll.addEventListener('scroll',()=>{pinMarkReturn();queuePosition()},{passive:true,signal:s});
 fvReaderPinch(scroll,()=>zoom,(value,x,y)=>{
   if(!doc||!firstView||fatalError)return;
   const next=Math.max(minZoom,Math.min(maxZoom,value));
   if(Math.abs(next-zoom)<.005)return;
   fvScaleAround(scroll,sheets,x,y,()=>{
    zoom=next;reader.dataset.zoom=String(zoom.toFixed(2));
    stack.style.setProperty('--page-width',Math.round(fit()*zoom)+'px');
   });
 },()=>{if(doc&&!fatalError){buttons[0].disabled=zoom<=minZoom;buttons[2].disabled=zoom>=maxZoom;buttons[1].title='عرض الشاشة ('+Math.round(zoom*100)+'٪)';size(false);queuePosition();}},s);
 scroll.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.target!==scroll)return;if(e.key==='+'||e.key==='='){e.preventDefault();setZoom(zoom*1.22);}else if(e.key==='-'){e.preventDefault();setZoom(zoom/1.22);}else if(e.key==='0'){e.preventDefault();setZoom(1);}},{signal:s});
 try{
  const [module,src]=await Promise.all([import(pdfModule),getBytes(s)]);if(!open())return cleanup;
  lib=module;lib.GlobalWorkerOptions.workerSrc=String(workerUrl);
  const data=src instanceof Uint8Array?src:new Uint8Array(src);
  if(data.byteLength<5||!data.subarray(0,5).every((b,i)=>b===[37,80,68,70,45][i]))throw Error('invalid PDF bytes');
  task=lib.getDocument({data,isEvalSupported:false,enableXfa:false,disableAutoFetch:true,useSystemFonts:true});
  doc=await task.promise;if(!open())return cleanup;
  const p=await doc.getPage(1);if(!open())return cleanup;firstView=p.getViewport({scale:1});
  stack.style.setProperty('--paper-ratio',String(firstView.width/firstView.height));
  for(let n=1;n<=doc.numPages;n++){const page=make('section','fv-novel-sheet');page.dataset.page=String(n);page.setAttribute('aria-label','الصفحة '+n);sheets.push(page);stack.append(page);}
  number.max=String(sheets.length);number.disabled=false;total.textContent=' / '+sheets.length;buttons.forEach(b=>b.disabled=false);theme.disabled=sheets.length<2;buttons[0].disabled=zoom<=minZoom;
  reader.dataset.totalPages=String(sheets.length);reader.dataset.zoom='1.00';scroll.replaceChildren(stack);size(false);if(readingKey){restorePlace(loadPlace(''));placeReady=true;markBtn.disabled=false;returnBtn.disabled=!loadPlace(':mark');if(!returnBtn.disabled)markBtn.dataset.saved='true';}
  if('IntersectionObserver' in window){IO=new IntersectionObserver(entries=>{
   for(const entry of entries){const n=Number(entry.target.dataset.page)-1;if(entry.isIntersecting){wanted.add(n);if(Math.abs(n-visibleIndex())<=3)render(n);}else wanted.delete(n);}
  },{root:scroll,rootMargin:'70% 0px'});for(const sh of sheets)IO.observe(sh);}
  if('ResizeObserver' in window){RO=new ResizeObserver(()=>{if(open())size();});RO.observe(scroll);}
  status.textContent='جاهز. '+sheets.length+' صفحة.';
 }catch(e){fault(e);}
 return cleanup;
}

return {mountFrescaNovel};})();
