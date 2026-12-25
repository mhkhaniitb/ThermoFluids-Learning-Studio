"""Re-embed shared design in the website, standalone games and SCORM ZIP.
Run from any directory: python tools/sync_design.py
The deployed HTML remains offline-capable without imports or a web server.
"""
from pathlib import Path
import re, zipfile, io
ROOT=Path(__file__).resolve().parent.parent
def sync(html):
    for name,tag in [('themes.css','style'),('themes.js','script')]:
        content=(ROOT/'shared'/'design'/name).read_text()
        pattern=rf'<{tag} data-shared-design="{name}">.*?</{tag}>'
        html,n=re.subn(pattern,lambda m:f'<{tag} data-shared-design="{name}">\n{content}</{tag}>',html,flags=re.S)
        if n!=1: raise ValueError(f'Missing shared design marker: {name}')
    return html
def main():
    for path in [p for d in ('fluid-mechanics','thermodynamics','heat-transfer') for c in ('concepts','labs') for p in (ROOT/d/c).glob('*.html')]:
        html=path.read_text()
        if 'data-shared-design=' not in html:
            print('Skipped untemplated activity:',path);continue
        path.write_text(sync(html),encoding='utf-8')
    for path in ROOT.glob('*/scorm/*.zip'):
        with zipfile.ZipFile(path) as src:
            entries=[(i,src.read(i)) for i in src.infolist()]
        buf=io.BytesIO()
        with zipfile.ZipFile(buf,'w',zipfile.ZIP_DEFLATED) as out:
            for info,bytes_ in entries:
                if info.filename=='index.html' and b'data-shared-design=' in bytes_:bytes_=sync(bytes_.decode()).encode()
                out.writestr(info,bytes_)
        path.write_bytes(buf.getvalue())
if __name__=='__main__': main()
