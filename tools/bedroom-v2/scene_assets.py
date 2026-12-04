"""Copy the Codex scene exports (art/submissions/bedroom-v2-scenes) into assets/kamar/scene.
Codex delivers lossless WebP (~17 MB for S2-S5), too heavy for a phone. The runtime copies are
re-encoded as lossy WebP quality 90 (same pixel size; PSNR is printed and must stay >= 36 dB).
Full-canvas PNG state layers become WebP quality 90 with lossless alpha, checked so the alpha
channel stays identical and layers still register 1:1 on the base. The delivered originals,
sources and review files stay untouched in art/submissions.
Run: python3 tools/bedroom-v2/scene_assets.py
"""
import os, glob, math
from PIL import Image, ImageChops, ImageStat
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
SUB = os.path.join(ROOT, 'art/submissions/bedroom-v2-scenes'); DST = os.path.join(ROOT, 'assets/kamar/scene')
COPY = {'window': ['base-pagi.webp', 'base-siang.webp', 'base-sore.webp', 'base-malam.webp'], 'bookshelf': ['base.webp'], 'table': ['base.webp'], 'photowall': ['base.webp']}
LAYERS = {'window': ['closed'], 'table': ['poured', 'candleoff'], 'photowall': ['neonoff']}
def lossy(src, out):
    im = Image.open(src); rgba = im.mode == 'RGBA'; im = im.convert('RGBA' if rgba else 'RGB')
    if out.endswith('.png'): im.save(out, optimize=True); return
    im.save(out, quality=90, method=6, **({'alpha_quality': 100} if rgba else {}))
    d = ImageStat.Stat(ImageChops.difference(im.convert('RGB'), Image.open(out).convert('RGB'))).rms
    mse = sum(x * x for x in d) / 3; psnr = 99 if mse == 0 else 20 * math.log10(255 / math.sqrt(mse))
    assert psnr >= 36, (out, psnr); print('ok %-55s %6.0fK -> %5.0fK  PSNR %.1f dB' % (out[len(ROOT):], os.path.getsize(src) / 1024, os.path.getsize(out) / 1024, psnr))
for sid, files in COPY.items():
    os.makedirs(os.path.join(DST, sid), exist_ok=True)
    for f in files: lossy(os.path.join(SUB, sid, f), os.path.join(DST, sid, f))
os.makedirs(os.path.join(DST, 'bookshelf/pages'), exist_ok=True)
for f in glob.glob(os.path.join(SUB, 'bookshelf/pages/*')): lossy(f, os.path.join(DST, 'bookshelf/pages', os.path.basename(f)))
for sid, names in LAYERS.items():
    for n in names:
        im = Image.open(os.path.join(SUB, sid, n + '.png')).convert('RGBA'); out = os.path.join(DST, sid, n + '.webp')
        im.save(out, quality=90, alpha_quality=100, method=6)
        assert ImageChops.difference(im.getchannel('A'), Image.open(out).convert('RGBA').getchannel('A')).getbbox() is None, out
        print('ok', out)
