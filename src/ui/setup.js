
'use strict';
const $=s=>document.querySelector(s), content=$('#content'), svgNS='http://www.w3.org/2000/svg';
const FV_ROOT_PATH='/FReScAVeRsE/',FV_SITE_BASE=new URL(FV_ROOT_PATH,location.origin),FV_RESERVED=new Set(['home','library','about','admin']);
const siteAsset=name=>new URL(name,FV_SITE_BASE).href;
const FV_LOGIN_PATH=FV_ROOT_PATH+'login/',FV_RETURN_KEY='fv-after-login-v1';
let lensReady;
/* fv:include art/atlas-titles.js */BOOT_BRAND.lensFull=siteAsset("lens.webp");
function primeLens(){
 if(!BOOT_BRAND.lensFull)return null;
 if(!lensReady){const img=new Image();img.src=BOOT_BRAND.lensFull;lensReady=img.decode().then(()=>img).catch(e=>{lensReady=null;throw e})}
 return lensReady;
}
const artMemo=new Map();const fontLoads=new Map();let session='',sessionDeadline=0,sessionTimer,owner=false,route='home',pending='home',epoch=0,cleanup=()=>{},phase=0;
const labels={LOGIN:'ادخل بإيميلك عشان تكمل.',REVOKED:'الوصول اتسحب. مش هتقدر تكمّل القراءة.',CODE:'الكود غير صحيح أو صلاحيته خلصت.',DENIED:'العملية دي للإدارة بس.',NO_ACCESS:'مش مسموح لك تفتح العمل ده.',NOT_FOUND:'المحتوى ده مش متاح.',MISSING:'نسخة القراءة مش مربوطة بالموقع لسه.',CONFIG:'الموقع لسه تحت الإعداد.',DRIVE_APPROVAL:'إذن إدارة المشاركة على Drive مش مفعّل.',DRIVE_PERMISSION:'ما قدرناش نأكد صلاحيات كل الملفات. راجعها قبل فتح الأكسس.',FILE_TOO_LARGE:'حجم الـPDF أكبر من الحد المتاح هنا.',UNAVAILABLE:'الخدمة مش متاحة دلوقتي. جرّب تاني.',UPDATED:'الملف اتحدّث. افتحه تاني عشان تشوف آخر نسخة.'};
function n(tag,cls,txt){const x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x}
function renderHeaderBrand(){const emblem=n('span','fv-header-emblem');emblem.style.setProperty('--fv-emblem','url('+BOOT_BRAND.icon+')');emblem.setAttribute('aria-hidden','true');const home=$('#homeBtn');home.setAttribute('aria-label','FReScAVeRsE');home.replaceChildren(emblem)}
function S(tag,a={},txt){const x=document.createElementNS(svgNS,tag);for(const k in a)x.setAttribute(k,a[k]);if(txt!=null)x.textContent=txt;return x}
function add(p,...children){p.append(...children.filter(Boolean));return p}
function b(txt,fn,kind='control'){const el=n('button',kind,txt);el.type='button';el.addEventListener('click',fn);return el}
function a11(text){$('#announce').textContent=text}
function shell(cl='shell'){const x=n('section',cl);content.replaceChildren(x);return x}
