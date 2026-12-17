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
def G(body, x=0, y=0, s=1, flip=False):
    sx = -s if flip else s
    return f'<g transform="translate({f(x)} {f(y)}) scale({f(sx)} {f(s)})">{body}</g>'

# ── people. Local coords: feet at y=0, about 200 units tall. ──
def face(skin, hair, mustache=False, grey=False):
    o = C(0, -178, 15, skin)
    o += C(-5.5, -178, 1.8, INK) + C(5.5, -178, 1.8, INK)
    o += E(-9, -172, 3, 1.8, '#e58a7a') + E(9, -172, 3, 1.8, '#e58a7a')
    if mustache: o += P('M-9 -168 q2 -5 9 -3.5 q7 -1.5 9 3.5 q-4 -1.5 -9 .5 q-5 -2 -9 -.5z', grey and '#d9d4cc' or INK)
    return o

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
    for i in range(3): o += R(-18, -116 + i * 4.5, 36, 1.4, INK2, .7)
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
    for x, y in [(-22, -60), (-6, -76), (12, -58), (26, -86), (-30, -92), (2, -46), (22, -40), (-14, -40)]:
        o += C(x, y, 2.2, border)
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
    o += E(27, -34, 7, 9, face) + E(22, -40, 5, 2.4, face) + E(33, -40, 5, 2.4, face) + C(29, -36, 1.4, '#fff')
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
    o += hill(W, 250, 16, G1, 1) + G(house(130, 76), 470, 270, 1) + G(deodar(110), 80, 270)
    o += hill(W, 300, 8, G2, 3) + flowers(16, 10, 590, 300, 335, 11)
    o += G(woman(SKIN[3], '#8e2f4d', '#f2b632', '#f6f1e7', 'namaste', grey=True), 230, 330, 1.25)
    o += G(child(SKIN[0], True, 'namaste'), 340, 330, .8)
    o += bubble(180, 70, 74, 40, '#fff', 'right') + bubble(390, 140, 64, 36, '#fff', 'left')
    return svg(W, H, o, 'A Gaddi grandmother and a child greet each other with folded hands')

def unit2():  # my world: family at home
    W, H = 600, 340
    o = sky(W, H, '#e3f0f6', '#f6fbfd') + cloud(120, 60, .8) + cloud(470, 45, .6)
    o += peaks(W, 200, pts=[(0, 200), (110, 100), (220, 160), (330, 80), (450, 150), (540, 110), (600, 140), (600, 200)])
    o += hill(W, 240, 14, G1, 2) + G(house(190, 104), 300, 300, 1) + G(deodar(130), 60, 300) + G(deodar(100), 550, 300)
    o += hill(W, 300, 6, G2, 5) + flowers(14, 10, 590, 305, 335, 5)
    o += G(man(SKIN[1], '#3f9a68', 'down'), 150, 332, 1.05) + G(woman(SKIN[2], '#d6453a', '#ffffff', '#f2b632', 'down'), 440, 332, 1.05)
    o += G(child(SKIN[1], False, 'wave'), 210, 332, .62) + G(goat('#e9e2d6', '#6b5a4d'), 510, 334, .8, True) + G(dog(), 360, 334, .9)
    return svg(W, H, o, 'A Gaddi family outside their wood-and-stone house with a slate roof')

def unit3():  # describing: big and small, colours
    W, H = 600, 340
    o = sky(W, H, '#fff0d6', '#fff9ef') + sun(110, 80, 30) + cloud(420, 60, .9)
    o += P('M120 260 a180 180 0 0 1 360 0', 'none', ' stroke="#e0607e" stroke-width="10" opacity=".55"')
    o += P('M135 260 a165 165 0 0 1 330 0', 'none', ' stroke="#f2b632" stroke-width="10" opacity=".55"')
    o += P('M150 260 a150 150 0 0 1 300 0', 'none', ' stroke="#3f9a68" stroke-width="10" opacity=".55"')
    o += P('M165 260 a135 135 0 0 1 270 0', 'none', ' stroke="#3b7fc8" stroke-width="10" opacity=".55"')
    o += hill(W, 250, 18, G1, 0) + hill(W, 290, 10, G2, 3) + flowers(40, 10, 590, 270, 335, 2)
    o += G(sheep(), 230, 320, 2.1) + G(sheep('#4a3b34', '#fffdf8'), 390, 322, 1.05) + G(goat('#3c2a22', '#241914'), 500, 324, 1.1, True)
    o += G(bush(), 60, 300) + G(bush(G2), 560, 296, .9)
    return svg(W, H, o, 'A big sheep and a small lamb in a flowery meadow under a rainbow')

def unit4():  # doing: shepherd leads the flock; woman carries a kilta
    W, H = 600, 340
    o = sky(W, H, '#fde1c9', '#fff4e8') + sun(470, 80, 26)
    o += peaks(W, 210, pts=[(0, 210), (70, 140), (160, 90), (250, 160), (350, 70), (460, 150), (540, 100), (600, 130), (600, 210)])
    o += hill(W, 250, 20, G1, 2)
    o += P('M-10 340 C 160 300, 300 300, 610 250 L 610 275 C 320 320, 190 330, 60 345z', '#e8d6b6')
    o += hill(W, 300, 6, G2, 6) + G(deodar(110), 40, 290) + G(deodar(140), 570, 280)
    o += P('M-10 340 C 160 306, 300 306, 610 256 L 610 270 C 320 316, 190 326, 60 342z', '#efe0c4')
    o += G(man(SKIN[0], '#8e2f4d', 'staff', walk=True), 445, 300, .86)
    o += G(sheep(), 330, 318, .8) + G(sheep('#3b2f2a'), 270, 326, .78) + G(sheep(), 210, 332, .76) + G(goat(), 150, 336, .74) + G(dog(), 375, 314, .7)
    o += G(woman(SKIN[2], '#3b7fc8', '#f2b632', '#c9417a', 'down', kilta=True), 90, 336, .95)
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
    o += G(seated(SKIN[0], WOOL, WOOL2, cap='#8e2f4d', cup=True, mustache=True), 150, 304, 1.35)
    o += G(seated(SKIN[2], '#c9417a', '#b23468', scarf='#f2b632', cup=True), 450, 304, 1.35)
    o += bubble(230, 110, 74, 40, '#fff', 'left') + bubble(380, 140, 64, 36, '#fff', 'right')
    return svg(W, H, o, 'Two Gaddi friends talk over tea by the hearth')

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name, fn in [('hero', hero), ('unit1', unit1), ('unit2', unit2), ('unit3', unit3), ('unit4', unit4), ('unit5', unit5)]:
        with open(os.path.join(OUT, name + '.svg'), 'w') as fh: fh.write(fn())
    print('ok')
