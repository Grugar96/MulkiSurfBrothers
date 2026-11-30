# Shape-aware packing with options that make the board read on its own (no outline drawn):
#   edge     – a tight band of small pieces traced along the rail
#   nosetail – nose kept for small pieces only (comes to a point), squared tail row, fin of small icons
#   slim     – longer, narrower board
import sys, json, random, math, os
import numpy as np
from PIL import Image
from scipy.signal import fftconvolve
from scipy.ndimage import binary_dilation, binary_erosion, rotate as nd_rotate
from matplotlib.path import Path
from icons import ICONS, FILLERS

seed = int(sys.argv[1]); HS, SS = float(sys.argv[2]), float(sys.argv[3])
OPTS = set(sys.argv[4].split(',')) if len(sys.argv) > 4 and sys.argv[4] != 'none' else set()
TAG = sys.argv[5] if len(sys.argv) > 5 else 'x'
GAP = 8
random.seed(seed); np.random.seed(seed)

BL, BW = (1240, 420) if 'slim' in OPTS else (1180, 500)
def board_path():
    w = BW / 2
    v = [(0, -BL/2), (w*0.62, -BL/2+70), (w*0.98, -BL/2+300), (w, -40), (w*1.0, 210), (w*0.80, 440), (w*0.42, BL/2),
         (-w*0.42, BL/2), (-w*0.80, 440), (-w*1.0, 210), (-w, -40), (-w*0.98, -BL/2+300), (-w*0.62, -BL/2+70), (0, -BL/2)]
    c = [Path.MOVETO] + [Path.CURVE4]*6 + [Path.LINETO] + [Path.CURVE4]*6
    return Path(v, c), v
BP, BV = board_path()
BOARD_D = ('M{0} {1} C{2} {3} {4} {5} {6} {7} C{8} {9} {10} {11} {12} {13} L{14} {15} C{16} {17} {18} {19} {20} {21} C{22} {23} {24} {25} {26} {27} Z'
           .format(*[f'{c:.1f}' for p in BV for c in p]))
TW = BW / 2 * 0.42                                   # half-width of the squared tail
FIN = Path([(-TW*0.55, BL/2 - 4), (TW*0.35, BL/2 - 4), (TW*0.75, BL/2 + 150), (TW*0.35, BL/2 + 162), (-TW*0.2, BL/2 + 60), (-TW*0.55, BL/2 - 4)])
fin_on = 'nosetail' in OPTS

RES = 3.0
ext = 175 if fin_on else 0
nx, ny = int(BW / RES) + 1, int((BL + ext) / RES) + 1
gx = -BW / 2 + np.arange(nx) * RES
gy = -BL / 2 + np.arange(ny) * RES
X, Y = np.meshgrid(gx, gy)
pts = np.c_[X.ravel(), Y.ravel()]
in_board = BP.contains_points(pts).reshape(ny, nx)
in_fin = FIN.contains_points(pts).reshape(ny, nx) if fin_on else np.zeros_like(in_board)
inside = binary_erosion(in_board, iterations=2) | in_fin
occ = (~inside).astype(np.float32)

def icon_mask(name, size, rot):
    im = np.array(Image.open(f'mask/{name}.png'))[:, :, 3] > 40
    if rot: im = nd_rotate(im.astype(float), rot, reshape=True, order=1) > 0.4
    cells = max(3, int(round(size / RES)))
    h, w = im.shape
    m = np.array(Image.fromarray((im * 255).astype(np.uint8)).resize((max(1, int(w * cells / 200)), max(1, int(h * cells / 200))), Image.BILINEAR)) > 60
    g = int(math.ceil(GAP / 2 / RES))
    return binary_dilation(m, iterations=g) if g else m

placed = []
def put(name, size, rot, y0, x0, md, filler):
    occ[y0:y0 + md.shape[0], x0:x0 + md.shape[1]] = np.maximum(occ[y0:y0 + md.shape[0], x0:x0 + md.shape[1]], md)
    placed.append({'name': name, 'x': float(gx[0] + (x0 + md.shape[1] / 2) * RES), 'y': float(gy[0] + (y0 + md.shape[0] / 2) * RES), 'size': size, 'rot': rot, 'filler': filler})

def try_at(name, size, rot, cx, cy, filler=True):
    md = icon_mask(name, size, rot)
    x0 = int(round((cx - gx[0]) / RES - md.shape[1] / 2)); y0 = int(round((cy - gy[0]) / RES - md.shape[0] / 2))
    if x0 < 0 or y0 < 0 or x0 + md.shape[1] > nx or y0 + md.shape[0] > ny: return False
    if (occ[y0:y0 + md.shape[0], x0:x0 + md.shape[1]] * md).sum() > 0: return False
    put(name, size, rot, y0, x0, md, filler); return True

fnames = list(FILLERS)
def rnd_filler(): return random.choice(fnames)

# 1 · edge band: small pieces traced along the rail, slightly inside it
if 'edge' in OPTS:
    poly = BP.to_polygons(closed_only=True)[0]
    dense = []
    for a, b in zip(poly, np.roll(poly, -1, axis=0)):
        n = max(1, int(np.hypot(*(b - a)) / 2))
        for k in range(n): dense.append(a + (b - a) * k / n)
    dense = np.array(dense)
    seglen = np.r_[0, np.cumsum(np.hypot(*np.diff(dense, axis=0).T))]
    step, size, inset = 30, 26, 17
    for s_ in np.arange(0, seglen[-1], step):
        i = int(np.searchsorted(seglen, s_)); i = min(i, len(dense) - 2)
        p, q = dense[i], dense[i + 1]
        t = q - p; t = t / (np.hypot(*t) or 1)
        nrm = np.array([-t[1], t[0]])
        c = p + nrm * inset
        if not BP.contains_point(c): c = p - nrm * inset
        if fin_on and c[1] > BL/2 - 30 and abs(c[0]) < TW: continue   # leave the tail row to option 2
        for _ in range(3):
            if try_at(rnd_filler(), size, random.uniform(-25, 25), c[0], c[1]): break

for p in placed: p['band'] = True

# 2 · squared tail row + fin of small icons
if fin_on:
    for x in np.arange(-TW + 16, TW - 10, 30):
        for _ in range(3):
            if try_at(rnd_filler(), 26, random.uniform(-20, 20), x, BL/2 - 18): break
    fy, fx = np.nonzero(in_fin)
    for _ in range(400):
        k = random.randrange(len(fy)); cx, cy = gx[fx[k]], gy[fy[k]]
        try_at(rnd_filler(), random.choice([22, 24, 26]), random.uniform(-30, 30), cx, cy)

for p in placed: p['band'] = True

# main illustrations; the nose is kept for small pieces when option 2 is on, the fin never gets them
HERO = ['ride', 'popup', 'jeep', 'bonfire', 'peacock', 'temple', 'falls', 'kayak', 'bio']
NOROT = {'jeep', 'car', 'scooty', 'auto', 'temple', 'falls', 'well', 'camp', 'bumpy', 'cook', 'icebath'}
order = HERO[:] + [n for n in ICONS if n not in HERO]
random.shuffle(order)
# look-alikes go to different thirds of the board (0 = nose, 1 = tail)
ZONES = {'kayak': (0.0, 0.36), 'skate': (0.36, 0.66), 'popup': (0.64, 1.0),
         'ride': (0.0, 0.36), 'crash': (0.64, 1.0),
         'jeep': (0.0, 0.34), 'scooty': (0.3, 0.55), 'car': (0.5, 0.75), 'auto': (0.68, 1.0), 'bumpy': (0.36, 0.66), 'cycle': (0.0, 0.5),
         'dance': (0.0, 0.36), 'meet': (0.36, 0.66), 'fun': (0.64, 1.0), 'warmup': (0.0, 0.5),
         'beach': (0.5, 1.0), 'sunset': (0.0, 0.5), 'bio': (0.36, 0.7), 'falls': (0.0, 0.5)}
order.sort(key=lambda n: 0 if n in HERO else (1 if n in ZONES else 2))
block = np.zeros_like(occ)
if fin_on:
    block[gy > BL/2 - 6, :] = 1
    block[gy < -BL/2 + 250, :] = 1
mo = np.maximum(occ, block)
for name in order:
    size = HS if name in HERO else SS
    rot = 0 if name in NOROT else random.uniform(-10, 10)
    md = icon_mask(name, size, rot)
    zm = mo
    if name in ZONES:
        z0, z1 = ZONES[name]
        zm = mo.copy(); fy = (gy + BL / 2) / BL
        zm[(fy < z0) | (fy > z1), :] = 1
    free = fftconvolve(zm, md[::-1, ::-1].astype(np.float32), mode='valid') < 0.5
    if not free.any(): print('FAIL', name, file=sys.stderr); sys.exit(1)
    iy, ix = np.nonzero(free)
    if os.environ.get('SNUG'):
        # snug fit: prefer spots where the shape's outline touches the most already-used space
        ring = binary_dilation(md, iterations=3) & ~md
        contact = fftconvolve(zm, ring[::-1, ::-1].astype(np.float32), mode='valid')[iy, ix]
        k = int(np.argmax(contact + np.random.uniform(0, 2, len(iy)) - 0.02 * iy))
    else:
        k = int(np.argmin(iy + 0.08 * np.abs(ix + md.shape[1] / 2 - nx / 2) + np.random.uniform(0, 3, len(iy))))
    put(name, size, rot, iy[k], ix[k], md, False)
    y0, x0 = iy[k], ix[k]
    mo[y0:y0 + md.shape[0], x0:x0 + md.shape[1]] = np.maximum(mo[y0:y0 + md.shape[0], x0:x0 + md.shape[1]], md)

# gap fillers everywhere that's left (nose included)
for fsize in [46, 40, 34, 28, 24]:
    for _ in range(220):
        name = rnd_filler(); rot = random.uniform(-30, 30)
        md = icon_mask(name, fsize, rot)
        free = fftconvolve(occ, md[::-1, ::-1].astype(np.float32), mode='valid') < 0.5
        if not free.any(): break
        iy, ix = np.nonzero(free)
        k = int(np.argmin(iy + np.random.uniform(0, 6, len(iy))))
        put(name, fsize, rot, iy[k], ix[k], md, True)

INKS = ['#1F6F8B', '#9E4A2C', '#3B96B5', '#231F20', '#7E8E1A', '#C98A2E']
FILL_INKS = ['#3B96B5', '#C98A2E', '#7E8E1A', '#9E4A2C']
for i, p in enumerate(placed):
    near = {q['ink'] for q in placed[:i] if math.hypot(p['x'] - q['x'], p['y'] - q['y']) < (p['size'] + q['size']) * 0.75}
    pool = FILL_INKS if p['filler'] else INKS
    p['ink'] = random.choice([c for c in pool if c not in near] or pool)
mains = [p for p in placed if not p['filler']]
print(f'ok {TAG} seed={seed} hs={HS} ss={SS} mains={len(mains)} lowest={max(p["y"] for p in mains):.0f}', file=sys.stderr)
json.dump({'placed': placed, 'board': BOARD_D, 'BL': BL, 'BW': BW, 'ext': ext}, open(f'layout-{TAG}.json', 'w'))
