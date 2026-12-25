// Run against separate baseline and candidate builds. Only fake API responses are used.
const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const [baseline, candidate] = process.argv.slice(2).map(p => path.resolve(p));
assert(baseline && candidate, 'Usage: node tests/parity.cjs BASELINE_SITE CANDIDATE_SITE');
const ROOT = '/FReScAVeRsE/';
const ORIGIN = 'http://localhost:8518';
const pdf = fs.readFileSync(path.join(__dirname, 'fixtures/sample.pdf'));
const rows = [
 {n:0,xy:[377,779],on:true,open:true,id:'master',title:'الماستر: الكود صفر'},
 {n:1,xy:[440,194],on:true,open:false,id:'hunter',title:'الصياد: أفق الحدث'},
 {n:8,xy:[1110,150],on:false,open:false,id:'unknown',title:'PRIVATE FIXTURE TITLE'}
];
const work = {id:'master',title:rows[0].title,novel:true,manga:[{number:1,title:'الفصل التجريبي'}]};
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.ttf':'font/ttf','.jpg':'image/jpeg','.webmanifest':'application/manifest+json'};
const FIXTURE = {timedGrants:true,readerDeletion:true,readerNames:true,
 googleReaderSignIn:true,allPublishedGrants:true,live:['master'],works:[{id:'master',title:work.title,ready:true}],
 grants:[{email:'qa@example.test',displayName:'قارئ اختبار',active:true,mode:'allowed',duration:'permanent',works:['master']}]};

async function suite(browser, dir, mobile, mockExtension=false) {
 const context=await browser.newContext({...mobile?devices['iPhone 13']: {viewport:{width:1280,height:900}},
  reducedMotion:'reduce',serviceWorkers:'block'});
 const hits=[], failures=[], snapshots=[];
 await context.addInitScript(() => {
  if (new URL(location.href).searchParams.has('qa_session')) {
   const owner = new URL(location.href).searchParams.get('qa_session') !== 'guest';
   sessionStorage.setItem('fv-pages-session-v1-inline-pilot', JSON.stringify({token:(owner?'X':'Y').repeat(43),until:Date.now()+3600000}));
  }
 });
 const webp=fs.readFileSync(path.join(dir,'type-ordinal-1.webp'));
 let denied=false;
 await context.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url());
  if(u.hostname==='script.google.com'&&req.method()==='POST'){
   const {method,payload,token}=JSON.parse(new URLSearchParams(req.postData()).get('body'));
   hits.push(method);
   const owner=token.startsWith('X');
   const reply={
    state:{owner,manage:owner,rows},work,admin:FIXTURE,
    cardArtBatch:[],cardArt:null,
    packedChapterOpen:{title:'الفصل التجريبي',rev:'fixture',sizes:[[45,40],[45,40]],offsets:[0,webp.length,2*webp.length],length:2*webp.length,groups:[[1,1,0,webp.length],[2,2,webp.length,2*webp.length]],cover:webp.toString('base64')},
    packedChapterPart:{base64:webp.toString('base64')},
    pdfInfo:{title:'رواية تجريبية',rev:'fixture',length:pdf.length,transport:'direct'},
    pdfPart:{base64:pdf.subarray(payload.begin,payload.end).toString('base64')},
    readerCheck:{rev:'fixture'},
   };
   const error=method==='admin'&&!owner?'DENIED':denied&&method==='packedChapterOpen'?'REVOKED':undefined;
   if(!error && !Object.hasOwn(reply,method)) failures.push('Unexpected API operation: '+method);
   return route.fulfill({json:error?{ok:false,error}:{ok:true,result:reply[method]??null}});
  }
  if(u.origin!==ORIGIN||!u.pathname.startsWith(ROOT))return route.abort();
  let file=path.join(dir,decodeURIComponent(u.pathname.slice(ROOT.length)));
  if(fs.existsSync(file)&&fs.statSync(file).isDirectory()) file=path.join(file,'index.html');
  if(!fs.existsSync(file))return route.fulfill({status:404,body:'not found'});
  return route.fulfill({body:fs.readFileSync(file),contentType:mime[path.extname(file)]||'application/octet-stream'});
 });
 const page=await context.newPage();
 page.on('pageerror',e=>failures.push(e.message));
 const visit=async r=>page.goto(ORIGIN+ROOT+r,{waitUntil:'domcontentloaded'});
 const snap=async (locator, shot=false)=>{
  await locator.waitFor({state:'visible'});
  await page.evaluate(()=>document.fonts.ready);
  snapshots.push(shot? await locator.screenshot({animations:'disabled'}):await locator.innerText());
 };
 await visit('');
 await snap(page.locator('form').first(),true);
 await visit('?qa_session=owner');
 await page.locator('.journey.is-ready').waitFor({state:'attached'});
 assert.equal(await page.locator('.atlas [aria-label="الماستر: الكود صفر"]').count(),1);
 assert.equal(await page.getByText('PRIVATE FIXTURE TITLE',{exact:true}).count(),0);
 assert.equal(await page.locator('.atlas [aria-label="الصياد: أفق الحدث"]').count(),0);
 const atlas=await page.locator('.atlas svg').evaluate(svg=>{
  const copy=svg.cloneNode(true);
  for(const x of copy.querySelectorAll('[style]'))if(x.style.transform||x.style.opacity)x.removeAttribute('style');
  return Array.from(copy.querySelectorAll('path[d], .name-copy tspan, circle')).map(x=>[x.tagName,x.getAttribute('d'),x.getAttribute('cx'),x.getAttribute('cy'),x.textContent]);
 });
 snapshots.push(atlas);
 if(mockExtension) {
   assert.equal(await page.evaluate(()=>{
    const spec={...PHASE_ONE_ATLAS,title:'خريطة تجريبية مختلفة',root:[90,80],stems:[],desktopLabels:[],phoneLabels:[],shadowRadii:{},emphasisSlot:-1};
    const result=mapDraw([{n:25,xy:[100,120],on:true,open:true,id:'mock',title:'عمل تجريبي'}],'night.webp','day.webp',null,spec);
    return result.getAttribute('aria-label')+' '+result.querySelector('.path').getAttribute('d');
   }),'خريطة تجريبية مختلفة M90 80 L 100 120');
 }
 await visit('library/');
 await snap(page.locator('.library.cover-shelf'));
 assert.equal(await page.locator('.library .tile:disabled').count(),1);
 await page.locator('.library .tile:not(:disabled)').click();
 await page.locator('.workhero').waitFor();
 assert(page.url().endsWith('/phase-one/master/'));
 await page.getByRole('button',{name:'مانجا',exact:true}).click();
 await page.locator('.chapter-grid .chapter').first().click();
 await page.locator('[data-fast-visible="true"][data-fast-ready="true"]').waitFor();
 assert.equal(await page.locator('.manga-page-slot img').count(),2);
 assert(page.url().endsWith('/phase-one/manga/master/01/'));
 await visit('phase-one/novel/master/');
 await page.locator('.fv-novel-sheet canvas').first().waitFor({state:'visible'});
 await page.getByRole('button',{name:'تكبير الصفحة',exact:true}).click();
 assert.equal(await page.locator('[data-total-pages]').getAttribute('data-zoom'),'1.22');
 await page.getByRole('button',{name:'عرض الشاشة',exact:true}).click();
 assert.equal(await page.locator('[data-total-pages]').getAttribute('data-zoom'),'1.00');
 await page.getByRole('button',{name:'احفظ مكاني',exact:true}).click();
 await page.getByText(/اتحفظ مكانك/).waitFor({state:'visible'});
 await page.getByRole('button',{name:'ارجع للعلامة',exact:true}).click();
 const theme=page.locator('.fv-novel-theme');
 const themeBefore=await theme.getAttribute('data-target');
 await theme.click();
 assert.notEqual(await theme.getAttribute('data-target'),themeBefore);
 await visit('admin/');
 await page.getByRole('button',{name:'قارئ اختبار',exact:true}).click();
 assert.equal(await page.locator('select[name="duration"] option').count(),7);
 await page.getByRole('button',{name:'احذف القارئ نهائيًا',exact:true}).click();
 await snap(page.getByRole('dialog'),true);
 await page.getByRole('button',{name:'إلغاء',exact:true}).click();
 assert.equal(await page.getByRole('dialog').count(),0);
 await visit('?qa_session=guest');
 await page.locator('.journey.is-ready').waitFor({state:'attached'});
 assert.equal(await page.locator('[data-route=admin]').isVisible(),false);
 denied=true;
 await visit('phase-one/manga/master/01/');
 await page.locator('form').first().waitFor();
 assert.equal(await page.locator('.manga-page-slot img').count(),0);
 assert.deepEqual(failures,[]);
 await context.close();
 return {snapshots,hits};
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true});
 try{
  for(const mobile of [false,true]){
   const a=await suite(browser,baseline,mobile);
   const b=await suite(browser,candidate,mobile,true);
   assert.deepEqual(b.snapshots,a.snapshots,'Visual/semantic comparison');
   const counts=h=>Object.fromEntries([...new Set(h)].sort().map(k=>[k,h.filter(x=>x===k).length]));
   // Warmup requests can race with navigation. Their timing is not asserted.
   const established=h=>counts(h.filter(k=>!['pdfInfo','cardArt','cardArtBatch'].includes(k)));
   assert.deepEqual(established(b.hits),established(a.hits),'Critical API call counts');
   console.log(mobile?'Mobile viewport (Chromium): pass':'Desktop (Chromium): pass');
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
