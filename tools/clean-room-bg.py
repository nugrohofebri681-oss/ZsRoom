"""Build assets/kamar/latar-kamar-bersih.webp from the original room art.

The original latar-kamar.webp has a fake HUD painted into it (status bars,
clock, notes, hotbar, music player, minimap) and a blurred spot in the rug
where a character was erased. This script keeps the room pixels and the
1536x1024 frame (so every collider and interactable stays valid), and:
  1. clears everything outside the room walls to the frame colour,
  2. rebuilds the left wall strip that the NOTES panel covered,
  3. patches the rug smudge with rug texture from the same rows.
The original file is not modified.

Usage: python3 tools/clean-room-bg.py
"""
from PIL import Image, ImageDraw, ImageFilter

SRC = 'assets/kamar/latar-kamar.webp'
OUT = 'assets/kamar/latar-kamar-bersih.webp'
FRAME = (6, 5, 11)

im = Image.open(SRC).convert('RGB')
W, H = im.size
out = im.copy()

# 2. Left wall strip: the NOTES panel covered x<212 between y~695 and ~862.
# Tile the plain wall column (below its cap) downward.
strip = im.crop((180, 625, 216, 690))
for y in range(690, 834, strip.height):
    out.paste(strip.crop((0, 0, 36, min(strip.height, 834 - y))), (180, y))
# bottom cap of the rebuilt pillar, matching the bottom wall's dark outline
d = ImageDraw.Draw(out)
cap = im.crop((214, 826, 250, 836))
out.paste(cap, (180, 826))

# 3. Rug smudge (x 722..830, y 436..606): copy rug from 110 px to the left,
# same rows, so the scalloped top edge lines up, then feather the seams.
patch = im.crop((612, 436, 720, 606))
mask = Image.new('L', patch.size, 255)
md = ImageDraw.Draw(mask)
for i in range(8):  # soft left/right seams
    a = int(255 * (i + 1) / 9)
    md.line([(i, 0), (i, patch.height)], fill=a)
    md.line([(patch.width - 1 - i, 0), (patch.width - 1 - i, patch.height)], fill=a)
for i in range(6):  # soft bottom seam into untouched rug
    a = int(255 * (i + 1) / 7)
    md.line([(8, patch.height - 1 - i), (patch.width - 9, patch.height - 1 - i)], fill=a)
out.paste(patch, (722, 436), mask)

# 1. Frame: clear the painted HUD outside the walls.
d = ImageDraw.Draw(out)
d.rectangle([0, 0, 179, H], fill=FRAME)          # left panels
d.rectangle([1337, 0, W, H], fill=FRAME)         # right panels
d.rectangle([0, 885, W, H], fill=FRAME)          # hotbar + music player
d.rectangle([0, 868, 679, 885], fill=FRAME)
d.rectangle([821, 868, W, 885], fill=FRAME)
d.rectangle([0, 0, W, 6], fill=FRAME)

out.save(OUT, 'WEBP', quality=94, method=6)
print('wrote', OUT, out.size)
