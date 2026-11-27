# Generates the README banner and icon: python3 docs/images/generate_logo.py docs/images
# Original artwork: hand-made letterforms in a 90s shareware-box style (bevelled
# frames, tech-panel top half, brick bottom half). No id Software assets are used.
import random, sys
OUT = sys.argv[1]

BIG = {  # 14 units tall, chevron bottoms
 'D': (10, [[(0,0),(7.5,0),(10,2.5),(10,11.5),(5,14),(0,11.5)],
            [(3.2,3),(5.8,3),(6.8,4),(6.8,9.6),(5,10.6),(3.2,9.6)]]),
 'O': (10, [[(1.5,0),(8.5,0),(10,1.5),(10,11.5),(5,14),(0,11.5),(0,1.5)],
            [(3.2,3),(6.8,3),(6.8,9.6),(5,10.6),(3.2,9.6)]]),
 'M': (12, [[(0,0),(3.2,0),(6,4.6),(8.8,0),(12,0),(12,12.4),(10.4,14),(8.8,12.4),(8.8,7.2),
             (6,11.2),(3.2,7.2),(3.2,12.4),(1.6,14),(0,12.4)]]),
}
SMALL = {  # 8 units tall
 'S': (6, [[(1,0),(6,0),(6,2),(2,2),(2,3),(5,3),(6,4),(6,7),(5,8),(0,8),(0,6),(4,6),(4,5),(1,5),(0,4),(0,1)]]),
 'E': (6, [[(0,0),(6,0),(6,2),(2,2),(2,3),(5,3),(5,5),(2,5),(2,6),(6,6),(6,8),(0,8)]]),
 'R': (6, [[(0,0),(5,0),(6,1),(6,4),(5,5),(6,8),(4,8),(3,5),(2,5),(2,8),(0,8)],[(2,2),(4,2),(4,3),(2,3)]]),
 'V': (6, [[(0,0),(2,0),(3,5),(4,0),(6,0),(4,8),(2,8)]]),
 'I': (2, [[(0,0),(2,0),(2,8),(0,8)]]),
 'C': (6, [[(1,0),(6,0),(6,2),(2,2),(2,6),(6,6),(6,8),(1,8),(0,7),(0,1)]]),
}

HOLES = []  # indexes of counter (inner) rings, filled as recessed walls

def word(text, font, unit, gap, x0, y0):
    polys=[]; x=x0
    for ch in text:
        w, rings = font[ch]
        for i, r in enumerate(rings):
            if i: HOLES.append(len(polys))
            polys.append([(x+px*unit, y0+py*unit) for px,py in r])
        x += w*unit + gap
    return polys, x-gap

def width(text, font, unit, gap):
    return sum(font[c][0] for c in text)*unit + (len(text)-1)*gap

def flare(polys, cx, top, half, k):  # top stays flat, letters grow toward the edges
    return [[(x, top+(y-top)*(1+k*((x-cx)/half)**2)) for x,y in r] for r in polys]

def d(polys, dx=0, dy=0):
    return ''.join('M'+' L'.join(f'{x+dx:.1f},{y+dy:.1f}' for x,y in r)+'Z' for r in polys)

def circuit_tile(seed):
    rnd = random.Random(seed); s=[]
    s.append('<rect width="96" height="96" fill="#3f7189"/>')
    for _ in range(9):   # pipes
        x, y = rnd.randrange(0,96,8), rnd.randrange(0,96,8)
        pts=[(x,y)]
        for _ in range(3):
            if rnd.random()<.5: x=rnd.randrange(0,96,8)
            else: y=rnd.randrange(0,96,8)
            pts.append((x,y))
        p=' '.join(f'{a},{b}' for a,b in pts)
        s.append(f'<polyline points="{p}" fill="none" stroke="#1d3a4a" stroke-width="5" stroke-linejoin="round"/>')
        s.append(f'<polyline points="{p}" fill="none" stroke="#86bdd0" stroke-width="1.6" stroke-linejoin="round"/>')
    for _ in range(6):   # panels
        x, y = rnd.randrange(0,88,8), rnd.randrange(0,88,8); w,h = rnd.choice([(8,16),(16,8),(12,12),(8,24)])
        s.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="2" fill="#2a5267" stroke="#a9d6e4" stroke-width="1"/>')
    for _ in range(7):   # leds / rivets
        x, y = rnd.randrange(4,92,8), rnd.randrange(4,92,8)
        c = rnd.choice(['#ffd24a','#ffd24a','#ff5a3a','#9fe36a','#c9e6ef'])
        s.append(f'<circle cx="{x}" cy="{y}" r="2.4" fill="{c}" stroke="#14303d" stroke-width="1"/>')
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
        t=i/n; x=x0+(x1-x0)*t
        tri = 1-abs(((t*peaks)%1)*2-1)          # 0..1 zigzag
        pts.append((x, ymid + amp*(0.5-tri) + rnd.uniform(-3,3)))
    return pts

DEFS = f'''<defs>
<pattern id="tech" width="96" height="96" patternUnits="userSpaceOnUse" patternTransform="scale(.7)">{circuit_tile(4)}</pattern>
<pattern id="brick" width="64" height="48" patternUnits="userSpaceOnUse">{brick_tile("#e57a2c","#a8420f",2)}</pattern>
<pattern id="brickside" width="64" height="48" patternUnits="userSpaceOnUse">{brick_tile("#b24a14","#6e2306",9)}</pattern>
<linearGradient id="bevel" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0" stop-color="#bfe4ef"/><stop offset=".07" stop-color="#6fa3b8"/>
 <stop offset=".1" stop-color="#f08a4b"/><stop offset=".55" stop-color="#ffd27a"/><stop offset="1" stop-color="#f28a35"/>
</linearGradient>
<linearGradient id="shade" x1="0" y1="0" x2="1" y2="1">
 <stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
 <stop offset="1" stop-color="#3a0d00" stop-opacity=".35"/>
</linearGradient>
<linearGradient id="hole" x1="0" y1="0" x2="1" y2="0">
 <stop offset="0" stop-color="#1a0500" stop-opacity=".75"/><stop offset=".6" stop-color="#1a0500" stop-opacity=".25"/>
 <stop offset="1" stop-color="#1a0500" stop-opacity=".05"/>
</linearGradient>
<linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0" stop-color="#f4f6f8"/><stop offset=".45" stop-color="#9aa3ad"/>
 <stop offset=".55" stop-color="#5d6670"/><stop offset="1" stop-color="#c9d0d6"/>
</linearGradient>
</defs>'''

def logo(polys, split, bevel, depth, uid):
    p = d(polys); s=[]
    # extrusion
    for i in range(depth, 0, -1):
        s.append(f'<path d="{d(polys, i*0.7, i*1.15)}" fill="url(#brickside)" fill-rule="evenodd"/>')
    s.append(f'<path d="{d(polys, depth*0.7, depth*1.15)}" fill="none" stroke="#4a1503" stroke-width="2"/>')
    holes = [polys[i] for i in HOLES if i < len(polys)]
    if holes:  # recessed inner walls seen through the counters
        for h in holes:
            s.append(f'<path d="{d([h])}" fill="url(#brickside)"/><path d="{d([h])}" fill="url(#hole)"/>')
    s.append(f'<clipPath id="c{uid}"><path d="{p}" clip-rule="evenodd"/></clipPath>')
    sp = 'M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y in split) + f' L{split[-1][0]},-2000 L{split[0][0]},-2000Z'
    s.append(f'<clipPath id="t{uid}"><path d="{sp}"/></clipPath>')
    s.append(f'<g clip-path="url(#c{uid})">')
    s.append(f'<rect x="-2000" y="-2000" width="6000" height="6000" fill="url(#brick)"/>')
    s.append(f'<g clip-path="url(#t{uid})"><rect x="-2000" y="-2000" width="6000" height="6000" fill="url(#tech)"/>'
             f'<polyline points="{" ".join(f"{x:.1f},{y:.1f}" for x,y in split)}" fill="none" stroke="#2b1408" stroke-width="3" opacity=".6"/></g>')
    s.append(f'<rect x="-2000" y="-2000" width="6000" height="6000" fill="url(#shade)"/>')
    s.append(f'<path d="{p}" fill="none" stroke="#5a1a05" stroke-width="{2*bevel+4}" stroke-linejoin="miter"/>')
    s.append(f'<path d="{p}" fill="none" stroke="url(#bevel)" stroke-width="{2*bevel}" stroke-linejoin="miter"/>')
    s.append(f'<path d="{p}" fill="none" stroke="#fff3c9" stroke-opacity=".7" stroke-width="3" stroke-linejoin="miter"/>')
    s.append('</g>')
    s.append(f'<path d="{p}" fill="none" stroke="#3a1002" stroke-width="2.5" stroke-linejoin="miter"/>')
    return '\n'.join(s)

def steel(polys):
    return (f'<path d="{d(polys,2.5,3.5)}" fill="#1b1f24" fill-rule="evenodd"/>'
            f'<path d="{d(polys)}" fill="url(#steel)" fill-rule="evenodd" stroke="#1b1f24" stroke-width="2"/>')

def svg(w, h, label, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" '
            f'role="img" aria-label="{label}">\n<title>{label}</title>\n{DEFS}\n{body}\n</svg>\n')

# ---------- banner (transparent, works on light and dark READMEs) ----------
BW, BH = 1200, 560
unit, gap = 22, 24
tw = width('DOOM', BIG, unit, gap); x0 = (BW-tw)/2; top = 118
dp, _ = word('DOOM', BIG, unit, gap, x0, top)
dp = flare(dp, BW/2, top, tw/2, 0.30)
split = torn_line(x0-40, x0+tw+40, top+7.2*unit, 3.2*unit, 4, 1)
su, sg = 7, 12
sw = width('SERVICE', SMALL, su, sg)
spol, _ = word('SERVICE', SMALL, su, sg, (BW-sw)/2, 30)
body = (f'<rect x="{(BW-sw)/2-34}" y="50" width="16" height="16" fill="#62d84e" stroke="#1b1f24" stroke-width="2"/>'
        f'<rect x="{(BW+sw)/2+18}" y="50" width="16" height="16" fill="#62d84e" stroke="#1b1f24" stroke-width="2"/>'
        + steel(spol) + logo(dp, split, 9, 16, 'b'))
open(f'{OUT}/servicedoom-banner.svg', 'w').write(svg(BW, BH, 'ServiceDOOM', body))

# ---------- icon ----------
HOLES.clear()
IW = 512; u = 25
ip, _ = word('D', BIG, u, 0, (IW-10*u)/2 - 8, 70)
isplit = torn_line(0, IW, 70+6.5*u, 2.5*u, 1.5, 3)
body = (f'<rect width="{IW}" height="{IW}" rx="96" fill="#14181d"/>'
        f'<rect x="8" y="8" width="{IW-16}" height="{IW-16}" rx="88" fill="none" stroke="#62d84e" stroke-width="6"/>'
        + logo(ip, isplit, 10, 14, 'i'))
open(f'{OUT}/servicedoom-icon.svg', 'w').write(svg(IW, IW, 'ServiceDOOM icon', body))
