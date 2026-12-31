# Kaynak ile oyunun yan yana sayfası: python -I qa/sheet.py <kaynak kare klasörü>
import sys, os
from PIL import Image, ImageDraw, ImageFont
src = sys.argv[1]; shots = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots')
rows = [('Sincap, kovuk', 'hl-touch-home.png', 'olcum-1-home.png'), ('Sincap, yer', 'hl-touch-ground.png', 'olcum-1-ground.png'),
        ('Kuş', 'hl-touch-bird.png', 'olcum-1-bird.png'), ('İnsan', 'hl-touch-human.png', 'olcum-1-human.png')]
W, H, TOP = 700, 438, 34
font = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 22)
sheet = Image.new('RGB', (W * 2 + 10, len(rows) * (H + TOP)), (20, 16, 10))
d = ImageDraw.Draw(sheet)
for i, (name, a, b) in enumerate(rows):
    y = i * (H + TOP)
    d.text((8, y + 3), name + ' — kaynak (Out on a limb)', font=font, fill=(244, 234, 214))
    d.text((W + 18, y + 3), name + ' — Orman Kâşifi', font=font, fill=(240, 169, 74))
    for x, p in ((0, os.path.join(src, a)), (W + 10, os.path.join(shots, b))):
        sheet.paste(Image.open(p).convert('RGB').resize((W, H)), (x, y + TOP))
sheet.save(os.path.join(shots, 'yan-yana.png'))
print(sheet.size)
