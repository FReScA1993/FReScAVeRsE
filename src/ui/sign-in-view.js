function field(name,type='text',ph=''){
 const x=n('input');x.name=name;x.type=type;x.placeholder=ph;x.required=true;return x;
}
function formLabel(txt,i){const x=n('label',null,txt);x.append(i);return x}
function submit(txt){const x=n('button','control primary',txt);x.type='submit';return x}
let fvReadingViewer='';
const FV_READING_VIEWER='fv-reading-viewer-v1';
async function fvReaderGuestScope(email){
 try{const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('FReScAVeRsE reading position:'+email.trim().toLowerCase()));return Array.from(new Uint8Array(h),x=>x.toString(16).padStart(2,'0')).join('')}catch(_){return ''}
}
function finishLogin(d){
     session=d.token;owner=d.owner;
     try{sessionStorage.removeItem(FV_RETURN_KEY)}catch(_){}
     if(location.pathname===FV_LOGIN_PATH)canonicalize(pending);
     sessionDeadline=d.until||Date.now()+(d.owner?4:3)*3600000;
     fvReadingViewer=owner?'owner':'';
     if(!owner)try{
       const old=JSON.parse(localStorage.getItem(FV_READING_VIEWER)||'null'),scope=d.readingScope||(old?.until===sessionDeadline&&old.scope)||'';
       if(/^[0-9a-f]{64}$/.test(scope)){fvReadingViewer=scope;localStorage.setItem(FV_READING_VIEWER,JSON.stringify({scope,until:sessionDeadline}))}
     }catch(_){}
     try{
       const record=JSON.stringify({token:d.token,until:sessionDeadline});
       if(owner){localStorage.removeItem(AUTH_KEY_NAME);sessionStorage.setItem(AUTH_KEY_NAME,record)}
       else{sessionStorage.removeItem(AUTH_KEY_NAME);localStorage.setItem(AUTH_KEY_NAME,record)}
     }catch(_){}
     clearTimeout(sessionTimer);
     sessionTimer=setTimeout(expireSession,Math.max(0,sessionDeadline-Date.now()));
     $('#menuBtn').hidden=false;$('[data-route=admin]').hidden=!owner||d.manage!==true;
     renderHeaderBrand();
     go(pending,false);
     loadFontsLater();
}
function expireSession(){
 if(session&&sessionDeadline>0&&sessionDeadline<=Date.now()){reset();auth('LOGIN')}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)expireSession()});
window.addEventListener('pageshow',expireSession);
function auth(note){
 if(location.pathname!==FV_LOGIN_PATH){
   try{sessionStorage.setItem(FV_RETURN_KEY,requestedView(pending))}catch(_){}
   history.replaceState(history.state,'',FV_LOGIN_PATH);
 }
 if(BOOT_BRAND.lensFull){const prep=()=>primeLens()?.catch(()=>{});if(window.requestIdleCallback)requestIdleCallback(prep,{timeout:650});else setTimeout(prep,100)}
 const x=shell('auth'),box=n('div','form-shell'),f=n('form'),stage=n('div','status',labels[note]||'');
 const gate=n('div','gate');
 const emblem=n('img','gate-emblem');emblem.src=BOOT_BRAND.icon;emblem.alt='';
 const brand=n('img','gate-word');brand.src=BOOT_BRAND.word;brand.alt='FReScAVeRsE';
 const title=n('h1','gate-title');const titleImg=n('img','type-art');titleImg.src=BOOT_BRAND.login;titleImg.alt='';title.append(n('span','sr','باب الدخول'),titleImg);
 const intro=n('p','quiet','ادخل بالإيميل المسموح له.');
 add(x,add(gate,emblem,n('i','gate-horizon'),brand),add(box,title,intro,f,stage));
 const invitation=n('section','invitation-threshold');
 const copy=n('p');add(copy,n('strong',null,'كل حكاية وراها باب.'),n('span',null,'لو حابب تفتحه، البداية رسالة.'));
 const whatsapp=n('a','whatsapp-invite');whatsapp.href='https://wa.me/FReScAVeRsE';whatsapp.target='_blank';whatsapp.rel='noopener noreferrer';
 /* Tabler Icons: brand-whatsapp (outline) — https://tabler.io/icons/icon/brand-whatsapp
MIT License

Copyright (c) 2020-2026 Paweł Kuna

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */
 const bubble=S('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',class:'icon-tabler-brand-whatsapp'});
 bubble.append(S('path',{stroke:'none',d:'M0 0h24v24H0z',fill:'none'}),S('path',{d:'M3 21l1.65 -3.8a9 9 0 1 1 3.4 2.9l-5.05 .9'}),S('path',{d:'M9 10a.5 .5 0 0 0 1 0v-1a.5 .5 0 0 0 -1 0v1a5 5 0 0 0 5 5h1a.5 .5 0 0 0 0 -1h-1a.5 .5 0 0 0 0 1'}));
 add(whatsapp,bubble,n('span',null,'كلّمنا على واتساب'));add(box,add(invitation,copy,whatsapp));
 renderHeaderBrand();
 for(const rel of ['icon','apple-touch-icon'])if(!document.querySelector('link[rel="'+rel+'"]')){const l=n('link');l.rel=rel;l.href=BOOT_BRAND.install;document.head.append(l)}

 let email='',step=0;
 function draw(){
  f.replaceChildren();const inp=field(step?'code':'email',step?'text':'email',step?'٦ أرقام':'name@example.com');inp.dir='ltr';inp.autocomplete=step?'one-time-code':'email';if(step){inp.inputMode='numeric';inp.maxLength=6}else inp.required=false;
  const send=submit('ادخل'); box.dataset.step=String(step);intro.textContent=step?'اكتب الكود اللي وصلك على الإيميل.':'ادخل بالإيميل المسموح له.';
  add(f,formLabel(step?'كود الدخول':'الإيميل',inp),send,step?b('غيّر الإيميل',()=>{step=0;stage.textContent='';draw()},'back'):null);
  const classified=step?null:emailRouteLookup(inp,send,stage);
  f.onsubmit=async ev=>{
   ev.preventDefault();if(send.disabled)return;
   if(!step&&!inp.validity.valid){inp.reportValidity();return}
   const cached=step?null:classified.cached();
   let reserved=null;
   if(!step&&!cached)try{reserved=window.open('about:blank','_blank','popup,width=500,height=650')}catch(_){}
   send.disabled=true;inp.readOnly=true;stage.textContent='';
   try{
    if(!step){
     email=inp.value.trim();
     const selected=email?(cached||await classified.load()):await newGoogleOwnerFlow();
     if(selected.readerGoogle){if(reserved&&!reserved.closed)reserved.close();reserved=null;stage.textContent='جاري تأكيد الحساب مع جوجل…';await beginGoogleReader(selected);return;}
     if(selected.google){
       const next=authenticateGooglePopup(selected,reserved);
       stage.textContent='جاري تأكيد الحساب مع جوجل…';
       const identity=await next;
       finishLogin(identity);return;
     }
     if(reserved&&!reserved.closed)reserved.close();reserved=null;
     await rpc('requestCode',{email});step=1;stage.textContent='لو الإيميل مسموح له، هيوصل الكود. بص في الرسائل غير المرغوب فيها كمان.';draw();
    }else{
     const d=await rpc('verifyCode',{email,code:inp.value.replace(/[٠-٩]/g,ch=>'٠١٢٣٤٥٦٧٨٩'.indexOf(ch)).trim()});
     finishLogin({...d,readingScope:await fvReaderGuestScope(email)});
    }
   }catch(e){stage.textContent=e.message==='POPUP_BLOCKED'?'اسمح بفتح نافذة تسجيل الدخول من المتصفح وحاول تاني.':!step&&!email&&e.message==='LOGIN'?'الدخول من غير إيميل لحساب المالك فقط. لو إنت ضيف، اكتب إيميلك.':labels[e.message]||labels.UNAVAILABLE}
   finally{try{if(reserved&&!reserved.closed)reserved.close()}catch(_){}inp.readOnly=false;send.disabled=false}
  }
 }
 draw();
}
