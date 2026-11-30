# Surf Brothers life, as small illustrations in a 100x100 box.
# Each icon returns SVG markup using two classes: "f" (filled with the icon's ink) and "s" (stroked with it).
# "k" marks knock-outs painted in the paper colour. Figures follow the Warli style used across the site.
import math

def fig(x, y, s=1.0, arms='down', legs='stand', sw=3.4, female=False, cls='f', scls='s'):
    """Warli figure: round head, two triangles meeting at the waist, stick limbs."""
    o = []
    o.append(f'<circle class="{cls}" cx="{x}" cy="{y}" r="{5*s:.1f}"/>')
    if female:
        o.append(f'<circle class="{cls}" cx="{x+4.6*s:.1f}" cy="{y-3.6*s:.1f}" r="{3.3*s:.1f}"/>')
    o.append(f'<path class="{cls}" d="M{x-8*s:.1f} {y+7*s:.1f}H{x+8*s:.1f}L{x:.1f} {y+19*s:.1f}Z"/>')
    if female:
        o.append(f'<path class="{cls}" d="M{x:.1f} {y+18*s:.1f}L{x-10*s:.1f} {y+32*s:.1f}H{x+10*s:.1f}Z"/>')
    else:
        o.append(f'<path class="{cls}" d="M{x:.1f} {y+19*s:.1f}L{x-7*s:.1f} {y+30*s:.1f}H{x+7*s:.1f}Z"/>')
    A = {
        'down':  [(-12, 18, -11, 25), (12, 18, 11, 25)],
        'up':    [(-14, -2, -11, -10), (14, -2, 11, -10)],
        'out':   [(-17, 6, -23, 2), (17, 6, 23, 2)],
        'wave':  [(-12, 18, -11, 25), (14, -2, 12, -10)],
        'shakeR': [(-12, 18, -11, 25), (14, 14, 19, 14)],
        'shakeL': [(-14, 14, -19, 14), (12, 18, 11, 25)],
        'hips':  [(-14, 14, -7, 19), (14, 14, 7, 19)],
        'side':  [(-15, -1, -16, -11), (-4, -4, -16, -12)],
    }[arms]
    w = sw * s
    for (ax, ay, bx, by), side in zip(A, (-1, 1)):
        o.append(f'<path class="{scls}" stroke-width="{w:.1f}" d="M{x+side*8*s:.1f} {y+7*s:.1f}L{x+ax*s:.1f} {y+ay*s:.1f}L{x+bx*s:.1f} {y+by*s:.1f}"/>')
    L = {
        'stand':  [(-8, 44, -8, 44), (8, 44, 8, 44)],
        'run':    [(-14, 37, -19, 44), (9, 38, 12, 45)],
        'crouch': [(-15, 35, -13, 43), (15, 35, 13, 43)],
        'lunge':  [(-18, 40, -24, 44), (10, 36, 12, 44)],
        'kick':   [(-8, 44, -8, 44), (16, 33, 24, 30)],
    }[legs]
    for (ax, ay, bx, by), side in zip(L, (-1, 1)):
        hx = (6 if female else 7) * s
        hy = (32 if female else 30) * s
        o.append(f'<path class="{scls}" stroke-width="{w:.1f}" d="M{x+side*hx:.1f} {y+hy:.1f}L{x+ax*s:.1f} {y+ay*s:.1f}L{x+bx*s:.1f} {y+by*s:.1f}"/>')
    return ''.join(o)

def board(cx, cy, w, h=7, rot=0):
    return f'<path class="f" transform="rotate({rot} {cx} {cy})" d="M{cx-w/2} {cy}C{cx-w/4} {cy-h} {cx+w/3} {cy-h} {cx+w/2} {cy}C{cx+w/3} {cy+h} {cx-w/4} {cy+h} {cx-w/2} {cy}Z"/>'

def star(cx, cy, R, r, n=5, rot=-90):
    p = []
    for i in range(2 * n):
        a = math.radians(rot + i * 180 / n)
        rr = R if i % 2 == 0 else r
        p.append(f'{cx + rr*math.cos(a):.1f} {cy + rr*math.sin(a):.1f}')
    return 'M' + 'L'.join(p) + 'Z'

ICONS = {}
def icon(name, label):
    def deco(fn):
        ICONS[name] = (label, fn)
        return fn
    return deco

@icon('chai', 'Chai')
def _():
    return ('<path class="f" d="M32 38H68L62 86H38Z"/><path class="k" stroke-width="3" d="M35 50H65"/>'
            '<path class="s" stroke-width="3.5" d="M43 32q-5-6 0-11t0-11M56 32q-5-6 0-11t0-11"/>'
            '<path class="f" d="M26 88H74V92H26Z"/>')

@icon('dance', 'Dance nights')
def _():
    return fig(33, 20, 1.05, 'up', 'run', female=True) + fig(67, 22, 1.05, 'side', 'kick') + '<circle class="f" cx="50" cy="10" r="2.5"/><circle class="f" cx="84" cy="12" r="2"/>'

@icon('jeep', 'Jeep rides')
def _():
    return ('<rect class="f2" x="12" y="76" width="16" height="20" rx="4"/><rect class="f2" x="72" y="76" width="16" height="20" rx="4"/>'
            '<path class="s2" stroke-width="4" d="M24 40V14H76V40M24 22H76"/>'
            '<rect class="f2" x="12" y="28" width="9" height="7" rx="2"/><rect class="f2" x="79" y="28" width="9" height="7" rx="2"/>'
            '<path class="f" d="M20 38H80L86 46V72H14V46Z"/>'
            '<path class="s2" stroke-width="2.6" d="M20 38H80L86 46V72H14V46ZM16 46H84"/>'
            '<rect class="f2" x="35" y="50" width="30" height="20" rx="4"/>'
            '<path class="f" d="M38 54H62M38 58H62M38 62H62M38 66H62" stroke="#FFFFFF" stroke-width="2"/>'
            '<circle class="f2" cx="25" cy="57" r="7.5"/><circle class="k" cx="25" cy="57" r="4.5"/>'
            '<circle class="f2" cx="75" cy="57" r="7.5"/><circle class="k" cx="75" cy="57" r="4.5"/>'
            '<rect class="f3" x="19" y="66" width="10" height="3.5" rx="1"/><rect class="f3" x="71" y="66" width="10" height="3.5" rx="1"/>'
            '<rect class="f2" x="6" y="72" width="88" height="9" rx="2"/><rect class="k" x="40" y="73.5" width="20" height="6" rx="1"/>')

@icon('wakeup', 'Wake-up call')
def _():
    return ('<path class="f" d="M18 56C18 46 24 42 32 42H68C76 42 82 46 82 56V62C82 72 76 76 68 76H32C24 76 18 72 18 62Z"/>'
            '<ellipse class="f2" cx="19" cy="59" rx="6" ry="16"/><ellipse class="f2" cx="81" cy="59" rx="6" ry="16"/>'
            '<ellipse class="k" cx="19" cy="59" rx="2.5" ry="8"/><ellipse class="k" cx="81" cy="59" rx="2.5" ry="8"/>'
            '<path class="k" stroke-width="1.6" d="M30 48V70M36 46V72M42 46V72M58 46V72M64 46V72M70 48V70"/>'
            '<rect class="f3" x="45" y="55" width="10" height="8" rx="2"/>'
            '<path class="f2" d="M30 76H40V80H30ZM60 76H70V80H60Z"/>'
            '<path class="s3" stroke-width="3.5" d="M38 30V12L52 9V27M64 22V8"/>'
            '<ellipse class="f3" cx="34.5" cy="30.5" rx="5" ry="4"/><ellipse class="f3" cx="48.5" cy="27.5" rx="5" ry="4"/><ellipse class="f3" cx="60.5" cy="23" rx="4.5" ry="3.6"/>'
            '<path class="s3" stroke-width="3.5" d="M8 48q-6 11 0 22M2 42q-9 17 0 34M92 48q6 11 0 22M98 42q9 17 0 34"/>')

@icon('warmup', 'Warm-up')
def _():
    return fig(50, 14, 1.25, 'up', 'lunge', female=True)

@icon('popup', 'Pop-up!')
def _():
    return board(50, 80, 88, 8) + '<g class="pu-fig">' + fig(50, 26, 1.15, 'out', 'crouch') + '</g>' + '<path class="s" stroke-width="3" d="M8 92q10-5 20 0t20 0t20 0t20 0"/>'

@icon('ride', 'Riding waves')
def _():
    return ('<path class="f" d="M2 96C22 94 32 66 52 46C66 32 90 34 92 52C93 62 80 64 78 56C76 50 82 48 86 51C86 72 90 86 100 96Z"/>'
            '<path class="k" stroke-width="3" d="M40 70C46 58 56 48 66 44"/>'
            + board(40, 46, 34, 4.5, -18) + fig(40, 10, 0.8, 'out', 'crouch', female=True))

@icon('meet', 'New friends')
def _():
    return fig(32, 18, 1.1, 'shakeR', 'stand', female=True) + fig(68, 18, 1.1, 'shakeL', 'stand') + '<path class="s" stroke-width="3" d="M46 6l3 5M54 6l-3 5M50 2v6"/>'

@icon('fun', 'Good times')
def _():
    return fig(22, 26, 0.85, 'up', 'run') + fig(50, 14, 0.95, 'up', 'kick', female=True) + fig(78, 26, 0.85, 'up', 'run', female=True)

@icon('archery', 'Archery')
def _():
    return ('<circle class="s" stroke-width="5" cx="66" cy="50" r="24"/><circle class="s" stroke-width="5" cx="66" cy="50" r="14"/><circle class="f" cx="66" cy="50" r="5"/>'
            '<path class="s" stroke-width="4" d="M10 64L64 50"/><path class="f" d="M64 50L54 49L57 56Z"/>'
            '<path class="s" stroke-width="3.5" d="M10 64l-4-8M10 64l-8 2M16 62l-4-8M16 62l-8 2"/>')

@icon('shuttle', 'Badminton')
def _():
    return ('<ellipse class="s" stroke-width="5" cx="66" cy="34" rx="15" ry="20" transform="rotate(35 66 34)"/>'
            '<path class="s" stroke-width="3" d="M60 22l14 22M54 32l18 0M58 42l14-12"/>'
            '<path class="s" stroke-width="6" d="M56 50L36 78"/>'
            '<circle class="f" cx="28" cy="82" r="7"/><path class="f" d="M24 76L8 52L20 48L34 74Z"/><path class="k" stroke-width="2" d="M14 51L28 77M22 50L31 75"/>')

@icon('volley', 'Volleyball')
def _():
    return ('<circle class="s" stroke-width="5.5" cx="50" cy="52" r="30"/>'
            '<path class="s" stroke-width="4" d="M50 22C40 40 42 62 58 80M22 44C40 46 62 40 76 28M28 72C44 60 66 58 80 64"/>'
            '<path class="s" stroke-width="3" d="M8 30h8M4 42h10M10 18h6"/>')

@icon('cricket', 'Beach cricket')
def _():
    return ('<path class="f" d="M18 84L54 34L63 40L27 90Z"/><path class="s" stroke-width="5" d="M58 37L68 23"/>'
            '<circle class="f" cx="76" cy="76" r="7"/>'
            '<path class="s" stroke-width="3.5" d="M74 18V46M82 18V46M90 18V46M72 16H92"/>')

@icon('cycle', 'Cycle to town')
def _():
    return ('<circle class="s" stroke-width="5" cx="26" cy="66" r="17"/><circle class="s" stroke-width="5" cx="76" cy="66" r="17"/>'
            '<path class="s" stroke-width="4.5" d="M26 66L42 42H68L76 66M42 42L52 66H26M52 66L68 42M66 30L68 42M60 30H72M38 36H48"/>'
            '<circle class="f" cx="52" cy="66" r="4"/>')

@icon('kayak', 'Kayaking')
def _():
    # seated paddler in a pointed hull with a cockpit, double-bladed paddle across, ripples: clearly not a surfboard
    return ('<path class="s" stroke-width="4" d="M14 30L86 62"/>'
            '<path class="f" d="M6 24L20 26L18 38L4 34Z"/><path class="f" d="M80 58L94 62L92 74L78 70Z"/>'
            '<circle class="f2" cx="50" cy="30" r="6"/><circle class="f2" cx="55.5" cy="25.5" r="4"/><path class="f2" d="M40 38H60L50 54Z"/>'
            '<path class="f" d="M2 58C18 52 34 50 50 50C66 50 82 52 98 58C84 70 66 72 50 72C34 72 16 70 2 58Z"/>'
            '<path class="k" d="M36 56C40 52 60 52 64 56C60 58 40 58 36 56Z"/>'
            '<path class="s2" stroke-width="3.4" d="M40 38L30 44M60 38L68 48"/>'
            '<path class="s" stroke-width="3" d="M6 84q8-5 16 0t16 0M58 86q8-5 16 0t16 0M30 94q6-4 12 0t12 0"/>')

@icon('skate', 'Surfskate')
def _():
    return ('<g transform="rotate(-10 50 56)">'
            '<path class="f" d="M4 50C4 42 10 40 16 44L23 48H77L84 44C90 40 96 42 96 50C96 55 92 58 86 58H14C8 58 4 55 4 50Z"/>'
            '<path class="k" stroke-width="2.2" d="M24 52H76"/>'
            '<path class="f2" d="M24 58H38L35 64H27ZM62 58H76L73 64H65Z"/>'
            '<circle class="f3" cx="25" cy="69" r="6.5"/><circle class="f3" cx="37" cy="69" r="6.5"/><circle class="f3" cx="63" cy="69" r="6.5"/><circle class="f3" cx="75" cy="69" r="6.5"/>'
            '<circle class="k" cx="25" cy="69" r="2"/><circle class="k" cx="37" cy="69" r="2"/><circle class="k" cx="63" cy="69" r="2"/><circle class="k" cx="75" cy="69" r="2"/>'
            '</g><path class="s" stroke-width="3" d="M6 80H24M10 88H30M2 72H14"/>')

@icon('sunset', 'Sunsets')
def _():
    return ('<path class="f" d="M22 62A28 28 0 0 1 78 62Z"/>'
            '<path class="s" stroke-width="4" d="M50 22V12M26 32l-7-7M74 32l7-7M14 52H4M86 52h10"/>'
            '<path class="s" stroke-width="4" d="M6 72H94M18 82H82M32 92H68"/>')

@icon('beach', 'Sasihitlu beach')
def _():
    return ('<path class="f" d="M0 88C30 78 70 78 100 88V100H0Z"/>'
            '<path class="s" stroke-width="6" d="M40 84C44 66 48 50 56 34"/>'
            '<path class="f" d="M56 34C44 22 28 22 18 30C32 28 44 30 56 34Z"/><path class="f" d="M56 34C62 18 76 12 90 16C78 20 66 26 56 34Z"/>'
            '<path class="f" d="M56 34C70 32 84 40 88 52C78 44 66 38 56 34Z"/><path class="f" d="M56 34C50 40 40 50 36 62C40 50 46 40 56 34Z"/>'
            '<circle class="f" cx="60" cy="40" r="3.5"/><circle class="f" cx="54" cy="41" r="3.5"/>')

@icon('temple', 'Temple visits')
def _():
    return ('<path class="f" d="M20 72H80V92H20Z"/><path class="f" d="M26 72L33 58H67L74 72Z"/>'
            '<path class="f" d="M35 58L40 46H60L65 58Z"/><path class="f" d="M42 46L45 36H55L58 46Z"/>'
            '<path class="f" d="M46 36C46 28 54 28 54 36Z"/><path class="s" stroke-width="2.5" d="M50 28V12"/><path class="f" d="M50 12L62 16L50 20Z"/>'
            '<path class="k" d="M43 92V82C43 76 57 76 57 82V92Z"/><path class="k" stroke-width="2" d="M24 76H40M60 76H76M30 64H70"/>')

@icon('scooty', 'Scooty rides')
def _():
    return ('<circle class="f2" cx="24" cy="78" r="10"/><circle class="f2" cx="78" cy="78" r="10"/>'
            '<circle class="k" cx="24" cy="78" r="3.5"/><circle class="k" cx="78" cy="78" r="3.5"/>'
            '<path class="f" d="M10 74C10 60 22 54 38 56L48 62H58L66 36H74L72 44C84 50 90 60 90 74H82C80 68 74 66 70 68H38C34 66 28 66 26 68Z"/>'
            '<path class="f2" d="M20 54C26 47 42 47 48 54Z"/>'
            '<path class="s2" stroke-width="4" d="M68 36L78 28M72 31H84"/><circle class="f3" cx="80" cy="46" r="3.5"/>'
            '<circle class="f2" cx="40" cy="18" r="5"/><path class="f2" d="M32 25H48L40 38Z"/><path class="f2" d="M40 38L33 49H48Z"/>'
            '<path class="s2" stroke-width="3.4" d="M47 26L60 31L69 33M45 28L58 34L67 35M47 49L60 52L62 66"/>')

@icon('auto', 'Auto rides')
def _():
    return ('<path class="f2" d="M18 32C18 22 28 16 42 16H70C80 16 86 22 88 32V44H18Z"/>'
            '<path class="f" d="M14 44H90C95 44 97 50 95 56L91 72H14Z"/>'
            '<path class="k" d="M68 22H80C83 22 85 26 86 30L87 40H68Z"/><path class="k" d="M26 24H48V44H26Z"/>'
            '<circle class="f2" cx="76" cy="32" r="4.5"/>'
            '<path class="k" stroke-width="2.5" d="M18 60H90"/>'
            '<circle class="f2" cx="30" cy="78" r="10"/><circle class="f2" cx="82" cy="78" r="9"/>'
            '<circle class="k" cx="30" cy="78" r="3.5"/><circle class="k" cx="82" cy="78" r="3"/>')

@icon('car', 'Road trips')
def _():
    return ('<path class="f" d="M6 66C6 56 12 52 20 50L32 36H66L80 50C90 52 94 58 94 66V72H6Z"/>'
            '<path class="k" d="M36 40H48V50H27Z"/><path class="k" d="M52 40H64L74 50H52Z"/>'
            '<circle class="k" cx="27" cy="73" r="12"/><circle class="k" cx="73" cy="73" r="12"/>'
            '<circle class="f" cx="27" cy="73" r="9.5"/><circle class="f" cx="73" cy="73" r="9.5"/>'
            '<circle class="k" cx="27" cy="73" r="3.5"/><circle class="k" cx="73" cy="73" r="3.5"/>'
            '<path class="f" d="M30 30C40 24 62 24 72 30C62 33 40 33 30 30Z"/>')

@icon('cook', 'Cooking together')
def _():
    return ('<path class="f" d="M22 48H78V62C78 78 66 86 50 86C34 86 22 78 22 62Z"/>'
            '<path class="s" stroke-width="5" d="M22 54H12M78 54H88"/>'
            '<path class="s" stroke-width="4.5" d="M58 50L72 12"/><circle class="f" cx="73" cy="10" r="5"/>'
            '<path class="s" stroke-width="3.5" d="M34 40q-5-6 0-11t0-11M47 40q-5-6 0-11t0-11"/>'
            '<path class="f" d="M30 92C34 86 36 88 38 92ZM46 92C50 84 54 86 54 92ZM62 92C66 86 70 88 70 92Z"/>')

@icon('camp', 'Camping')
def _():
    return ('<path class="f" d="M8 86L50 20L92 86Z"/><path class="k" d="M50 46L36 86H64Z"/>'
            '<path class="s" stroke-width="4" d="M50 20L44 10M50 20L56 10M2 88H98"/>'
            '<circle class="f" cx="16" cy="20" r="2.5"/><circle class="f" cx="84" cy="14" r="2.5"/><circle class="f" cx="88" cy="38" r="2"/>')

@icon('bonfire', 'Bonfires')
def _():
    return ('<path class="f" d="M50 8C62 26 74 36 68 58C66 68 58 74 50 74C40 74 30 66 30 54C30 42 40 38 42 26C47 36 50 28 50 8Z"/>'
            '<path class="f3" d="M50 34C58 46 63 54 58 64C56 69 46 69 43 64C38 55 47 50 50 34Z"/>'
            '<path class="f2" d="M14 78L82 92L84 84L16 70Z"/><path class="f2" d="M86 78L18 92L16 84L84 70Z"/>')

@icon('icebath', 'Ice baths')
def _():
    return ('<circle class="f" cx="50" cy="36" r="9"/>'
            '<path class="f" d="M10 48H90V60C90 76 76 86 62 86H38C24 86 10 76 10 60Z"/>'
            '<path class="k" stroke-width="2.5" d="M14 56H86"/>'
            '<path class="s" stroke-width="4" d="M24 30l10-4 4 10-10 4zM62 26l11 2-2 11-11-2z"/>'
            '<path class="s" stroke-width="3" d="M84 10v20M75 15l18 10M75 25l18-10"/>'
            '<path class="s" stroke-width="5" d="M24 86l-4 8M76 86l4 8"/>')

@icon('well', 'Well-water bath')
def _():
    return ('<path class="f" d="M22 56H78V90H22Z"/><path class="k" stroke-width="2.5" d="M22 68H78M22 80H78M40 56V68M60 68V80M36 80V90M64 80V90"/>'
            '<ellipse class="f" cx="50" cy="56" rx="30" ry="5"/>'
            '<path class="s" stroke-width="4.5" d="M26 54V18M74 54V18M20 18H80M50 18V36"/>'
            '<path class="f" d="M42 36H58L55 48H45Z"/>'
            '<path class="s" stroke-width="3" d="M46 52v4M54 52v4M50 51v6"/>')

@icon('icecream', 'Ice cream')
def _():
    return ('<path class="f" d="M34 52H66L50 94Z"/><path class="k" stroke-width="2" d="M38 58L56 80M46 56L60 70M62 58L44 80M54 56L40 70"/>'
            '<circle class="f" cx="40" cy="46" r="12"/><circle class="f" cx="60" cy="46" r="12"/><circle class="f" cx="50" cy="30" r="13"/>'
            '<path class="f" d="M62 54C64 60 66 64 64 66C62 64 60 60 62 54Z"/><circle class="f" cx="50" cy="14" r="4"/>')

@icon('starfish', 'Starfish')
def _():
    return (f'<path class="f" stroke-linejoin="round" d="{star(50, 54, 42, 17)}"/>'
            '<circle class="k" cx="50" cy="54" r="3"/><circle class="k" cx="50" cy="34" r="2.2"/><circle class="k" cx="31" cy="49" r="2.2"/><circle class="k" cx="69" cy="49" r="2.2"/><circle class="k" cx="39" cy="70" r="2.2"/><circle class="k" cx="61" cy="70" r="2.2"/>')

@icon('shells', 'Shells')
def _():
    return ('<path class="f" d="M44 82L8 50C4 30 22 16 44 16C66 16 84 30 80 50Z"/>'
            '<path class="f" d="M32 80H56L54 90H34Z"/><path class="f" d="M30 80L22 86L30 90ZM58 80L66 86L58 90Z"/>'
            '<path class="k" stroke-width="2.5" d="M44 80L14 46M44 80L24 28M44 80L44 20M44 80L64 28M44 80L74 46"/>'
            '<path class="f" d="M84 94C74 94 68 84 72 72L88 56C94 66 96 84 84 94Z"/><path class="k" stroke-width="2" d="M76 80C82 80 84 74 82 70M74 88C82 88 88 82 88 74"/>')

@icon('dog', 'Beach dogs')
def _():
    return ('<path class="f" d="M20 52C20 44 28 42 36 42H60L64 32L68 24L72 32C80 32 88 36 88 42C88 47 84 49 79 49L74 51V82H67V62H40V82H33V60C25 60 20 58 20 52Z"/>'
            '<path class="s" stroke-width="5" d="M22 48C14 44 12 34 17 26"/>'
            '<circle class="k" cx="76" cy="38" r="2.2"/><path class="f" d="M64 32L58 44L66 42Z"/>'
            '<path class="s" stroke-width="3" d="M90 30l6-4M92 38h6"/>')

@icon('cat', 'House cats')
def _():
    return ('<path class="f" d="M50 42C68 42 74 62 72 82C72 90 28 90 28 82C26 62 32 42 50 42Z"/>'
            '<circle class="f" cx="50" cy="32" r="14"/><path class="f" d="M38 26L38 10L48 20Z"/><path class="f" d="M62 26L62 10L52 20Z"/>'
            '<circle class="k" cx="44" cy="31" r="2.3"/><circle class="k" cx="56" cy="31" r="2.3"/>'
            '<path class="s" stroke-width="5" d="M72 84C88 84 92 68 82 60"/>')

@icon('peacock', 'Peacocks')
def _():
    o = []
    for i in range(9):
        a = math.radians(200 + i * 17.5)
        x, y = 40 + 46 * math.cos(a), 74 + 46 * math.sin(a)
        o.append(f'<path class="s2" stroke-width="2.5" d="M40 74L{x:.1f} {y:.1f}"/><circle class="f2" cx="{x:.1f}" cy="{y:.1f}" r="6"/><circle class="f" cx="{x:.1f}" cy="{y:.1f}" r="2.6"/>')
    o.append('<path class="f" d="M34 82C30 70 40 60 52 62C60 48 62 36 70 30C76 28 80 32 78 38C74 44 70 50 70 62C70 74 60 86 46 86C40 86 36 84 34 82Z"/>')
    o.append('<path class="f" d="M76 32L88 34L78 38Z"/><circle class="k" cx="74" cy="33" r="1.8"/>')
    o.append('<path class="s" stroke-width="2" d="M72 28L68 18M74 28L74 17M76 29L80 19"/><circle class="f" cx="68" cy="17" r="2"/><circle class="f" cx="74" cy="16" r="2"/><circle class="f" cx="80" cy="18" r="2"/>')
    o.append('<path class="s" stroke-width="3.5" d="M50 86L48 96M58 84L60 96"/>')
    return ''.join(o)

@icon('bumpy', 'Bumpy roads')
def _():
    return ('<path class="f" d="M0 80C10 70 20 70 28 78C38 88 46 70 56 70C66 70 70 82 80 80C88 78 92 72 100 74V100H0Z"/>'
            '<g transform="rotate(-12 50 50)"><path class="f" d="M20 52H60L65 46H80L85 54V64H20Z"/><path class="s" stroke-width="3.5" d="M28 52L30 38H52L54 52M65 46L70 34"/>'
            '<circle class="k" cx="34" cy="66" r="10"/><circle class="k" cx="74" cy="66" r="10"/><circle class="f" cx="34" cy="66" r="8"/><circle class="f" cx="74" cy="66" r="8"/><circle class="k" cx="34" cy="66" r="2.5"/><circle class="k" cx="74" cy="66" r="2.5"/></g>'
            '<path class="s" stroke-width="3" d="M14 36l-6-6M12 48H2M30 24l-2-8M88 30l6-6"/>')

@icon('prawn', 'Prawn ghee roast')
def _():
    o = ['<path class="s" stroke-width="15" d="M30 30C58 22 80 40 74 62C70 76 56 82 44 76"/>']
    o.append('<path class="k" stroke-width="2.5" d="M44 20L42 38M56 22L52 40M68 30L60 44M76 44L64 50M76 58L62 58M70 70L60 66"/>')
    o.append('<path class="f" d="M44 76L30 70L32 86L40 80L44 92L48 80Z"/>')
    o.append('<circle class="f" cx="24" cy="32" r="8"/><circle class="k" cx="22" cy="30" r="2"/>')
    o.append('<path class="s" stroke-width="2.5" d="M18 30C8 24 4 12 6 4M20 36C6 36 2 46 2 56"/>')
    o.append('<circle class="f" cx="84" cy="80" r="3"/><circle class="f" cx="90" cy="70" r="2.4"/><circle class="f" cx="80" cy="90" r="2.4"/>')
    return ''.join(o)

@icon('fish', 'Fish tawa fry')
def _():
    return ('<ellipse class="s" stroke-width="5" cx="46" cy="58" rx="40" ry="26"/><path class="s" stroke-width="7" d="M84 56H98"/>'
            '<path class="f" d="M16 58C28 44 52 42 66 58C52 72 28 72 16 58Z"/><path class="f" d="M64 58L78 48V68Z"/>'
            '<path class="k" stroke-width="2.5" d="M32 52L36 64M42 50L46 66M52 52L56 64"/><circle class="k" cx="24" cy="55" r="2.2"/>'
            '<path class="s" stroke-width="3" d="M30 26q-4-6 0-10M46 24q-4-6 0-10"/>')

@icon('falls', 'Waterfall days')
def _():
    return ('<path class="f" d="M0 14C10 8 26 8 34 14V26H0Z"/><path class="f" d="M66 14C74 8 90 8 100 14V26H66Z"/>'
            '<circle class="f" cx="10" cy="10" r="7"/><circle class="f" cx="22" cy="7" r="7"/><circle class="f" cx="80" cy="8" r="7"/><circle class="f" cx="92" cy="11" r="6"/>'
            '<path class="f" d="M32 18H68C70 46 68 66 74 82H26C32 66 30 46 32 18Z"/>'
            '<path class="k" stroke-width="3" d="M40 24C41 44 39 62 37 78M48 24C49 44 48 62 47 78M56 24C56 44 56 62 56 78M62 24C63 44 63 62 66 78"/>'
            '<path class="f" d="M4 90C20 80 80 80 96 90C80 99 20 99 4 90Z"/><path class="k" stroke-width="2.5" d="M28 90q6-4 12 0t12 0t12 0"/>'
            '<circle class="f" cx="18" cy="78" r="4"/><circle class="f" cx="84" cy="78" r="4"/><circle class="f" cx="12" cy="70" r="2.5"/><circle class="f" cx="90" cy="70" r="2.5"/>')

@icon('bio', 'Bioluminescence')
def _():
    return ('<path class="f2" d="M18 14A10 10 0 1 0 28 26A8 8 0 1 1 18 14Z"/>'
            '<path class="f2" d="M2 46C18 38 34 38 50 44C66 50 82 50 98 42V88C98 93 94 97 88 97H12C6 97 2 93 2 88Z"/>'
            '<path class="s" stroke-width="3.2" d="M10 60q8-6 16 0t16 0M58 72q8-6 16 0t16 0M14 84q8-6 16 0t16 0"/>'
            '<path class="s3" stroke-width="4.5" d="M86 4L60 58"/><path class="f3" d="M62 52L54 70L50 64L56 50Z"/>'
            '<circle class="f" cx="50" cy="72" r="3.5"/><circle class="f" cx="60" cy="74" r="2.6"/><circle class="f" cx="44" cy="66" r="2.4"/><circle class="f" cx="56" cy="80" r="2.2"/>'
            '<circle class="f" cx="30" cy="70" r="1.8"/><circle class="f" cx="76" cy="62" r="1.8"/><circle class="f" cx="84" cy="82" r="2"/><circle class="f" cx="22" cy="92" r="1.6"/>'
            '<circle class="f2" cx="44" cy="12" r="1.8"/><circle class="f2" cx="66" cy="20" r="1.6"/><circle class="f2" cx="36" cy="26" r="1.4"/>')

@icon('crash', 'Crashing waves')
def _():
    return ('<path class="f" d="M2 92C20 90 30 64 48 44C62 28 88 28 92 46C95 58 80 62 78 54C76 46 84 44 88 48C88 70 92 84 100 92Z"/>'
            '<path class="k" stroke-width="3" d="M30 74C36 62 44 52 54 46M44 82C50 70 58 62 68 58"/>'
            '<circle class="f" cx="94" cy="28" r="3.5"/><circle class="f" cx="86" cy="18" r="2.5"/><circle class="f" cx="98" cy="40" r="2.5"/><circle class="f" cx="76" cy="20" r="2"/>')


# small fillers that tighten the silhouette without competing with the main illustrations
FILLERS = {
    'mstar': lambda: f'<path class="f" d="{star(50, 52, 44, 18)}"/>',
    'mshell': lambda: '<path class="f" d="M50 88L10 48C8 24 30 12 50 12C70 12 92 24 90 48Z"/><path class="k" stroke-width="6" d="M50 84L22 40M50 84L50 18M50 84L78 40"/>',
    'mwave': lambda: '<path class="s" stroke-width="12" d="M8 60q10-22 21 0t21 0t21 0t21 0"/>',
    'mdots': lambda: '<circle class="f" cx="26" cy="50" r="14"/><circle class="f" cx="62" cy="34" r="10"/><circle class="f" cx="70" cy="70" r="12"/>',
    'mleaf': lambda: '<path class="f" d="M12 88C12 40 40 12 90 10C88 60 60 88 12 88Z"/><path class="k" stroke-width="5" d="M18 82L78 22"/>',
    'mspark': lambda: '<path class="f" d="M50 4C54 38 62 46 96 50C62 54 54 62 50 96C46 62 38 54 4 50C38 46 46 38 50 4Z"/>',
}


# close-to-life colours for the colourful lifestyle board (breaks the brand palette on purpose)
COLORS = {
    'chai': ('#9C5A2E',), 'dance': ('#C8553D',), 'jeep': ('#FFFFFF', '#231F20', '#F2A33A'), 'wakeup': ('#2B2D2F', '#8A9096', '#F26B21'),
    'warmup': ('#D96A22',), 'popup': ('#2E86AB',), 'ride': ('#1F78A8',), 'meet': ('#25998B',),
    'fun': ('#7B5EA7',), 'archery': ('#D64545',), 'shuttle': ('#2F7D4F',), 'volley': ('#B0830C',),
    'cricket': ('#B5793A',), 'cycle': ('#1F6F8B',), 'kayak': ('#E8772E', '#1F6F8B'), 'skate': ('#8E5A9B', '#8A9096', '#F2C12E'),
    'sunset': ('#D3700E',), 'beach': ('#3E8E41',), 'temple': ('#9E4A2C',),
    'scooty': ('#2C7FB8', '#231F20', '#F2C12E'), 'car': ('#C0392B',), 'auto': ('#F2C12E', '#231F20'),
    'cook': ('#A87B1C',), 'camp': ('#2E8B57',), 'bonfire': ('#E8562A', '#7A4A2A', '#F6C445'),
    'icebath': ('#2D91D2',), 'well': ('#B5651D',), 'icecream': ('#DA6187',), 'starfish': ('#E75E42',),
    'shells': ('#B77E3C',), 'dog': ('#8B5A2B',), 'cat': ('#6D6875',), 'peacock': ('#1B5FA8', '#2E8B57'),
    'bumpy': ('#8B5A2B',), 'prawn': ('#EC5B2B',), 'fish': ('#C8782A',), 'falls': ('#3B96B5',), 'crash': ('#1F6F8B',),
    'bio': ('#3FD8E8', '#13294B', '#E8772E'),
}
FILLER_COLORS = {'mstar': '#E8664B', 'mshell': '#C9965B', 'mwave': '#3B96B5', 'mdots': '#E2A90F', 'mleaf': '#3E8E41', 'mspark': '#F2C12E'}
