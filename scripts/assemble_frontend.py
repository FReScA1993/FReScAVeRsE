"""Turn the maintainable source into one public HTML file, preserving script order."""
import argparse
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'src'
MARKER = re.compile(rb'<!-- fv:include ([a-z0-9/.-]+) -->|/\* fv:include ([a-z0-9/.-]+) \*/')

def assemble():
    used = set()

    def expand(name):
        path = (SRC / name).resolve()
        if not path.is_relative_to(SRC) or path in used or not path.is_file():
            raise ValueError(f'Invalid, missing or repeated include: {name}')
        used.add(path)
        return MARKER.sub(lambda m: expand((m[1] or m[2]).decode('ascii')), path.read_bytes())

    html = expand('index.template.html')
    unused = {f.resolve() for f in SRC.rglob('*') if f.is_file()} - used
    if unused:
        raise ValueError(f'Unused source: {sorted(str(path.relative_to(SRC)) for path in unused)}')
    return html

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Fail if the tracked HTML was not rebuilt.')
    args = parser.parse_args()
    html = assemble()
    output = ROOT / 'index.html'
    if args.check:
        if not output.is_file() or output.read_bytes() != html:
            raise SystemExit('Stale index.html. Run: python3 scripts/assemble_frontend.py')
    else:
        output.write_bytes(html)
