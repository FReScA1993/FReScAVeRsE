async function newGoogleOwnerFlow(){
 const state=newNonce(),verifier=newNonce();
 const challenge=base64web(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
 return {state,verifier,challenge,google:true};
}
function emailRouteLookup(inp,send,stage){
 let last='',result=null,pending=null,controller,debounce;
 const normalized=()=>inp.value.trim().toLowerCase();
 const valid=()=>inp.validity.valid&&!!normalized();
 function edit(){
  const email=normalized();
  send.disabled=!!email&&!valid();if(email===last)return;
  last=email;result=null;pending=null;clearTimeout(debounce);controller?.abort();
  if(valid())debounce=setTimeout(()=>load().catch(()=>{}),180);
 }
 function load(){
  clearTimeout(debounce);
  const email=normalized();if(!valid())return Promise.reject(Error('INVALID'));
  if(result?.email===email)return Promise.resolve(result);
  if(pending?.email===email)return pending.promise;
  controller?.abort();const ac=new AbortController();controller=ac;
  let job;job=(async()=>{
   const answer=await rpc('fvLoginKind',{email},ac.signal);
   if(typeof answer?.google!=='boolean'||email!==normalized()||!inp.isConnected)throw Error('UNAVAILABLE');
   let flow={email,google:answer.google,readerGoogle:answer.readerGoogle===true};
   if(answer.google||flow.readerGoogle){
    const ownerFlow=await newGoogleOwnerFlow();
    if(ac.signal.aborted||email!==normalized()||!inp.isConnected)throw Error('UNAVAILABLE');
    flow={...ownerFlow,...flow};
   }
   result=flow;return flow;
  })().finally(()=>{if(pending?.promise===job)pending=null});
  pending={email,promise:job};return job;
 }
 for(const event of ['input','change','focus'])inp.addEventListener(event,()=>{if(event==='input')stage.textContent='';edit()});
 edit();
 return {cached:()=>result?.email===normalized()?result:null,load};
}
function authenticateGooglePopup(flow,reserved){
 const url=new URL(PAGES_OWNER);
 for(const [k,v] of Object.entries({action:'owner-popup',state:flow.state,challenge:flow.challenge}))url.searchParams.set(k,v);
 return new Promise((ok,fail)=>{
  let popup,timer,watcher,done=false,busy=false;
  const controller=new AbortController(),shape=/^[A-Za-z0-9_-]{43}$/;
  function finish(value,error){
    if(done)return;done=true;clearTimeout(timer);clearInterval(watcher);controller.abort();window.removeEventListener('message',receive);
    try{popup?.close()}catch(_){}
    if(error)fail(error);else ok(value);
  }
  async function receive(ev){
    if(done||busy||!popup||!ev.source)return;
    const d=ev.data;
    if(!d||typeof d!=='object'||d.type!=='fv-owner-ticket-v1'||d.state!==flow.state||typeof d.ticket!=='string'||!shape.test(d.ticket))return;
    const fromAppsScript=/^https:\/\/(?:script\.google\.com|(?:[a-z0-9-]+-)?script\.googleusercontent\.com)$/.test(ev.origin);
    let fromPopup=false;
    try{fromPopup=ev.source===popup||ev.source.top===popup}catch(_){}
    if(!fromAppsScript||!fromPopup)return;
    busy=true;
    try{
      const identity=await rpc('ownerExchange',{ticket:d.ticket,state:flow.state,verifier:flow.verifier},controller.signal);
      if(identity?.owner!==true||typeof identity.token!=='string'||!shape.test(identity.token))throw Error('LOGIN');
      finish(identity);
    }catch(e){finish(null,e)}
  }
  window.addEventListener('message',receive);
  try{if(reserved&&!reserved.closed){popup=reserved;popup.location.replace(url.href)}else popup=window.open(url.href,'_blank','popup,width=500,height=650')}catch(_){}
  if(!popup){finish(null,Error('POPUP_BLOCKED'));return}
  watcher=setInterval(()=>{try{if(!busy&&popup.closed)finish(null,Error('LOGIN'))}catch(_){}},350);
  timer=setTimeout(()=>finish(null,Error('LOGIN')),30000);
 });
}
const READER_GOOGLE_FLOW='fv-reader-google-flow-v1';
async function beginGoogleReader(flow){
 const response=await rpc('fvGuestBegin',{email:flow.email,state:flow.state,challenge:flow.challenge});
 const u=new URL(response.url);
 if(u.origin!=='https://accounts.google.com'||u.pathname!=='/o/oauth2/v2/auth'||u.searchParams.get('state')!==flow.state||u.searchParams.get('redirect_uri')!==FV_SITE_BASE.href)throw Error('LOGIN');
 sessionStorage.setItem(READER_GOOGLE_FLOW,JSON.stringify({email:flow.email,state:flow.state,verifier:flow.verifier,until:Date.now()+300000,route:pending}));
 location.assign(u.href);
}
async function completeGoogleReader(source){
 const state=source.searchParams.get('state'),code=source.searchParams.get('code');
 if(!state||(!source.searchParams.has('code')&&!source.searchParams.has('error')))return false;
 for(const k of ['state','code','error','error_description','scope','authuser','prompt','hd','iss'])source.searchParams.delete(k);
 history.replaceState(history.state,'',source.href);
 try{
  const request=JSON.parse(sessionStorage.getItem(READER_GOOGLE_FLOW)||'null');sessionStorage.removeItem(READER_GOOGLE_FLOW);
  if(!code||!request||request.state!==state||request.until<Date.now())throw Error('LOGIN');
  const d=await rpc('fvGuestFinish',{state,code,verifier:request.verifier});
  if(d.owner!==false||typeof d.token!=='string')throw Error('LOGIN');
  pending=requestedView(request.route);canonicalize(pending);
  finishLogin({...d,readingScope:await fvReaderGuestScope(request.email)});
 }catch(_){auth('LOGIN')}
 return true;
}
let fvColdPacked=null;
async function startPages(){
 const source=new URL(location.href);if(await completeGoogleReader(source))return;const ticket=source.searchParams.get('fvowner'),state=source.searchParams.get('fvstate');
 pending=routeFromUrl(source);
 if(source.pathname!==FV_LOGIN_PATH)canonicalize(pending,source);
 if(ticket||state){
  try{
   const request=JSON.parse(sessionStorage.getItem(OWNER_FLOW)||'null');sessionStorage.removeItem(OWNER_FLOW);
   if(!ticket||!state||!request||request.state!==state||request.until<Date.now())throw Error('LOGIN');
   const identity=await rpc('ownerExchange',{ticket,state,verifier:request.verifier});
   if(!identity?.owner)throw Error('LOGIN');
   pending=requestedView(request.route);canonicalize(pending);finishLogin(identity);return;
  }catch(e){auth(e.message);return}
 }
 try{
   const record=JSON.parse(sessionStorage.getItem(AUTH_KEY_NAME)||localStorage.getItem(AUTH_KEY_NAME)||'null');
   if(record&&!(record.until>Date.now()))reset();
   if(record?.until>Date.now()&&/^[A-Za-z0-9_-]{43}$/.test(record.token)){
     session=record.token;
     const opening=/^work\/([a-z][a-z0-9-]{1,47})\/manga\/(\d+)$/.exec(pending);
     const id=opening?.[1],chapter=Number(opening?.[2]||0);
     if(usesPackedManga(id,chapter)&&!silsoQualityFromUrl(pending,source)){
      const ctl=new AbortController(), p={kind:'manga',id,chapter};
      const result=rpc('packedChapterOpen',p,ctl.signal);
      result.catch(()=>{});fvColdPacked={id,chapter,ctl,result};
     }
     const fresh=await rpc('state');
     finishLogin({token:record.token,owner:fresh.owner,manage:fresh.manage,until:record.until});return;
   }
 }catch(e){if(['LOGIN','REVOKED'].includes(e.message)){reset();auth(e.message);return};session='';auth(e.message);return}
 fromLocation(pending);
}
