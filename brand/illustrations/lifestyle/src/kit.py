# Export the Surf Brothers lifestyle illustrations and the lifestyle board for the brand kit.
# Usage: python3 kit.py <layout.json> <outdir>
import json, sys, os, random
from icons import ICONS, FILLERS, COLORS, FILLER_COLORS

layout, OUT = sys.argv[1], sys.argv[2]
os.makedirs(f'{OUT}/icons/color', exist_ok=True); os.makedirs(f'{OUT}/icons/light', exist_ok=True); os.makedirs(f'{OUT}/icons/dark', exist_ok=True)

OFF, CHAR, OCEAN, DEEP, LIME, GOLD, SAND = '#F5F3EC', '#231F20', '#3B96B5', '#1F6F8B', '#CFDE58', '#E1A748', '#D8B991'
SLUG = {k: k for k in ICONS}

def inks_css(sel, ink, knock):
    c = ink if isinstance(ink, (tuple, list)) else (ink,)
    c1, c2 = c[0], (c[1] if len(c) > 1 else c[0]); c3 = c[2] if len(c) > 2 else c2
    return (f'{sel}.f{{fill:{c1}}}{sel}.f2{{fill:{c2}}}{sel}.f3{{fill:{c3}}}'
            f'{sel}.s{{fill:none;stroke:{c1};stroke-linecap:round;stroke-linejoin:round}}{sel}.s2{{fill:none;stroke:{c2};stroke-linecap:round;stroke-linejoin:round}}{sel}.s3{{fill:none;stroke:{c3};stroke-linecap:round;stroke-linejoin:round}}'
            f'{sel}.k{{fill:{knock};stroke:none}}{sel}.k[stroke-width]{{fill:none;stroke:{knock};stroke-linecap:round}}')

def icon_svg(name, ink, knock, size=512, fn=None):
    fn = fn or (ICONS[name][1] if name in ICONS else FILLERS[name])
    style = inks_css('', ink, knock)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 108 108" width="{size}" height="{size}">'
            f'<style>{style}</style>{fn()}</svg>')

# 1 · individual illustrations: -light (charcoal paint for off-white) and -dark (off-white paint for blue/charcoal/footage)
names = []
for name, (label, fn) in ICONS.items():
    names.append((name, label))
    open(f'{OUT}/icons/color/{name}-color.svg', 'w').write(icon_svg(name, COLORS[name], OFF))
    open(f'{OUT}/icons/light/{name}-light.svg', 'w').write(icon_svg(name, CHAR, OFF))
    open(f'{OUT}/icons/dark/{name}-dark.svg', 'w').write(icon_svg(name, OFF, DEEP))
json.dump(names, open(f'{OUT}/icons/names.json', 'w'))

# 2 · the lifestyle board (icons only, slim long shape, nothing drawn around it)
L = json.load(open(layout))
W, H = 1080, 1350
CX, CY, ROT = 540, 675, 12
def board_svg(theme, bg=True):
    rnd = random.Random(5)
    if theme == 'color':
        main, fills, knock, back = None, None, OFF, OFF
    elif theme == 'light':
        main, fills, knock, back = [DEEP, OCEAN, CHAR], [LIME, SAND, OCEAN], OFF, OFF
    else:
        main, fills, knock, back = [OFF, LIME], [OCEAN, SAND, LIME], DEEP, DEEP
    gs, placed = [], L['placed']
    for i, p in enumerate(placed):
        near = {q.get('_ink') for q in placed[:i] if abs(p['x'] - q['x']) + abs(p['y'] - q['y']) < (p['size'] + q['size']) * 0.9}
        if theme == 'color':
            ink = FILLER_COLORS[p['name']] if p.get('filler') else COLORS[p['name']]
        else:
            pool = fills if p.get('filler') else main
            ink = rnd.choice([c for c in pool if c not in near] or pool)
            if p['name'] == 'sunset': ink = GOLD
        p['_ink'] = ink
        fn = ICONS[p['name']][1] if p['name'] in ICONS else FILLERS[p['name']]
        s = p['size'] / 100
        op = ' opacity=".75"' if p.get('filler') and not p.get('band') else ''
        cls = f'i{i}'
        gs.append(f'<g class="{cls}"{op} transform="translate({p["x"]:.1f} {p["y"]:.1f}) rotate({p["rot"]:.1f}) scale({s:.3f}) translate(-50 -50)">'
                  f'<style>{inks_css(f".{cls} ", ink, knock)}</style>{fn()}</g>')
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
