async function home(q){
 const root=shell('home'),journey=n('div','journey'),stage=n('div','journey-stage'), atlas=n('div','journey-atlas');
 const hero=n('section','lens'),media=n('div','lens-media'),cp=n('div','lens-copy'),logo=n('img'),visible=n('img'),glass=n('img','lens-glass');
 logo.alt='FReScAVeRsE';visible.alt='عدسة فوق أفق القاهرة، تتوسطها سلسلة مكسورة ترمز إن عالم فريسكا كسر قواعد واقعنا المألوف';
 logo.src=BOOT_BRAND.word;
 const tagline=n('p','lens-tagline');
 const lead=n('img','tagline-lead'),sub=n('img','tagline-sub');
 lead.src=BOOT_BRAND.taglineLead;sub.src=BOOT_BRAND.taglineSub;
 lead.alt=sub.alt='';lead.setAttribute('aria-hidden','true');sub.setAttribute('aria-hidden','true');
 add(tagline,n('span','sr','عالم واحد. حكايات من أبواب مختلفة.'),lead,sub);
 glass.alt='';glass.setAttribute('aria-hidden','true');
 let animation;
 const affordance=b('انزل لاكتشاف العالم',()=>animation?.peek(),'journey-hint');
 affordance.disabled=true;
 add(root,add(journey,add(stage,add(hero,add(media,visible,glass),add(cp,logo,tagline),affordance),atlas)));
 let stop=()=>{},timer,sharpTimer;
 let active=true;cleanup=()=>{active=false;clearInterval(timer);clearTimeout(sharpTimer);stop()};
 const showHero=src=>{if(!active||q!==epoch)return;visible.src=src;glass.src=src;visible.classList.add('ready');glass.classList.add('ready');stage.style.setProperty('--lens-still','url("'+src+'")')};
 const remoteCover=()=>loadImage(visible,asset('lens.webp')).then(()=>showHero(visible.src));
 const first=primeLens();
 if(first)first.then(img=>showHero(img.src)).catch(()=>remoteCover()).catch(()=>{});
 else remoteCover().catch(()=>{});
 // The first frame uses the sharp 2304px version. Load the 4608px
 // counterpart only when the display can use the extra pixels.
 let upgraded=false,fetchingHD=false;
 const maybeHD=()=>{
  if(!active||q!==epoch||upgraded||fetchingHD)return;
  const dpr=Math.min(3,devicePixelRatio||1);
  const drawnWidth=Math.max(media.clientWidth,wideLens()?(media.clientHeight*1.5):0);
  if(drawnWidth*dpr<=2000)return;
  fetchingHD=true;
  asset('lens.webp').then(async src=>{const hd=new Image();hd.src=src;await hd.decode();if(hd.naturalWidth<4608)return;upgraded=true;showHero(src)}).catch(()=>{}).finally(()=>{fetchingHD=false});
 };
 const wideLens=()=>matchMedia('(orientation: landscape), (min-width: 800px)').matches;
 const afterLensResize=()=>{clearTimeout(sharpTimer);sharpTimer=setTimeout(maybeHD,210)};
 if(first){sharpTimer=setTimeout(maybeHD,1050);window.addEventListener('resize',afterLensResize,{passive:true})}
 cleanup=()=>{active=false;clearInterval(timer);clearTimeout(sharpTimer);window.removeEventListener('resize',afterLensResize);stop()};
 const [st,night,bright,phaseType]=await Promise.all([rpc('state'),asset(PHASE_ONE_ATLAS.art.night),asset(PHASE_ONE_ATLAS.art.light),asset(PHASE_ONE_ATLAS.art.title).catch(()=>null)]);
 if(q!==epoch)return;
 const [nightImg]=await Promise.all([night,bright].map(async src=>{const i=new Image();i.src=src;await i.decode();return i}));
 if(q!==epoch)return;
 owner=st.owner;
 // Reuse the decoded private map: one tiny still, no fetch and no animated blur.
 try{
  const wash=document.createElement('canvas');wash.width=28;wash.height=19;
  const ink=wash.getContext('2d');ink.imageSmoothingQuality='high';
  ink.drawImage(nightImg,0,0,28,19);
  stage.style.setProperty('--atlas-wash','url("'+wash.toDataURL('image/png')+'")');
 }catch(_){}
 stage.style.setProperty('--atlas-still','url("'+night+'")');
 function setMap(rows){
  const count=rows.filter(r=>r.on).length;
  journey.style.setProperty('--reveal-steps',Math.max(0,count-1));
  atlas.replaceChildren(mapDraw(rows,night,bright,phaseType));if(animation)animation.refresh(rows);
 }
 const mapKey=rows=>JSON.stringify(rows.map(r=>[r.n,r.xy,!!r.on,!!r.open,r.id??null,r.title??null]));
 setMap(st.rows);let stateKey=mapKey(st.rows);
 journey.classList.add('is-ready');affordance.disabled=false;
 animation=threshold(stage,hero,atlas);stop=animation.stop;animation.refresh(st.rows);
 timer=setInterval(async()=>{try{const a=await rpc('state');if(!active||q!==epoch)return;const next=mapKey(a.rows);if(next!==stateKey){setMap(a.rows);stateKey=next}}catch(e){if(active&&q===epoch&&e.message==='REVOKED')fail(e)}},20000);
}
const shapes={
 master:'M14 1H178L193 12V22H199V32H183V49L173 55H14L1 44V12Z',
 hunter:'M27 1H172A28 28 0 0 1 199 22H190V31H199A28 28 0 0 1 172 55H1A27 27 0 0 0 1 1Z',
 ghoul:'M12 1H194L199 8L183 16L194 24L174 31L185 38L174 47L180 55H12L1 46V10Z',
 mahwoos:'M29 1H176L199 10L191 44L166 55H29A27 27 0 0 1 29 1Z'
};
