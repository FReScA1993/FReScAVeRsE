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
// Exported Thmanyah Display lettering (stylistic alternates); no font files are served.
const mahwoosFirstTitleArt='data:image/webp;base64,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';
function chapterTitleArt(id,chapter,title){
 if(id==='master'&&masterChapterTitleArt[chapter]===title)return 'type-title-'+chapter+'.webp';
 if(id==='mahwoos'&&chapter===1&&title==='العبقري غير المناسب')return mahwoosFirstTitleArt;
 return '';
}
function display(label,key,id='',tag='h1'){
 const h=n(tag,null,label);
 if(!session)return h;
 const workArt=workType[key.startsWith('work-')?key.slice(5):''];if(workArt)return brandText(h,label,'type-title-'+workArt+'.webp');
 const chapterKey=/^ch-(\d+)$/.exec(key);
 if(chapterKey)return brandText(h,label,chapterTitleArt(id,Number(chapterKey[1]),label));
 asset('type-'+key+'.png',id).then(src=>{
  const hidden=n('span','sr',label),im=n('img','type-art');im.src=src;im.alt='';h.replaceChildren(hidden,im);
 }).catch(()=>{});
 return h;
}
