"""Hand-drawn SVG pairs. a and b share all code except the one change. Writes public/odd/NNa.png and NNb.png."""
import cairosvg

INK = '#14213D'
def s(fill, w=12):
    return f'fill="{fill}" stroke="{INK}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"'
def circle(x, y, r, fill, w=12):
    return f'<circle cx="{x}" cy="{y}" r="{r}" {s(fill, w)}/>'
def path(d, fill='none', w=12):
    return f'<path d="{d}" {s(fill, w)}/>'
def shine(d):
    return f'<path d="{d}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="18" stroke-linecap="round"/>'

def apple(b):  # level 1: colour
    skin = '#5CCB5F' if b else '#F5413D'
    return (path('M256 160C200 105 70 130 70 270C70 380 160 480 215 455Q256 435 297 455C352 480 442 380 442 270C442 130 312 105 256 160Z', skin)
            + path('M256 155Q250 90 285 50') + path('M272 105Q330 40 400 75Q350 140 272 105Z', '#34A853') + shine('M125 260Q130 195 190 175'))

def cupcake(b):  # level 2: missing item
    return (path('M110 290H402L360 465H152Z', '#5AC8FA') + ''.join(path(f'M{x} 305L{x + (256 - x) // 6} 450', w=9) for x in (180, 256, 332))
            + path('M90 290Q70 225 140 215Q130 140 215 145Q256 75 300 145Q385 140 372 215Q442 225 422 290Z', '#FF8FB1')
            + shine('M150 250Q170 235 205 240') + ('' if b else path('M265 75Q275 40 310 30') + circle(256, 100, 36, '#E5243B')))

def clock(b):  # level 3: hand position
    hand = 'M256 270L348 218' if b else 'M256 270L348 322'
    ticks = ''.join(f'<path d="M256 128V150" transform="rotate({a} 256 270)" {s("none", 10)}/>' for a in range(0, 360, 30))
    return (circle(135, 105, 55, '#FFC83D') + circle(377, 105, 55, '#FFC83D') + path('M140 425L105 475M372 425L407 475', w=22)
            + circle(256, 270, 185, '#FF6B57') + circle(256, 270, 148, '#FFF7E6') + ticks + path('M256 270V170', w=18) + path(hand, w=18) + circle(256, 270, 15, INK))

def snowman(b):  # level 5 (37): one button fewer
    buttons = (310, 362) if b else (310, 362, 414)
    return (circle(256, 365, 120, '#EAF4FF') + circle(256, 185, 92, '#EAF4FF') + path('M138 320L55 255M374 320L457 255', w=14)
            + path('M180 115H332V98H308V35H204V98H180Z', '#2E3A59') + circle(222, 170, 12, INK) + circle(290, 170, 12, INK)
            + path('M256 195L345 215L256 228Z', '#FF9F0A') + path('M175 250Q256 290 337 250L345 280Q256 325 167 280Z', '#F5413D')
            + ''.join(circle(256, y, 23, INK) for y in buttons))

def bee(b):  # level 4 (28): one stripe fewer
    xs = (200, 290) if b else (175, 245, 315)
    stripes = ''.join(f'<rect x="{x}" y="150" width="34" height="260" fill="{INK}"/>' for x in xs)
    body = '<ellipse cx="265" cy="295" rx="170" ry="120"'
    return (path('M435 265L492 295L435 325Z', INK) + f'<clipPath id="c">{body}/></clipPath>' + f'{body} fill="#FFD23F"/>'
            + f'<g clip-path="url(#c)">{stripes}</g>' + f'{body} {s("none")}/>'
            + path('M250 180C150 30 330 0 300 180Z', '#CDEBFF') + path('M300 185C320 40 470 80 345 200Z', '#CDEBFF')
            + circle(135, 270, 17, INK, 0) + path('M118 330Q145 350 172 332') + path('M150 190Q120 110 75 105') + circle(75, 105, 14, INK))

import math
def ellipse(cx, cy, rx, ry, fill, w=12, rot=0):
    t = f' transform="rotate({rot} {cx} {cy})"' if rot else ''
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" {s(fill, w)}{t}/>'
def rect(x, y, w_, h, fill, r=0, w=12):
    return f'<rect x="{x}" y="{y}" width="{w_}" height="{h}" rx="{r}" {s(fill, w)}/>'
def g(content, t):
    return f'<g transform="{t}">{content}</g>' if t else content
def line(x1, y1, x2, y2, w=10, color=INK):
    return f'<path d="M{x1} {y1}L{x2} {y2}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round"/>'
def tubes(ds, color, w=20, edge=12):
    """Thick stroked paths with an outline. All outlines first, then all fills, so joins merge cleanly."""
    ink = ''.join(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 2 * edge}" stroke-linecap="round" stroke-linejoin="round"/>' for d in ds)
    col = ''.join(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>' for d in ds)
    return ink + col
def tube(d, color, w=20, edge=12):
    return tubes([d], color, w, edge)
def union(els, fill, w=12):
    """Several filled shapes (use {S} for the style) merged into one outlined silhouette."""
    ink = ''.join(e.replace('{S}', f'fill="{INK}" stroke="{INK}" stroke-width="{w * 2}" stroke-linejoin="round" stroke-linecap="round"') for e in els)
    col = ''.join(e.replace('{S}', f'fill="{fill}" stroke="none"') for e in els)
    return ink + col
def pt(cx, cy, r, deg):
    return cx + r * math.cos(math.radians(deg)), cy + r * math.sin(math.radians(deg))
def pie(cx, cy, r, a0, a1):
    x0, y0 = pt(cx, cy, r, a0)
    x1, y1 = pt(cx, cy, r, a1)
    return f'M{cx} {cy}L{x0:.1f} {y0:.1f}A{r} {r} 0 {1 if (a1 - a0) % 360 > 180 else 0} 1 {x1:.1f} {y1:.1f}Z'
def flip(content):
    return g(content, 'translate(512 0) scale(-1 1)')

ART = {}

# ---------------------------------------------------------------- LEVEL 1 (02-09)
def car(b):  # 02: rear wheel missing
    arches = ''.join(f'<path d="M{x - 60} 340A60 60 0 0 1 {x + 60} 340Z" fill="{INK}"/>' for x in (150, 362))
    wheel = lambda x: circle(x, 340, 48, '#3A4560') + circle(x, 340, 17, '#CBD5E1', 8)
    body = path('M50 340V285Q50 255 85 250L150 240L195 175Q205 160 228 160H335Q358 160 372 178L420 240L450 250Q470 258 470 290V340Z', '#F5413D')
    glass = path('M170 245L205 185H255V245Z', '#CDEBFF', 9) + path('M275 245V185H332Q345 185 352 197L388 245Z', '#CDEBFF', 9)
    return g(body + glass + path('M265 185V335', w=8) + path('M283 275H312', w=10) + circle(448, 288, 15, '#FFD23F', 8)
             + shine('M80 288Q84 270 120 268') + arches + ('' if b else wheel(150)) + wheel(362), 'translate(0 -12)')

def cat(b):  # 03: both eyes closed
    ears = (path('M110 205L100 70L215 135Z', '#FFA94D') + path('M125 178L118 108L180 142Z', '#FF8FB1', 8)
            + path('M402 205L412 70L297 135Z', '#FFA94D') + path('M387 178L394 108L332 142Z', '#FF8FB1', 8))
    def eye(x):
        if b:
            return path(f'M{x - 34} 268Q{x} 304 {x + 34} 268', w=12)
        return circle(x, 272, 34, '#FFFFFF', 10) + ellipse(x, 276, 13, 22, INK, 0) + circle(x + 5, 266, 5, '#fff', 0)
    return (ears + ellipse(256, 285, 172, 148, '#FFA94D') + path('M256 150V185M222 156L228 187M290 156L284 187', w=10)
            + eye(185) + eye(327) + path('M238 318H274L256 337Z', '#FF6B8A', 8) + path('M256 337V352Q238 372 216 358M256 352Q274 372 296 358', w=9)
            + line(120, 335, 40, 318, 7) + line(120, 355, 42, 365, 7) + line(392, 335, 472, 318, 7) + line(392, 355, 470, 365, 7)
            + ellipse(140, 320, 20, 13, '#FF8FB1', 0) + ellipse(372, 320, 20, 13, '#FF8FB1', 0))

def sun(b):  # 04: sad face
    rays = ''.join(f'<path d="M-26 -148L0 -218L26 -148Z" transform="translate(256 256) rotate({a})" {s("#FF9F0A", 10)}/>' for a in range(0, 360, 30))
    mouth = path('M190 338Q256 262 322 338', w=17) if b else path('M190 288Q256 366 322 288', w=17)
    return (rays + circle(256, 256, 138, '#FFD23F') + circle(210, 225, 17, INK, 0) + circle(302, 225, 17, INK, 0)
            + ellipse(168, 280, 26, 16, '#FF9A8A', 0) + ellipse(344, 280, 26, 16, '#FF9A8A', 0) + mouth + shine('M150 215Q160 175 200 160'))

def balloon(b):  # 05: new colour
    c = '#FF9F0A' if b else '#A77BFF'
    return (path('M256 410Q290 432 258 452Q228 472 256 492', w=9) + path('M256 55C372 55 404 165 384 248C364 330 304 366 256 382C208 366 148 330 128 248C108 165 140 55 256 55Z', c)
            + path('M256 382L236 414H276Z', c, 10) + shine('M178 135Q146 175 156 228'))

def fish(b):  # 06: faces the other way
    f = (path('M368 256L464 168Q488 256 464 344Z', '#FF9F0A') + path('M185 168Q245 85 312 168Z', '#FF9F0A') + path('M205 345Q250 420 300 340Z', '#FF9F0A')
         + ellipse(225, 256, 158, 105, '#38BDF8') + path('M280 158Q312 256 280 354', w=14, fill='none').replace(INK, '#FFFFFF').replace('stroke-width="14"', 'stroke-width="14" stroke-opacity=".6"')
         + path('M198 190Q232 256 198 322', w=9) + circle(136, 232, 23, '#fff', 9) + circle(132, 233, 11, INK, 0)
         + path('M70 276Q90 294 112 282', w=9) + circle(42, 208, 14, 'none', 6) + circle(30, 152, 9, 'none', 5))
    return flip(f) if b else f

def house(b):  # 07: no door
    door = '' if b else rect(212, 328, 88, 112, '#8B5A2B', 10, 10) + circle(280, 388, 8, '#FFD23F', 0)
    win = lambda x: rect(x, 268, 72, 66, '#CDEBFF', 8, 10) + path(f'M{x + 36} 268V334M{x} 301H{x + 72}', w=7)
    return (rect(338, 95, 52, 100, '#C0583B', 6) + rect(98, 225, 316, 215, '#FFE5B4', 6) + path('M66 248L256 90L446 248Z', '#F5413D')
            + win(122) + win(318) + door + path('M60 440H452', w=12))

def icecream(b):  # 08: extra scoop
    clip = '<clipPath id="cn"><path d="M170 300H342L256 485Z"/></clipPath>'
    hatch = '<g clip-path="url(#cn)">' + ''.join(line(x, 290, x + 190, 490, 7) + line(x + 190, 290, x, 490, 7) for x in range(80, 400, 48)) + '</g>'
    cone = clip + '<path d="M170 300H342L256 485Z" fill="#E8A85F"/>' + hatch + path('M170 300H342L256 485Z')
    skirt = '<path d="M176 285Q176 322 206 318Q218 338 242 322Q258 342 278 322Q302 338 312 318Q338 322 336 285Z" {S}/>'
    def scoop(cx, cy, r, c, drip=False):
        els = [f'<circle cx="{cx}" cy="{cy}" r="{r}" {{S}}/>'] + ([skirt.replace('M176', f'M{cx - 80}')] if False else [])
        return union([f'<circle cx="{cx}" cy="{cy}" r="{r}" {{S}}/>'] + ([skirt] if drip else []), c)
    out = cone + scoop(256, 285, 80, '#FF8FB1', True) + shine('M205 250Q215 225 245 218')
    out += scoop(256, 190, 72, '#FFF1D0') + shine('M215 165Q225 145 250 140')
    if b:
        out += scoop(256, 108, 64, '#7EE8C0') + shine('M220 90Q230 72 252 68')
    return out

def umbrella(b):  # 09: handle flipped
    hook = 'M256 250V400Q256 455 207 450Q167 445 167 405' if b else 'M256 250V400Q256 455 305 450Q345 445 345 405'
    canopy = 'M60 252Q60 92 256 92Q452 92 452 252Q420 226 388 252Q356 226 322 252Q290 226 256 252Q222 226 190 252Q156 226 124 252Q92 226 60 252Z'
    return (tube(hook, '#8B5A2B', 18, 11) + path('M256 92V52', w=14) + path(canopy, '#FF6B57')
            + path('M256 92Q196 150 190 250Q222 226 256 252Q290 226 322 250Q316 150 256 92Z', '#FFD23F', 9)
            + path('M256 92Q150 150 124 250M256 92Q362 150 388 250', w=9) + shine('M110 170Q125 135 160 120'))

ART.update({2: car, 3: cat, 4: sun, 5: balloon, 6: fish, 7: house, 8: icecream, 9: umbrella})

# ---------------------------------------------------------------- LEVEL 2 (11-18)
def dog(b):  # 11: no collar
    collar = '' if b else path('M152 362Q256 410 360 362L372 408Q256 458 140 408Z', '#F5413D', 10) + circle(256, 442, 26, '#FFD23F', 9) + path('M256 428V456', w=7)
    return g(ellipse(256, 440, 128, 62, '#C98A4B') + ellipse(108, 235, 48, 98, '#7A4B2A', rot=18) + ellipse(404, 235, 48, 98, '#7A4B2A', rot=-18)
             + ellipse(256, 240, 142, 126, '#C98A4B') + ellipse(325, 212, 46, 42, '#7A4B2A', 0) + collar
             + ellipse(256, 305, 86, 62, '#FFE9C7') + ellipse(256, 268, 32, 23, INK, 0) + ellipse(246, 262, 9, 5, '#fff', 0)
             + path('M256 290V318Q236 342 212 327M256 318Q276 342 300 327', w=9)
             + circle(195, 212, 17, INK, 0) + circle(317, 212, 17, INK, 0) + circle(200, 206, 5, '#fff', 0) + circle(322, 206, 5, '#fff', 0), 'translate(0 -10)')

def robot(b):  # 12: one antenna instead of two
    ant = lambda x: path(f'M{x} 150V88', w=12) + circle(x, 66, 25, '#F5413D', 10)
    return (ant(170) + ('' if b else ant(342)) + rect(226, 345, 60, 50, '#6B7C99', 6, 10) + rect(140, 385, 232, 100, '#5AC8FA', 30)
            + circle(256, 435, 24, '#FFD23F', 9) + rect(76, 215, 38, 76, '#FF9F0A', 12) + rect(398, 215, 38, 76, '#FF9F0A', 12)
            + rect(110, 148, 292, 205, '#B7C6DC', 46) + circle(190, 232, 38, '#fff', 10) + circle(322, 232, 38, '#fff', 10)
            + circle(190, 232, 17, '#14213D', 0) + circle(322, 232, 17, '#14213D', 0) + circle(196, 226, 5, '#fff', 0) + circle(328, 226, 5, '#fff', 0)
            + rect(186, 292, 140, 38, '#14213D', 12, 8) + path('M221 296V326M256 296V326M291 296V326', w=5).replace(INK, '#fff') + shine('M135 190Q138 172 160 168'))

def butterfly(b):  # 13: one wing spot missing
    left_up = 'M240 240C190 90 60 70 60 170C60 240 150 280 240 275Z'
    left_lo = 'M240 285C150 290 80 330 100 400C120 450 210 420 240 330Z'
    mir = lambda d: flip(path(d, '#FF9F0A' if d == left_up else '#FF6B8A'))
    return (path(left_up, '#FF9F0A') + mir(left_up) + path(left_lo, '#FF6B8A') + mir(left_lo)
            + ('' if b else circle(140, 172, 38, '#FFFFFF', 0)) + circle(372, 172, 38, '#FFFFFF', 0)
            + circle(150, 372, 26, '#FFE066', 0) + circle(362, 372, 26, '#FFE066', 0)
            + ellipse(256, 275, 22, 116, '#3A2E5B') + circle(256, 150, 30, '#3A2E5B')
            + path('M248 126Q225 80 188 66M264 126Q287 80 324 66', w=8) + circle(188, 66, 10, INK, 0) + circle(324, 66, 10, INK, 0))

def pizza(b):  # 14: one slice missing
    cx = cy = 256
    wedge = (-90, -45)
    def body(r, c, w=12):
        return path(pie(cx, cy, r, wedge[1], wedge[0] + 360), c, w) if b else circle(cx, cy, r, c, w)
    pep = ''
    for k in range(8):
        ang = -90 + 22.5 + 45 * k
        if b and wedge[0] < ang < wedge[1]:
            continue
        x, y = pt(cx, cy, 100, ang)
        pep += circle(round(x), round(y), 31, '#E5243B', 8) + circle(round(x) - 7, round(y) - 6, 6, '#FF7B7B', 0)
    lines = ''.join(path(f'M{cx} {cy}L{pt(cx, cy, 160, a)[0]:.0f} {pt(cx, cy, 160, a)[1]:.0f}', w=6) for a in range(-45, 270, 45))
    return (body(196, '#E8A04C') + body(164, '#FFC83D', 8) + lines + pep + circle(256, 256, 18, '#E5243B', 6)
            + ''.join(ellipse(*map(round, pt(cx, cy, 58, a)), 14, 8, '#34A853', 5, a + 30) for a in (20, 140, 260)))

def rocket(b):  # 15: no window
    win = '' if b else circle(256, 232, 56, '#8A9BB5', 11) + circle(256, 232, 40, '#5AC8FA', 6) + shine('M236 215Q244 205 258 203').replace('18', '10')
    return g(path('M226 425Q256 505 286 425Z', '#FF9F0A') + path('M152 300Q80 330 70 420L152 380Z', '#F5413D') + path('M360 300Q432 330 442 420L360 380Z', '#F5413D')
             + path('M256 50Q360 130 360 290V390H152V290Q152 130 256 50Z', '#F4F7FB') + path('M256 50Q318 100 342 178H170Q194 100 256 50Z', '#F5413D')
             + path('M152 322H360', w=8) + path('M200 392H312L296 428H216Z', '#5A6B88') + win, 'translate(0 -22)')

def frog(b):  # 16: tongue out
    tongue = path('M222 308V420Q222 462 256 462Q290 462 290 420V308Z', '#FF6B8A') + path('M256 340V400', w=7) if b else ''
    return (union(['<circle cx="160" cy="152" r="62" {S}/>', '<circle cx="352" cy="152" r="62" {S}/>', '<ellipse cx="256" cy="268" rx="196" ry="124" {S}/>'], '#5CCB5F')
            + circle(160, 152, 40, '#fff', 10) + circle(352, 152, 40, '#fff', 10) + circle(166, 156, 18, INK, 0) + circle(346, 156, 18, INK, 0)
            + ellipse(116, 300, 26, 16, '#FF9A8A', 0) + ellipse(396, 300, 26, 16, '#FF9A8A', 0)
            + ellipse(230, 238, 6, 5, INK, 0) + ellipse(282, 238, 6, 5, INK, 0) + tongue + path('M112 278Q256 360 400 278', w=12))

def crown(b):  # 17: right jewel missing
    jewels = circle(150, 388, 34, '#38BDF8', 9) + circle(256, 388, 34, '#F5413D', 9) + ('' if b else circle(362, 388, 34, '#34C759', 9))
    return g(path('M80 330L55 150L170 245L256 105L342 245L457 150L432 330Z', '#FFC83D') + circle(55, 150, 25, '#F5413D', 10)
             + circle(256, 105, 27, '#5AC8FA', 10) + circle(457, 150, 25, '#F5413D', 10) + rect(80, 330, 352, 115, '#FFA62B', 16) + jewels
             + shine('M118 255L96 190'), 'translate(0 -5)')

def bicycle(b):  # 18: no seat
    R, BB, S, H, F = (125, 320), (235, 320), (205, 200), (335, 200), (387, 320)
    d = lambda p, q: f'M{p[0]} {p[1]}L{q[0]} {q[1]}'
    wheel = lambda c: (circle(*c, 95, 'none', 18) + circle(*c, 80, 'none', 6).replace(INK, '#5AC8FA')
                       + ''.join(line(c[0], c[1], *map(round, pt(*c, 80, a)), 4) for a in range(0, 360, 45)) + circle(*c, 13, '#CBD5E1', 8))
    seat = '' if b else path('M148 160Q200 134 258 156Q254 192 205 188Q158 192 148 160Z', '#FFC83D', 10)
    return g(wheel(R) + wheel(F) + tubes([d(R, BB), d(R, S), d(BB, S), d(S, H), d(BB, H), d(H, F), d(S, (200, 168)), d(H, (330, 150)), 'M330 150H376'], '#F5413D', 14, 8)
             + circle(*BB, 18, '#FFC83D', 9) + seat, 'translate(0 -10)')

ART.update({11: dog, 12: robot, 13: butterfly, 14: pizza, 15: rocket, 16: frog, 17: crown, 18: bicycle})

# ---------------------------------------------------------------- LEVEL 3 (20-27)
def stroke(d, color, w):
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'

def panda(b):  # 20: left eye winks
    def eye(x, wink=False):
        if wink:
            return stroke(f'M{x - 32} 262Q{x} 226 {x + 32} 262', '#FFFFFF', 13)
        return circle(x, 252, 30, '#FFFFFF', 0) + circle(x + 2, 256, 15, INK, 0) + circle(x + 8, 249, 5, '#fff', 0)
    return (circle(120, 120, 60, '#34416A') + circle(392, 120, 60, '#34416A') + circle(256, 268, 172, '#FFFFFF')
            + ellipse(178, 262, 52, 66, INK, 0, 20) + ellipse(334, 262, 52, 66, INK, 0, -20) + eye(176, b) + eye(336)
            + ellipse(256, 328, 36, 25, INK, 0) + ellipse(246, 321, 10, 5, '#fff', 0) + path('M256 350V368Q238 392 212 378M256 368Q274 392 300 378', w=10)
            + ellipse(120, 340, 22, 14, '#FF9A8A', 0) + ellipse(392, 340, 22, 14, '#FF9A8A', 0))

def star_d(b):
    cx, cy, R, r = 256, 275, 225, 108
    pts = [pt(cx, cy, R if i % 2 == 0 else r, -90 + 36 * i) for i in range(10)]
    d = ''
    for i, (x, y) in enumerate(pts):
        if i == 0 and b:  # top point: replace the sharp tip by a round cap
            (ax, ay), (bx, by) = pts[9], pts[1]
            k = 150 / math.dist((x, y), (ax, ay))
            p1 = (x + (ax - x) * k, y + (ay - y) * k)
            p2 = (x + (bx - x) * k, y + (by - y) * k)
            d += f'M{p1[0]:.1f} {p1[1]:.1f}A78 78 0 0 1 {p2[0]:.1f} {p2[1]:.1f}'
        else:
            d += ('M' if i == 0 else 'L') + f'{x:.1f} {y:.1f}'
    return d + 'Z'

def star(b):  # 21: one point rounded
    return path(star_d(b), '#FFD23F', 13) + circle(215, 292, 14, INK, 0) + circle(297, 292, 14, INK, 0) + path('M226 328Q256 356 286 328', w=11) + shine('M170 250L205 200').replace('18', '12')

def owl(b):  # 22: different beak
    beak = (path('M226 240Q256 232 286 240Q282 288 256 338Q230 288 226 240Z', '#FF9F0A', 10) if b
            else path('M233 248H279L256 300Z', '#FF9F0A', 10))
    eye = lambda x: circle(x, 205, 70, '#FFD23F', 10) + circle(x, 205, 52, '#FFFFFF', 0) + circle(x, 208, 25, INK, 0) + circle(x + 9, 199, 8, '#fff', 0)
    return (path('M108 150L88 38L196 100Z', '#A9744F') + path('M404 150L424 38L316 100Z', '#A9744F') + ellipse(256, 285, 172, 190, '#A9744F')
            + ellipse(92, 310, 48, 112, '#8A5A3B', 10, 10) + ellipse(420, 310, 48, 112, '#8A5A3B', 10, -10) + ellipse(256, 370, 112, 100, '#F1D9B5', 0)
            + ''.join(path(f'M{x - 17} {y}Q{x} {y + 20} {x + 17} {y}', w=7).replace(INK, '#C9A57A') for x, y in ((212, 350), (300, 350), (256, 395), (212, 420), (300, 420)))
            + eye(186) + eye(326) + beak + ellipse(205, 486, 40, 15, '#FF9F0A', 9) + ellipse(307, 486, 40, 15, '#FF9F0A', 9))

def cookie(b):  # 23: one extra chip
    chips = [(165, 170, 15), (315, 140, 40), (385, 255, 75), (320, 360, 10), (190, 380, 60), (120, 285, 30), (250, 255, 100)]
    if b:
        chips.append((232, 130, 5))
    return (circle(256, 256, 205, '#E8A85F') + shine('M110 190Q140 120 200 95')
            + ''.join(rect(x - 30, y - 24, 60, 48, '#6B3E26', 14, 9).replace('/>', f' transform="rotate({a} {x} {y})"/>') for x, y, a in chips))

def teapot(b):  # 24: shorter spout
    spout = 'M330 335Q395 330 418 258' if b else 'M330 335Q420 335 458 168'
    handle = 'M92 270Q22 270 30 345Q38 405 105 395'
    return (tube(spout, '#2EC4B6', 32, 12) + tube(handle, '#2EC4B6', 18, 11) + ellipse(225, 438, 105, 24, '#1E8F85')
            + ellipse(225, 325, 152, 118, '#2EC4B6') + path('M92 325Q225 385 358 325', w=9).replace(INK, '#FFFFFF').replace('stroke-width="9"', 'stroke-width="9" stroke-opacity=".7"')
            + path('M150 215Q225 120 300 215Z', '#FFC83D') + circle(225, 138, 24, '#FFC83D', 10)
            + circle(160, 285, 12, '#fff', 0) + circle(225, 270, 12, '#fff', 0) + circle(290, 285, 12, '#fff', 0) + shine('M105 300Q112 260 150 245'))

def penguin(b):  # 25: different feet
    foot_a = ellipse(196, 462, 42, 20, '#FF9F0A', 9)
    foot_b = path('M236 438L112 466Q124 496 160 488Q178 502 206 490Q230 498 246 470Z', '#FF9F0A', 9)
    feet = (foot_b + flip(foot_b)) if b else (foot_a + flip(foot_a))
    return (feet + ellipse(110, 290, 30, 92, '#4A5C85', 12, 14) + ellipse(402, 290, 30, 92, '#4A5C85', 12, -14) + ellipse(256, 262, 146, 190, '#4A5C85')
            + ellipse(256, 305, 98, 128, '#F4F7FB', 0) + circle(212, 178, 26, '#fff', 9) + circle(300, 178, 26, '#fff', 9) + circle(216, 182, 12, INK, 0) + circle(296, 182, 12, INK, 0)
            + path('M226 212H286L256 258Z', '#FF9F0A', 9) + ellipse(170, 222, 18, 11, '#FF9A8A', 0) + ellipse(342, 222, 18, 11, '#FF9A8A', 0))

def key(b):  # 26: one extra tooth
    teeth = [280, 350, 420] if b else [350, 420]
    ring = ('<path fill-rule="evenodd" d="M130 175A85 85 0 1 0 130 345A85 85 0 1 0 130 175ZM130 228A32 32 0 1 1 130 292A32 32 0 1 1 130 228Z" {S}/>')
    els = [ring, '<rect x="200" y="236" width="272" height="48" rx="8" {S}/>'] + [f'<rect x="{x}" y="270" width="44" height="66" rx="6" {{S}}/>' for x in teeth]
    return g(union(els, '#FFC83D') + shine('M70 230Q80 200 110 190') + stroke('M222 252H330', '#FFFFFF', 9).replace('stroke="#FFFFFF"', 'stroke="#FFFFFF" stroke-opacity=".6"'), 'rotate(-35 256 256) translate(10 0)')

def cactus(b):  # 27: right arm lower
    arm_r = 'M256 380H362V295' if b else 'M256 300H362V215'
    parts = [('M256 150V420', 100), ('M256 300H150V215', 52), (arm_r, 52)]
    ink = ''.join(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 24}" stroke-linecap="round" stroke-linejoin="round"/>' for d, w in parts)
    col = ''.join(f'<path d="{d}" fill="none" stroke="#34A853" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>' for d, w in parts)
    return (ink + col + stroke('M232 165V400M280 165V400', '#2E8B47', 6) + circle(256, 108, 24, '#FF8FB1', 10)
            + path('M142 410H370L348 495H164Z', '#D9541E') + rect(130, 392, 252, 40, '#E8703A', 12))

ART.update({20: panda, 21: star, 22: owl, 23: cookie, 24: teapot, 25: penguin, 26: key, 27: cactus})

# ---- render ----
ART.update({1: apple, 10: cupcake, 19: clock, 28: bee, 37: snowman})
for n, draw in sorted(ART.items()):
    for v in 'ab':
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 512 512">{draw(v == "b")}</svg>'
        cairosvg.svg2png(bytestring=svg.encode(), write_to=f'public/odd/{n:02d}{v}.png')
