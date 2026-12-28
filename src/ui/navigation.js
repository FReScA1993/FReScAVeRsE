// Keep scroll positions in this session only; no reading activity is stored remotely.
const returnPoints=new Map();
let routeReady=null,stopReturnSettle=()=>{};
try{if('scrollRestoration' in window.history)window.history.scrollRestoration='manual'}catch(_){}
const unit=x=>Math.max(0,Math.min(1,x));
function atlasResumeGeometry(){
 const j=content.querySelector('.journey.is-ready'),st=j?.querySelector('.journey-stage');
 const e=Number(st?.dataset.entrance);
 if(!j||!st||!(e>0)||matchMedia('(prefers-reduced-motion: reduce)').matches)return null;
 const r=j.getBoundingClientRect(),top=window.scrollY+r.top,span=Math.max(1,r.height-st.offsetHeight);
 const m=mapSteps(e),n=Math.max(0,Number(j.style.getPropertyValue('--reveal-steps'))||0);
 const safe=x=>x+2/span;
 const stops=[0,e*.37,m.darkStop,Math.min(m.first-2/span,safe(m.lit)),safe(m.first)];
 if(n>1)for(let i=1;i<n;i++)stops.push(safe(m.first+(1-m.first)*i/n));
 stops.push(1);
 return {top,span,stops};
}
function rememberPlace(r){
 if(r!==routeReady||!session)return;
 const y=Math.max(0,window.scrollY),g=r==='home'?atlasResumeGeometry():null;
 let point={y};
 if(g&&y>=g.top&&y<=g.top+g.span+1){
  const p=unit((y-g.top)/g.span);
  let i=g.stops.findIndex(x=>x>p+1e-7)-1;
  if(i<0)i=g.stops.length-2;
  const lo=g.stops[i],hi=g.stops[i+1];
  point={y,atlas:{p,i,steps:g.stops.length,mix:unit((p-lo)/Math.max(.0001,hi-lo))}};
 }
 returnPoints.delete(r);returnPoints.set(r,point);
 if(returnPoints.size>40)returnPoints.delete(returnPoints.keys().next().value);
}
function resumePlace(r,point){
 if(!point)return;
 const g=r==='home'&&point.atlas?atlasResumeGeometry():null;
 let y=point.y;
 if(g){
  const a=point.atlas,lo=g.stops[a.i],hi=g.stops[a.i+1];
  const f=g.stops.length===a.steps&&lo!=null&&hi!=null?lo+(hi-lo)*a.mix:a.p;
  y=g.top+g.span*unit(f);
 }
 const align=()=>{
  const max=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
  const target=Math.min(max,y);
  if(Math.abs(window.scrollY-target)>.5)window.scrollTo({top:target,behavior:'instant'});
 };
 align();
 // On short screens the title art or font can make the page a few pixels
 // taller. Settle once more after layout, unless the reader has moved.
 if(!g&&y>0){
  const old=stopReturnSettle;old();
  const tick=epoch;
  let frame=0,settling=true,timer=0,obs=null;
  const input=['wheel','touchstart','pointerdown','keydown'];
  const stop=()=>{
   if(!settling)return;settling=false;cancelAnimationFrame(frame);clearTimeout(timer);
   obs?.disconnect();input.forEach(t=>window.removeEventListener(t,stop,true));
   if(stopReturnSettle===stop)stopReturnSettle=()=>{};
  };
  const adjust=()=>{if(!settling||tick!==epoch)return;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(settling&&tick===epoch)align()})};
  stopReturnSettle=stop;input.forEach(t=>window.addEventListener(t,stop,{capture:true,passive:true}));
  if(window.ResizeObserver){obs=new ResizeObserver(adjust);obs.observe(content)}
  timer=setTimeout(()=>{if(settling&&tick===epoch)align();stop()},380);
  adjust();
 }
}
function clean(){stopReturnSettle();cleanup();cleanup=()=>{}}

function go(r,push=true,anchor=push?'':location.hash,quality=''){
 r=requestedView(r);
 const mode=push?silsoQualityMode(r,quality):silsoQualityFromUrl(r);
 const target=r==='library'&&/^#phase-[a-z0-9-]{1,30}$/.test(anchor)?anchor:'';
 rememberPlace(route);const returning=returnPoints.get(r);routeReady=null;
 clean();route=r;pending=r;const tick=++epoch;
 $('#nav').hidden=true;$('#menuBtn').setAttribute('aria-expanded','false');window.dispatchEvent(new Event('fv:nav-reset'));
 if(push){const href=routePath(r)+(mode?'?quality='+mode:'')+target;if(location.pathname+location.search+location.hash!==href)history.pushState(null,'',href)}
 if(!returning)window.scrollTo({top:0,behavior:'instant'});
 if(!session){auth();return}
 const parts=r.split('/'), id=parts[1];
 const done=parts[0]==='work'?(parts.length===2?work(id,tick):parts[2]==='manga'&&parts.length===3?manga(id,tick):reader(id,parts[2],parts[3],tick,mode)):
 r==='admin'?admin(tick):r==='library'?library(tick):r==='about'?about():home(tick);
 Promise.resolve(done).then(()=>{
  if(tick!==epoch||!session)return;
  const heading=target&&document.getElementById(target.slice(1));
  if(heading&&content.contains(heading)){heading.focus({preventScroll:true});heading.scrollIntoView({block:'start',behavior:'instant'});}
  else resumePlace(r,returning);
  routeReady=r;
 }).catch(e=>{if(tick!==epoch)return;fail(e)});
}
function fail(e){
 if(['LOGIN','REVOKED'].includes(e.message)){const err=e.message;reset();auth(err);return}
 const x=shell();add(x,n('h1',null,'تعذّر فتح الصفحة'),n('p','error',labels[e.message]||labels.UNAVAILABLE),b('رجوع',()=>go('home'),'back'));
}
function reset(){
 clean();fvReadingViewer='';try{localStorage.removeItem(FV_READING_VIEWER)}catch(_){}if(fvColdPacked){fvColdPacked.ctl.abort();fvColdPacked=null}privateDocMemo.clear();returnPoints.clear();routeReady=null;session='';sessionDeadline=0;clearTimeout(sessionTimer);owner=false;epoch++;
 try{sessionStorage.removeItem(AUTH_KEY_NAME);localStorage.removeItem(AUTH_KEY_NAME)}catch(_){}
 for(const [k,v] of artMemo)if(!k.startsWith(':')){v.then(URL.revokeObjectURL).catch(()=>{});artMemo.delete(k)}
 $('#menuBtn').hidden=true;$('#nav').hidden=true;
}
