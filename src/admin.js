async function admin(q){
 const x=shell('shell permissions');add(x,display('إدارة الوصول','access'));
 const db=await rpc('admin');if(q!==epoch)return;
 const st=n('p','status'),form=n('form','adminform'),email=field('email','email','reader@example.com');email.dir='ltr';
 const displayName=field('displayName','text','اسم القارئ (اختياري)');displayName.maxLength=80;
 let editing=null;
 const mode=n('select');add(mode,n('option',null,'يشوف بس الأعمال المسموحة'),n('option',null,'يشوف كل العناوين المنشورة'));
 const duration=n('select');duration.name='duration';
 const signIn=n('select');signIn.name='signIn';
 for(const [id,title] of [['otp','بكود على الإيميل'],['google','بحساب جوجل من غير كود']]){const o=n('option',null,title);o.value=id;signIn.append(o);}
 for(const [id,title] of [['permanent','دائم'],...(db.timedGrants===true?[['once','دخول مرة واحدة · ٣ ساعات'],['halfday','١٢ ساعة'],['day','يوم واحد · ٢٤ ساعة'],['week','أسبوع · ٧ أيام'],['month','شهر · ٣٠ يوم'],['custom','مدة مخصصة']]:[])]){const item=n('option',null,title);item.value=id;duration.append(item)}

 const quantity=field('customQuantity','number');quantity.min='1';quantity.step='1';quantity.dir='ltr';
 const unit=n('select');for(const [key,label] of [['hours','ساعات'],['days','أيام']]){const o=n('option',null,label);o.value=key;unit.append(o);}
 const customFields=add(n('div','controls duration-custom'),formLabel('العدد',quantity),formLabel('الوحدة',unit));
 const syncCustom=()=>{const on=duration.value==='custom';customFields.hidden=!on;quantity.disabled=!on;unit.disabled=!on;quantity.max=unit.value==='days'?'365':'8760';};
 duration.addEventListener('change',syncCustom);unit.addEventListener('change',syncCustom);syncCustom();
 mode.options[0].value='allowed';mode.options[1].value='catalog';
 const scope=n('select');scope.name='readingScope';
 for(const [id,title] of [['selected','أعمال محددة'],['all','كل الأعمال المنشورة الحالية والمستقبلية']]){const o=n('option',null,title);o.value=id;scope.append(o);}
 const scopeHelp=n('p','quiet','علّم على الأعمال اللي يقدر يفتحها.');
 const list=n('div','checker');
 const syncScope=()=>{const all=db.allPublishedGrants===true&&scope.value==='all';list.style.display=all?'none':'';for(const input of list.querySelectorAll('input'))input.disabled=all;scopeHelp.textContent=all?'أي عمل جديد هيتفتح للقارئ بعد نشره. الأعمال غير المنشورة تفضل مقفولة.':'علّم على الأعمال اللي يقدر يفتحها.';};
 scope.addEventListener('change',syncScope);
 for(const w of db.works){const input=n('input');input.type='checkbox';input.value=w.id;input.name='works';list.append(add(n('label'),input,n('span',null,w.title)))}
 add(form,db.readerNames===true?formLabel('اسم القارئ',displayName):null,formLabel('إيميل القارئ',email),formLabel('طريقة عرض المكتبة',mode),formLabel('مدة إذن القراءة',duration),db.googleReaderSignIn===true?formLabel('طريقة تسجيل الدخول',signIn):null,customFields,db.allPublishedGrants===true?formLabel('نطاق إذن القراءة',scope):null,scopeHelp,list,submit('احفظ الإذن'));
 syncScope();
 let saving=false;
 async function deleteReader(g){
  if(saving||editing!==g)return;
  saving=true;
  const enabled=[...x.querySelectorAll('button,select,input')].filter(c=>!c.disabled);
  for(const c of enabled)c.disabled=true;
  st.textContent='جاري حذف القارئ وسحب وصوله…';
  try{await rpc('fvDeleteReader',{email:g.email});go('admin',false)}
  catch(e){st.textContent=labels[e.message]||labels.UNAVAILABLE;st.scrollIntoView({block:'nearest'});}
  finally{for(const c of enabled)c.disabled=false;saving=false}
 }
 function confirmReaderDeletion(g){
  if(saving||editing!==g||confirmDelete.open)return;
  deleteIdentity.textContent=g.displayName ? g.displayName+' · '+g.email : g.email;
  confirmDelete.showModal();
  cancelDelete.focus();
 }
 async function save(p){
  if(saving)return;
  saving=true;
  const controls=x.querySelectorAll('button,select,input');
  const enabled=Array.from(controls).filter(c=>!c.disabled);
  for(const control of enabled)control.disabled=true;
  st.textContent='جاري حفظ الوصول في الموقع وDrive…';
  try{
   const sameList=(a,b)=>[...a].sort().join('|')===[...b].sort().join('|');
   const nameOnly=editing&&p.displayName!==undefined&&p.email.trim().toLowerCase()===editing.email&&p.active===editing.active&&p.mode===editing.mode&&p.duration===(editing.duration||(editing.once?'once':'permanent'))&&(p.durationMinutes||0)===(editing.durationMinutes||0)&&(p.allPublished===undefined||p.allPublished===(editing.allPublished===true))&&sameList(p.works,editing.works);
   await (nameOnly?rpc('fvReaderName',{email:p.email,displayName:p.displayName,...(p.signIn?{signIn:p.signIn}:{})}):rpc('grant',p));go('admin',false)
  }
  finally{for(const control of enabled)control.disabled=false;saving=false}
 }
 form.onsubmit=async ev=>{ev.preventDefault();try{await save({email:email.value,mode:mode.value,active:true,duration:duration.value,...(db.readerNames===true?{displayName:displayName.value}:{}),...(db.googleReaderSignIn===true?{signIn:signIn.value}:{}),...(duration.value==='custom'?{durationMinutes:Number(quantity.value)*(unit.value==='days'?1440:60)}:{}),...(db.allPublishedGrants===true?{allPublished:scope.value==='all'}:{}),works:[...list.querySelectorAll('input:checked')].map(a=>a.value)})}catch(e){st.textContent=labels[e.message]||labels.UNAVAILABLE}};
 const readers=n('section','reader-admin-readers'),create=n('section'),publication=n('section');
 const editBox=n('section','panel reader-admin-edit'),editHead=n('h2'),editIdentity=n('p','quiet'),editActions=n('div','controls');
 editBox.hidden=true; editIdentity.dir='ltr';
 const qualityEditor=n('form','adminform'),qualityMax=n('select'),qualitySave=submit('احفظ الجودة'),qualityNote=n('p','quiet','الجودة دي بتتطبق بس على الأعمال المسموح للقارئ يفتحها.'),qualityStatus=n('p','status');
 qualityMax.name='maxQuality';qualityMax.setAttribute('aria-label','جودة السِلسو');qualityStatus.setAttribute('role','status');
 for(const [value,label] of [['1k','من غير جودة إضافية'],['2k','جودة عالية'],['4k','جودة خارقة']]){
  const option=n('option',null,label);option.value=value;qualityMax.append(option);
 }
 const normalizeQuality=value=>['2k','4k'].includes(value)?value:'1k';
 function syncQualityEditor(){
  qualityMax.disabled=saving;qualitySave.disabled=saving||!editing||qualityMax.value===normalizeQuality(editing.maxQuality);
 }
 qualityMax.addEventListener('change',()=>{qualityStatus.textContent='';syncQualityEditor();});
 qualityEditor.onsubmit=async e=>{
  e.preventDefault();const reader=editing,maxQuality=qualityMax.value;
  if(db.qualityGrants!==true||saving||!reader||!['1k','2k','4k'].includes(maxQuality)||maxQuality===normalizeQuality(reader.maxQuality))return;
  saving=true;syncQualityEditor();qualityStatus.textContent='جاري حفظ الجودة…';
  try{
   const out=await rpc('setReaderMaxQuality',{email:reader.email,maxQuality});
   if(q!==epoch||editing!==reader)return;
   if(out?.email!==reader.email||out.maxQuality!==maxQuality)throw Error('CONFLICT');
   reader.maxQuality=out.maxQuality;paintReaderQuality(reader);qualityStatus.textContent='اتحفظت الجودة. صلاحيات الأعمال زي ما هي.';a11(qualityStatus.textContent);
  }catch(e){if(q===epoch&&editing===reader)qualityStatus.textContent=labels[e.message]||labels.UNAVAILABLE}
  finally{saving=false;if(q===epoch&&editing===reader)syncQualityEditor();}
 };
 add(qualityEditor,formLabel('جودة السِلسو',qualityMax),qualityNote,qualitySave,qualityStatus);
 const confirmDelete=n('dialog','reader-delete-dialog');
 const deleteTitle=n('h2',null,'متأكد إنك عايز تحذف القارئ؟');deleteTitle.id='reader-delete-title';
 const deleteIdentity=n('p');deleteIdentity.id='reader-delete-identity';deleteIdentity.dir='auto';
 const deleteWarning=n('p',null,'ده هيسحب وصوله ويمسح سجله نهائيًا من قائمة القرّاء.');deleteWarning.id='reader-delete-warning';
 confirmDelete.setAttribute('aria-labelledby',deleteTitle.id);
 confirmDelete.setAttribute('aria-describedby',deleteIdentity.id+' '+deleteWarning.id);
 const cancelDelete=b('إلغاء',()=>confirmDelete.close());
 const approveDelete=b('حذف نهائي',()=>{const g=editing;confirmDelete.close();if(g)void deleteReader(g);},'control danger');
 add(confirmDelete,deleteTitle,deleteIdentity,deleteWarning,add(n('div','controls'),cancelDelete,approveDelete));
 x.append(confirmDelete,n('style',null,'.reader-delete-dialog{border:1px solid var(--outline);border-radius:8px;padding:clamp(16px,4vw,26px);width:min(94vw,460px);background:#101d2b;color:var(--ink);overflow-wrap:anywhere}.reader-delete-dialog::backdrop{background:#050b13bd}.reader-delete-dialog h2{font-size:clamp(1.25rem,4vw,1.8rem)}.reader-delete-dialog .controls{justify-content:flex-end}'));
 const query=field('readerQuery','search','ابحث بالاسم أو الإيميل');query.autocomplete='off';query.dir='auto';query.setAttribute('aria-label','ابحث بالاسم أو الإيميل');
 const filter=n('select');filter.setAttribute('aria-label','حالة إذن القراءة');
 for(const [key,label] of [['all','الكل'],['active','شغّال'],['expired','منتهي'],['revoked','مسحوب'],['pending','معلّق']]){const option=n('option',null,label);option.value=key;filter.append(option);}
 const grid=n('div','reader-admin-grid'),count=n('p','quiet'),pagination=n('div','controls reader-admin-pager');
 count.setAttribute('role','status');
 const arabicNum=new Intl.NumberFormat('ar-EG');
 const normalize=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').trim();
 const status=g=>g.drivePending?'pending':!g.active?'revoked':g.endsAt&&g.endsAt<=Date.now()?'expired':'active';
 const statusText={active:'شغّال',expired:'منتهي',revoked:'مسحوب',pending:'معلّق'};
 const order=new Intl.Collator('ar',{sensitivity:'base',numeric:true});
 const readerTitles=new WeakMap();
 function paintReaderQuality(g){
   const title=readerTitles.get(g);if(!title)return;
   title.textContent=g.displayName||g.email;
   const level=db.qualityGrants===true?normalizeQuality(g.maxQuality):'1k';
   if(level==='2k'||level==='4k'){
    const badge=n('span','reader-quality-suffix',level==='2k'?'(جودة عالية)':'(جودة خارقة)');badge.dir='rtl';
    title.append(document.createTextNode(' '),badge);
   }
 }
 const dataset=db.grants.slice().sort((a,z)=>order.compare(a.displayName||a.email,z.displayName||z.email)).map(g=>({g,find:normalize((g.displayName||'')+' '+g.email)}));
 let page=0,focusBack;
 const prevPage=b('السابق',()=>{page--;drawReaders();}),nextPage=b('التالي',()=>{page++;drawReaders();});
 function resetEditor(){
   editing=null;form.reset();syncCustom();syncScope();st.textContent='';
 }
 function closeReaderEditor(){
   if(saving)return;
   resetEditor();editBox.hidden=true;
   if(focusBack?.isConnected)focusBack.focus();else query.focus();
 }
 function openReader(g,button){
   if(saving)return;
   resetEditor();editing=g;focusBack=button;
   displayName.value=g.displayName||'';email.value=g.email;mode.value=g.mode;signIn.value=g.signIn==='google'?'google':'otp';
   duration.value=g.duration||(g.once?'once':'permanent');
   if(g.duration==='custom'){unit.value=g.durationMinutes%1440===0?'days':'hours';quantity.value=g.durationMinutes/(unit.value==='days'?1440:60);}
   scope.value=g.allPublished===true?'all':'selected';
   for(const k of list.querySelectorAll('input'))k.checked=g.works.includes(k.value);
   syncCustom();syncScope();
   editHead.textContent='تعديل إذن '+(g.displayName||g.email);editIdentity.textContent=g.email;
   editActions.replaceChildren(b('اقفل التفاصيل',closeReaderEditor));
   if(g.active||g.drivePending)editActions.append(b('اسحب الوصول',async()=>{
    if(saving||editing!==g||!window.confirm('تسحب الوصول من '+(g.displayName||g.email)+'؟\n'+(g.displayName?g.email+'\n':'')+'ده هيقفل وصول القارئ للأعمال.'))return;
    try{await save({email:g.email,mode:g.mode,active:false,duration:g.duration||(g.once?'once':'permanent'),works:g.works});}
    catch(e){st.textContent=labels[e.message]||labels.UNAVAILABLE;st.scrollIntoView({block:'nearest'});}
   },'control danger'));
   if(db.readerDeletion===true)editActions.append(b('احذف القارئ نهائيًا',()=>confirmReaderDeletion(g),'control danger'));
   if(db.qualityGrants===true){qualityMax.value=normalizeQuality(g.maxQuality);qualityStatus.textContent='';syncQualityEditor();}
   editBox.append(editHead,editIdentity,form,...(db.qualityGrants===true?[qualityEditor]:[]),editActions);editBox.hidden=false;
   editHead.tabIndex=-1;editHead.focus();editBox.scrollIntoView({block:'start'});
 }
 function drawReaders(){
   const terms=normalize(query.value).split(/\s+/).filter(Boolean),f=filter.value;
   const matches=dataset.filter(({g,find})=>(f==='all'||status(g)===f)&&terms.every(term=>find.includes(term)));
   const pageSize=20,pages=Math.max(1,Math.ceil(matches.length/pageSize));page=Math.max(0,Math.min(page,pages-1));
   const rows=matches.slice(page*pageSize,(page+1)*pageSize);
   grid.replaceChildren();
   for(const {g} of rows){
     const row=n('div','reader-admin-row'),identity=n('div','reader-admin-identity'),state=status(g);
     const title=b(g.displayName||g.email,()=>openReader(g,title),'reader-admin-name');title.dir=g.displayName?'auto':'ltr';
     readerTitles.set(g,title);paintReaderQuality(g);identity.append(title);
     if(g.displayName){const subtitle=n('small',null,g.email);subtitle.dir='ltr';identity.append(subtitle);}
     const badge=n('span','reader-admin-status',statusText[state]);badge.dataset.state=state;
     const change=b('عدّل',()=>openReader(g,change));change.setAttribute('aria-label','عدّل إذن '+(g.displayName||g.email));
     row.append(identity,badge,change);grid.append(row);
   }
   count.textContent=matches.length?arabicNum.format(matches.length)+' قارئ · صفحة '+arabicNum.format(page+1)+' من '+arabicNum.format(pages):'مفيش قرّاء بالبحث أو الفلتر ده.';
   pagination.hidden=pages===1;prevPage.disabled=page===0;nextPage.disabled=page>=pages-1;
 }
 const refreshReaders=()=>{page=0;drawReaders();};
 query.addEventListener('input',refreshReaders);filter.addEventListener('change',refreshReaders);
 pagination.append(prevPage,nextPage);
 readers.append(editBox,add(n('div','reader-admin-tools'),query,filter),count,grid,pagination);
 const tabs=n('nav','controls reader-admin-tabs');tabs.setAttribute('aria-label','أقسام إدارة الوصول');
 const chapterRelease=n('section'),chapterForm=n('form','adminform'),releaseBook=n('select'),releaseSlot=n('select'),releasePack=field('chapterPack','text','لينك باك القراية على الدرايف'),releaseButton=submit('انشر الفصل'),releaseStatus=n('p','status'),releaseSummary=n('p','quiet');
 const releaseQualityLabel=(text,input,folder)=>{
  const label=formLabel(text,input),help=n('small','quiet fv-release-folder-help','السِلسو ريدر ← فولدر العمل ← ');
  help.id='fv-release-folder-'+folder.toLowerCase().replace('/', '-');help.append(n('bdi',null,folder));input.setAttribute('aria-describedby',help.id);label.append(help);return label;
 };
 const releaseTiers=[
  {mode:'high',label:'جودة عالية',folder:'2K',supported:'supportsHighQuality',bound:'highQuality'},
  {mode:'ultra',label:'جودة خارقة',folder:'4K',supported:'supportsUltraQuality',bound:'ultraQuality'}
 ];
 for(const tier of releaseTiers){
  const input=field(tier.mode+'ChapterPack','text','معرّف الباك على الدرايف'),button=b('اربط '+tier.label,()=>void bindTier(tier));
  input.required=false;input.dir='ltr';input.maxLength=500;
  Object.assign(tier,{input,button,field:releaseQualityLabel(tier.label,input,tier.folder)});
 }
 releasePack.dir='ltr';releasePack.maxLength=500;releasePack.required=true;
 releaseStatus.setAttribute('role','status');
 let releaseWorks=null,releaseLoading=false,chapterWriting=false,pendingQuality=false;
 const pendingMode=b('تجهيز باكات الفصول من غير نشر',()=>{if(chapterWriting||releaseLoading)return;pendingQuality=!pendingQuality;clearQualityFields();releaseWorks=null;syncRelease();void loadChapterReleases();});
 pendingMode.hidden=db.pendingQuality!==true;
 const savePending=b('احفظ الباكات من غير نشر',()=>void stageQuality());
 const releaseLabels={INVALID:'لينك الباك أو رقم الفصل مش صحيح.',NOT_FOUND:'ملقناش الباك في المجلد الخاص بده.',MISSING:'الباك أو الكفر أو بيانات الفصل مش جاهزة. الفصل لسه مخفي.',DENIED:'نشر الفصول متاح للمالك بس.',CONFLICT:'حالة الفصل اتغيّرت. افتح القسم تاني عشان تراجعها.'};
 const pickedBook=()=>releaseWorks?.find(w=>w.id===releaseBook.value);
 const pickedSlot=()=>pickedBook()?.slots?.find(s=>String(s.chapter)===releaseSlot.value);
 function syncRelease(){
  const w=pickedBook(),s=pickedSlot(),locked=pendingQuality||!s||s.state==='live'||chapterWriting;
  releaseBook.disabled=!releaseWorks?.length||chapterWriting;releaseSlot.disabled=!w||chapterWriting;
  releasePack.disabled=locked;releaseButton.disabled=locked||!releasePack.value.trim();
  releasePack.parentElement.hidden=pendingQuality;releaseButton.hidden=pendingQuality;
  pendingMode.setAttribute('aria-pressed',String(pendingQuality));
  pendingMode.textContent=pendingQuality?'ارجع لنشر الفصول':'تجهيز باكات الفصول من غير نشر';
  savePending.hidden=!pendingQuality||!s||s.state==='live';
  savePending.disabled=savePending.hidden||chapterWriting||!releaseTiers.some(t=>w?.[t.supported]===true&&t.input.value.trim());
  for(const tier of releaseTiers){
   const available=!pendingQuality&&w?.[tier.supported]===true&&s?.state==='live';
   const staging=pendingQuality&&!!s&&s.state!=='live'&&w?.[tier.supported]===true;
   tier.field.hidden=!available&&!staging;tier.button.hidden=!available;
   tier.input.disabled=!(available||staging)||chapterWriting;tier.button.disabled=tier.input.disabled||!tier.input.value.trim();
   tier.button.textContent=(s?.[tier.bound]===true?'بدّل باك ':'اربط ')+tier.label;
  }
  releaseSummary.textContent=s?.state==='live'?'الفصل منشور'+(s.title?' · '+s.title:''):s?'الفصل مخفي لحد ما الباك والكفر يتراجعوا ويتنشر.':'';
 }
 function drawReleaseSlots(preferred=''){
  const w=pickedBook();releaseSlot.replaceChildren();
  for(const s of w?.slots||[]){const o=n('option',null,'الفصل '+arabicNum.format(s.chapter)+' · '+(s.state==='live'?'منشور':'مخفي'));o.value=String(s.chapter);releaseSlot.append(o)}
  if(preferred&&Array.from(releaseSlot.options).some(o=>o.value===preferred))releaseSlot.value=preferred;
  else{const first=w?.slots?.find(s=>s.state!=='live');if(first)releaseSlot.value=String(first.chapter)}
  syncRelease();
 }
 async function loadChapterReleases(){
  if(releaseLoading||chapterWriting)return;
  releaseLoading=true;releaseStatus.textContent='بنفحص أماكن الفصول…';syncRelease();
  try{
   const priorBook=releaseBook.value,priorSlot=releaseSlot.value,result=await rpc(pendingQuality?'pendingChapterQuality':'chapterReleases');
   if(q!==epoch)return;
   releaseWorks=Array.isArray(result?.works)?result.works:[];
   releaseBook.replaceChildren();
   for(const w of releaseWorks){const o=n('option',null,w.title);o.value=w.id;releaseBook.append(o)}
   if(releaseWorks.some(w=>w.id===priorBook))releaseBook.value=priorBook;
   drawReleaseSlots(priorSlot);
   releaseStatus.textContent=releaseWorks.length?'':'مفيش أعمال منشورة جاهزة لتجهيز فصول السِلسو.';
  }catch(e){if(q===epoch)releaseStatus.textContent=releaseLabels[e.message]||labels.UNAVAILABLE}
  finally{releaseLoading=false;syncRelease()}
 }
 function clearQualityFields(){releasePack.value='';for(const tier of releaseTiers)tier.input.value='';}
 releaseBook.onchange=()=>{clearQualityFields();releaseStatus.textContent='';drawReleaseSlots()};
 releaseSlot.onchange=()=>{clearQualityFields();releaseStatus.textContent='';syncRelease()};
 releasePack.oninput=syncRelease;
 for(const tier of releaseTiers){
  tier.input.oninput=syncRelease;
  tier.input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(savePending.hidden)void bindTier(tier);else void stageQuality();}});
 }
 async function stageQuality(){
  const w=pickedBook(),s=pickedSlot();
  if(!pendingQuality||chapterWriting||!w||!s||s.state==='live')return;
  const payload={id:w.id,chapter:s.chapter};
  for(const tier of releaseTiers){
   const id=tier.input.value.trim();
   if(w[tier.supported]===true&&id)payload[tier.mode==='ultra'?'reader4kFileId':'reader2kFileId']=id;
  }
  if(Object.keys(payload).length===2)return;
  chapterWriting=true;syncRelease();releaseStatus.textContent='بنراجع الباكات قبل الحفظ…';
  try{
   const out=await rpc('savePendingChapterQuality',payload);
   if(q!==epoch)return;
   if(out?.state!=='staged'||out.id!==w.id||out.chapter!==s.chapter)throw Error('CONFLICT');
   for(const tier of releaseTiers)tier.input.value='';
   releaseStatus.textContent='الباكات اتحفظت. الفصل لسه مخفي.';a11(releaseStatus.textContent);
  }catch(e){if(q===epoch)releaseStatus.textContent=releaseLabels[e.message]||labels.UNAVAILABLE}
  finally{chapterWriting=false;syncRelease()}
 }
 async function bindTier(tier){
  const w=pickedBook(),s=pickedSlot(),pack=tier.input.value.trim();
  if(chapterWriting||!w||w[tier.supported]!==true||s?.state!=='live'||!pack)return;
  chapterWriting=true;syncRelease();releaseStatus.textContent='بنراجع باك '+tier.label+'…';
  try{
   const out=await rpc('bindHighChapter',{id:w.id,chapter:s.chapter,pack,quality:tier.mode});
   if(q!==epoch)return;
   if(out?.state!=='live'||out.id!==w.id||Number(out.chapter)!==s.chapter||out[tier.bound]!==true)throw Error('CONFLICT');
   s[tier.bound]=true;tier.input.value='';releaseStatus.textContent='الباك اتربط. باقي الجودات زي ما هي.';a11(releaseStatus.textContent);
  }catch(e){if(q===epoch)releaseStatus.textContent=e.message==='MISSING'?'الباك أو بياناته مش جاهزين. باقي الجودات ما اتغيرتش.':releaseLabels[e.message]||labels.UNAVAILABLE}
  finally{chapterWriting=false;syncRelease()}
 }
 chapterForm.onsubmit=async e=>{
  e.preventDefault();const w=pickedBook(),s=pickedSlot(),pack=releasePack.value.trim();
  if(pendingQuality||chapterWriting||!w||!s||s.state==='live'||!pack)return;
  chapterWriting=true;syncRelease();releaseStatus.textContent='بنراجع الباك والكفر قبل النشر…';
  try{
   const out=await rpc('publishChapter',{id:w.id,chapter:s.chapter,pack});
   if(q!==epoch)return;
   if(out?.state!=='live'||out.id!==w.id||Number(out.chapter)!==s.chapter)throw Error('CONFLICT');
   Object.assign(s,out);releasePack.value='';drawReleaseSlots(String(s.chapter));
   releaseStatus.textContent='اتنشر الفصل '+arabicNum.format(s.chapter)+'.';a11(releaseStatus.textContent);
  }catch(e){if(q===epoch)releaseStatus.textContent=releaseLabels[e.message]||labels.UNAVAILABLE}
  finally{chapterWriting=false;syncRelease()}
 };
 add(chapterForm,formLabel('العمل',releaseBook),formLabel('الفصل',releaseSlot),releaseSummary,releaseQualityLabel('جودة أقل',releasePack,'1K'),releaseButton,...releaseTiers.flatMap(tier=>[tier.field,tier.button]),savePending,releaseStatus);
 add(chapterRelease,n('h2',null,'نشر فصل سِلسو'),n('p','quiet','اختار العمل والفصل وحط لينك الباك. الكفر بيتربط من مكانه، والفصل مش بيظهر قبل ما يبقى جاهز.'),pendingMode,chapterForm);
 syncRelease();
 const panels=[readers,create,publication,chapterRelease];
 const switches=['القرّاء','إضافة قارئ','نشر الأعمال','نشر فصل سِلسو'].map((label,i)=>b(label,()=>show(i)));
 function show(i){
   if(saving||chapterWriting)return;
   resetEditor();editBox.hidden=true;
   if(i===3)void loadChapterReleases();
   if(i===1)create.append(form);
   panels.forEach((p,j)=>{p.hidden=i!==j;switches[j].classList.toggle('primary',i===j);switches[j].setAttribute('aria-pressed',String(i===j));});
 }
 tabs.append(...switches);
 const pub=n('div','checker');
 for(const w of db.works){
  const i=n('input');i.type='checkbox';i.checked=db.live.includes(w.id);i.disabled=!w.ready;
  i.addEventListener('change',async()=>{const v=i.checked;i.disabled=true;try{await rpc('publish',{id:w.id,on:v});a11(v?'العمل اتنشر':'تم إخفاء العمل')}catch(e){i.checked=!v;st.textContent=labels[e.message]||labels.UNAVAILABLE}finally{i.disabled=false}});
  pub.append(add(n('label'),i,n('span',null,w.title)))
 }
 const bind=n('form','adminform'),book=n('select'),drive=field('drive','text','الملف المعتمد');
 drive.dir='ltr';for(const w of db.works){const o=n('option',null,w.title);o.value=w.id;book.append(o)}
 const bindResult=n('div','status');
 add(bind,formLabel('العمل',book),formLabel('لينك PDF من فولدر الروايات الجاهزة',drive),submit('اربط الرواية'),bindResult);
 bind.onsubmit=async e=>{e.preventDefault();try{await rpc('bindNovel',{id:book.value,file:drive.value});go('admin',false)}catch(e){bindResult.textContent=labels[e.message]||labels.UNAVAILABLE}};
 publication.append(display('نشر الأعمال','publishing','','h2'),n('p','quiet','المعالم الخافتة تفضل في مكانها. العنوان يظهر عند النشر، وفتح العمل حسب إذن القارئ.'),pub,display('ربط رواية','bind','','h2'),bind);
 const adminCss='.reader-admin-tabs{margin:0 0 1rem;gap:.5rem}.reader-admin-tabs .primary{border-color:#69a5dd}.reader-admin-tools{display:grid;grid-template-columns:minmax(0,1fr) minmax(6rem,auto);gap:.55rem}.reader-admin-tools input{width:100%;min-width:0}.reader-admin-grid{border-top:1px solid var(--outline)}.reader-admin-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:.5rem;padding:.52rem .1rem;border-bottom:1px solid var(--outline)}.reader-admin-name{display:block;max-width:100%;padding:.24rem 0;background:none;border:0;text-align:start;overflow-wrap:anywhere;color:var(--ink);font-weight:700;min-height:36px}.reader-admin-identity small{display:block;text-align:right;overflow-wrap:anywhere}.reader-admin-status{padding:.15rem .45rem;border:1px solid var(--outline);color:var(--muted);white-space:nowrap}.reader-admin-status[data-state=active]{color:#9bdac2}.reader-admin-status[data-state=pending]{color:#ffceb0}.reader-admin-edit{margin:0 0 1.1rem;scroll-margin-top:75px}.reader-admin-edit .controls{margin-top:.55rem}.reader-admin-pager{margin-top:.8rem}.reader-admin-row .control{padding:.35rem .7rem}@media(max-width:350px){.reader-admin-row{gap:.35rem}.reader-admin-status{padding:.12rem .24rem}}';
 add(x,n('style',null,adminCss),tabs,st,readers,create,publication,chapterRelease);
 show(0);drawReaders();
}
