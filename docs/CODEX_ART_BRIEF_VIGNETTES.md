# CODEX ART BRIEF — Interaction Vignettes v001

**Untuk:** Codex (art production) · **Dari:** tim remaster Zila's Room · **Repo:** `nugrohofebri681-oss/ZsRoom`

## 1. Konteks
Sejak remaster, saat Zila berinteraksi (duduk di meja, dandan, elus Oyen, dst.), **pose tidak lagi ditumpuk di atas lukisan kamar**. Zila tetap berdiri di dunia menghadap objek, dan sebuah **jendela pop-up 16:10** muncul di atas kotak dialog berisi ilustrasi close-up dari aktivitas itu (kode: `src/ui/vignette.js`, registri `ZR.data.VIGNETTES` di `src/game/data.js`).

Untuk sementara pop-up memakai pose v8.1 yang kecil (±110 px) sebagai art pengganti. Brief ini meminta **ilustrasi pop-up final**.

## 2. Referensi wajib (lampirkan di setiap generasi)
| File | Fungsi |
|---|---|
| `assets/img/ui/portrait_zila.png` | **identitas Zila** (wajah, rambut, pita, piyama) |
| `assets/img/chars/zila_walk.png` | proporsi tubuh chibi & warna piyama |
| `assets/img/rooms/bedroom.webp` | gaya, palet, cahaya, desain furnitur kamar |
| `assets/img/rooms/mixue.webp`, `assets/img/rooms/dimsum.webp` | interior Mixue & Dimsum |
| `assets/img/items/mixue_*.png` | bentuk menu Mixue |
| `assets/img/chars/zila_pose_*.png` | komposisi pose v8.1 (boleh ditingkatkan) |
| `docs/PREMIUM_ART_DIRECTION.md` | aturan gaya lengkap |

## 3. Spesifikasi teknis (semua vignette)
| Parameter | Nilai |
|---|---|
| Rasio | **16:10** (bingkai pop-up selalu 16:10, tidak ada crop) |
| Master | **1600×1000 PNG**, sRGB, opaque |
| Game-ready | **960×600 WebP**, kualitas 88–90, **≤ 150 KB** per file |
| Kamera | close-up "cutscene": eye-level sedikit dari atas (±20°), **bukan** top-down dunia |
| Area aman | subjek utama di 80 % tengah; jangan ada detail penting < 40 px dari tepi |
| Cahaya | kunci hangat kiri-atas (lampu/lilin), fill plum; varian siang/malam hanya jika disebut |
| Latar | interior yang sesuai (tidak transparan), sedikit blur/gelap di tepi agar subjek menonjol |
| Dilarang | teks, angka, speech bubble "...", UI, watermark, logo merek yang terbaca (Mixue: pakai warna & maskot generik saja) |
| Zila | piyama pink kerah putih, rambut coklat gelap panjang + pita pink, mata coklat besar — **harus identik dengan potret** |
| Oyen | **kucing tuxedo abu-hitam & putih** (sesuai lukisan kamar). *Jika pemilik memutuskan Oyen oranye, semua vignette Oyen dibuat oranye.* |

## 4. Daftar aset (28) — ID = nama file
Prioritas: **A** = menggantikan pose yang sekarang tampil (wajib batch pertama), **B** = aktivitas yang sekarang tanpa gambar, **C** = Mixue/Dimsum/telpon.

| # | ID file | Prio | Adegan |
|---|---|---|---|
| 1 | `desk_laptop` | A | Zila duduk di kursi pink meja belajar, menatap laptop yang menyala (layar pink ZILA-PC), lampu meja hangat, buku & catatan; tampak 3/4 belakang-samping |
| 2 | `vanity_makeup` | A | Zila di bangku bulat pink depan meja rias putih ber-cermin bohlam, memakai lipstik; pantulan wajah tersenyum di cermin |
| 3 | `vanity_done` | A | sama seperti #2 tapi Zila menoleh ke kamera, pipi merona, kilau-kilau kecil, ekspresi "cantiknyaaa" |
| 4 | `bed_cant_sleep` | A | Zila berbaring di kasur pink, selimut sampai dada, mata terbuka cemberut lucu, kamar gelap biru-malam, lampu meja lampu kecil menyala |
| 5 | `bed_call` | A | Zila tengkurap di kasur memegang HP di telinga, senyum malu, cahaya layar HP di wajah, malam |
| 6 | `bed_sleep` | A | Zila tidur nyenyak memeluk bantal hati, boneka beruang, lampu mati, cahaya bulan dari jendela |
| 7 | `bookshelf` | A | Zila berjinjit mengambil buku dari rak kayu yang **masih banyak kosongnya**, beberapa buku & boneka |
| 8 | `mirror` | A | Zila di depan cermin berdiri berbingkai kayu, berpose imut, pantulan terlihat, hati kecil melayang |
| 9 | `wardrobe` | A | lemari kayu terbuka, Zila memegang dua baju (kemeja kampus & dress) bingung memilih |
| 10 | `table_candles` | A | Zila duduk bersimpuh di bantal lantai depan meja bundar kecil dengan lilin, tanaman kecil, benda mungil |
| 11 | `oyen_talk` | A | Zila berjongkok di karpet pink menatap Oyen yang duduk mengeong |
| 12 | `oyen_pet` | A | Zila mengelus kepala Oyen, Oyen memejam & mendengkur, hati kecil |
| 13 | `oyen_feed` | B | Zila menuang makanan ke mangkuk keramik pink, Oyen antusias |
| 14 | `oyen_play` | B | Zila melempar bola benang pink, Oyen melompat menerkam |
| 15 | `catbed_sleep` | B | close-up kucing kedua tidur meringkuk di kasur kucing bulat berpita pink, "Zzz" **tanpa teks** (cukup ekspresi) |
| 16 | `window_day` | B | Zila memandang keluar jendela bertirai pink, langit biru cerah & siluet kota yang sama, sinar matahari |
| 17 | `window_night` | B | sama, malam: kota berlampu, bintang, tirai, cahaya biru |
| 18 | `nightstand` | B | close-up meja lampu: lampu kecil hangat, lilin, HP, benda kecil rapi; tangan Zila meraih HP |
| 19 | `plants_water` | B | Zila menyiram tanaman pot dengan penyiram kecil pink, tetesan air berkilau |
| 20 | `mixue_order` | C | Zila di kasir Mixue memandang papan menu bergambar minuman (tanpa teks), staf bertopi hitam tersenyum |
| 21 | `mixue_selfie` | C | Zila selfie memegang HP, memamerkan minuman/es krim, latar toko merah-putih pink |
| 22 | `mixue_eat_twin` | C | Zila menyeruput milk tea boba dengan dua topping, mata berbinar |
| 23 | `mixue_eat_ochoco` | C | Zila menyendok sundae cokelat |
| 24 | `mixue_eat_original` | C | Zila menjilat es krim cone putih |
| 25 | `mixue_mascot` | C | Zila berfoto di samping maskot manusia salju bermahkota (generik, tanpa logo) |
| 26 | `dimsum_cashier` | C | Zila berseragam celemek di balik meja kasir dimsum, mesin kasir, kukusan bambu |
| 27 | `dimsum_steam` | C | close-up kukusan bambu terbuka berisi siomay, hakau, bakpao, uap mengepul |
| 28 | `phone_call` | C | Zila duduk di kasur/kursi menelepon sambil tersenyum lebar, versi siang |

## 5. Prompt
Tempel **STYLE LOCK** dari `docs/ASSET_GENERATION_PROMPTS.md §0`, lalu:

```
[STYLE LOCK] Close-up cutscene illustration for a cozy game pop-up, 16:10, 1600x1000.
Camera: eye-level, slightly above (~20°), NOT top-down. Subject centered within the middle 80%.
ZILA exactly as the attached portrait: chibi young Indonesian woman, long dark-brown hair with small pink
ribbon clips, big warm brown eyes with two highlights, soft blush, pink pajama with white collar and piping.
OYEN: chubby tuxedo cat (black-grey back, white chest and paws), big round eyes.
Scene: {ADEGAN DARI TABEL}.
Background: matching interior from the attached room painting, softly darkened at the edges.
Warm key light from upper-left, plum ambient fill. No text, no numbers, no speech bubbles, no UI, no logos.
```
Negative: lihat `ASSET_GENERATION_PROMPTS.md §0`.

Konsistensi: buat **#2 `vanity_makeup` dulu** sebagai *anchor*; setelah lolos, lampirkan sebagai referensi tambahan untuk semua vignette lain.

## 6. Kriteria penerimaan
1. Wajah/rambut/piyama Zila identik dengan potret di semua 28 gambar (cek berdampingan).
2. Oyen sama di semua gambar Oyen.
3. Palet & cahaya sesuai kamar; tidak terlihat seperti game lain.
4. Tanpa teks/bubble/watermark/logo; tanpa artefak AI (jari ganda, objek melebur).
5. Ukuran & format sesuai §3; nama file persis ID.

## 7. Pengiriman (WAJIB)
| Item | Lokasi |
|---|---|
| Branch | **`codex/art/vignettes-v001`**, dibuat dari **`remaster/zila-room-hd`** terbaru |
| Master PNG | `art/vignettes/v001/master/<id>.png` |
| Game-ready | **`assets/img/vignettes/<id>.webp`** |
| Manifest | `art/vignettes/v001/MANIFEST.json` — array `{ "id", "file", "master", "model", "prompt", "seed", "notes" }` |
| Lembar kontak | `art/vignettes/v001/contact_sheet.png` (semua vignette dalam grid, untuk review pemilik) |
| Pull request | ke base **`remaster/zila-room-hd`**, judul `art: interaction vignettes v001` |

Jangan mengubah `src/`, `index.html`, `css/`, aset lain, dan **jangan** mengisi `VIGNETTES_DELIVERED`. Integrasi (menambahkan ID ke `ZR.data.VIGNETTES_DELIVERED`, tes, publish) dilakukan Claude setelah pemilik menyetujui lembar kontak. Batch boleh dikirim bertahap (A dulu), dengan branch `-v001` yang sama.
