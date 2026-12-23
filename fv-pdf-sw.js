'use strict';
// No PDF content or session is put into persistent worker storage.
const documents=new Map();
const scope=new URL(self.registration.scope);
const endpoint='https://script.google.com/macros/s/AKfycbwmN6TKxjNmBi_LHYpJxbm80syF0Hq_U0qYi5tesFszrlVxrkD_kcFdA1aLv8UihStZ/exec';
const chunkSize=1048576;
const keyShape=/^[A-Za-z0-9_-]{43}$/;
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{
 const m=e.data,port=e.ports[0],client=e.source;
 if(!m||!port||!client?.url||!keyShape.test(m.key||''))return;
 const origin=new URL(client.url);
 if(origin.origin!==scope.origin||!origin.pathname.startsWith(scope.pathname))return;
 if(m.type==='fv-close'){
  if(documents.get(m.key)?.client===client.id)documents.delete(m.key);
  port.postMessage(true);return;
 }
 if(m.type!=='fv-open')return;
 const d=m.doc,p=d?.p;
 if(!p||!keyShape.test(d.token||'')||!Number.isSafeInteger(d.length)||d.length<6||d.length>550000000||!Number.isSafeInteger(d.until)||d.until<=Date.now()||d.until>Date.now()+4*3600000||!/^\d+:\d+$/.test(d.rev||'')||!/^[a-z0-9]+$/.test(p.id||'')||!['manga','novel'].includes(p.kind)||p.kind==='manga'&&(!Number.isInteger(p.chapter)||p.chapter<1||p.chapter>999)){port.postMessage(false);return;}
 for(const [k,v] of documents)if(v.until<=Date.now()||v.client===client.id)documents.delete(k);
 if(documents.size>=20){port.postMessage(false);return;}
 documents.set(m.key,{client:client.id,token:d.token,length:d.length,until:d.until,rev:d.rev,p});
 port.postMessage(true);
});
function limits(range,total){
 if(!range)return [0,total,false];
 const m=/^bytes=(\d*)-(\d*)$/.exec(range);
 if(!m||!m[1]&&!m[2])return null;
 if(!m[1]){const n=Number(m[2]);return Number.isSafeInteger(n)&&n>0?[Math.max(total-n,0),total,true]:null;}
 const start=Number(m[1]),last=m[2]?Number(m[2]):total-1;
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(last)||start>=total||last<start)return null;
 return [start,Math.min(total-1,last)+1,true];
}
function error(status,headers={}){return new Response(null,{status,headers:{...headers,'Cache-Control':'private, no-store'}})}
async function part(d,a,b,signal){
 const payload={...d.p,rev:d.rev,begin:a,end:b};
 const r=await fetch(endpoint,{method:'POST',body:new URLSearchParams({action:'pages-rpc',body:JSON.stringify({method:'pdfPart',payload,token:d.token})}),mode:'cors',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal});
 if(!r.ok)throw Error('BAD');
 const data=await r.json();if(!data.ok)throw Error(data.error||'BAD');
 const raw=atob(data.result.base64);if(raw.length!==b-a)throw Error('BAD');
 return Uint8Array.from(raw,c=>c.charCodeAt(0));
}
async function openDoc(request,key){
 const d=documents.get(key);
 if(!d||d.until<=Date.now()||!await self.clients.get(d.client))return error(404);
 const range=limits(request.headers.get('range'),d.length);
 if(!range)return error(416,{'Content-Range':'bytes */'+d.length});
 const [begin,end,partial]=range;
 const headers={'Content-Type':'application/pdf','Content-Length':String(end-begin),'Accept-Ranges':'bytes','Content-Disposition':'inline','Pragma':'no-cache','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
 if(partial)headers['Content-Range']='bytes '+begin+'-'+(end-1)+'/'+d.length;
 const opt={status:partial?206:200,headers};
 if(request.method==='HEAD')return new Response(null,opt);
 const controller=new AbortController();
 const cancel=()=>controller.abort();
 request.signal?.addEventListener('abort',cancel,{once:true});
 let offset=begin,first;
 const stop=()=>{request.signal?.removeEventListener('abort',cancel);cancel()};
 try{
  const next=Math.min(offset+chunkSize,end);
  first=await part(d,offset,next,controller.signal);offset=next;
 }catch(e){stop();return error(['REVOKED','LOGIN','NO_ACCESS'].includes(e.message)?403:502);}
 const stream=new ReadableStream({
  async pull(buf){
   try{
    if(d.until<=Date.now()||documents.get(key)!==d){buf.error(Error('expired'));stop();return;}
    if(first){buf.enqueue(first);first=null;return;}
    if(offset>=end){buf.close();stop();return;}
    const next=Math.min(offset+chunkSize,end);
    const block=await part(d,offset,next,controller.signal);
    buf.enqueue(block);offset=next;
   }catch(e){buf.error(e);stop();}
  },
  cancel:stop
 });
 return new Response(stream,opt);
}
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),prefix=scope.pathname+'__fv_pdf/';
 if(u.origin!==scope.origin||!u.pathname.startsWith(prefix))return;
 const m=/^([A-Za-z0-9_-]{43})\.pdf$/.exec(u.pathname.slice(prefix.length));
 if(!m||u.search||!['GET','HEAD'].includes(e.request.method)){e.respondWith(error(404));return;}
 e.respondWith(openDoc(e.request,m[1]));
});
