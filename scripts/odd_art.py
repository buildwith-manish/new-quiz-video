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

for n, draw in {1: apple, 10: cupcake, 19: clock, 28: bee, 37: snowman}.items():
    for v in 'ab':
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 512 512">{draw(v == "b")}</svg>'
        cairosvg.svg2png(bytestring=svg.encode(), write_to=f'public/odd/{n:02d}{v}.png')
