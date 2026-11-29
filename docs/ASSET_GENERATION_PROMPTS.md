# ASSET GENERATION PROMPTS

Tidak ada image generator yang tersedia/terverifikasi di environment ini (lihat `OPENGAME_INTEGRATION_REPORT.md`). Prompt di bawah siap dipakai di generator eksternal (GPT Image, FLUX, Nano Banana, dll.). Ditulis dalam bahasa Inggris karena model gambar paling konsisten dengan prompt Inggris.

## 0. Blok gaya bersama (tempel di awal SETIAP prompt)

```
STYLE LOCK — "Zila's Room": cozy hand-painted pixel-illustration hybrid, 3/4 top-down view (~38° camera tilt),
soft 1-2px painterly pixel clusters, dark plum-tinted outlines (never pure black), warm 2700K key light from the
upper-left, soft plum ambient fill from lower-right, gentle contact shadows. Palette: plum #2b1934 #4a2945,
pinks #dc87a8 #f0b6ca #ffd4e5, rose #e0517a, woods #5a3a2a #7a5038 #a36d4a, warm light #ffb066 #ffd8a0,
night blue #1d1f4a #3a3f8a, leaf green #3f6b3a #6c9a4a. Organic shapes, readable silhouettes, rich but not noisy
detail. No text, no watermark, no logos, no UI.
```

**Negative (jika didukung):** `vector flat, low-poly, 3D render, photoreal, primitive shapes, plain rectangles, harsh black outlines, blurry, jpeg artifacts, extra limbs, merged objects, text, watermark, isometric 30°, side-scroller view`

**Referensi wajib (reference-based generation):** lampirkan `assets/img/rooms/bedroom.webp` (gaya/lingkungan) dan `assets/img/ui/portrait_zila.png` (identitas karakter). Untuk konsistensi karakter, selalu sertakan potret + sheet versi sebelumnya yang sudah disetujui.

**Transparansi:** minta "isolated on a flat #00FF00 chroma background" lalu key-out di pipeline (lebih andal daripada "transparent background" pada banyak model). Hindari warna hijau pada aset.

---

## R-ZILA-01 — Zila sprite sheet
```
[STYLE LOCK] Character sprite sheet of ZILA: young Indonesian woman, chibi proportions (head ~40% of height),
long dark-brown hair to the waist with small pink ribbon clips on both sides, big warm brown eyes with two
highlights, soft blush, pink pajama shirt with white collar and white piping, pink pajama pants, pink slippers.
Exactly matches the attached portrait. 4 rows (facing down, left, right, up) x 8 columns walking cycle,
each cell 192x224 px, feet aligned on the same baseline in every cell, character centered, consistent size
in every frame, isolated on flat #00FF00 background, no shadows on background.
```
Acceptance: tinggi tubuh 208 px @2×, garis kaki sama, tanpa variasi ukuran > 2 px.

## R-ZILA-02 — Pose interaksi (contoh: vanity)
```
[STYLE LOCK] ZILA (same as reference) seen from behind-left, sitting on a round pink cushioned stool at a white
vanity table with a bulb-framed mirror, applying lipstick, cosmetics on the table. Matches the furniture in the
attached room painting exactly (same vanity design and colors). 572x466 px, isolated on #00FF00, no speech bubble.
```
Ulangi untuk desk (typing on laptop, back view), bed (lying under pink blanket, face visible, cozy), bookshelf
(reaching a book, back view), mirror (looking at standing mirror, back view), wardrobe (doors open, choosing clothes),
table (kneeling by small round table with candles), cat (crouching, petting Oyen).

## R-ZILA-04 — Ekspresi
```
[STYLE LOCK] Bust portrait of ZILA identical to the reference portrait, 512x512, same framing and lighting,
expression: {neutral smile | happy closed-eye smile | laughing | crying with big tears (cute) | sleepy half-closed
eyes | surprised | shy blushing}. Isolated on #00FF00.
```

## R-ZILA-03 / R-OYEN-01 — Oyen
```
[STYLE LOCK] Sprite sheet of OYEN, a small chubby domestic cat, {orange tabby with white chest | black-grey and
white tuxedo}, big round eyes, short tail with white tip. Rows: idle sit (4), walk down/left/right/up (6 each),
sleep curled (4), eat from bowl (4), play pounce (6). Cell 128x112 px, feet baseline aligned, isolated on #00FF00.
```

## R-BED-01 — Kamar Zila, layered + varian siang
```
[STYLE LOCK] Repaint of the attached bedroom at 2300x1756 px, preserving EXACT layout, furniture shapes, colors and
positions (bed top-left, vanity under the window, wardrobe top-right, standing mirror, bookshelf and desk bottom-left,
pink rugs, cat bed, door bottom-center). Variant: {DAY — bright soft daylight through the window, blue sky with
light clouds behind the same city skyline, lamps off | NIGHT — as reference}. Output the empty room (no characters,
no cats) for the floor/wall layer.
```
Lalu minta setiap furnitur sebagai objek terisolasi dengan prompt R-FURN-*.

## R-FURN-* — Furnitur terisolasi (contoh: kasur)
```
[STYLE LOCK] Single object: wooden bed with pink quilted blanket, two white pillows, heart-shaped pink cushion and a
small teddy bear, exactly matching the bed in the attached room painting, same 3/4 angle, 472x660 px, isolated on
#00FF00, soft contact shadow as separate faint ellipse.
```

## R-NPC-02 — Pelanggan dimsum
```
[STYLE LOCK] Sprite sheet + 512px bust portrait of {KAK NAYA: young woman in hijab, beige cardigan |
BANG RAFI: young man, black t-shirt, short hair | BU RINI: middle-aged woman, batik blouse, glasses |
DEK SALSA: girl ~10 years old, school uniform, twin ponytails | FEBRI: young man, casual shirt, warm smile}.
Same chibi proportions and rendering as ZILA reference. Idle (4) + walk 4 directions (6). Cell 192x224, #00FF00.
```

## R-ITEM-01 — Makanan
```
[STYLE LOCK] Game item icon, 192x192, single {steamed chicken siomay in a bamboo steamer | shrimp hakau dumplings
| mini bakpao buns}, 3/4 view, isolated on #00FF00.
```

## P4 — Lokasi (template)
```
[STYLE LOCK] Top-down 3/4 game map of {LOCATION} in Lhokseumawe, Aceh, Indonesia, cozy everyday atmosphere,
{key elements}, walkable floor clearly readable, entrances at the bottom edge, {2048x1536}, no characters,
no readable brand logos (generic signage only).
```
Contoh `{LOCATION}` & elemen: *Warkop* — meja kayu panjang, gelas kopi sanger, TV kecil, kipas angin; *Indomaret-style
minimarket* — rak, kulkas minuman, kasir (logo generik); *Universitas Malikussaleh campus courtyard* — gedung kuliah,
pohon ketapang, parkiran motor; *Batuphat* — jalan pesisir, warung, laut.

## R-FX-02 — VFX
```
[STYLE LOCK] Small VFX sprite strip, 8 frames of 64x64: {pink heart pop | golden sparkle | sleepy Zzz | rising steam |
water droplet splash}, isolated on #00FF00.
```

## Pipeline pasca-generasi (wajib)
1. Key-out #00FF00 → alpha 1-bit atau premultiplied; hapus halo hijau (despill).
2. Jalankan `tools/sprite_fix.py` (`clean()`) untuk serpihan & lubang.
3. Align baseline kaki, potong ke grid sel, tulis JSON atlas (lihat `build_zila()` di `tools/build_assets.py`).
4. Bandingkan berdampingan dengan kamar pada zoom 1× & 2×; tolak jika gaya/palet melenceng.
