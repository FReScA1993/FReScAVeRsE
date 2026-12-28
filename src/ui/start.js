function requestedView(v){
 if(typeof v!=='string')return 'home';
 if(v==='home'||['library','about','admin'].includes(v))return v;
 const m=/^work\/([a-z][a-z0-9-]{1,47})(?:\/(novel|manga)(?:\/([0-9]{1,3}))?)?$/.exec(v);
 if(!m||FV_RESERVED.has(m[1])||(m[3]&&(m[2]!=='manga'||Number(m[3])===0)))return 'home';
 return 'work/'+m[1]+(m[2]?'/'+m[2]:'')+(m[3]?'/'+Number(m[3]):'');
}
function phaseFor(id){
 const p=window.FV_ROUTE_PHASES?.[id];
 return typeof p==='string'&&/^phase-[a-z0-9-]{1,30}$/.test(p)?p:'phase-one';
}
function routePath(view){
 const r=requestedView(view);
 if(r==='home')return FV_ROOT_PATH;
 if(r==='about')return FV_ROOT_PATH+'about-us/';
 const parts=r.split('/');
 if(parts[0]!=='work')return FV_ROOT_PATH+r+'/';
 const [,id,kind,part]=parts,phase=phaseFor(id);
 return FV_ROOT_PATH+phase+'/'+(kind?kind+'/':'')+id+'/'+(part?part.padStart(2,'0')+'/':'');
}
function routeFromUrl(url){
 const legacy=url.searchParams.get('view');
 if(legacy!==null)return requestedView(legacy);
 if(url.pathname===FV_LOGIN_PATH||url.pathname===FV_LOGIN_PATH+'index.html'){
   try{return requestedView(sessionStorage.getItem(FV_RETURN_KEY))}catch(_){return 'home'}
 }
 if(!url.pathname.startsWith(FV_ROOT_PATH))return 'home';
 const clean=url.pathname.slice(FV_ROOT_PATH.length).replace(/(?:^|\/)index\.html$/,'').replace(/\/$/,'');
 if(clean==='about-us')return 'about';
 if(FV_RESERVED.has(clean)||!clean)return requestedView(clean);
 const segments=clean.split('/');
 if(/^phase-[a-z0-9-]{1,30}$/.test(segments[0])){
   const [phase,first,second,third]=segments,typed=first==='novel'||first==='manga';
   const id=typed?second:first,kind=typed?first:null;
   if(!id||phaseFor(id)!==phase||segments.length>(typed?4:2))return 'home';
   return requestedView('work/'+id+(kind?'/'+kind:'')+(third?'/'+third:''));
 }
 return requestedView('work/'+clean);
}
function silsoQualityMode(view,mode){
 return /^work\/[^/]+\/manga\/\d+$/.test(view)&&['high','ultra'].includes(mode)?mode:'';
}
function silsoQualityFromUrl(view,source=new URL(location.href)){
 return silsoQualityMode(view,source.searchParams.get('quality'));
}
function canonicalize(view,source=new URL(location.href)){
 const quality=silsoQualityFromUrl(view,source);
 const target=routePath(view)+(quality?'?quality='+quality:'')+source.hash;
 if(location.pathname+location.search+location.hash!==target)history.replaceState(history.state,'',target);
}
function fromLocation(v){go(requestedView(v),false)}
const fvImageActions='.workhero img,.cover-face,.manga-page-slot img,.fv-novel-sheet canvas';
for(const event of ['contextmenu','dragstart'])document.addEventListener(event,e=>{
 if(e.target instanceof Element&&e.target.closest(fvImageActions))e.preventDefault();
});
startPages();
window.addEventListener('popstate',()=>{
 const source=new URL(location.href),next=routeFromUrl(source);
 if(source.pathname!==FV_LOGIN_PATH)canonicalize(next,source);
 fromLocation(next);
});

