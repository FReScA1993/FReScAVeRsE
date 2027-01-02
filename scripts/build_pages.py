import json, re
from pathlib import Path
from shutil import copyfile
root = Path('_site'); root.mkdir()
required = {'index.html','frescaverse.webmanifest','app-192.png','app-512.png','lens.webp','lens-hd.webp','master-code-zero-dark.webp','fv-pdf-sw.js','fv-manga-webp.mjs','fv-premium-cache.mjs'}
files = required | {'fv-pdf.min.mjs','fv-pdf.worker.min.mjs','fv-pdf-LICENSE.txt','LICENSE-Montserrat.txt','FReScAVeRsE-icon-original.png','FReScAVeRsE-wordmark-original.png','Hunter-logo.png','Mahwoos-logo.png','Master-logo.png','atlas-full.webp','atlas-night.webp','english.ttf','ghoul.webp','hunter.jpg','mahwoos.jpg','master.webp'}
types=['access','bind','chapters','lens-lead','lens-sub','lens','library','login','phase','publishing','readers','work-ghoul','work-hunter','work-mahwoos','work-master',*[f'ch-{n}' for n in range(1,13)]]
files.update(f'type-{name}.png' for name in types)
files.update(f'type-ordinal-{n}.webp' for n in range(1,1000))
files.update(f'type-title-{n}.webp' for n in range(1,1000))
for name in sorted(files):
    p=Path(name)
    if p.is_file() and not p.is_symlink(): copyfile(p,root/name)
    elif name in required: raise SystemExit('Missing public asset: '+name)
routes={'library','about-us','about','admin','login'}
registry=json.loads(Path('routes.json').read_text(encoding='utf-8'))
assert isinstance(registry,dict) and 1<=len(registry)<=120
if not all(re.fullmatch(r'phase-[a-z0-9-]{1,30}',phase) for phase in registry): registry={'phase-one':registry}
phases={}
for phase,works in registry.items():
    assert re.fullmatch(r'phase-[a-z0-9-]{1,30}',phase) and isinstance(works,dict)
    for work,chapters in works.items():
        assert re.fullmatch(r'[a-z][a-z0-9-]{1,47}',work) and work not in routes and work not in phases
        if isinstance(chapters,dict):
            assert set(chapters)=={'chapterSlots'} and type(chapters['chapterSlots']) is int and 1<=chapters['chapterSlots']<=999
            chapters=list(range(1,chapters['chapterSlots']+1))
        assert isinstance(chapters,list) and all(type(n) is int and 1<=n<=999 for n in chapters) and len(chapters)==len(set(chapters))
        phases[work]=phase
        routes.update((work,work+'/novel',work+'/manga',phase+'/'+work,phase+'/novel/'+work,phase+'/manga/'+work))
        routes.update(f'{work}/manga/{n:02d}' for n in chapters)
        routes.update(f'{phase}/manga/{work}/{n:02d}' for n in chapters)
(root/'routes.js').write_text('window.FV_ROUTE_PHASES=Object.freeze('+json.dumps(phases,sort_keys=True)+');',encoding='utf-8')
from hashlib import sha256
shell_version=sha256((root/'index.html').read_bytes()).hexdigest()[:12]
entry=(
    '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">'
    '<meta name="viewport" content="width=device-width, initial-scale=1">'
    '<meta name="robots" content="noindex, nofollow"><title>FReScAVeRsE</title>'
    '<style>html{background:#09121F;color:#f0f4f8}a{color:inherit}</style>'
    '<p id="fv-load" role="status">جارٍ فتح فريسكا فيرس…</p>'
    '<noscript>الصفحة تحتاج إلى JavaScript.</noscript><script>'
    '(()=>{const refresh=new URLSearchParams(location.search).get("_refresh");'
    'const bust=refresh&&/^[a-z0-9]{1,32}$/i.test(refresh)?refresh:"";'
    'const shell="/FReScAVeRsE/?_fv='+shell_version+'"+(bust?"&_refresh="+encodeURIComponent(bust):"");'
    'fetch(shell,{mode:"same-origin",redirect:"error",referrerPolicy:"no-referrer",cache:bust?"reload":"default"})'
    '.then(r=>{if(!r.ok)throw Error();return r.text()})'
    '.then(s=>{document.open();document.write(s);document.close()})'
    '.catch(()=>{document.querySelector("#fv-load").textContent="تعذّر فتح الصفحة. حاول تحديثها.";});'
    '})();</script></html>'
)
for route in sorted(routes):
    file=root/route/'index.html'
    file.parent.mkdir(parents=True,exist_ok=True)
    file.write_text(entry,encoding='utf-8')

# Public Google OAuth branding documents; no app shell or protected route override.
for route in ('oauth-info', 'privacy-policy', 'terms-of-use'):
    source = Path('public-info') / route / 'index.html'
    destination = root / route / 'index.html'
    if destination.exists() or route in routes:
        raise SystemExit('Public information route collides with app route: ' + route)
    if not source.is_file() or source.is_symlink():
        raise SystemExit('Missing public information document: ' + str(source))
    destination.parent.mkdir(parents=True, exist_ok=True)
    copyfile(source, destination)
