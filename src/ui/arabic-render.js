
(()=>{
 const atlas=window.FV_AR_STATIC,data=atlas?.glyphs;
 if(!data||(!CSS.supports('mask-image','url("x.png")')&&!CSS.supports('-webkit-mask-image','url("x.png")')))return;
 document.documentElement.style.setProperty('--ar-sheet','url("'+atlas.sheet+'")');
 const ar=/[\u0600-\u06ff]/;
 const skip='.fv-ar-label,.sr,script,style,select,option,input,textarea,canvas,[contenteditable],[aria-hidden="true"]';
 const old=new WeakSet(), queued=new Set();
 let scheduled=false;
 function graphic(v){
  const detail=data[v];
  if(!detail)return document.createTextNode(v);
  const mark=document.createElement('span'),semantic=document.createElement('span');
  mark.className='fv-ar-label';semantic.textContent=v;mark.append(semantic);
  mark.style.setProperty('--ar-w',detail[0]+'em');
  mark.style.setProperty('--ar-h',detail[1]+'em');
  mark.style.setProperty('--ar-sheet-size',detail[2]+'% '+detail[3]+'%');
  mark.style.setProperty('--ar-x',detail[4]+'%');
  mark.style.setProperty('--ar-y',detail[5]+'%');
  return mark;
 }
 function text(t){
  if(!t.isConnected||old.has(t)||!ar.test(t.data))return;
  const parent=t.parentElement;
  if(!parent||parent.namespaceURI==='http://www.w3.org/2000/svg'||parent.closest(skip))return;
  const raw=t.data,w=raw.trim();if(!w)return;
  const piece=data[w]?[w]:w.split(/(\s+)/);
  if(!piece.some(v=>data[v]))return;
  // Only known UI copy is transformed. User text, novel text, and new dynamic
  // strings keep their native rendering, rather than becoming half-styled.
  if(!data[w]&&piece.some(v=>ar.test(v)&&!data[v]))return;
  const span=document.createDocumentFragment(),i=raw.indexOf(w);
  if(i)span.append(raw.slice(0,i));
  for(const x of piece)span.append(graphic(x));
  if(i+w.length<raw.length)span.append(raw.slice(i+w.length));
  old.add(t);t.replaceWith(span);
 }
 const titleIds=['master','hunter','ghoul','mahwoos','ra','master2','awtad','pole','naris','awtad2'];
 const doneSvg=new WeakSet();
 function mapLabel(el){
  if(doneSvg.has(el)||!el.isConnected||el.classList.contains('name-copy')||typeof asset!=='function')return;
  const group=el.closest('[data-reveal-link]'),id=titleIds[Number(group?.getAttribute('data-reveal-link'))];
  if(!id)return;
  const names=['work-master','work-hunter','work-ghoul','work-mahwoos'];
  if(!names.includes('work-'+id))return; // New works must publish artwork with their reading files.
  doneSvg.add(el);
  asset('type-work-'+id+'.png',id).then(async src=>{
   const probe=new Image();probe.src=src;await probe.decode();
   if(!el.isConnected||!probe.naturalHeight)return;
   const size=parseFloat(getComputedStyle(el).fontSize)||23,h=size*1.02,w=h*probe.naturalWidth/probe.naturalHeight;
   const x=Number(el.getAttribute('x')),y=Number(el.getAttribute('y'));
   const b=el.getBBox();
   const img=document.createElementNS(el.namespaceURI,'image');
   img.setAttribute('class','name fv-ar-map-label');
   img.setAttribute('href',src);
   const left=Number.isFinite(b.x)&&b.width>0?b.x:x;
   const plate=document.createElementNS(el.namespaceURI,'rect');
   plate.setAttribute('class','name name-plate');
   plate.setAttribute('x',left-8);plate.setAttribute('y',y-h*.81-3);
   plate.setAttribute('width',w+16);plate.setAttribute('height',h+6);
   plate.setAttribute('rx',5);plate.setAttribute('aria-hidden','true');plate.setAttribute('pointer-events','none');
   img.setAttribute('x',left);
   img.setAttribute('y',y-h*.81);
   img.setAttribute('width',w);img.setAttribute('height',h);
   img.setAttribute('aria-hidden','true');img.setAttribute('pointer-events','none');
   el.style.setProperty('fill','transparent');el.style.setProperty('stroke','transparent');
   el.after(plate,img);
  }).catch(()=>{});
 }
 function visit(root){
  if(root.nodeType===Node.TEXT_NODE){text(root);return}
  if(root.nodeType!==Node.ELEMENT_NODE||root.closest(skip))return;
  if(root.matches('svg text.name'))mapLabel(root);
  for(const el of root.querySelectorAll('svg text.name'))mapLabel(el);
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);
  nodes.forEach(text);
 }
 function batch(){
  scheduled=false;const now=[...queued];queued.clear();
  for(const node of now)if(node.isConnected&&!now.some(parent=>parent!==node&&parent.nodeType===Node.ELEMENT_NODE&&parent.contains(node)))visit(node);
 }
 function queue(n){
  if(!n.isConnected)return;
  if((n.nodeType===Node.ELEMENT_NODE?n:n.parentElement)?.closest(skip))return;
  queued.add(n);if(!scheduled){scheduled=true;queueMicrotask(batch)}
 }
 const observer=new MutationObserver(records=>{
  for(const record of records){
   if(record.type==='characterData')queue(record.target);
   else for(const added of record.addedNodes)queue(added);
  }
 });
 for(const region of [document.querySelector('.skip'),document.querySelector('nav'),document.querySelector('main')])if(region){
  visit(region);observer.observe(region,{childList:true,characterData:true,subtree:true});
 }
})();
