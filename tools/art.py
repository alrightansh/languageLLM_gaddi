#!/usr/bin/env python3
"""Draws Gaddiverse's illustrations as flat SVG: Gaddi people (chola + dora, luanchari + ghundu), sheep, goats,
Dhauladhar peaks, deodars and slate-roof houses. Original artwork. Run: python3 tools/art.py  -> img/*.svg"""
import os, math

OUT = os.path.join(os.path.dirname(__file__), '..', 'img')
INK = '#26294a'; INK2 = '#3a3e66'
SKIN = ['#c98b62', '#b07750', '#dba27b', '#a86d47']
WOOL = '#f8f3e9'; WOOL2 = '#e7dccb'; CREAM = '#efe5d3'
SNOW = '#ffffff'; ROCK = '#a9b9cc'; ROCK2 = '#8aa0ba'
G1 = '#8fbf72'; G2 = '#6fa65e'; G3 = '#4f8a52'; TREE = '#2f6b52'; TREE2 = '#3f8463'
SLATE = '#6e7787'; SLATE2 = '#58606f'; WOOD = '#9a6a44'; WOOD2 = '#7d5334'; STONE = '#d9cfbf'

def f(n): return ('%.1f' % n).rstrip('0').rstrip('.')
def P(d, fill, extra=''): return f'<path d="{d}" fill="{fill}"{extra}/>'
def C(x, y, r, fill): return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{fill}"/>'
def E(x, y, rx, ry, fill): return f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(rx)}" ry="{f(ry)}" fill="{fill}"/>'
def R(x, y, w, h, fill, rx=0): return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{f(rx)}" fill="{fill}"/>'
def G(body, x=0, y=0, s=1, flip=False, ol=0):
    sx = -s if flip else s
    st = f' stroke="#252422" stroke-width="{f(ol / s)}" stroke-linejoin="round" stroke-linecap="round"' if ol else ''
    return f'<g transform="translate({f(x)} {f(y)}) scale({f(sx)} {f(s)})"{st}>{body}</g>'

# ── people. Local coords: feet at y=0, about 200 units tall. ──
def face(skin, hair, mustache=False, grey=False):
    o = C(0, -178, 15, skin)
    d = C(-5.5, -178, 1.8, INK) + C(5.5, -178, 1.8, INK)
    d += E(-9, -172, 3, 1.8, '#e58a7a') + E(9, -172, 3, 1.8, '#e58a7a')
    if mustache: d += P('M-9 -168 q2 -5 9 -3.5 q7 -1.5 9 3.5 q-4 -1.5 -9 .5 q-5 -2 -9 -.5z', grey and '#d9d4cc' or INK)
    return o + f'<g stroke="none">{d}</g>'

def arms(sleeve, skin, pose):
    # pose: 'down', 'namaste', 'staff', 'wave'
    if pose == 'namaste':
        o = P('M-22 -156 q-10 22 -4 40 l9 -3 q-3 -14 3 -30z', sleeve) + P('M22 -156 q10 22 4 40 l-9 -3 q3 -14 -3 -30z', sleeve)
        o += P('M-6 -132 q6 -14 12 0 l-2 14 q-4 3 -8 0z', skin)
        o = P('M-24 -156 q-8 16 -2 30 q6 6 22 -2 l-2 -8 q-10 4 -12 0 q-2 -8 4 -18z', sleeve) + P('M24 -156 q8 16 2 30 q-6 6 -22 -2 l2 -8 q10 4 12 0 q2 -8 -4 -18z', sleeve)
        o += P('M-5 -146 q5 -10 10 0 l0 16 q-5 4 -10 0z', skin)
        return o
    if pose == 'wave':
        o = P('M-22 -156 q-10 24 -8 50 l9 0 q0 -24 6 -44z', sleeve) + C(-25.5, -103, 5.5, skin)
        o += P('M20 -158 q16 -8 20 -32 l11 2 q-4 30 -26 42z', sleeve) + C(45, -194, 6, skin)
        return o
    if pose == 'staff':
        o = P('M-22 -156 q-10 24 -8 50 l9 0 q0 -24 6 -44z', sleeve) + C(-25.5, -103, 5.5, skin)
        o += R(30, -196, 4, 196, WOOD2, 2)
        o += P('M22 -156 q10 14 10 32 l-8 2 q-1 -14 -8 -26z', sleeve) + C(30, -124, 5.5, skin)
        return o
    o = P('M-22 -156 q-10 24 -8 50 l9 0 q0 -24 6 -44z', sleeve) + C(-25.5, -103, 5.5, skin)
    o += P('M22 -156 q10 24 8 50 l-9 0 q0 -24 -6 -44z', sleeve) + C(25.5, -103, 5.5, skin)
    return o

def man(skin=SKIN[0], cap='#8e2f4d', pose='down', lamb=False, grey=False, walk=False):
    o = ''
    # legs (woollen suthan) and shoes
    if walk:
        o += P('M-12 -64 l-10 58 l9 2 l12 -58z', CREAM) + P('M4 -64 l12 58 l9 -2 l-8 -58z', CREAM)
        o += E(-20, -3, 9, 4.5, INK) + E(22, -3, 9, 4.5, INK)
    else:
        o += R(-13, -66, 10, 62, CREAM, 4) + R(3, -66, 10, 62, CREAM, 4)
        o += E(-9, -3, 9, 4.5, INK) + E(9, -3, 9, 4.5, INK)
    # chola: white woollen coat, flared to the knee
    o += P('M-21 -160 q21 -8 42 0 l-3 48 l14 52 q-30 8 -64 0 l14 -52z', WOOL)
    o += P('M0 -163 q12 0 21 3 l-3 48 l14 52 q-14 4 -32 4z', WOOL2, ' opacity=".55"')
    o += P('M-3 -160 l3 18 l3 -18', 'none', f' stroke="{WOOL2}" stroke-width="2"')
    if lamb:  # a lamb carried in the fold of the chola, above the belt
        o += E(0, -128, 15, 10, WOOL) + C(-9, -131, 6, '#fffdf8') + C(8, -132, 6, '#fffdf8')
        o += P('M-6 -141 q-6 0 -8 5 q5 1 8 -2z', '#7a5a4a') + P('M10 -141 q6 0 8 5 q-5 1 -8 -2z', '#7a5a4a')
        o += E(2, -138, 6, 7.5, '#7a5a4a') + C(2, -145, 4.5, '#fffdf8') + C(-.5, -139, 1.1, INK) + C(4.5, -139, 1.1, INK)
    # dora: the black wool rope wound round the waist
    o += R(-19, -119, 38, 15, INK, 5)
    o += '<g stroke="none">' + ''.join(R(-18, -116 + i * 4.5, 36, 1.4, INK2, .7) for i in range(3)) + '</g>'
    o += arms(WOOL, skin, pose)
    o += R(-5, -166, 10, 8, skin, 3)
    o += face(skin, INK, mustache=True, grey=grey)
    # Gaddi cap: rounded wool cap with a coloured band
    o += P('M-16 -184 q16 -22 32 0 q-16 -5 -32 0z', CREAM) + P('M-16.5 -184 q16.5 -6 33 0 l0 4 q-16.5 -5 -33 0z', cap)
    if grey: o += P('M-15 -181 q-2 6 0 10 l3 0 q-1 -5 0 -10z', '#d9d4cc') + P('M15 -181 q2 6 0 10 l-3 0 q1 -5 0 -10z', '#d9d4cc')
    return o

def woman(skin=SKIN[2], dress='#c9417a', border='#f2b632', scarf='#d6453a', pose='down', grey=False, kilta=False):
    o = ''
    if kilta:  # conical basket carried on the back
        o += P('M-30 -214 l60 0 l-14 92 l-32 0z', '#c79a5b') + P('M-30 -214 l60 0 l-2 8 l-56 0z', '#a97c43')
        for i in range(1, 6): o += P(f'M{-30 + i * 2.4} {-214 + i * 16} l{60 - i * 4.8} 0', 'none', ' stroke="#a97c43" stroke-width="2"')
    o += E(-7, -4, 7, 4, INK) + E(7, -4, 7, 4, INK)
    # luanchari: fitted top, very full skirt to the ankle, with a border near the hem
    o += P('M-19 -160 q19 -7 38 0 l-2 44 q22 40 26 106 q-42 10 -86 0 q4 -66 26 -106z', dress)
    o += P('M-47 -24 q47 10 94 0 l1 14 q-48 10 -96 0z', border)
    o += P('M-47 -24 q47 10 94 0', 'none', f' stroke="{INK}" stroke-width="1.2" opacity=".25"')
    o += '<g stroke="none">' + ''.join(C(x, y, 2.2, border) for x, y in [(-22, -60), (-6, -76), (12, -58), (26, -86), (-30, -92), (2, -46), (22, -40), (-14, -40)]) + '</g>'
    o += R(-18, -120, 36, 8, INK, 4)  # dora
    if kilta: o += P('M-17 -158 q8 18 -2 38', 'none', ' stroke="#7d5334" stroke-width="4"') + P('M17 -158 q-8 18 2 38', 'none', ' stroke="#7d5334" stroke-width="4"')
    # ghundu: head scarf over the head and down the back
    o += P('M-21 -186 q21 -26 42 0 l6 56 q-6 6 -12 2 l-4 -50 q-12 -12 -26 0 l-4 50 q-6 4 -12 -2z', scarf)
    o += arms(dress, skin, pose)
    o += R(-5, -166, 10, 8, skin, 3)
    o += face(skin, INK)
    hair = '#d9d4cc' if grey else INK
    o += P('M-14 -184 q14 -14 28 0 q-14 -5 -28 0z', hair)
    o += P('M-17 -190 q17 -22 34 0 q-17 -8 -34 0z', scarf)
    # silver necklace and nose ring
    o += P('M-9 -160 q9 10 18 0', 'none', ' stroke="#d8dde3" stroke-width="2.4"') + C(0, -155, 2.4, '#d8dde3')
    o += C(4, -173, 1.6, '#e8c867')
    return o

def child(skin=SKIN[0], girl=True, pose='wave'):
    if girl: body = woman(skin, '#3b7fc8', '#f2b632', '#f2b632', pose)
    else: body = man(skin, '#3f9a68', pose)
    return body

def seated(skin, top, base, scarf=None, cap=None, cup=False, mustache=False):
    o = E(0, -14, 44, 16, base) + P('M-40 -16 q40 -26 80 0 q-40 14 -80 0z', base)
    o += P('M-19 -96 q19 -7 38 0 l4 70 q-23 8 -46 0z', top)
    o += R(-18, -60, 36, 8, INK, 4)
    if scarf: o += P('M-21 -122 q21 -26 42 0 l6 56 q-6 6 -12 2 l-4 -50 q-12 -12 -26 0 l-4 50 q-6 4 -12 -2z', scarf)
    o += P('M-22 -92 q-12 22 -2 40 q10 4 20 -2 l-2 -7 q-8 2 -10 -1 q-4 -12 4 -26z', top)
    o += P('M22 -92 q12 22 2 40 q-10 4 -20 -2 l2 -7 q8 2 10 -1 q4 -12 -4 -26z', top)
    if cup: o += R(-6, -62, 12, 12, '#f6f1e7', 3) + C(0, -56, 3, '#b5651d')
    o += R(-5, -102, 10, 8, skin, 3)
    o += C(0, -114, 15, skin) + C(-5.5, -114, 1.8, INK) + C(5.5, -114, 1.8, INK)
    o += E(-9, -108, 3, 1.8, '#e58a7a') + E(9, -108, 3, 1.8, '#e58a7a')
    if mustache: o += P('M-9 -104 q2 -5 9 -3.5 q7 -1.5 9 3.5 q-4 -1.5 -9 .5 q-5 -2 -9 -.5z', INK)
    if scarf:
        o += P('M-14 -120 q14 -14 28 0 q-14 -5 -28 0z', INK) + P('M-17 -126 q17 -22 34 0 q-17 -8 -34 0z', scarf)
    if cap:
        o += P('M-16 -120 q16 -22 32 0 q-16 -5 -32 0z', CREAM) + P('M-16.5 -120 q16.5 -6 33 0 l0 4 q-16.5 -5 -33 0z', cap)
    return o

# ── animals ──
def sheep(face='#4a3b34', wool=WOOL, small=False):
    o = ''
    for x in (-16, -6, 8, 16): o += R(x - 2.5, -16, 5, 16, face, 2)
    o += E(0, -26, 26, 15, wool)
    for x, y, r in [(-18, -30, 10), (-6, -38, 11), (8, -37, 11), (19, -29, 10), (-12, -20, 9), (10, -19, 9)]: o += C(x, y, r, wool)
    o += E(27, -34, 7, 9, face) + E(22, -40, 5, 2.4, face) + E(33, -40, 5, 2.4, face) + C(29, -36, 1.4, '#fff').replace('/>', ' stroke="none"/>')
    o += C(24, -44, 5, wool)
    return o

def goat(col='#7a4b31', dark='#3c2a22'):
    o = ''
    for x in (-15, -6, 8, 16): o += R(x - 2.5, -20, 5, 20, dark, 2)
    o += E(0, -30, 24, 12, col) + P('M-24 -30 l-8 -6 l4 8z', col)
    o += P('M16 -36 l10 -16 l10 4 l-4 18 l-12 2z', col)
    o += P('M28 -52 q-6 -12 -14 -12 q8 4 10 14z', dark) + P('M33 -50 q2 -12 -4 -16 q2 6 0 16z', dark)
    o += E(34, -40, 3, 6, col) + P('M32 -32 l2 8 l3 -8z', dark) + C(31, -45, 1.4, '#fff')
    return o

def dog():
    return (R(-14, -16, 4, 16, '#3a2c25', 2) + R(10, -16, 4, 16, '#3a2c25', 2) + E(0, -20, 18, 8, '#3a2c25')
            + C(18, -28, 8, '#3a2c25') + P('M15 -36 l2 -8 l5 6z', '#3a2c25') + E(25, -26, 5, 3.4, '#c9a27a') + P('M-18 -22 q-10 -8 -6 -18 q2 10 8 12z', '#3a2c25'))

# ── setting ──
def deodar(h=120, col=TREE, col2=TREE2):
    o = R(-4, -16, 8, 16, WOOD2, 2)
    n = 5
    for i in range(n):
        y = -16 - i * (h - 16) / n * .92; w = 34 * (1 - i / n) + 8
        o += P(f'M{f(-w)} {f(y)} L0 {f(y - (h - 16) / n * 1.6)} L{f(w)} {f(y)}z', col if i % 2 == 0 else col2)
    return o

def bush(col=G3): return C(-12, -10, 12, col) + C(4, -16, 15, col) + C(18, -9, 10, col)

def flowers(n, x0, x1, y0, y1, seed=3, cols=('#f2b632', '#e0607e', '#ffffff', '#9b7bd6')):
    o = ''; s = seed
    for i in range(n):
        s = (s * 9301 + 49297) % 233280; x = x0 + (x1 - x0) * s / 233280
        s = (s * 9301 + 49297) % 233280; y = y0 + (y1 - y0) * s / 233280
        o += R(x - .8, y, 1.6, 7, G3) + C(x, y, 3.4, cols[i % len(cols)])
    return o

def house(w=150, h=90, roof=SLATE, door='#b5651d'):
    # kath-kuni style: bands of stone and wood, slate roof
    o = R(-w / 2, -h, w, h, STONE)
    for i in range(1, 6): o += R(-w / 2, -h + i * h / 6 - 3, w, 6, WOOD)
    o += R(-w / 2 + 14, -h * .62, 22, 22, INK) + R(-w / 2 + 16, -h * .62 + 2, 18, 18, '#f7d488')
    o += P(f'M{f(-w/2+25)} {f(-h*.62)} l0 22 M{f(-w/2+14)} {f(-h*.62+11)} l22 0', 'none', f' stroke="{WOOD2}" stroke-width="2.5"')
    o += R(w / 2 - 40, -46, 24, 46, door, 3) + R(w / 2 - 40, -46, 24, 5, WOOD2)
    o += R(-w / 2 - 6, -h - 6, w + 12, 8, WOOD2)
    o += P(f'M{f(-w/2-16)} {f(-h-2)} L0 {f(-h-58)} L{f(w/2+16)} {f(-h-2)}z', roof)
    for i in range(1, 4):
        y = -h - 2 - i * 13; k = (58 - i * 13) / 58
        o += P(f'M{f(-(w/2+16)*k)} {f(y)} L{f((w/2+16)*k)} {f(y)}', 'none', f' stroke="{SLATE2}" stroke-width="2"')
    return o

def peaks(W, base, col=ROCK, col2=ROCK2, snow=SNOW, pts=None):
    pts = pts or [(0, base), (W * .12, base - 120), (W * .2, base - 80), (W * .33, base - 170), (W * .45, base - 95),
                  (W * .58, base - 190), (W * .7, base - 110), (W * .82, base - 160), (W * .93, base - 90), (W, base - 120), (W, base)]
    deep = base + 140
    d = 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in pts) + f' L{f(pts[-1][0])} {f(deep)} L{f(pts[0][0])} {f(deep)}z'
    o = P(d, col)
    # shaded right faces
    for i in range(1, len(pts) - 2):
        (x0, y0), (x1, y1), (x2, y2) = pts[i - 1], pts[i], pts[i + 1]
        if y1 < y0 and y1 < y2: o += P(f'M{f(x1)} {f(y1)} L{f(x2)} {f(y2)} L{f(x2)} {f(deep)} L{f(x1 + (x2 - x1) * .3)} {f(deep)}z', col2, ' opacity=".5"')
    # snow caps
    for i in range(1, len(pts) - 1):
        (x0, y0), (x1, y1), (x2, y2) = pts[i - 1], pts[i], pts[i + 1]
        if y1 < y0 and y1 < y2:
            t = 0.32
            ax, ay = x1 + (x0 - x1) * t, y1 + (y0 - y1) * t; bx, by = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
            o += P(f'M{f(x1)} {f(y1)} L{f(bx)} {f(by)} L{f((x1+bx)/2)} {f(by-8)} L{f(x1)} {f(by+2)} L{f((x1+ax)/2)} {f(ay-6)} L{f(ax)} {f(ay)}z', snow)
    return o

def hill(W, y, amp, col, phase=0):
    d = f'M0 {f(y)}'
    for i in range(0, 9):
        x = W * (i + .5) / 8; yy = y - amp * math.sin((i + phase) * 1.3) - amp * .4
        d += f' Q{f(x - W / 16)} {f(yy)} {f(x)} {f(y - amp * .3 * math.cos(i + phase))}'
    d += f' L{f(W)} {f(y)} L{f(W)} 2000 L0 2000z'
    return P(d, col)

def sun(x, y, r=34): return C(x, y, r * 1.6, '#fbe0b4') + C(x, y, r, '#f6b443')
def cloud(x, y, s=1): return G(E(0, 0, 34, 12, '#fff') + C(-12, -8, 13, '#fff') + C(8, -12, 16, '#fff'), x, y, s)
def bubble(x, y, w=70, h=40, col='#fff', tail='left'):
    t = f'M{f(x - w / 2 + 14)} {f(y + h / 2 - 2)} l-6 14 l18 -12z' if tail == 'left' else f'M{f(x + w / 2 - 14)} {f(y + h / 2 - 2)} l6 14 l-18 -12z'
    return R(x - w / 2, y - h / 2, w, h, col, h / 2) + P(t, col) + C(x - 14, y, 3.4, '#c8691c') + C(x, y, 3.4, '#c8691c') + C(x + 14, y, 3.4, '#c8691c')

def svg(W, H, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-labelledby="t">'
            f'<title id="t">{title}</title>{body}</svg>\n')

def sky(W, H, top='#fde8cf', bottom='#fff6ea'):
    return (f'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/>'
            f'<stop offset="1" stop-color="{bottom}"/></linearGradient></defs>' + R(0, 0, W, H, 'url(#sky)'))

# ── scenes ──
def hero():
    W, H = 1000, 600
    o = sky(W, H, '#fbe3c6', '#fff4e6') + sun(790, 120, 40) + cloud(200, 110, 1.1) + cloud(560, 80, .8)
    o += peaks(W, 360)
    o += hill(W, 400, 26, G1, 0) + hill(W, 450, 22, G2, 2)
    o += G(house(170, 96), 190, 440, 1)
    o += G(deodar(150), 70, 452) + G(deodar(120), 330, 440, 1, False) + G(deodar(170), 900, 456) + G(deodar(110), 960, 460)
    o += hill(W, 520, 14, G1, 4)
    o += flowers(36, 20, 980, 520, 590, 7)
    o += G(sheep(), 735, 548, 1.0) + G(sheep('#3b2f2a'), 830, 575, 1.2, True) + G(sheep(), 90, 585, 1.0) + G(goat(), 300, 588, 1.1)
    o += G(woman(SKIN[2], '#c9417a', '#f2b632', '#d6453a', 'wave'), 470, 585, 1.55)
    o += G(man(SKIN[0], '#8e2f4d', 'staff', lamb=True), 600, 590, 1.6)
    return svg(W, H, o, 'A Gaddi shepherd in a white chola with a lamb, and a Gaddi woman in a luanchari, with sheep below the snowy Dhauladhar')

def unit1():  # first words: grandmother greets a child
    W, H = 600, 340
    o = sky(W, H, '#fde9d2', '#fff7ec') + sun(500, 70, 26)
    o += peaks(W, 210, pts=[(0, 210), (90, 120), (170, 170), (290, 90), (400, 160), (500, 110), (600, 150), (600, 210)])
    o += hill(W, 250, 16, G1, 1) + G(house(130, 76), 470, 270, 1, ol=2.2) + G(deodar(110), 80, 270, ol=2.2)
    o += hill(W, 300, 8, G2, 3) + flowers(16, 10, 590, 300, 335, 11)
    o += G(woman(SKIN[3], '#8e2f4d', '#f2b632', '#f6f1e7', 'namaste', grey=True), 230, 330, 1.25, ol=2.2)
    o += G(child(SKIN[0], True, 'namaste'), 340, 330, .8, ol=2.2)
    o += bubble(180, 70, 74, 40, '#fff', 'right') + bubble(390, 140, 64, 36, '#fff', 'left')
    return svg(W, H, o, 'A Gaddi grandmother and a child greet each other with folded hands')

def unit2():  # my world: family at home
    W, H = 600, 340
    o = sky(W, H, '#e3f0f6', '#f6fbfd') + cloud(120, 60, .8) + cloud(470, 45, .6)
    o += peaks(W, 200, pts=[(0, 200), (110, 100), (220, 160), (330, 80), (450, 150), (540, 110), (600, 140), (600, 200)])
    o += hill(W, 240, 14, G1, 2) + G(house(190, 104), 300, 300, 1, ol=2.2) + G(deodar(130), 60, 300, ol=2.2) + G(deodar(100), 550, 300, ol=2.2)
    o += hill(W, 300, 6, G2, 5) + flowers(14, 10, 590, 305, 335, 5)
    o += G(man(SKIN[1], '#3f9a68', 'down'), 150, 332, 1.05, ol=2.2) + G(woman(SKIN[2], '#d6453a', '#ffffff', '#f2b632', 'down'), 440, 332, 1.05, ol=2.2)
    o += G(child(SKIN[1], False, 'wave'), 210, 332, .62, ol=2.2) + G(goat('#e9e2d6', '#6b5a4d'), 510, 334, .8, True, ol=2.2) + G(dog(), 360, 334, .9, ol=2.2)
    return svg(W, H, o, 'A Gaddi family outside their wood-and-stone house with a slate roof')

def unit3():  # describing: big and small, colours
    W, H = 600, 340
    o = sky(W, H, '#fff0d6', '#fff9ef') + sun(110, 80, 30) + cloud(420, 60, .9)
    o += P('M120 260 a180 180 0 0 1 360 0', 'none', ' stroke="#e0607e" stroke-width="10" opacity=".55"')
    o += P('M135 260 a165 165 0 0 1 330 0', 'none', ' stroke="#f2b632" stroke-width="10" opacity=".55"')
    o += P('M150 260 a150 150 0 0 1 300 0', 'none', ' stroke="#3f9a68" stroke-width="10" opacity=".55"')
    o += P('M165 260 a135 135 0 0 1 270 0', 'none', ' stroke="#3b7fc8" stroke-width="10" opacity=".55"')
    o += hill(W, 250, 18, G1, 0) + hill(W, 290, 10, G2, 3) + flowers(40, 10, 590, 270, 335, 2)
    o += G(sheep(), 230, 320, 2.1, ol=2.2) + G(sheep('#4a3b34', '#fffdf8'), 390, 322, 1.05, ol=2.2) + G(goat('#3c2a22', '#241914'), 500, 324, 1.1, True, ol=2.2)
    o += G(bush(), 60, 300, ol=2.2) + G(bush(G2), 560, 296, .9, ol=2.2)
    return svg(W, H, o, 'A big sheep and a small lamb in a flowery meadow under a rainbow')

def unit4():  # doing: shepherd leads the flock; woman carries a kilta
    W, H = 600, 340
    o = sky(W, H, '#fde1c9', '#fff4e8') + sun(470, 80, 26)
    o += peaks(W, 210, pts=[(0, 210), (70, 140), (160, 90), (250, 160), (350, 70), (460, 150), (540, 100), (600, 130), (600, 210)])
    o += hill(W, 250, 20, G1, 2)
    o += P('M-10 340 C 160 300, 300 300, 610 250 L 610 275 C 320 320, 190 330, 60 345z', '#e8d6b6')
    o += hill(W, 300, 6, G2, 6) + G(deodar(110), 40, 290, ol=2.2) + G(deodar(140), 570, 280, ol=2.2)
    o += P('M-10 340 C 160 306, 300 306, 610 256 L 610 270 C 320 316, 190 326, 60 342z', '#efe0c4')
    o += G(man(SKIN[0], '#8e2f4d', 'staff', walk=True), 445, 300, .86, ol=2.2)
    o += G(sheep(), 330, 318, .8, ol=2.2) + G(sheep('#3b2f2a'), 270, 326, .78, ol=2.2) + G(sheep(), 210, 332, .76, ol=2.2) + G(goat(), 150, 336, .74, ol=2.2) + G(dog(), 375, 314, .7, ol=2.2)
    o += G(woman(SKIN[2], '#3b7fc8', '#f2b632', '#c9417a', 'down', kilta=True), 90, 336, .95, ol=2.2)
    return svg(W, H, o, 'A Gaddi shepherd walks his flock along a mountain path; a woman carries a basket on her back')

def unit5():  # sentences: talking over tea by the hearth
    W, H = 600, 340
    o = R(0, 0, W, H, '#f6e6cf') + R(0, 250, W, 90, '#e6cfae')
    o += R(40, 40, 140, 110, WOOD2, 8) + R(48, 48, 124, 94, '#cfe6f2')
    o += P('M48 142 L48 118 L78 84 L98 108 L128 72 L172 116 L172 142z', ROCK) + P('M128 72 L140 86 L132 84 L124 92 L118 84z', SNOW) + P('M78 84 L86 94 L78 92 L72 98z', SNOW)
    o += R(104, 40, 6, 110, WOOD2) + R(40, 92, 140, 6, WOOD2)
    o += R(420, 70, 140, 10, WOOD2, 3) + R(430, 52, 18, 18, '#c8691c', 4) + R(460, 48, 16, 22, '#3b7fc8', 4) + R(490, 54, 26, 16, '#f6f1e7', 6)
    o += E(300, 300, 230, 22, '#c9417a') + E(300, 300, 214, 17, '#d9577f')
    o += E(300, 290, 48, 12, '#8a8f99') + R(256, 236, 88, 52, '#b9a58c', 10) + R(274, 250, 52, 30, '#3a2c25', 8)
    o += P('M284 280 q8 -34 16 -10 q6 -30 16 10z', '#f6b443') + P('M292 280 q4 -18 8 -4 q4 -14 8 4z', '#fde2a2')
    o += E(300, 232, 30, 8, '#5b4636') + P('M276 232 q24 -40 48 0z', '#6e7787') + R(296, 186, 3, 12, '#ffffff', 1.5)
    o += G(seated(SKIN[0], WOOL, WOOL2, cap='#8e2f4d', cup=True, mustache=True), 150, 304, 1.35, ol=2.2)
    o += G(seated(SKIN[2], '#c9417a', '#b23468', scarf='#f2b632', cup=True), 450, 304, 1.35, ol=2.2)
    o += bubble(230, 110, 74, 40, '#fff', 'left') + bubble(380, 140, 64, 36, '#fff', 'right')
    return svg(W, H, o, 'Two Gaddi friends talk over tea by the hearth')

# ═════════ Cinematic, outlined scenes for the home page (AdHoc-like layout, DrawKit-like line) ═════════
OL = '#252422'
def S(d, fill, w=4, extra=''): return f'<path d="{d}" fill="{fill}" stroke="{OL}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"{extra}/>'
def L(d, w=3.5, col=OL, extra=''): return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"{extra}/>'

def big_face(cx, cy, skin='#c98b62', shade='#a86f4c', cap=True, beard=False, grey=False, look=0):
    """A large friendly face, ~180 units tall, centred on (cx, cy)."""
    o = ''
    hair = '#e9e4dc' if grey else '#2a1d18'
    o += S(f'M{cx-84} {cy+5} a14 22 0 1 0 0.1 0z', skin) + S(f'M{cx+84} {cy+5} a14 22 0 1 1 -0.1 0z', skin)
    face = (f'M{cx-82} {cy-30} C{cx-82} {cy-100} {cx-40} {cy-120} {cx} {cy-120} C{cx+40} {cy-120} {cx+82} {cy-100} {cx+82} {cy-30} '
            f'C{cx+82} {cy+30} {cx+65} {cy+78} {cx+38} {cy+96} C{cx+22} {cy+106} {cx-22} {cy+106} {cx-38} {cy+96} C{cx-65} {cy+78} {cx-82} {cy+30} {cx-82} {cy-30}Z')
    o += S(face, skin, 5)
    o += P(f'M{cx+40} {cy-110} C{cx+80} {cy-90} {cx+84} {cy-20} {cx+78} {cy+30} C{cx+70} {cy+70} {cx+50} {cy+92} {cx+30} {cy+100} C{cx+60} {cy+60} {cx+66} {cy} {cx+40} {cy-110}Z', shade, ' opacity=".45"')
    # sideburns
    o += P(f'M{cx-80} {cy-52} l14 0 l-2 46 q-8 4 -12 -4z', hair) + P(f'M{cx+80} {cy-52} l-14 0 l2 46 q8 4 12 -4z', hair)
    if beard:
        o += S(f'M{cx-76} {cy+10} C{cx-70} {cy+120} {cx-30} {cy+150} {cx} {cy+152} C{cx+30} {cy+150} {cx+70} {cy+120} {cx+76} {cy+10} C{cx+50} {cy+60} {cx-50} {cy+60} {cx-76} {cy+10}Z', hair, 4)
    # brows, eyes (looking slightly toward `look`)
    o += L(f'M{cx-52} {cy-23} Q{cx-30} {cy-36} {cx-10} {cy-25}', 8, hair) + L(f'M{cx+10} {cy-25} Q{cx+30} {cy-36} {cx+52} {cy-23}', 8, hair)
    for ex in (cx - 30, cx + 30):
        o += S(f'M{ex-19} {cy} Q{ex} {cy-14} {ex+19} {cy} Q{ex} {cy+11} {ex-19} {cy}Z', '#fffaf2', 3)
        o += C(ex + 1 + look, cy, 8, '#3a2418') + C(ex + 3.5 + look, cy - 3, 2.6, '#fff')
        o += L(f'M{ex-21} {cy-1} Q{ex} {cy-17} {ex+21} {cy-1}', 4)
    o += L(f'M{cx+2} {cy+8} Q{cx-6} {cy+36} {cx+6} {cy+42} Q{cx} {cy+48} {cx-8} {cy+44}', 4, shade)
    o += E(cx - 52, cy + 36, 15, 8, '#e07a5f').replace('/>', ' opacity=".35"/>') + E(cx + 52, cy + 36, 15, 8, '#e07a5f').replace('/>', ' opacity=".35"/>')
    mus = '#e9e4dc' if grey else '#2a1d18'
    o += S(f'M{cx-46} {cy+64} C{cx-34} {cy+46} {cx-10} {cy+48} {cx} {cy+56} C{cx+10} {cy+48} {cx+34} {cy+46} {cx+46} {cy+64} C{cx+54} {cy+60} {cx+56} {cy+52} {cx+52} {cy+46} '
           f'C{cx+60} {cy+56} {cx+56} {cy+70} {cx+44} {cy+70} C{cx+28} {cy+64} {cx+12} {cy+66} {cx} {cy+63} C{cx-12} {cy+66} {cx-28} {cy+64} {cx-44} {cy+70} C{cx-56} {cy+70} {cx-60} {cy+56} {cx-52} {cy+46} C{cx-56} {cy+52} {cx-54} {cy+60} {cx-46} {cy+64}Z', mus, 3)
    if not beard: o += L(f'M{cx-18} {cy+78} Q{cx} {cy+88} {cx+18} {cy+78}', 4, '#6b3f2a')
    if cap:
        capc = '#f3ece0' if grey else '#efe3cf'
        o += S(f'M{cx-88} {cy-58} C{cx-84} {cy-150} {cx+84} {cy-150} {cx+88} {cy-58} Z', capc, 5)
        o += S(f'M{cx-92} {cy-80} C{cx-40} {cy-92} {cx+40} {cy-92} {cx+92} {cy-80} L{cx+90} {cy-48} C{cx+40} {cy-60} {cx-40} {cy-60} {cx-90} {cy-48}Z', '#8e2f4d', 5)
        o += L(f'M{cx-88} {cy-65} C{cx-40} {cy-76} {cx+40} {cy-76} {cx+88} {cy-65}', 3, '#f2b632', ' stroke-dasharray="2 9"')
        o += C(cx + 70, cy - 102, 11, '#e0607e') + C(cx + 84, cy - 96, 9, '#f2b632') + C(cx + 74, cy - 88, 7, '#ffffff')
    return o

def gaddi_dog(cx, cy, s=1):
    o = ''
    o += S('M-120 160 C-130 60 -100 -10 -70 -30 L70 -30 C100 -10 130 60 120 160Z', '#1f1b1a', 4)
    for i in range(11):  # ruff
        a = math.pi * (0.95 + i * 0.11); r1, r2 = 100, 128
        x1, y1 = math.cos(a) * r1, 30 + math.sin(a) * r1 * .55; x2, y2 = math.cos(a + .05) * r2, 30 + math.sin(a + .05) * r2 * .6
    o += S('M-110 40 Q-130 10 -100 -10 Q-118 -40 -80 -46 Q-80 -80 -40 -70 Q-20 -100 10 -76 Q40 -98 60 -68 Q100 -78 96 -40 Q130 -34 110 0 Q136 20 108 44 Q60 70 0 66 Q-60 70 -110 40Z', '#2a2423', 4)
    o += S('M-62 -96 C-90 -94 -104 -60 -100 -20 C-80 -14 -66 -40 -58 -70Z', '#1a1615', 4) + S('M62 -96 C90 -94 104 -60 100 -20 C80 -14 66 -40 58 -70Z', '#1a1615', 4)
    o += S('M-66 -60 C-70 -120 -30 -150 0 -150 C30 -150 70 -120 66 -60 C64 -20 40 10 0 12 C-40 10 -64 -20 -66 -60Z', '#2a2423', 4)
    o += S('M-40 -40 C-40 -70 40 -70 40 -40 C42 -6 22 14 0 14 C-22 14 -42 -6 -40 -40Z', '#b5783e', 3.5)
    o += E(-26, -86, 9, 6, '#b5783e') + E(26, -86, 9, 6, '#b5783e')
    o += C(-24, -70, 8, '#fffaf2') + C(24, -70, 8, '#fffaf2') + C(-23, -70, 5.5, '#1a1210') + C(25, -70, 5.5, '#1a1210') + C(-21, -72, 1.8, '#fff') + C(27, -72, 1.8, '#fff')
    o += S('M-14 -40 Q0 -50 14 -40 Q12 -28 0 -26 Q-12 -28 -14 -40Z', '#141010', 3)
    o += L('M0 -26 L0 -14 M-16 -10 Q0 -2 16 -10', 3.5)
    o += S('M-10 -8 Q0 -6 10 -8 L8 14 Q0 22 -8 14Z', '#e0607e', 3)
    return G(o, cx, cy, s)

def lamb_held(cx, cy, s=1):
    o = ''
    for x, y, r in [(-110, 10, 46), (-60, -20, 52), (0, -28, 54), (60, -18, 50), (104, 12, 44), (-70, 40, 44), (0, 44, 48), (70, 40, 44)]:
        o += C(x, y, r + 3, OL)
    for x, y, r in [(-110, 10, 46), (-60, -20, 52), (0, -28, 54), (60, -18, 50), (104, 12, 44), (-70, 40, 44), (0, 44, 48), (70, 40, 44)]:
        o += C(x, y, r, '#fbf6ec')
    o += P('M-30 -40 q10 -14 22 -4 M20 -46 q10 -12 22 0 M-90 -6 q8 -12 20 -2 M60 10 q10 -10 20 2', 'none', ' stroke="#e2d8c6" stroke-width="5" stroke-linecap="round"')
    # head, turned to the viewer
    o += S('M110 -70 C80 -78 68 -60 74 -44 L60 -40 C62 -30 76 -26 84 -32 Z', '#f3e6d6', 3.5)
    o += S('M196 -70 C226 -78 238 -60 232 -44 L246 -40 C244 -30 230 -26 222 -32 Z', '#f3e6d6', 3.5)
    o += S('M110 -60 C110 -110 196 -110 196 -60 C196 -10 176 20 153 20 C130 20 110 -10 110 -60Z', '#f7ede0', 4)
    o += C(153, -98, 20, '#fbf6ec') + C(136, -92, 14, '#fbf6ec') + C(170, -92, 14, '#fbf6ec')
    o += C(136, -50, 6.5, '#1a1210') + C(170, -50, 6.5, '#1a1210') + C(138, -52, 2, '#fff') + C(172, -52, 2, '#fff')
    o += S('M146 -16 Q153 -10 160 -16 Q158 -6 153 -6 Q148 -6 146 -16Z', '#e58a9a', 2.5)
    o += L('M153 -6 L153 2 M142 6 Q153 12 164 6', 3)
    return G(o, cx, cy, s)

def side_woman(cx, cy, s=1, skin='#d39a72'):
    o = ''
    o += S('M-190 400 C-180 200 -120 130 -40 110 L40 110 C120 130 180 200 190 400Z', '#7e2a45', 5)
    for x, y in [(-120, 260), (-60, 220), (10, 260), (80, 230), (130, 300), (-150, 340), (-20, 330), (60, 350)]: o += C(x, y, 7, '#f2b632')
    o += S('M-130 -40 C-140 -170 140 -170 130 -40 L150 200 C110 240 70 230 60 200 L70 -30 C40 -90 -40 -90 -70 -30 L-60 200 C-70 230 -110 240 -150 200Z', '#e0563a', 5)
    o += S('M-62 -30 C-62 -90 62 -90 62 -30 C62 30 40 70 0 72 C-40 70 -62 30 -62 -30Z', skin, 5)
    o += L('M-40 -30 Q-26 -38 -12 -30 M12 -30 Q26 -38 40 -30', 6, '#2a1d18')
    o += C(-24, -12, 6, '#2a1d18') + C(26, -12, 6, '#2a1d18') + C(-22, -14, 1.8, '#fff') + C(28, -14, 1.8, '#fff')
    o += L('M2 -6 Q-4 14 6 18', 3.5, '#a86f4c') + L('M-12 38 Q0 46 12 38', 3.5, '#8a3b2e')
    o += C(16, 12, 4, '#e8c867') + E(-40, 20, 12, 7, '#e07a5f').replace('/>', ' opacity=".35"/>') + E(40, 20, 12, 7, '#e07a5f').replace('/>', ' opacity=".35"/>')
    o += S('M-50 -64 C-30 -84 30 -84 50 -64 C30 -72 -30 -72 -50 -64Z', '#2a1d18', 2)
    o += L('M-60 110 Q0 150 60 110', 6, '#d8dde3') + C(0, 140, 9, '#d8dde3')
    return G(o, cx, cy, s)

def side_elder(cx, cy, s=1):
    o = ''
    o += R(140, -60, 12, 600, '#7d5334').replace('/>', f' stroke="{OL}" stroke-width="4"/>')
    o += S('M-190 420 C-180 220 -120 150 -40 128 L40 128 C120 150 180 220 190 420Z', '#f4eee2', 5)
    o += P('M40 128 C120 150 180 220 190 420 L100 420 C110 300 90 200 40 128Z', '#ddd2bf', ' opacity=".8"')
    o += L('M-30 130 L60 330', 4)
    o += S('M120 200 C150 190 170 200 166 222 C150 236 126 232 118 220Z', '#c08458', 4)
    o += big_face(0, 10, '#c08458', '#9a6442', cap=True, beard=True, grey=True, look=-3).replace('M0 0', 'M0 0')
    return G(o, cx, cy, s)

def big_sheep(cx, cy, s=1, face='#3a2c26'):
    o = ''
    blobs = [(-120, 0, 70), (-50, -40, 80), (40, -44, 80), (120, -6, 70), (-80, 50, 70), (20, 54, 76), (110, 50, 64)]
    for x, y, r in blobs: o += C(x, y, r + 4, OL)
    for x, y, r in blobs: o += C(x, y, r, '#f3ecdf')
    o += S('M150 -60 C150 -120 240 -120 240 -60 C240 -10 220 20 195 20 C170 20 150 -10 150 -60Z', face, 4)
    o += S('M150 -80 C120 -86 104 -66 112 -50 C126 -46 140 -54 152 -64Z', face, 4) + S('M240 -80 C270 -86 286 -66 278 -50 C264 -46 250 -54 238 -64Z', face, 4)
    o += C(178, -56, 6, '#fff') + C(214, -56, 6, '#fff') + C(179, -56, 3.4, '#111') + C(215, -56, 3.4, '#111')
    o += C(195, -112, 22, '#f3ecdf').replace('/>', f' stroke="{OL}" stroke-width="4"/>')
    return G(o, cx, cy, s)

def hero_cine():
    W, H = 1600, 1000
    d = ('<defs>'
         '<linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2034"/><stop offset=".42" stop-color="#4d3a55"/><stop offset=".68" stop-color="#c46a3e"/><stop offset="1" stop-color="#f0a35c"/></linearGradient>'
         '<radialGradient id="hg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".95"/><stop offset=".5" stop-color="#ffb36b" stop-opacity=".35"/><stop offset="1" stop-color="#ffb36b" stop-opacity="0"/></radialGradient>'
         '<linearGradient id="hv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e0e12" stop-opacity=".85"/><stop offset=".28" stop-color="#0e0e12" stop-opacity="0"/><stop offset=".8" stop-color="#0e0e12" stop-opacity="0"/><stop offset="1" stop-color="#0e0e12" stop-opacity=".55"/></linearGradient>'
         '<linearGradient id="hx" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0e0e12" stop-opacity=".7"/><stop offset=".3" stop-color="#0e0e12" stop-opacity="0"/><stop offset=".7" stop-color="#0e0e12" stop-opacity="0"/><stop offset="1" stop-color="#0e0e12" stop-opacity=".7"/></linearGradient>'
         '<filter id="hb" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter>'
         '<filter id="hb2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9"/></filter>'
         '</defs>')
    o = d + R(0, 0, W, H, 'url(#hs)') + C(800, 560, 520, 'url(#hg)')
    o += L('M300 230 q12 -10 24 0 q12 -10 24 0 M1240 180 q10 -8 20 0 q10 -8 20 0 M1320 250 q8 -7 16 0 q8 -7 16 0', 3, '#2b2238')
    pk = [(0, 700), (120, 470), (230, 560), (380, 380), (520, 520), (640, 430), (800, 560), (960, 420), (1100, 540), (1240, 360), (1380, 500), (1500, 430), (1600, 520), (1600, 760), (0, 760)]
    o += P('M' + ' L'.join(f'{x} {y}' for x, y in pk) + 'Z', '#5a4d6c')
    for (x0, y0), (x1, y1), (x2, y2) in zip(pk, pk[1:], pk[2:]):
        if y1 < y0 and y1 < y2:
            o += P(f'M{x1} {y1} L{x1 + (x2 - x1) * .35} {y1 + (y2 - y1) * .35} L{x1 + (x2-x1)*.12} {y1 + (y2-y1)*.5} L{x1 - (x1 - x0) * .1} {y1 + (y0 - y1) * .45} L{x1 - (x1 - x0) * .3} {y1 + (y0 - y1) * .3}Z', '#f4cdbb')
    o += P('M0 740 C200 690 400 720 600 700 C800 680 1000 710 1200 690 C1400 672 1520 700 1600 690 L1600 1000 L0 1000Z', '#2f3d3a')
    o += P('M0 820 C300 780 600 800 900 790 C1200 780 1400 800 1600 790 L1600 1000 L0 1000Z', '#26332f')
    # blurred companions at the edges
    o += f'<g filter="url(#hb)">{side_woman(250, 470, 1.25)}{side_elder(1370, 430, 1.25)}</g>'
    o += f'<g filter="url(#hb2)">{big_sheep(130, 960, 1.15)}{big_sheep(1480, 980, 1.05, "#5a4234")}</g>'
    # the shepherd
    o += S('M560 1010 C566 870 600 760 680 712 C720 690 752 680 770 674 L830 674 C848 680 880 690 920 712 C1000 760 1034 870 1040 1010Z', '#f4eee2', 6)
    o += P('M830 674 C848 680 880 690 920 712 C1000 760 1034 870 1040 1010 L950 1010 C966 880 930 760 830 674Z', '#ddd2bf', ' opacity=".85"')
    o += P('M680 712 C640 736 610 780 592 840 C620 790 660 750 700 730Z', '#ffb36b', ' opacity=".6"')
    o += S('M762 548 L762 682 Q800 702 838 682 L838 548Z', '#b97d55', 5)
    o += P('M762 600 Q800 628 838 600 L838 548 L762 548Z', '#9a6442', ' opacity=".55"')
    o += S('M764 674 L800 724 L836 674 L826 662 L800 700 L774 662Z', '#e9e0cf', 4)
    o += L('M776 684 C806 790 850 880 910 980', 5)
    o += G(big_face(0, 0, look=0), 800, 470, 1.32)
    o += S('M590 1010 L596 958 C720 974 880 974 1004 958 L1010 1010Z', OL, 4)
    o += L('M604 978 C720 992 880 992 996 978 M600 998 C720 1010 880 1010 1000 998', 3, '#4b4a47')
    # arms around the lamb
    o += S('M690 718 C640 750 612 820 616 880 C620 924 656 944 712 940 L836 930 L832 884 L716 890 C704 846 708 780 736 744Z', '#efe7d8', 5)
    o += S('M912 718 C966 752 992 812 984 868 C978 900 950 910 916 902 L878 886 L890 846 L934 854 C944 812 934 768 900 742Z', '#efe7d8', 5)
    o += lamb_held(770, 876, .95)
    o += S('M860 832 C858 816 872 806 890 808 C910 810 922 826 918 842 C914 858 896 864 880 860 C866 856 860 846 860 832Z', '#c98b62', 4) + L('M872 830 l14 4 M870 842 l14 4', 3, '#9a6442')
    o += S('M820 900 C818 884 832 874 850 876 C870 878 882 894 878 910 C874 926 856 932 840 928 C826 924 820 914 820 900Z', '#c98b62', 4) + L('M832 898 l14 4 M830 910 l14 4', 3, '#9a6442')
    o += gaddi_dog(612, 918, 1.12)
    o += R(0, 0, W, H, 'url(#hv)') + R(0, 0, W, H, 'url(#hx)')
    return svg(W, H, o, 'A young Gaddi shepherd in a white chola and cap holds a lamb, with his Gaddi dog, an elder, a woman in a ghundu and sheep, below the Dhauladhar at dusk')

def pasture():
    W, H = 1600, 900
    d = ('<defs><linearGradient id="ps" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f9fb3"/><stop offset=".5" stop-color="#e9c9a0"/><stop offset="1" stop-color="#f7dcae"/></linearGradient>'
         '<radialGradient id="pg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3d6"/><stop offset=".4" stop-color="#ffe2a8" stop-opacity=".6"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></radialGradient>'
         '<linearGradient id="pd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#15171c" stop-opacity=".78"/><stop offset=".45" stop-color="#15171c" stop-opacity=".2"/><stop offset="1" stop-color="#15171c" stop-opacity="0"/></linearGradient>'
         '<linearGradient id="pb" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="#15171c" stop-opacity="0"/><stop offset="1" stop-color="#15171c" stop-opacity=".85"/></linearGradient></defs>')
    o = d + R(0, 0, W, H, 'url(#ps)') + C(1180, 430, 360, 'url(#pg)')
    for a in (-30, -12, 6, 24, 42):  # light rays
        o += P(f'M1180 430 L{1180 + 1400 * math.cos(math.radians(150 + a))} {430 + 1400 * math.sin(math.radians(150 + a))} L{1180 + 1400 * math.cos(math.radians(153 + a))} {430 + 1400 * math.sin(math.radians(153 + a))}Z', '#fff6dc', ' opacity=".18"')
    pk = [(0, 560), (140, 420), (260, 480), (420, 300), (560, 430), (700, 360), (860, 470), (1000, 330), (1120, 440), (1260, 250), (1420, 400), (1600, 320), (1600, 640), (0, 640)]
    o += P('M' + ' L'.join(f'{x} {y}' for x, y in pk) + 'Z', '#8c97ab')
    for (x0, y0), (x1, y1), (x2, y2) in zip(pk, pk[1:], pk[2:]):
        if y1 < y0 and y1 < y2:
            o += P(f'M{x1} {y1} L{x1 + (x2 - x1) * .35} {y1 + (y2 - y1) * .35} L{x1 + (x2-x1)*.12} {y1 + (y2-y1)*.5} L{x1 - (x1 - x0) * .1} {y1 + (y0 - y1) * .45} L{x1 - (x1 - x0) * .3} {y1 + (y0 - y1) * .3}Z', '#fdf3e6')
            o += P(f'M{x1} {y1} L{x2} {y2} L{x2} 640 L{x1 + (x2 - x1) * .3} 640Z', '#6f7a90', ' opacity=".45"')
    o += P('M0 600 C300 560 600 590 900 570 C1200 550 1400 580 1600 560 L1600 900 L0 900Z', '#8fb46e')
    o += P('M0 680 C300 650 700 670 1000 660 C1300 650 1450 670 1600 660 L1600 900 L0 900Z', '#78a35c')
    o += flowers(60, 0, 1600, 690, 890, 5)
    for x, y, sc, f2 in [(820, 640, .9, False), (930, 660, 1.0, True), (1320, 650, .85, False), (1440, 690, 1.05, True), (700, 700, 1.1, True)]:
        o += G(sheep('#3b2f2a') .replace('fill="#f8f3e9"', 'fill="#f8f3e9" stroke="#252422" stroke-width="2"'), x, y, sc * 1.6, f2)
    # the shepherd, seen from behind, sitting on a rock and watching the sunrise
    o += S('M1000 860 C990 800 1010 760 1060 750 L1240 742 C1300 748 1320 800 1310 860Z', '#9aa1a6', 5) + P('M1180 746 C1260 750 1300 790 1300 860 L1230 860 C1240 810 1220 770 1180 746Z', '#7f868c', ' opacity=".7"')
    o += S('M1090 760 C1080 680 1100 610 1150 590 L1200 588 C1250 600 1266 680 1258 760Z', '#f4eee2', 5)
    o += P('M1200 588 C1250 600 1266 680 1258 760 L1220 760 C1230 690 1220 620 1200 588Z', '#ddd2bf')
    o += S('M1094 718 L1256 714 L1258 744 L1092 748Z', OL, 3)
    o += S('M1238 640 C1290 660 1320 700 1316 744 L1290 748 C1286 712 1266 690 1230 676Z', '#efe7d8', 4)
    o += S('M1290 744 C1300 734 1318 736 1320 750 C1318 762 1300 764 1292 756Z', '#c98b62', 3)
    o += R(1300, 520, 10, 330, '#7d5334').replace('/>', f' stroke="{OL}" stroke-width="3" transform="rotate(14 1305 690)"/>')
    o += S('M1140 596 C1130 560 1140 520 1175 516 C1210 516 1222 556 1212 596Z', '#b97d55', 4)
    o += S('M1136 548 C1136 500 1214 500 1214 548 C1200 556 1150 556 1136 548Z', '#2a1d18', 3)
    o += S('M1128 532 C1130 470 1220 470 1222 532Z', '#efe3cf', 4) + S('M1126 534 C1160 524 1190 524 1224 534 L1222 518 C1190 508 1160 508 1128 518Z', '#8e2f4d', 3)
    # sleeping Gaddi dog
    o += S('M420 820 C400 770 450 730 520 736 C590 740 640 770 640 810 C640 846 600 860 520 860 C460 860 430 848 420 820Z', '#1f1b1a', 4)
    o += S('M380 830 C360 800 380 770 420 770 C460 772 474 800 466 826 C458 850 400 852 380 830Z', '#2a2423', 4)
    o += S('M352 840 C346 822 360 808 380 810 C392 822 390 842 376 850Z', '#b5783e', 3) + L('M396 806 q10 6 20 0', 3, '#b5783e')
    o += S('M396 786 C380 770 360 776 362 796 C372 800 386 798 396 786Z', '#1a1615', 3)
    o += L('M630 820 C680 820 700 790 690 770', 10, '#1f1b1a') + L('M630 820 C680 820 700 790 690 770', 3)
    o += R(0, 0, W, H, 'url(#pd)') + R(0, 0, W, H, 'url(#pb)')
    return svg(W, H, o, 'At sunrise on a high pasture a Gaddi shepherd sits on a rock watching the snowy Dhauladhar, his flock grazing and his dog asleep')

def outline(svgtext):
    """Give the small scenes the same dark outline as the big ones."""
    return svgtext


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name, fn in [('hero', hero), ('unit1', unit1), ('unit2', unit2), ('unit3', unit3), ('unit4', unit4), ('unit5', unit5), ('hero-cine', hero_cine), ('pasture', pasture)]:
        with open(os.path.join(OUT, name + '.svg'), 'w') as fh: fh.write(fn())
    print('ok')
