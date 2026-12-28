(()=>{
 const bar=document.querySelector('body>header'),menu=$('#nav'),body=document.body;
 const readerSelector='#content>.document-inline .fv-novel-scroll,#content>.document-inline .document-field.manga-progressive';
 const isTouchReaderDevice=/\b(?:iPhone|iPad|iPod|Android)\b/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const pos=source=>source===window?Math.max(0,Math.min(window.scrollY,document.documentElement.scrollHeight-document.documentElement.clientHeight)):
   Math.max(0,Math.min(source.scrollTop,source.scrollHeight-source.clientHeight));
 const state=new WeakMap(),reveal=()=>body.classList.remove('fv-nav-tucked');
 let frame=0,pendingSource=window;
 function sample(source){
  const y=pos(source),old=state.get(source)||{y:source===window?y:0,dir:0,travel:0,intent:0};
  const delta=y-old.y;old.y=y;state.set(source,old);
  if(source!==window&&(source.dataset.fvPinching==='true'||(!old.intent||performance.now()-old.intent>1600))){old.dir=0;old.travel=0;return;}
  // A touch pan must not move the viewport under a zoomed reader page.
  if(source!==window&&old.touch&&isTouchReaderDevice&&Number(source.matches('.fv-novel-scroll')?source.closest('.fv-novel')?.dataset.zoom:source.dataset.zoom)>1){
   old.dir=0;old.travel=0;return;
  }
  const inner=!!document.querySelector(readerSelector);
  if(source===window&&inner)return;
  if(y<24||!menu.hidden||bar.querySelector(':focus-visible')){reveal();old.dir=0;old.travel=0;return;}
  if(!delta)return;
  const dir=Math.sign(delta);if(dir!==old.dir){old.dir=dir;old.travel=0;}old.travel+=Math.abs(delta);
  if(dir<0&&old.travel>=7)reveal();
  else if(dir>0&&old.travel>=11&&y>(source===window?bar.offsetHeight:24))body.classList.add('fv-nav-tucked');
 }
 for(const type of ['wheel','touchstart','touchmove','pointerdown','keydown'])document.addEventListener(type,e=>{
   const el=e.target instanceof Element&&e.target.closest(readerSelector);if(!el||e.touches?.length>1)return;
   if(type==='keydown'&&!['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key))return;
   const old=state.get(el)||{y:pos(el),dir:0,travel:0,intent:0};old.intent=performance.now();old.touch=type==='touchstart'||type==='touchmove'||(type==='pointerdown'&&e.pointerType==='touch');state.set(el,old);
 },{capture:true,passive:true});
 window.addEventListener('scroll',e=>{
  const source=e.target===document||e.target===window?window:e.target;
  if(source!==window&&!(source instanceof Element&&source.matches(readerSelector)))return;
  pendingSource=source;
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(pendingSource===window||pendingSource.isConnected)sample(pendingSource)});
 },{capture:true,passive:true});
 window.addEventListener('fv:nav-reset',()=>{if(frame)cancelAnimationFrame(frame);frame=0;state.delete(window);reveal();});
 const measure=()=>body.style.setProperty('--fv-site-bar-size',bar.offsetHeight+'px');
 if(window.ResizeObserver)new ResizeObserver(measure).observe(bar);
 measure();
 bar.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))reveal()});
})();
$('#homeBtn').addEventListener('click',()=>go('home'));
{
 const menu=$('#nav'),trigger=$('#menuBtn');
 const setOpen=open=>{menu.hidden=!open;trigger.setAttribute('aria-expanded',String(open))};
 trigger.addEventListener('click',()=>setOpen(menu.hidden));
 document.addEventListener('click',event=>{
  if(!menu.hidden&&!event.composedPath().includes(menu)&&!event.composedPath().includes(trigger))setOpen(false);
 },true);
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!menu.hidden){setOpen(false);trigger.focus()}
 });
}
for(const i of document.querySelectorAll('[data-route]'))i.addEventListener('click',()=>go(i.dataset.route));
$('#appRefresh').addEventListener('click',()=>{
 const button=$('#appRefresh');button.disabled=true;button.querySelector('span').textContent='جارٍ التحديث…';
 const target=new URL(routePath(route),FV_SITE_BASE);target.searchParams.set('_refresh',Date.now().toString(36));location.replace(target.href);
});
$('#logout').addEventListener('click',async()=>{try{await rpc('logout')}catch(_){}reset();go('home')});

