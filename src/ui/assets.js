function bounded(promise,ms=25000){
 return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('UNAVAILABLE')),ms);promise.then(v=>{clearTimeout(timer);resolve(v)},e=>{clearTimeout(timer);reject(e)})});
}
async function loadImage(im,src){
 if(im.tagName!=='IMG')return;
 const v=await src;
 const decoded=new Image();decoded.src=v;await decoded.decode();
 im.src=v;
 im.classList.add('ready');
}
function bytes(data){const raw=atob(data);return Uint8Array.from(raw,c=>c.charCodeAt(0))}
function url(x){return URL.createObjectURL(new Blob([bytes(x.base64)],{type:x.type}))}
async function asset(name,id=''){
 if(!/^[A-Za-z0-9_.-]+$/.test(name))return Promise.reject(Error('UNAVAILABLE'));
 return Promise.resolve(siteAsset(name==='lens.webp'?'lens-hd.webp':name));
}
function loadFontsLater(){
 const fonts=[['fv-en','english.ttf']];
 const task=()=>{if(!session)return;for(const [family,key] of fonts){
  if(fontLoads.has(family))continue;
  fontLoads.set(family,asset(key).then(async v=>{const f=await new FontFace(family,'url('+v+')').load();document.fonts.add(f)}).catch(()=>fontLoads.delete(family)));
 }};
 if(window.requestIdleCallback)requestIdleCallback(task,{timeout:2200});else setTimeout(task,1200);
}
// Approved pre-rendered Master lettering is scoped by work, chapter and title.
const masterChapterTitleArt=Object.freeze([
 null,'الشفرة الأولى','ثمن الوجود','الاسم الذي لا يموت','البطل الذي لم يره أحد',
 'مسرح العرائس','أول ضحية حقيقية','المتغير البشري','التنفيذ الحرفي',
 'التحذير الأخير','إسكات العالم','العدوى','البرج العاجي'
]);
function display(label,key,id='',tag='h1'){
 const h=n(tag,null,label);
 if(!session)return h;
 const workArt=workType[key.startsWith('work-')?key.slice(5):''];if(workArt)return brandText(h,label,'type-title-'+workArt+'.webp');
 const chapterKey=/^ch-(\d+)$/.exec(key);
 if(chapterKey){
  const chapter=Number(chapterKey[1]);
  return id==='master'&&masterChapterTitleArt[chapter]===label
   ?brandText(h,label,'type-title-'+chapter+'.webp'):h;
 }
 asset('type-'+key+'.png',id).then(src=>{
  const hidden=n('span','sr',label),im=n('img','type-art');im.src=src;im.alt='';h.replaceChildren(hidden,im);
 }).catch(()=>{});
 return h;
}
