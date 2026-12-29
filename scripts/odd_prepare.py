"""Cut white backgrounds (only white connected to the border) into public/odd-cut/ and report each a/b difference."""
import os
from PIL import Image, ImageChops, ImageDraw, ImageFilter
os.makedirs('public/odd-cut', exist_ok=True)

def cut(name):
    im = Image.open(f'public/odd/{name}.png').convert('RGBA')
    flat = Image.alpha_composite(Image.new('RGBA', im.size, 'white'), im).convert('RGB')
    r, g, b = flat.split()
    white = ImageChops.darker(ImageChops.darker(r, g), b).point(lambda p: 255 if p > 238 else 0)
    w, h = white.size
    padded = Image.new('L', (w + 2, h + 2), 255)
    padded.paste(white, (1, 1))
    ImageDraw.floodfill(padded, (0, 0), 128)
    alpha = padded.crop((1, 1, w + 1, h + 1)).point(lambda p: 0 if p == 128 else 255).filter(ImageFilter.GaussianBlur(0.8))
    im.putalpha(ImageChops.darker(im.getchannel('A'), alpha))
    im.save(f'public/odd-cut/{name}.png')
    return flat

for n in range(1, 46):
    names = [f'{n:02d}a', f'{n:02d}b']
    if not all(os.path.exists(f'public/odd/{x}.png') for x in names):
        print(f'{n:02d} MISSING'); continue
    a, b = (cut(x) for x in names)
    if a.size != b.size:
        print(f'{n:02d} SIZE DIFFERS {a.size} {b.size}'); continue
    mask = ImageChops.difference(a, b).convert('L').point(lambda p: 255 if p > 40 else 0)
    pct = 100 * mask.histogram()[255] / (a.width * a.height)
    flag = 'TOO SMALL?' if pct < 0.6 else 'CHECK: LARGE' if pct > 12 else 'ok'
    print(f'{n:02d} {pct:5.2f}% box={mask.getbbox()} {flag}')
