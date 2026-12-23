const tag='fv-gateway-v1';
const trustedOrigin=origin=>{
 try{
  const u=new URL(origin);
  return u.protocol==='https:'&&!u.port&&(u.hostname==='script.google.com'||u.hostname==='script.googleusercontent.com'||u.hostname.endsWith('.script.googleusercontent.com')||u.hostname.endsWith('-script.googleusercontent.com'));
 }catch{return false}
};
function frameContains(frame,source){
 if(!source)return false;
 try{for(let i=0;i<5&&source;i++){if(source===frame.contentWindow)return true;const parent=source.parent;if(parent===source||parent===window)return false;source=parent}}catch{}
 return false
}
export function connectGateway(url,{timeout=9000}={}){
 const dest=new URL(url);
 if(dest.origin!=='https://script.google.com'||!/^\/macros\/s\/[\w-]+\/exec$/.test(dest.pathname))throw Error('CONFIG');
 return new Promise((resolve,reject)=>{
  const frame=document.createElement('iframe');
  frame.hidden=true;frame.referrerPolicy='no-referrer';frame.title='بوابة الاتصال';
  const ch=new MessageChannel(),pending=new Map();
  let count=0,connected=false,bound=false;
  function close(){
   clearTimeout(wait);removeEventListener('message',onHello);frame.remove();ch.port1.close();
   for(const {bad,timer} of pending.values()){clearTimeout(timer);bad(Error('UNAVAILABLE'))}pending.clear();
  }
  const wait=setTimeout(()=>{close();reject(Error('UNAVAILABLE'))},timeout);
  function onHello(event){
   if(bound||!trustedOrigin(event.origin)||!frameContains(frame,event.source)||event.data?.tag!==tag||event.data?.type!=='ready')return;
   bound=true;event.source.postMessage({tag,type:'connect'},event.origin,[ch.port2]);
  }
  ch.port1.onmessage=({data:d})=>{
   if(!connected&&d?.connected===true){
    connected=true;clearTimeout(wait);removeEventListener('message',onHello);
    resolve({
     close,
     call(method,payload,token=''){
      return new Promise((good,bad)=>{
       const id=++count;
       const timer=setTimeout(()=>{pending.delete(id);bad(Error('UNAVAILABLE'))},20000);
       pending.set(id,{good,bad,timer});ch.port1.postMessage({id,method,payload,token});
      });
     }
    });return;
   }
   const p=pending.get(d?.id);if(!p)return;
   clearTimeout(p.timer);pending.delete(d.id);
   if(d.result?.ok)p.good(d.result.result);else p.bad(Error(d.result?.error||'UNAVAILABLE'));
  };
  addEventListener('message',onHello);frame.src=dest.href;document.body.append(frame);
 });
}
