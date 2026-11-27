# Generates the README banner and icon: python3 docs/images/generate_logo.py docs/images
import random, sys
OUT = sys.argv[1]

BIG = {  # 10 x 12 grid
 'D': [[(0,0),(8,0),(10,2),(10,10),(8,12),(0,12)], [(3,3),(6.5,3),(7,3.5),(7,8.5),(6.5,9),(3,9)]],
 'O': [[(2,0),(8,0),(10,2),(10,10),(8,12),(2,12),(0,10),(0,2)], [(3,3),(7,3),(7,9),(3,9)]],
 'M': [[(0,0),(3,0),(5,4),(7,0),(10,0),(10,12),(7,12),(7,6.5),(5,9.5),(3,6.5),(3,12),(0,12)]],
}
SMALL = {  # 6 x 8 grid
 'S': [[(1,0),(6,0),(6,2),(2,2),(2,3),(5,3),(6,4),(6,7),(5,8),(0,8),(0,6),(4,6),(4,5),(1,5),(0,4),(0,1)]],
 'E': [[(0,0),(6,0),(6,2),(2,2),(2,3),(5,3),(5,5),(2,5),(2,6),(6,6),(6,8),(0,8)]],
 'R': [[(0,0),(5,0),(6,1),(6,4),(5,5),(6,8),(4,8),(3,5),(2,5),(2,8),(0,8)], [(2,2),(4,2),(4,3),(2,3)]],
 'V': [[(0,0),(2,0),(3,5),(4,0),(6,0),(4,8),(2,8)]],
 'I': [[(0,0),(2,0),(2,8),(0,8)]],
 'C': [[(1,0),(6,0),(6,2),(2,2),(2,6),(6,6),(6,8),(1,8),(0,7),(0,1)]],
}
W = {'I':2}

def word(text, font, unit, gap, x0, y0, wdef):
    polys=[]; x=x0
    for ch in text:
        for ring in font[ch]:
            polys.append([(x+px*unit, y0+py*unit) for px,py in ring])
        x += W.get(ch,wdef)*unit + gap
    return polys, x-gap

def flare(polys, cx, cy, half, k):
    return [[(x, cy+(y-cy)*(1+k*((x-cx)/half)**2)) for x,y in r] for r in polys]

def path(polys, dx=0, dy=0):
    return ''.join('M'+' L'.join(f'{x+dx:.1f},{y+dy:.1f}' for x,y in r)+'Z' for r in polys)

def fire(w, h, ybase, rows, cell, seed):
    rnd = random.Random(seed); cols=['#2a0700','#7a1300','#c22a00','#ef5a00','#ff9a1a','#ffd257']
    out=[]
    for c in range(0, w, cell):
        hgt = rnd.randint(rows//3, rows)
        for r in range(hgt):
            t = r/rows
            idx = max(0, min(5, int((1-t)*6 - rnd.random()*1.6)))
            if rnd.random() < 0.15 + t*0.5: continue
            out.append(f'<rect x="{c}" y="{ybase-(r+1)*cell}" width="{cell}" height="{cell}" fill="{cols[idx]}"/>')
    return '\n'.join(out)

def embers(w, h, n, seed, ymax):
    rnd=random.Random(seed)
    return '\n'.join(f'<rect x="{rnd.uniform(0,w):.0f}" y="{rnd.uniform(0,ymax):.0f}" width="{s}" height="{s}" fill="{rnd.choice(["#ff9a1a","#ffd257","#ef5a00"])}" opacity="{rnd.uniform(.35,.9):.2f}"/>' for s in [rnd.choice([3,4,6]) for _ in range(n)])

DEFS = '''<defs>
<linearGradient id="hot" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0" stop-color="#fff2a8"/><stop offset=".22" stop-color="#ffc233"/>
 <stop offset=".5" stop-color="#ff6a00"/><stop offset=".8" stop-color="#c41a00"/><stop offset="1" stop-color="#6e0800"/>
</linearGradient>
<linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0" stop-color="#f4f6f8"/><stop offset=".45" stop-color="#9aa3ad"/>
 <stop offset=".55" stop-color="#5d6670"/><stop offset="1" stop-color="#c9d0d6"/>
</linearGradient>
<radialGradient id="glow" cx=".5" cy=".55" r=".6">
 <stop offset="0" stop-color="#5a0e00"/><stop offset=".6" stop-color="#1c0402"/><stop offset="1" stop-color="#0b0403"/>
</radialGradient>
<radialGradient id="ring" cx=".5" cy=".5" r=".5">
 <stop offset=".72" stop-color="#62d84e" stop-opacity="0"/><stop offset=".86" stop-color="#62d84e" stop-opacity=".55"/><stop offset="1" stop-color="#62d84e" stop-opacity="0"/>
</radialGradient>
<filter id="blur"><feGaussianBlur stdDeviation="10"/></filter>
</defs>'''

def logo(polys, depth):
    p = path(polys)
    s = [f'<path d="{path(polys,8,10)}" fill="#ff4400" opacity=".55" filter="url(#blur)" fill-rule="evenodd"/>']
    for i in range(depth,0,-1):
        s.append(f'<path d="{path(polys,i*1.2,i*1.6)}" fill="{"#2b0600" if i>2 else "#5c0d00"}" fill-rule="evenodd"/>')
    s.append(f'<path d="{p}" fill="url(#hot)" fill-rule="evenodd" stroke="#1a0300" stroke-width="3" stroke-linejoin="miter"/>')
    s.append(f'<path d="{path(polys,0,2.5)}" fill="none" stroke="#fff6c4" stroke-opacity=".35" stroke-width="1.5" transform="translate(0,-4)"/>')
    return '\n'.join(s)

def steel(polys):
    return (f'<path d="{path(polys,3,4)}" fill="#000" opacity=".7" fill-rule="evenodd"/>'
            f'<path d="{path(polys)}" fill="url(#steel)" fill-rule="evenodd" stroke="#1b1f24" stroke-width="2"/>')

# ---------- banner ----------
BW,BH=1200,440
unit,gap=18,30
tw=4*10*unit+3*gap; x0=(BW-tw)/2
dpolys,_=word('DOOM',BIG,unit,gap,x0,132,10)
dpolys=flare(dpolys,BW/2,240,tw/2,0.22)
su,sg=6.5,11
sw=sum(W.get(c,6) for c in 'SERVICE')*su+6*sg
spolys,_=word('SERVICE',SMALL,su,sg,(BW-sw)/2,30,6)
banner=f'''<svg xmlns="http://www.w3.org/2000/svg" width="{BW}" height="{BH}" viewBox="0 0 {BW} {BH}" role="img" aria-label="ServiceDOOM">
<title>ServiceDOOM</title>
{DEFS}
<rect width="{BW}" height="{BH}" rx="18" fill="url(#glow)"/>
<g opacity=".7">{fire(BW,BH,BH,7,12,7)}</g>
{embers(BW,BH,70,3,BH-90)}
<rect x="{(BW-sw)/2-30}" y="47" width="18" height="18" fill="#62d84e"/>
<rect x="{(BW+sw)/2+12}" y="47" width="18" height="18" fill="#62d84e"/>
{steel(spolys)}
{logo(dpolys,9)}
</svg>'''
open(f'{OUT}/servicedoom-banner.svg','w').write(banner)

# ---------- icon ----------
IW=512; u=24
ipolys,_=word('D',BIG,u,0,(IW-10*u)/2,(IW-12*u)/2+10,10)
icon=f'''<svg xmlns="http://www.w3.org/2000/svg" width="{IW}" height="{IW}" viewBox="0 0 {IW} {IW}" role="img" aria-label="ServiceDOOM icon">
<title>ServiceDOOM</title>
{DEFS}
<rect width="{IW}" height="{IW}" rx="96" fill="url(#glow)"/>
<clipPath id="c"><rect width="{IW}" height="{IW}" rx="96"/></clipPath>
<g clip-path="url(#c)"><g opacity=".7">{fire(IW,IW,IW,6,16,11)}</g>{embers(IW,IW,24,5,IW-120)}</g>
<circle cx="{IW/2}" cy="{IW/2+10}" r="232" fill="url(#ring)"/>
{logo(ipolys,8)}
</svg>'''
open(f'{OUT}/servicedoom-icon.svg','w').write(icon)
