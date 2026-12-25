function mapSteps(entrance){
 const darkStop=entrance*.951,bridge=entrance*.985,first=entrance+(1-entrance)*.235;
 return {darkStop,bridge,lit:bridge+(first-bridge)*.64,first};
}
function threshold(stage,lens,atlas,layout=PHASE_ONE_ATLAS){
 const ratio=layout.width/layout.height,[originX,originY]=layout.transitionOrigin;
 const signal=S('svg',{viewBox:'0 0 1000 1000',preserveAspectRatio:'none',class:'threshold-signal','aria-hidden':'true'});
 const line=S('path',{class:'threshold-thread',fill:'none',pathLength:1});
 const seed=S('ellipse',{class:'threshold-seed',fill:'none'});
 signal.append(line,seed);stage.append(signal);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(x)=>Math.min(1,Math.max(0,x)),ease=(v)=>{const x=clamp(v);return x*x*(3-2*x)};
 let frame=0,last=-1,shown=null,published=[],visibleCount=-1,target=0,active=null,stopped=false;


 function reveal(count){
  if(count===visibleCount)return;
  visibleCount=count;stage.dataset.revealed=String(count);
  const positions=new Map(published.map((w,i)=>[String(w.n),i]));
  const isLit=(key)=>positions.has(key)&&positions.get(key)<count;
  for(const node of atlas.querySelectorAll('[data-work]')){
   const on=isLit(node.dataset.work);
   node.setAttribute('opacity',on?'1':node.dataset.work==='8'?'.045':Number(node.dataset.work)<4?'.075':'.15');
  }
  for(const shade of atlas.querySelectorAll('[data-shade]'))shade.setAttribute('opacity',isLit(shade.dataset.shade)?'0':'1');
  for(const node of atlas.querySelectorAll('[data-reveal-link]')){
   const on=isLit(node.getAttribute('data-reveal-link'));
   node.classList.toggle('unrevealed',!on);
   if(node.classList.contains('maplink')){
    node.setAttribute('tabindex',on?'0':'-1');
    if(on)node.removeAttribute('aria-hidden');else node.setAttribute('aria-hidden','true');
   }
  }
 }
 function cancelPulse(){
  if(!active)return;
  const current=active;active=null;current.animation.cancel();current.corePulse.cancel();current.light.remove();
 }
 function moveTo(count,animate){
  if(active&&count!==target)cancelPulse();
  target=count;
  if(!animate){cancelPulse();reveal(target);return}
  if(motion.matches||visibleCount<0||target<visibleCount){
   cancelPulse();reveal(motion.matches?target:Math.min(target,Math.max(0,visibleCount)));
  }
  if(active&&target<=visibleCount)cancelPulse();
  if(active||visibleCount>=target||stopped)return;
  if(target>visibleCount+1)reveal(target-1);
  const next=published[visibleCount];
  const source=atlas.querySelector('.path[data-work="'+next.n+'"]');
  const core=atlas.querySelector('.portal-origin');
  if(!source||!core){reveal(target);return}
  const light=S('path',{d:source.getAttribute('d'),class:'pulse-path',pathLength:1,fill:'none','aria-hidden':'true','data-pulse-work':next.n});
  source.after(light);
  const corePulse=core.animate([{transform:'scale(1)'},{transform:'scale(1.56)'},{transform:'scale(1)'}],{duration:420,easing:'ease-out'});
  const animation=light.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:420,delay:visibleCount===0?145:0,easing:'cubic-bezier(.28,.05,.35,1)',fill:'both'});
  const running={light,animation,corePulse};active=running;
  animation.finished.then(()=>{
   if(active!==running||stopped)return;
   active=null;reveal(visibleCount+1);light.remove();

  }).catch(()=>{});
 }
 let geometry=null,restore=null,current=null,lastArt=-1;
 function measure(){
  const bounds=stage.parentElement.getBoundingClientRect();
  const sw=stage.offsetWidth,sh=stage.offsetHeight;
  const span=Math.max(1,bounds.height-sh);
  const entrance=Math.min(.65,Math.max(.29,Math.min(605,sh*.99)/span));
  const wide=sw/sh>1.18,landscape=matchMedia('(orientation: landscape)').matches;
  const mapW=Math.min(atlas.offsetWidth,sh*1.44,1512),mapH=mapW/ratio;
  const mx=(atlas.offsetLeft+atlas.offsetWidth/2+(originX-.5)*mapW)/sw*1000,
   my=(atlas.offsetTop+atlas.offsetHeight/2+(originY-.5)*mapH)/sh*1000;
  const m=lens.querySelector('.lens-media'), mw=Math.max(1,m.offsetWidth),mh=Math.max(1,m.offsetHeight);
  const cover=getComputedStyle(m.querySelector('img')).objectFit==='cover';
  const imageW=(cover?Math.max:Math.min)(mw,mh*1.5),imageH=imageW/1.5;
  const sourceY=(m.offsetTop+mh/2+imageH*.0615)/sh*1000;
  const dims={top:bounds.top+window.scrollY,span,entrance,wide,landscape,sw,sh,mx,my,sourceY};
  stage.style.setProperty('--glass-rx',(Math.min(.48,imageW/mw*.312)*100).toFixed(2)+'%');
  stage.style.setProperty('--glass-ry',(Math.min(.48,imageH/mh*.43)*100).toFixed(2)+'%');
  stage.style.setProperty('--glass-cut',(50+6.15*imageH/mh).toFixed(1)+'%');
  return dims;
 }
 const render=(animate=false)=>{
  frame=0;
  if(!geometry){
   geometry=measure();
   if(restore&&!motion.matches&&restore.landscape!==geometry.landscape){
    const edge=mapSteps(geometry.entrance).first;
    const progress=restore.map?edge+(1-edge)*restore.fraction:edge*restore.fraction;
    window.scrollTo({top:Math.max(0,geometry.top+geometry.span*progress),behavior:'instant'});
    current=progress;
   }
   restore=null;
  }
  const {top,span,entrance,wide,sw,sh,mx,my,sourceY}=geometry;
  const next=motion.matches?1:clamp((window.scrollY-top)/span);
  current=next;
  const progress=current,part=clamp(progress/entrance),intro=ease(part/.34),t=clamp((part-.34)/.66);
  if(Math.abs(last-progress)<.0005 && stage.dataset.pose===String(wide))return;
  last=progress;stage.dataset.pose=String(wide);stage.dataset.progress=progress.toFixed(3);stage.dataset.entrance=entrance.toFixed(3);
  const beats=mapSteps(entrance);
  stage.dataset.darkStop=beats.darkStop.toFixed(3);
  stage.dataset.portalLit=beats.lit.toFixed(3);
  stage.dataset.firstRay=beats.first.toFixed(3);
  stage.style.setProperty('--portal-thread-level',(motion.matches?1:ease((progress-beats.bridge)/(beats.lit-beats.bridge))).toFixed(3));
  stage.classList.toggle('origin-awake',published.length>0&&(motion.matches||progress>=beats.first));
  if(Math.abs(part-lastArt)>.0005){
  lastArt=part;
  const lead=motion.matches?1:intro;
  stage.style.setProperty('--copy-drop',((1-lead)*sh*(wide?.185:.16)).toFixed(1)+'px');
  stage.style.setProperty('--copy-size',(1+(1-lead)*.25-.18*ease(t/.75)).toFixed(3));
  stage.style.setProperty('--art-intro',ease((part-.08)/.31).toFixed(3));
  stage.style.setProperty('--art-entry-scale',(1.07-.07*lead).toFixed(3));
  const cross=ease((t-.11)/.77), trail=ease((t-.06)/.78), spread=ease((t-.27)/.65);
  const hx=500+(mx-500)*trail,hy=sourceY+(my-sourceY)*trail;
  line.setAttribute('d','M0 '+sourceY+' C'+(220+70*trail)+' '+sourceY+' '+(hx-105)+' '+hy+' '+hx+' '+hy);
  seed.setAttribute('cx',hx);seed.setAttribute('cy',hy);
  const radius=14+30*(1-ease((t-.31)/.41));seed.setAttribute('rx',radius);seed.setAttribute('ry',radius*sw/sh);
  stage.style.setProperty('--lens-a',(1-ease((t-.22)/.69)).toFixed(3));
  stage.style.setProperty('--title-a',(1-ease((t-.10)/.59)).toFixed(3));
  stage.style.setProperty('--lens-scale',(1+.25*ease(t/.78)).toFixed(3));
  stage.style.setProperty('--glass-a',(ease(t/.24)*(1-ease((t-.68)/.29))).toFixed(3));
  stage.style.setProperty('--atlas-a',cross.toFixed(3));
  stage.style.setProperty('--atlas-scale',(.88+.12*spread).toFixed(3));
  stage.style.setProperty('--atlas-y',((1-spread)*52).toFixed(1)+'px');
  stage.style.setProperty('--signal-a',(motion.matches?0:ease((t-.035)/.18)*(1-ease((t-.74)/.24))).toFixed(3));
  stage.style.setProperty('--signal-gap',(1-trail).toFixed(3));
  }
  const count=motion.matches?published.length:progress<beats.first?0:
   Math.min(published.length,1+Math.floor((progress-beats.first)/Math.max(.01,(1-beats.first)/Math.max(1,published.length-1))+.006));
  moveTo(progress>.997?published.length:count,animate);
  const ready=motion.matches||t>.79;
  if(shown!==ready){shown=ready;atlas.inert=!ready;lens.inert=ready}
 };
 const enqueue=(animate)=>{
  if(frame)cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>render(animate));
 };
 const queue=()=>enqueue(true);
 let slideFrame=0,wheelingAt=-Infinity,glideEndedAt=-Infinity,touch=null;
 const zoomed=()=>Math.abs((window.visualViewport?.scale??1)-1)>.03;
 const surface=stage.parentElement;
 function landmarks(g){
  const m=mapSteps(g.entrance), count=published.length;
  const nudge=2/g.span;
  const stops=[0,g.entrance*.37,m.darkStop,Math.min(m.first-nudge,m.lit+nudge)];
  for(let i=0;i<count;i++){
   const f=m.first+i*(1-m.first)/Math.max(1,count-1);
   stops.push(Math.min(1,f+nudge));
  }
  return stops;
 }
 function endSlide(){if(slideFrame)cancelAnimationFrame(slideFrame);slideFrame=0}
 function glideTo(g,f,duration){
  endSlide();
  const from=window.scrollY,to=Math.round(g.top+g.span*f);
  if(Math.abs(to-from)<1)return;
  let started=null;
  function slide(now){
   if(stopped||motion.matches){slideFrame=0;return}
   if(started===null)started=now;
   const t=clamp((now-started)/duration);
   const p=t*t*(3-2*t);
   window.scrollTo({top:from+(to-from)*p,behavior:'instant'});
   if(t<1)slideFrame=requestAnimationFrame(slide);else{slideFrame=0;glideEndedAt=now}
  }
  slideFrame=requestAnimationFrame(slide);
 }
 function oneStep(direction){
  if(slideFrame||stopped||motion.matches)return;
  const g=geometry??measure(), now=clamp((window.scrollY-g.top)/g.span);
  const stops=landmarks(g), near=4/g.span;
  const i=direction>0?stops.findIndex(s=>s>now+near):stops.findLastIndex(s=>s<now-near);
  if(i<0)return;
  glideTo(g,stops[i],i===2||i===1&&direction<0?630:i===1||i===0?520:380);
 }
 function wheel(e){
  if(motion.matches||zoomed()||e.ctrlKey||e.metaKey||e.shiftKey||Math.abs(e.deltaY)<=Math.abs(e.deltaX)||e.target.closest?.('#nav'))return;
  if(e.cancelable)e.preventDefault();
  const now=performance.now(),fresh=now-wheelingAt>210;
  wheelingAt=now;
  if(fresh&&now-glideEndedAt>115)oneStep(Math.sign(e.deltaY));
 }
 function touchStart(e){
  const t=e.touches[0];
  if(motion.matches||e.touches.length!==1||!t||zoomed()){touch=null;return}
  touch={id:t.identifier,x:t.clientX,y:t.clientY};
 }
 function touchMove(e){
  if(!touch||e.touches.length!==1){touch=null;return}
  const t=e.touches[0];
  if(t.identifier!==touch.id){touch=null;return}
  if(Math.abs(touch.y-t.clientY)>Math.abs(touch.x-t.clientX)&&e.cancelable)e.preventDefault();
 }
 function touchEnd(e){
  const start=touch;touch=null;
  if(!start||e.touches.length)return;
  const t=[...e.changedTouches].find(x=>x.identifier===start.id);
  if(!t)return;
  const dy=start.y-t.clientY,dx=start.x-t.clientX;
  if(Math.abs(dy)<22||Math.abs(dy)<1.16*Math.abs(dx))return;
  if(e.cancelable)e.preventDefault();
  oneStep(Math.sign(dy));
 }
 function touchCancel(){touch=null}
 const syncZoom=()=>surface.classList.toggle('is-zoomed',zoomed());
 const resize=()=>{
  const orientation=matchMedia('(orientation: landscape)').matches;
  if(slideFrame&&geometry&&geometry.landscape===orientation&&geometry.sw===stage.offsetWidth&&geometry.sh===stage.offsetHeight)return;
  endSlide();
  if(geometry&&current!==null&&geometry.landscape!==matchMedia('(orientation: landscape)').matches&&!motion.matches){
   const edge=mapSteps(geometry.entrance).first,map=current>=edge;
   restore={landscape:geometry.landscape,map,fraction:map?(current-edge)/(1-edge):current/edge};
  }
  geometry=null;current=null;last=-1;lastArt=-1;enqueue(false);
 };
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
 observer?.observe(stage);observer?.observe(stage.parentElement);observer?.observe(atlas);
 window.addEventListener('scroll',queue,{passive:true});
 window.addEventListener('resize',resize,{passive:true});
 window.addEventListener('wheel',wheel,{passive:false});
 window.visualViewport?.addEventListener('resize',syncZoom,{passive:true});syncZoom();
 surface.addEventListener('touchstart',touchStart,{passive:true});
 surface.addEventListener('touchmove',touchMove,{passive:false});
 surface.addEventListener('touchend',touchEnd,{passive:false});
 surface.addEventListener('touchcancel',touchCancel,{passive:true});
 motion.addEventListener('change',resize);
 render();
 return {peek(){
   if(motion.matches){atlas.scrollIntoView({block:'start',behavior:'instant'});return}
   const g=geometry??measure();glideTo(g,mapSteps(g.entrance).darkStop,660);
  },
  refresh(rows){endSlide();cancelAnimationFrame(frame);cancelPulse();published=rows.filter(r=>r.on).sort((a,b)=>a.n-b.n);visibleCount=-1;geometry=null;restore=null;current=null;last=-1;lastArt=-1;render()},
  stop(){stopped=true;observer?.disconnect();endSlide();cancelPulse();window.removeEventListener('wheel',wheel);window.visualViewport?.removeEventListener('resize',syncZoom);surface.removeEventListener('touchstart',touchStart);surface.removeEventListener('touchmove',touchMove);surface.removeEventListener('touchend',touchEnd);surface.removeEventListener('touchcancel',touchCancel);cancelAnimationFrame(frame);window.removeEventListener('scroll',queue);window.removeEventListener('resize',resize);motion.removeEventListener('change',resize)}};

}
