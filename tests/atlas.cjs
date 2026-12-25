const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const repo = path.resolve(__dirname, '..');
const base = path.resolve(process.argv[2] || '');
const load = p=>fs.readFileSync(path.join(repo,p),'utf8');
const originalHtml=fs.readFileSync(path.join(base,'index.html'),'utf8');
const original=originalHtml.slice(originalHtml.indexOf('function mapDraw('),originalHtml.indexOf('function mapSteps('));
assert(original.startsWith('function mapDraw('));

class Element {
 constructor(tag,a={},text=''){this.tag=tag;this.a=a;this.text=text;this.children=[];this.events={}}
 append(...xs){this.children.push(...xs)}
 prepend(...xs){this.children.unshift(...xs)}
 setAttribute(k,v){this.a[k]=v}
 addEventListener(k,fn){this.events[k]=fn}
}
function harness(code){
 const opened=[];
 const context=vm.createContext({
  n:(tag,cls)=>new Element(tag,{class:cls}),S:(...args)=>new Element(...args),
  add:(parent,...children)=>{parent.append(...children);return parent},
  go:route=>opened.push(route),
  BOOT_BRAND:{mapTitles:{master:{src:'label.webp',ratio:2}}}
 });
 vm.runInContext(code,context);
 return {context, draw:(...args)=>context.mapDraw(...args),opened};
}
const before=harness(original);
const after=harness(load('src/ui/phase-one-atlas.js')+'\n'+load('src/ui/atlas-renderer.js'));
const slots=['master','hunter','ghoul','mahwoos','qa-a','qa-b','qa-c','qa-d','qa-e','qa-f'];
const rows=slots.map((id,n)=>({id,n,xy:[100+n*100,150+n*50],on:n<5,open:n<3,title:'عمل '+n+': اسم فرعي'}));
const plain=value=>JSON.parse(JSON.stringify(value));
const descend=(node,match)=>[...(match(node)?[node]:[]),...node.children.flatMap(x=>descend(x,match))];
for (const art of [null,'phase.webp']) {
 const x=before.draw(rows,'night.webp','day.webp',art);
 const y=after.draw(rows,'night.webp','day.webp',art);
 assert.deepEqual(plain(y),plain(x));
 const actions=descend(y,el=>el.a.role==='link');
 assert.equal(actions.length,rows.filter(r=>r.open).length);
 actions[0].events.click();
 assert(after.opened.at(-1)==='work/master');
 assert(!JSON.stringify(y).includes('عمل 9'));
}
const layout=vm.runInContext("({...PHASE_ONE_ATLAS,title:'اختبار',root:[90,80],stems:[],desktopLabels:[],phoneLabels:[],shadowRadii:{},emphasisSlot:-1})",after.context);
const custom=after.draw([{n:25,xy:[100,120],on:true,open:true,id:'mock-work',title:'عمل تجريبي'}],'night.webp','day.webp',null,layout,id=>after.opened.push(id));
assert.equal(custom.a['aria-label'],'اختبار');
assert.equal(descend(custom,x=>x.a.class==='path')[0].a.d,'M90 80 L 100 120');
descend(custom,x=>x.a.role==='link')[0].events.click();
assert.equal(after.opened.at(-1),'mock-work');

vm.runInContext(load('src/ui/reader-catalog.js'),after.context);
for(const id of slots)for(let chapter=0;chapter<=14;chapter++){
 assert.equal(after.context.usesPackedManga(id,chapter),id==='master'&&chapter>0&&chapter<=12);
}
for(const id of slots)assert.equal(after.context.usesCanvasNovel(id),slots.slice(0,4).includes(id));
console.log('PASS: Phase One SVG tree matches the original for all ten slots, with/without title art; alternate layout and reader policies verified.');
