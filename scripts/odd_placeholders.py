"""Draw stand-in pairs on white. Never overwrites an existing file, so real art is safe."""
import os
from PIL import Image, ImageDraw
COLORS = ['#FFB020', '#34C759', '#FF6B6B', '#A77BFF', '#FF8A3D']
os.makedirs('public/odd', exist_ok=True)
for n in range(1, 46):
    for v in 'ab':
        p = f'public/odd/{n:02d}{v}.png'
        if os.path.exists(p):
            continue
        im = Image.new('RGB', (512, 512), 'white')
        d = ImageDraw.Draw(im)
        d.ellipse((56, 56, 456, 456), fill=COLORS[(n - 1) // 9], outline='#14213D', width=14)
        for x in (185, 327):
            d.ellipse((x - 28, 180, x + 28, 236), fill='#14213D')
        # intended change: b frowns
        box, a0, a1 = ((160, 220, 352, 390), 25, 155) if v == 'a' else ((160, 320, 352, 490), 205, 335)
        d.arc(box, a0, a1, fill='#14213D', width=22)
        im.save(p)
