# Generates the README banners (stacked + wide) and the icon: python3 docs/images/generate_logo.py docs/images
# Original artwork: hand-made letterforms mixing a 90s shareware-box look (bevelled
# frames, tech-panel top half, brick bottom half) with a lowercase "service" and a
# green "now"-style O. No id Software or ServiceNow artwork files are used.
import math, random, sys
OUT = sys.argv[1]

def circle(cx, cy, r, n=48):
    return [(cx + r*math.cos(2*math.pi*i/n), cy + r*math.sin(2*math.pi*i/n)) for i in range(n)]

def arc(cx, cy, r, t0, t1, n):
    return [(cx + r*math.cos(t0 + (t1-t0)*i/n), cy + r*math.sin(t0 + (t1-t0)*i/n)) for i in range(n+1)]

def now_o():
    """Green "now" O: the same chamfered top as the other O, a round bottom with a notch (10 units wide)."""
    cx, cy, R = 5, 8.5, 5          # round bottom half
    nx, ny, r = 5, 14, 1.8         # notch bitten out of the bottom
    dd = ny - cy; a = (R*R - r*r + dd*dd) / (2*dd); h = math.sqrt(R*R - a*a)
    tr = math.atan2(a, h); tl = math.atan2(a, -h)                 # where the two circles meet
    outer = arc(cx, cy, R, tl, math.pi, 24)                       # bottom-left curve up to the left side
    outer += [(0,1.5), (1.5,0), (8.5,0), (10,1.5)]                # chamfered top, like the other O
    outer += arc(cx, cy, R, 0, tr, 24)                            # right side down to the notch
    nr = math.atan2(cy + a - ny, h); nl = math.atan2(cy + a - ny, -h)
    outer += arc(nx, ny, r, nr, nl - 2*math.pi if nl > nr else nl, 20)[1:-1]   # notch, over its top
    hole = [(3.2,3), (6.8,3)] + arc(5, 8.4, 1.8, 0, math.pi, 24)  # flat-topped counter, round bottom
    # stretch the round bottom so its lowest points sit at y=14, the tip of the other O
    k = (14 - cy) / (max(y for _, y in outer) - cy)
    stretch = lambda ring: [(x, cy + (y-cy)*k if y > cy else y) for x, y in ring]
    return [stretch(outer), stretch(hole)]

BIG = {  # 14 units tall, chevron bottoms
 'D': (10, [[(0,0),(7.5,0),(10,2.5),(10,11.5),(5,14),(0,11.5)],
            [(3.2,3),(5.8,3),(6.8,4),(6.8,9.6),(5,10.6),(3.2,9.6)]]),
 'O': (10, [[(1.5,0),(8.5,0),(10,1.5),(10,11.5),(5,14),(0,11.5),(0,1.5)],
            [(3.2,3),(6.8,3),(6.8,9.6),(5,10.6),(3.2,9.6)]]),
 'N': (10, now_o()),   # the green "now" O
 'M': (12, [[(0,0),(3.2,0),(6,4.6),(8.8,0),(12,0),(12,12.4),(10.4,14),(8.8,12.4),(8.8,7.2),
             (6,11.2),(3.2,7.2),(3.2,12.4),(1.6,14),(0,12.4)]]),
}

PAL = {
 'hot':   dict(join='miter', tech=('#3f7189','#1d3a4a','#86bdd0','#2a5267','#a9d6e4'), brick=('#e57a2c','#a8420f'),
               side=('#b24a14','#6e2306'), bevel=('#bfe4ef','#6fa3b8','#f08a4b','#ffd27a','#f28a35'),
               edge='#5a1a05', outline='#3a1002', hole='#1a0500'),
 'now':   dict(join='round', tech=('#2f6e3a','#163a1d','#9be88a','#21512a','#c4f5b6'), brick=('#4fc23c','#23781a'),
               side=('#2e8a22','#14470d'), bevel=('#e6ffdc','#9ef08c','#62d84e','#d6ffc6','#3fae2e'),
               edge='#123d0c', outline='#0c2a08', hole='#041402'),
}

def word(text, unit, gap, x0, y0):
    letters=[]; x=x0
    for ch in text:
        w, rings = BIG[ch]
        rs = [[(x+px*unit, y0+py*unit) for px,py in r] for r in rings]
        letters.append(dict(rings=rs, pal='now' if ch=='N' else 'hot'))
        x += w*unit + gap
    return letters

def width(text, unit, gap):
    return sum(BIG[c][0] for c in text)*unit + (len(text)-1)*gap

def flare(letters, cx, top, half, k):  # top stays flat, letters grow toward the edges
    for L in letters:
        L['rings'] = [[(x, top+(y-top)*(1+k*((x-cx)/half)**2)) for x,y in r] for r in L['rings']]
    return letters

def d(polys, dx=0, dy=0):
    return ''.join('M'+' L'.join(f'{x+dx:.1f},{y+dy:.1f}' for x,y in r)+'Z' for r in polys)

def circuit_tile(seed, bg, pipe, hi, panel, panel_hi):
    rnd = random.Random(seed); s=[f'<rect width="96" height="96" fill="{bg}"/>']
    for _ in range(9):
        x, y = rnd.randrange(0,96,8), rnd.randrange(0,96,8); pts=[(x,y)]
        for _ in range(3):
            if rnd.random()<.5: x=rnd.randrange(0,96,8)
            else: y=rnd.randrange(0,96,8)
            pts.append((x,y))
        p=' '.join(f'{a},{b}' for a,b in pts)
        s.append(f'<polyline points="{p}" fill="none" stroke="{pipe}" stroke-width="5" stroke-linejoin="round"/>')
        s.append(f'<polyline points="{p}" fill="none" stroke="{hi}" stroke-width="1.6" stroke-linejoin="round"/>')
    for _ in range(6):
        x, y = rnd.randrange(0,88,8), rnd.randrange(0,88,8); w,h = rnd.choice([(8,16),(16,8),(12,12),(8,24)])
        s.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="2" fill="{panel}" stroke="{panel_hi}" stroke-width="1"/>')
    for _ in range(7):
        x, y = rnd.randrange(4,92,8), rnd.randrange(4,92,8)
        c = rnd.choice(['#ffd24a','#ffd24a','#ff5a3a','#9fe36a','#e6f6fb'])
        s.append(f'<circle cx="{x}" cy="{y}" r="2.4" fill="{c}" stroke="{pipe}" stroke-width="1"/>')
    return '\n'.join(s)

def brick_tile(base, mortar, seed):
    rnd=random.Random(seed); s=[f'<rect width="64" height="48" fill="{base}"/>']
    for row in range(3):
        y=row*16; off = 0 if row%2==0 else 16
        s.append(f'<rect x="0" y="{y}" width="64" height="2" fill="{mortar}"/>')
        for x in range(off, 64+32, 32):
            s.append(f'<rect x="{x%64}" y="{y}" width="2" height="16" fill="{mortar}"/>')
            if rnd.random()<.6:
                s.append(f'<rect x="{(x+rnd.randint(4,20))%64}" y="{y+rnd.randint(4,10)}" width="{rnd.randint(3,8)}" height="2" fill="{mortar}" opacity=".45"/>')
    return '\n'.join(s)

def torn_line(x0, x1, ymid, amp, peaks, seed):
    rnd=random.Random(seed); pts=[]; n=120
    for i in range(n+1):
        t=i/n; tri = 1-abs(((t*peaks)%1)*2-1)
        pts.append((x0+(x1-x0)*t, ymid + amp*(0.5-tri) + rnd.uniform(-3,3)))
    return pts

def defs():
    out=['<defs>']
    for name, P in PAL.items():
        b = P['bevel']
        out.append(f'<pattern id="tech-{name}" width="96" height="96" patternUnits="userSpaceOnUse" patternTransform="scale(.7)">{circuit_tile(4,*P["tech"])}</pattern>')
        out.append(f'<pattern id="brick-{name}" width="64" height="48" patternUnits="userSpaceOnUse">{brick_tile(*P["brick"],2)}</pattern>')
        out.append(f'<pattern id="side-{name}" width="64" height="48" patternUnits="userSpaceOnUse">{brick_tile(*P["side"],9)}</pattern>')
        out.append(f'''<linearGradient id="bevel-{name}" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0" stop-color="{b[0]}"/><stop offset=".07" stop-color="{b[1]}"/>
 <stop offset=".1" stop-color="{b[2]}"/><stop offset=".55" stop-color="{b[3]}"/><stop offset="1" stop-color="{b[4]}"/></linearGradient>''')
        out.append(f'''<linearGradient id="hole-{name}" x1="0" y1="0" x2="1" y2="0">
 <stop offset="0" stop-color="{P["hole"]}" stop-opacity=".8"/><stop offset=".6" stop-color="{P["hole"]}" stop-opacity=".3"/>
 <stop offset="1" stop-color="{P["hole"]}" stop-opacity=".05"/></linearGradient>''')
    out.append('''<linearGradient id="shade" x1="0" y1="0" x2="1" y2="1">
 <stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
 <stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
<radialGradient id="nowglow" cx=".5" cy=".5" r=".5">
 <stop offset=".55" stop-color="#62d84e" stop-opacity=".45"/><stop offset="1" stop-color="#62d84e" stop-opacity="0"/></radialGradient>
</defs>''')
    return '\n'.join(out)

def logo(letters, split, bevel, depth, uid):
    s=[]; sp = 'M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y in split) + f' L{split[-1][0]},-2000 L{split[0][0]},-2000Z'
    s.append(f'<clipPath id="t{uid}"><path d="{sp}"/></clipPath>')
    for L in letters:   # glow behind the green letter
        if L['pal']=='now':
            xs=[x for x,_ in L['rings'][0]]; ys=[y for _,y in L['rings'][0]]
            cx, cy, r = (min(xs)+max(xs))/2, (min(ys)+max(ys))/2, (max(ys)-min(ys))*0.7
            s.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="url(#nowglow)"/>')
    for L in letters:   # extrusions first, so faces always sit on top
        n, rings = L['pal'], L['rings']
        for i in range(depth, 0, -1):
            s.append(f'<path d="{d(rings, i*0.7, i*1.15)}" fill="url(#side-{n})" fill-rule="evenodd"/>')
        s.append(f'<path d="{d(rings, depth*0.7, depth*1.15)}" fill="none" stroke="{PAL[n]["outline"]}" stroke-width="2"/>')
    for k, L in enumerate(letters):
        n, rings = L['pal'], L['rings']; P = PAL[n]; p = d(rings)
        for h in rings[1:]:   # recessed inner walls seen through the counters
            s.append(f'<path d="{d([h])}" fill="url(#side-{n})"/><path d="{d([h])}" fill="url(#hole-{n})"/>')
        s.append(f'<clipPath id="c{uid}{k}"><path d="{p}" clip-rule="evenodd"/></clipPath><g clip-path="url(#c{uid}{k})">')
        s.append(f'<rect x="-2000" y="-2000" width="6000" height="6000" fill="url(#brick-{n})"/>')
        s.append(f'<g clip-path="url(#t{uid})"><rect x="-2000" y="-2000" width="6000" height="6000" fill="url(#tech-{n})"/>'
                 f'<polyline points="{" ".join(f"{x:.1f},{y:.1f}" for x,y in split)}" fill="none" stroke="#000" stroke-width="3" opacity=".35"/></g>')
        s.append('<rect x="-2000" y="-2000" width="6000" height="6000" fill="url(#shade)"/>')
        s.append(f'<path d="{p}" fill="none" stroke="{P["edge"]}" stroke-width="{2*bevel+4}" stroke-linejoin="{P["join"]}"/>')
        s.append(f'<path d="{p}" fill="none" stroke="url(#bevel-{n})" stroke-width="{2*bevel}" stroke-linejoin="{P["join"]}"/>')
        s.append(f'<path d="{p}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linejoin="{P["join"]}"/></g>')
        s.append(f'<path d="{p}" fill="none" stroke="{P["outline"]}" stroke-width="2.5" stroke-linejoin="{P["join"]}"/>')
    return '\n'.join(s)

# lowercase geometric "service": x-height = 1, monoline strokes with round caps
T = 0.26
SERVICE = [
 ('s', .72, 'M.62,.22 C.56,.1 .1,.06 .1,.3 C.1,.52 .62,.45 .62,.7 C.62,.96 .14,.95 .08,.8'),
 ('e', .9,  'M.1,.5 H.82 A.37,.37 0 1 0 .73,.74'),
 ('r', .56, 'M.13,.13 V.87 M.13,.56 C.13,.26 .3,.13 .56,.13'),
 ('v', .84, 'M.08,.13 L.42,.87 L.76,.13'),
 ('i', .26, 'M.13,.13 V.87 M.13,-.22 V-.21'),
 ('c', .84, 'M.75,.26 A.37,.37 0 1 0 .75,.74'),
 ('e', .9,  'M.1,.5 H.82 A.37,.37 0 1 0 .73,.74'),
]
def service_word(cx, top, u, gap=.14):
    total = sum(w for _,w,_ in SERVICE) + gap*(len(SERVICE)-1)
    x = cx - total*u/2; halo=[]; ink=[]
    for _, w, path in SERVICE:
        g = f'transform="translate({x:.1f},{top}) scale({u})"'
        halo.append(f'<path {g} d="{path}" fill="none" stroke="#fff" stroke-width="{T+.14}" stroke-linecap="round" stroke-linejoin="round"/>')
        ink.append(f'<path {g} d="{path}" fill="none" stroke="#111" stroke-width="{T}" stroke-linecap="round" stroke-linejoin="round"/>')
        x += (w+gap)*u
    return '\n'.join(halo + ink)

def svg(w, h, label, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" '
            f'role="img" aria-label="{label}">\n<title>{label}</title>\n{defs()}\n{body}\n</svg>\n')

# ---------- banner (transparent, readable on light and dark READMEs) ----------
BW, BH = 1200, 600
unit, gap = 22, 24
tw = width('DONM', unit, gap); x0 = (BW-tw)/2; top = 158
letters = flare(word('DONM', unit, gap, x0, top), BW/2, top, tw/2, 0.30)
split = torn_line(x0-40, x0+tw+40, top+7.2*unit, 3.2*unit, 4, 1)
body = service_word(BW/2, 48, 72) + logo(letters, split, 9, 16, 'b')
open(f'{OUT}/servicedoom-banner.svg', 'w').write(svg(BW, BH, 'ServiceDOOM', body))

# ---------- icon: the green "now" O in DOOM dress ----------
IW = 512; u = 25
ic = word('N', u, 0, (IW-10*u)/2 - 8, IW/2 - 7*u - 8)
isplit = torn_line(0, IW, IW/2 - 8, 2.5*u, 1.5, 3)
body = (f'<rect width="{IW}" height="{IW}" rx="96" fill="#14181d"/>'
        f'<rect x="8" y="8" width="{IW-16}" height="{IW-16}" rx="88" fill="none" stroke="#62d84e" stroke-width="6"/>'
        + logo(ic, isplit, 10, 14, 'i'))
open(f'{OUT}/servicedoom-icon.svg', 'w').write(svg(IW, IW, 'ServiceDOOM icon', body))

# ---------- wide banner: "service" and DOOM on one line ----------
WH = 440; su = 118; wunit, wgap = 18, 20; pad, sep = 40, 46
sv_w = (sum(w for _,w,_ in SERVICE) + .14*(len(SERVICE)-1)) * su
dw = width('DONM', wunit, wgap)
WW = int(pad + sv_w + sep + dw + pad + 20)
wtop = 62; dx0 = pad + sv_w + sep
wl = flare(word('DONM', wunit, wgap, dx0, wtop), dx0 + dw/2, wtop, dw/2, 0.30)
wsplit = torn_line(dx0-40, dx0+dw+40, wtop+7.2*wunit, 3.2*wunit, 4, 1)
baseline = wtop + 11.5*wunit          # "service" sits on the line where the letters' chevrons start
body = service_word(pad + sv_w/2, baseline - su, su) + logo(wl, wsplit, 8, 14, 'w')
open(f'{OUT}/servicedoom-banner-wide.svg', 'w').write(svg(WW, WH, 'ServiceDOOM', body))
print('wide banner', WW, 'x', WH)
