# write one HTML per icon (black on transparent) for mask rendering
from icons import ICONS, FILLERS
html=['<!doctype html><style>body{margin:0;background:transparent}.f,.f2,.f3{fill:#000}.s,.s2,.s3{fill:none;stroke:#000;stroke-linecap:round;stroke-linejoin:round}.k{fill:#000}.k[stroke-width]{fill:none;stroke:#000}svg{display:block}</style>']
for n,(l,fn) in ICONS.items():
    html.append(f'<svg id="{n}" width="200" height="200" viewBox="0 0 100 100" style="overflow:visible">{fn()}</svg>')
for n,fn in FILLERS.items():
    html.append(f'<svg id="{n}" width="200" height="200" viewBox="0 0 100 100" style="overflow:visible">{fn()}</svg>')
open('masks.html','w').write(''.join(html))
print(len(ICONS))
