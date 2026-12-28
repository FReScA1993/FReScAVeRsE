const PAGES_API='https://script.google.com/macros/s/AKfycbwmN6TKxjNmBi_LHYpJxbm80syF0Hq_U0qYi5tesFszrlVxrkD_kcFdA1aLv8UihStZ/exec',PAGES_OWNER='https://script.google.com/macros/s/AKfycbxeVqKg04p7ijF-FJha68vqVx37640Sw5D_mCAYJnJv3e-U1a7ICaHGydrJcaOo5liy/exec',AUTH_KEY_NAME='fv-pages-session-v1-inline-pilot',OWNER_FLOW='fv-pages-owner-flow-v1';
const base64web=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const newNonce=()=>base64web(crypto.getRandomValues(new Uint8Array(32)));
async function rpc(method,payload={},signal){
 const controller=new AbortController(),cancel=()=>controller.abort();const max=setTimeout(cancel,['grant','savePendingChapterQuality'].includes(method)?75000:['pdfPart','pageMedia','packedChapterOpen','packedChapterPart','highChapterOpen','highChapterPage','highChapterChunk'].includes(method)?42000:17000);
 if(signal?.aborted)cancel();else signal?.addEventListener('abort',cancel,{once:true});
 try{
   const result=await fetch(PAGES_API,{method:'POST',body:new URLSearchParams({action:'pages-rpc',body:JSON.stringify({method,payload,token:session})}),mode:'cors',credentials:'omit',cache:'no-store',redirect:'follow',referrerPolicy:'no-referrer',signal:controller.signal});
   if(!result.ok)throw Error('UNAVAILABLE');const response=await result.json();
   if(!response?.ok)throw Error(response?.error||'UNAVAILABLE');return response.result;
 }catch(e){if(e.name==='AbortError'||e instanceof TypeError)throw Error('UNAVAILABLE');throw e}finally{clearTimeout(max);signal?.removeEventListener('abort',cancel)}
}
