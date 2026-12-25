"""Check build parity and prove new phase routes can be added without JS changes."""
import argparse
import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SHELL_VERSION = re.compile(rb'_fv=[0-9a-f]{12}')
JS_BLOCK = re.compile(rb'<script(?:\s[^>]*)?>([\s\S]*?)</script>')
def run_python(script, cwd, *args):
    subprocess.run(['python3', str(script), *args], cwd=cwd, check=True)
def build(repo, folder):
    shutil.copytree(repo, folder, ignore=shutil.ignore_patterns('_site', '.git', 'node_modules', '__pycache__'))
    run_python(ROOT / 'scripts/build_pages.py', folder)
    return folder / '_site'
def inventory(site):
    return {p.relative_to(site).as_posix():p.read_bytes() for p in site.rglob('*') if p.is_file()}

def main():
    pars=argparse.ArgumentParser(description=__doc__)
    pars.add_argument('baseline',type=Path)
    args=pars.parse_args()
    run_python(ROOT / 'scripts/assemble_frontend.py', ROOT, '--check')
    with tempfile.TemporaryDirectory() as temp:
        folder=Path(temp)
        old=inventory(build(args.baseline.resolve(),folder/'old'))
        new=inventory(build(ROOT,folder/'new'))
        assert old.keys()==new.keys(), 'Published file/route list changed'
        count=0
        for name,before in old.items():
            if name=='index.html':
                continue
            if name.endswith('/index.html'):
                count+=1
                assert SHELL_VERSION.sub(b'_fv=VERSION',before)==SHELL_VERSION.sub(b'_fv=VERSION',new[name]),name
            else: assert before==new[name],name
        for i,body in enumerate(JS_BLOCK.findall(new['index.html'])):
            if not body.strip():continue
            file=folder/f'inline-{i}.js'
            file.write_bytes(body)
            subprocess.run(['node','--check',str(file)],check=True)
        print(f'PASS: {count} routes unchanged except shell version; all other public assets byte-identical; inline JS valid.')
        # Future work and maps are not published or added to the candidate.
        repo=folder/'new'
        registry=json.loads((repo/'routes.json').read_bytes())
        registry['phase-qa']={'mock-novel':[], 'mock-comic':[1,13]}
        (repo/'routes.json').write_text(json.dumps(registry))
        shutil.rmtree(repo/'_site')
        run_python(ROOT/'scripts/build_pages.py',repo)
        sample=inventory(repo/'_site')
        for r in ['phase-qa/novel/mock-novel/index.html','phase-qa/manga/mock-comic/01/index.html','phase-qa/manga/mock-comic/13/index.html']:assert r in sample,r
        assert b'"mock-comic": "phase-qa"' in sample['routes.js']
        assert sample['index.html']==new['index.html']
        print('PASS: a mock phase, new titles and chapter 13 build from registry alone; shell untouched.')

if __name__=='__main__':
    main()
