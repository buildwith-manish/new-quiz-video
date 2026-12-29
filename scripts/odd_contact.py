"""Contact sheets of the a/b pairs from public/odd-cut/, on the tile colour the video uses.

  python3 scripts/odd_contact.py            -> tmp/contact_all.png (all 45 pairs) + tmp/contact_L1..L5.png
  python3 scripts/odd_contact.py 28 37      -> tmp/contact_pick.png (only those pairs, large)
Pairs are drawn side by side (a left, b right). A red ring marks where a and b differ, so you can check
the change is the intended one.
"""
import os
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

os.makedirs('tmp', exist_ok=True)
TILE = (23, 36, 74)
try:
    FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except OSError:
    FONT = ImageFont.load_default()


def tile(name, size, ring=None):
    im = Image.open(f'public/odd-cut/{name}.png').convert('RGBA').resize((size, size), Image.LANCZOS)
    bg = Image.new('RGBA', (size, size), TILE + (255,))
    bg.alpha_composite(im)
    if ring:
        d = ImageDraw.Draw(bg)
        x0, y0, x1, y1 = (v * size / 1024 for v in ring)
        pad = max(6, size // 40)
        d.ellipse((x0 - pad, y0 - pad, x1 + pad, y1 + pad), outline=(255, 60, 60), width=max(2, size // 100))
    return bg.convert('RGB')


def diff_box(n):
    a, b = (Image.open(f'public/odd/{n:02d}{v}.png').convert('RGB') for v in 'ab')
    mask = ImageChops.difference(a, b).convert('L').point(lambda p: 255 if p > 40 else 0)
    return mask.getbbox()


def sheet(nums, cols, size, path, rings=True):
    pad, label = 10, 30
    cw = size * 2 + pad * 3
    ch = size + label + pad
    nums = list(nums)
    rows = (len(nums) + cols - 1) // cols
    out = Image.new('RGB', (cols * cw, rows * ch), (6, 8, 20))
    d = ImageDraw.Draw(out)
    for i, n in enumerate(nums):
        x, y = (i % cols) * cw, (i // cols) * ch
        box = diff_box(n) if rings else None
        d.text((x + pad, y + 3), f'{n:02d}  L{(n - 1) // 9 + 1}', fill=(56, 225, 255), font=FONT)
        out.paste(tile(f'{n:02d}a', size), (x + pad, y + label))
        out.paste(tile(f'{n:02d}b', size, box), (x + size + pad * 2, y + label))
    out.save(path)
    print('wrote', path, out.size)


if __name__ == '__main__':
    if len(sys.argv) > 1:
        sheet([int(a) for a in sys.argv[1:]], 2, 480, 'tmp/contact_pick.png')
    else:
        sheet(range(1, 46), 5, 200, 'tmp/contact_all.png')
        for lv in range(5):
            sheet(range(lv * 9 + 1, lv * 9 + 10), 3, 340, f'tmp/contact_L{lv + 1}.png')
