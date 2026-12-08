# Export the Surf Brothers lifestyle illustrations and the lifestyle board for the brand kit.
# Usage: python3 kit.py <layout.json> <outdir>
import json, sys, os, random
from icons import ICONS, FILLERS, COLORS, FILLER_COLORS, PRACTICAL, PRACTICAL_COLORS

layout, OUT = sys.argv[1], sys.argv[2]
os.makedirs(f'{OUT}/icons/color', exist_ok=True); os.makedirs(f'{OUT}/icons/light', exist_ok=True); os.makedirs(f'{OUT}/icons/dark', exist_ok=True)

OFF, CHAR, OCEAN, DEEP, LIME, GOLD, SAND = '#F5F3EC', '#231F20', '#3B96B5', '#1F6F8B', '#CFDE58', '#E1A748', '#D8B991'
SLUG = {k: k for k in ICONS}

def deep(c, ln):
    """outline colour: the fill's own colour, deepened 45% towards the line paint"""
    a = [int(c[i:i + 2], 16) for i in (1, 3, 5)]; b = [int(ln[i:i + 2], 16) for i in (1, 3, 5)]
    return '#' + ''.join(f'{round(x * .55 + y * .45):02X}' for x, y in zip(a, b))


def inks_css(sel, ink, ln, paper=OFF, sink=None):
    """Mulki mural style: colour fills outlined in line paint, painted details (k, o, os) in line paint."""
    c = ink if isinstance(ink, (tuple, list)) else (ink,)
    c1, c2 = c[0], (c[1] if len(c) > 1 else c[0]); c3 = c[2] if len(c) > 2 else c2
    k = sink if isinstance(sink, (tuple, list)) else ((sink,) * 3 if sink else (c1, c2, c3))
    line = 'stroke-linecap:round;stroke-linejoin:round'
    return (f'{sel}.f{{fill:{c1}}}{sel}.f2{{fill:{c2}}}{sel}.f3{{fill:{c3}}}'
            f'{sel}.f{{stroke:{deep(c1, ln)}}}{sel}.f2{{stroke:{deep(c2, ln)}}}{sel}.f3{{stroke:{deep(c3, ln)}}}'
            f'{sel}.f,{sel}.f2,{sel}.f3{{stroke-width:1.8px;stroke-linejoin:round}}'
            f'{sel}.s{{fill:none;stroke:{k[0]};{line}}}{sel}.s2{{fill:none;stroke:{k[1]};{line}}}{sel}.s3{{fill:none;stroke:{k[2]};{line}}}'
            f'{sel}.k,{sel}.o{{fill:{ln};stroke:none}}{sel}.k[stroke-width],{sel}.os{{fill:none;stroke:{ln};{line}}}'
            f'{sel}.kp{{fill:{paper};stroke:none}}{sel}.kp[stroke-width]{{fill:none;stroke:{paper};{line}}}')

def icon_svg(name, ink, ln, size=512, fn=None, sink=None):
    fn = fn or (ICONS[name][1] if name in ICONS else FILLERS[name])
    style = inks_css('', ink, ln, sink=sink)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 108 108" width="{size}" height="{size}">'
            f'<style>{style}</style>{fn()}</svg>')

# 1 · individual illustrations: -color (close-to-life colours, charcoal paint), -light (line art in charcoal paint
#     for off-white) and -dark (line art in off-white paint for blue, charcoal or footage)
names = []
for name, (label, fn) in ICONS.items():
    names.append((name, label))
    open(f'{OUT}/icons/color/{name}-color.svg', 'w').write(icon_svg(name, COLORS[name], CHAR))
    open(f'{OUT}/icons/light/{name}-light.svg', 'w').write(icon_svg(name, '#FFFFFF', CHAR, sink=CHAR))
    open(f'{OUT}/icons/dark/{name}-dark.svg', 'w').write(icon_svg(name, DEEP, OFF, sink=OFF))
json.dump(names, open(f'{OUT}/icons/names.json', 'w'))
os.makedirs(f'{OUT}/icons/practical', exist_ok=True)
for name, (label, fn) in PRACTICAL.items():
    open(f'{OUT}/icons/practical/{name}-color.svg', 'w').write(icon_svg(name, PRACTICAL_COLORS[name], CHAR, fn=fn))

# 2 · the lifestyle board (icons only, slim long shape, nothing drawn around it)
L = json.load(open(layout))
W, H = 1080, 1350
CX, CY, ROT = 540, 675, 12
def board_svg(theme, bg=True):
    rnd = random.Random(5)
    ln, back = (CHAR, OFF) if theme in ('color', 'light') else (OFF, DEEP)
    gs, placed = [], L['placed']
    for i, p in enumerate(placed):
        if theme == 'color':
            ink, sink = (FILLER_COLORS[p['name']] if p.get('filler') else COLORS[p['name']]), None
        else:
            ink, sink = ('#FFFFFF', CHAR) if theme == 'light' else (DEEP, OFF)
        fn = ICONS[p['name']][1] if p['name'] in ICONS else FILLERS[p['name']]
        s = p['size'] / 100
        op = ' opacity=".75"' if p.get('filler') and not p.get('band') else ''
        cls = f'i{i}'
        gs.append(f'<g class="{cls}"{op} transform="translate({p["x"]:.1f} {p["y"]:.1f}) rotate({p["rot"]:.1f}) scale({s:.3f}) translate(-50 -50)">'
                  f'<style>{inks_css(f".{cls} ", ink, ln, sink=sink)}</style>{fn()}</g>')
    import math
    sc = min(1.0, 1250 / (L['BL'] * math.cos(math.radians(ROT)) + L['BW'] * math.sin(math.radians(ROT))))
    rect = f'<rect width="{W}" height="{H}" fill="{back}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{rect}'
            f'<g transform="translate({CX} {CY}) rotate({ROT}) scale({sc:.3f})">{"".join(gs)}</g></svg>')

os.makedirs(f'{OUT}/board', exist_ok=True)
open(f'{OUT}/board/lifestyle-board-color.svg', 'w').write(board_svg('color'))
open(f'{OUT}/board/lifestyle-board-color-transparent.svg', 'w').write(board_svg('color', bg=False))
open(f'{OUT}/board/lifestyle-board-light.svg', 'w').write(board_svg('light'))
open(f'{OUT}/board/lifestyle-board-dark.svg', 'w').write(board_svg('dark'))
open(f'{OUT}/board/lifestyle-board-light-transparent.svg', 'w').write(board_svg('light', bg=False))
open(f'{OUT}/board/lifestyle-board-dark-transparent.svg', 'w').write(board_svg('dark', bg=False))

# 3 · the plain slim board shape (no stringer, no tail lines, no fin)
open(f'{OUT}/board/board-shape.svg', 'w').write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-L["BW"]/2 - 10} {-L["BL"]/2 - 10} {L["BW"] + 20} {L["BL"] + 20}" width="{(L["BW"] + 20)/2:.0f}" height="{(L["BL"] + 20)/2:.0f}">'
    f'<path d="{L["board"]}" fill="{DEEP}"/></svg>')
print('icons', len(names))
