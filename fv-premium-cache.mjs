// Encrypted, per-open reader storage. No persistent key or cross-tab reuse.
const PREFIX='fv-silso-temp-v1-';
const LIFETIME=3*60*60*1000;
export async function openPremiumCache(signal){
 if(!globalThis.indexedDB||!globalThis.crypto?.subtle||signal.aborted)throw Error('PREMIUM_STORAGE');
 const id=PREFIX+Date.now()+'-'+crypto.randomUUID();
 let key;try{key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);}catch(_){throw Error('PREMIUM_STORAGE');}
 if(signal.aborted)throw new DOMException('Aborted','AbortError');
 const by=()=>{if(signal.aborted||closed||Date.now()-start>LIFETIME)throw Error('PREMIUM_STORAGE');};
 const start=Date.now();
 let active=0,closed=false,db,timeout;
 const drop=()=>{try{indexedDB.deleteDatabase(id)}catch(_){}};
 function close(){if(closed)return;closed=true;clearTimeout(timeout);signal.removeEventListener('abort',close);globalThis.removeEventListener('pagehide',close);key=null;db?.close();drop();}
 signal.addEventListener('abort',close,{once:true});
 globalThis.addEventListener('pagehide',close,{once:true});
 try{
  db=await new Promise((resolve,reject)=>{
   const r=indexedDB.open(id,1);
   r.onupgradeneeded=()=>{if(closed){r.transaction.abort();return;}r.result.createObjectStore('pages');};
   r.onerror=r.onblocked=()=>reject(Error('PREMIUM_STORAGE'));
   r.onsuccess=()=>{if(closed){r.result.close();drop();reject(Error('PREMIUM_STORAGE'));}else resolve(r.result);};
  });
  by();
 }catch(e){close();throw e;}
 // Clear encrypted debris from crashed tabs only after the maximum session life.
 if(indexedDB.databases)void indexedDB.databases().then(list=>{
  for(const row of list){const t=Number(row.name?.slice(PREFIX.length).split('-')[0]);if(row.name?.startsWith(PREFIX)&&Number.isSafeInteger(t)&&Date.now()-t>LIFETIME)indexedDB.deleteDatabase(row.name);}
 }).catch(()=>{});
 timeout=setTimeout(close,LIFETIME);
 const transact=(mode,fn)=>new Promise((resolve,reject)=>{
  by();const tx=db.transaction('pages',mode),s=tx.objectStore('pages'),r=fn(s);
  tx.oncomplete=()=>{try{by();resolve(r.result)}catch(e){reject(e)}};
  tx.onerror=tx.onabort=()=>reject(Error('PREMIUM_STORAGE'));
 });
 return {
  async put(i,bytes){by();if(!(bytes instanceof Uint8Array)||active+bytes.byteLength>768*1024*1024)throw Error('PREMIUM_STORAGE');
   const iv=crypto.getRandomValues(new Uint8Array(12));let data;
   try{data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes);}catch(_){throw Error('PREMIUM_STORAGE');}by();
   await transact('readwrite',s=>s.add({data,iv},i));active+=bytes.byteLength;},
  async get(i){const r=await transact('readonly',s=>s.get(i));if(!r)throw Error('PREMIUM_STORAGE');
   let b;try{b=await crypto.subtle.decrypt({name:'AES-GCM',iv:r.iv},key,r.data);}catch(_){throw Error('PREMIUM_STORAGE');}by();return b;},
  close
 };
}
