// Render one atlas. Authorization comes from rows returned by the server, not the artwork.
function mapDraw(rows,img,bright,phaseType,layout=PHASE_ONE_ATLAS,onOpen=id=>go('work/'+id)){
 const {width,height,root,stems,desktopLabels,phoneLabels,shadowRadii,emphasisSlot,inscription}=layout;
 const block=n('section','atlas');block.setAttribute('aria-label',layout.title);
 const s=S('svg',{viewBox:'0 0 '+width+' '+height,role:'group','aria-label':layout.title});
 const defs=S('defs'), grad=S('radialGradient',{id:'local-light'});
 grad.append(S('stop',{offset:'0','stop-color':'white'}),S('stop',{offset:'.46','stop-color':'white'}),S('stop',{offset:'1','stop-color':'white','stop-opacity':0}));defs.append(grad);
 const labelShade=S('radialGradient',{id:'portrait-label-shade'});
 labelShade.append(S('stop',{offset:'0','stop-color':'#09121f','stop-opacity':.96}),S('stop',{offset:'.59','stop-color':'#09121f','stop-opacity':.88}),S('stop',{offset:'1','stop-color':'#09121f','stop-opacity':0}));
 defs.append(labelShade);
 const revealMask=S('mask',{id:'atlas-light',x:0,y:0,width,height,maskUnits:'userSpaceOnUse',style:'mask-type:alpha'});
 for(const r of rows){
  const [cx,cy]=r.xy,rx=r.n===emphasisSlot?180:103,ry=r.n===emphasisSlot?115:84;
  revealMask.append(S('ellipse',{cx,cy,rx,ry,fill:'url(#local-light)',opacity:r.on?'1':'.15',class:'land','data-work':r.n}));
 }
 // Reveal the light already painted in the source art; do not draw a ring.
 const energy=S('radialGradient',{id:'portal-art-light'});
 const energyShade=S('radialGradient',{id:'portal-art-shadow'});
 for(const [offset,glow,shade] of [[0,0,0],[.43,0,0],[.66,.69,.74],[.79,.96,.81],[.89,.52,.5],[1,0,0]]){
  energy.append(S('stop',{offset,'stop-color':'white','stop-opacity':glow}));
  energyShade.append(S('stop',{offset,'stop-color':'#030b16','stop-opacity':shade}));
 }
 defs.append(energy,energyShade);
 const portalBox={...layout.portal,'aria-hidden':'true'};
 revealMask.prepend(S('ellipse',{...portalBox,fill:'url(#portal-art-light)',class:'portal-thread-art','data-art-glow':'portal'}));
 defs.append(revealMask);
 s.append(defs,S('image',{href:img,width,height}),
  S('ellipse',{...portalBox,fill:'url(#portal-art-shadow)',class:'portal-thread-shadow'}),
  S('image',{href:bright,width,height,mask:'url(#atlas-light)'}));
 const narisShade=S('radialGradient',{id:'naris-shadow'});
 narisShade.append(S('stop',{offset:'0', 'stop-color':'#040d1a','stop-opacity':.82}),S('stop',{offset:'.56','stop-color':'#040d1a','stop-opacity':.62}),S('stop',{offset:'1','stop-color':'#040d1a','stop-opacity':0}));
 defs.append(narisShade);
 const deeper=S('radialGradient',{id:'naris-deep-shadow'});
 deeper.append(S('stop',{offset:'0','stop-color':'#030b16','stop-opacity':.98}),
  S('stop',{offset:'.47','stop-color':'#030b16','stop-opacity':.93}),
  S('stop',{offset:'.72','stop-color':'#030b16','stop-opacity':.72}),
  S('stop',{offset:'1','stop-color':'#030b16','stop-opacity':0}));
 defs.append(deeper);
 for(const landmark of rows.filter(n=>Object.hasOwn(shadowRadii,n.n))){
  const [cx,cy]=landmark.xy,quiet=landmark.n===emphasisSlot;
  const radius=shadowRadii[landmark.n];
  s.append(S('ellipse',{cx,cy:quiet?cy-28:cy,rx:radius[0],ry:radius[1],fill:quiet?'url(#naris-deep-shadow)':'url(#naris-shadow)',class:'landmark-shade','data-shade':landmark.n,'aria-hidden':'true'}));
 }
 // One hand-drawn fan. Fixed control points separate the branches without
 // moving or reordering the landmarks. Every path's last point is its node.
 for(const r of [...rows].sort((a,b)=>Number(a.on)-Number(b.on))){
  const [x,y]=r.xy;
  const stem=stems[r.n];
  const path='M'+root.join(' ')+' '+(stem||'L')+' '+x+' '+y;
  const opacity=r.n===emphasisSlot?'.045':r.n<4?'.075':'.15';
  s.append(S('path',{d:path,fill:'none',stroke:'#67B7ED','stroke-width':3.1,'stroke-linecap':'round',class:'path',opacity,'data-work':r.n}));
  const link=S('g',{class:r.open?'maplink':'','data-reveal-link':r.n,...(r.open?{role:'link',tabindex:0,'aria-label':r.title}:{})});
  if(r.open){const act=()=>onOpen(r.id);link.addEventListener('click',act);link.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();act()}})}
  if(r.open)link.append(S('circle',{cx:x,cy:y,r:32,fill:'transparent',class:'hit'}));
  link.append(S('circle',{cx:x,cy:y,r:6,fill:'#A8DBFD',opacity,class:'node','data-work':r.n}));
  if(r.on){
   const [lx,ly]=desktopLabels[r.n]||r.xy,label=BOOT_BRAND.mapTitles?.[r.id],h=65,w=label?Math.min(230,65*label.ratio):186;
   const labelbg=S('rect',{x:lx-w/2-11,y:ly-8,width:w+22,height:h+16,rx:7,class:'name name-plate','aria-hidden':'true'});
   const title=S('text',{x:lx,y:ly+29,'text-anchor':'middle',direction:'rtl',class:'name name-copy',...(label?{fill:'transparent',stroke:'transparent',style:'fill:transparent;stroke:transparent'}:{})});
   const [first,...rest]=r.title.split(':');
   title.append(S('tspan',{x:lx,dy:0,class:'name-main'},first.trim()));
   if(rest.length)title.append(S('tspan',{x:lx,dy:26,class:'name-sub'},rest.join(':').trim()));
   link.append(labelbg,title);
   if(label)link.append(S('image',{x:lx-w/2,y:ly,width:w,height:h,href:label.src,class:'name fv-ar-map-label','aria-hidden':'true','pointer-events':'none'}));
   // Portrait labels follow the same landmarks, with their own clear spaces in the art.
   const [px,py]=phoneLabels[r.n]||r.xy,ph=94,pw=label?Math.min(242,ph*label.ratio):232;
   const mobile=S('g',{class:'name portrait-name','aria-hidden':'true'});
   const touch=S('rect',{x:px-150,y:py-19,width:300,height:174,rx:13,class:'portrait-hit',fill:'transparent'});
   if(r.open)mobile.append(touch);
   mobile.append(S('ellipse',{cx:px,cy:py+56,rx:165,ry:72,fill:'url(#portrait-label-shade)',class:'portrait-scrim'}));
   if(label)mobile.append(S('image',{x:px-pw/2,y:py+16,width:pw,height:ph,href:label.src,class:'portrait-glyph','pointer-events':'none'}));
   else{
    const copy=S('text',{x:px,y:py+52,'text-anchor':'middle',direction:'rtl',class:'portrait-copy'});
    copy.append(S('tspan',{x:px,dy:0,class:'portrait-main'},first.trim()));
    if(rest.length)copy.append(S('tspan',{x:px,dy:36,class:'portrait-sub'},rest.join(':').trim()));
    mobile.append(copy);
   }
   link.append(mobile);
  }
  s.append(link);
 }
 s.append(S('circle',{cx:root[0],cy:root[1],r:9,fill:'#b6dfff',class:'portal-origin','aria-hidden':'true'}));
 // The inscription sits in the sky artwork, not in a heading above the map.
 const phaseHref=routePath('library')+'#'+layout.libraryPhase;
 const phaseGroup=S('a',{class:'phase-mark phase-link',href:phaseHref,'aria-label':layout.title});
 phaseGroup.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();go('library',true,'#'+layout.libraryPhase);
 });
 const box=inscription.image;
 phaseGroup.append(S('rect',{x:box.x-12,y:box.y-8,width:box.width+24,height:box.height+27,rx:8,class:'phase-link-hit',fill:'transparent','aria-hidden':'true'}));
 s.append(phaseGroup);
 phaseGroup.append(S('path',{d:inscription.decoration,stroke:'#83a3bc','stroke-width':1,opacity:.54}));
 const title=S('text',{x:inscription.x,y:inscription.y,'text-anchor':'middle',direction:'rtl',class:'phase-inscription','font-size':58,...(phaseType?{opacity:0,style:'opacity:0'}:{})},layout.title);
 phaseGroup.append(title);if(phaseType)phaseGroup.append(S('image',{href:phaseType,...inscription.image,'aria-hidden':'true'}));
 return add(block,s);
}
