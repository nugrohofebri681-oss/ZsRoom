# CODEX ART PRODUCTION BRIEF — ADEGAN INTERAKSI KAMAR (Level C)

Untuk: **Codex**. Dari: Claude (integrasi).

> **Status (update):** S2–S5 sudah dikirim Codex (PR #73) dan sudah terpasang di branch
> `claude/og-bedroom-v2-scenes`. Statusnya uji integrasi, belum untuk main.
> - Aset runtime adalah salinan WebP q90 (17 MB → 3,1 MB, PSNR ≥ 36 dB). File asli Codex
>   tetap utuh di `art/submissions/bedroom-v2-scenes/`. Lihat `tools/bedroom-v2/scene_assets.py`.
> - Hasil cek: semua hotspot ≥ 36 px, tidak bertumpuk, dan lolos hit test di 3 viewport.
> - Catatan art untuk Codex: halaman komik 1 menggambar kucing bangun tidur lalu keluar, bukan
>   "nunggu di depan toko". Teks halaman 1 sudah disesuaikan dengan gambar, jadi tidak perlu
>   revisi.
> - Masih menunggu: S1 (setelah F1), S6–S8.

Status awal: **permintaan produksi siap diserahkan.**
Paket S1–S5 menunggu persetujuan pemilik untuk dikirim ke Codex. Paket yang
menampilkan Zila (S1) **menunggu karakter master F1 disetujui** (lihat
`CODEX_BRIEF_ZILA_V2_FOUNDATION.md`). Paket tanpa Zila (S2–S5) bisa jalan lebih dulu.

Kode dan alurnya **sudah jalan** dengan art sementara (crop kamar). Codex cukup
mengirim gambar dan manifest. Klasifikasi semua objek ada di `INTERAKSI.md`.

## 1. Aturan umum semua paket

| Hal | Aturan |
|---|---|
| Gaya | Sama dengan `assets/kamar/latar-kamar.webp`: HD 2D lukis, garis coklat-plum, cahaya lampu hangat, saturasi yang sama. Close-up = **kamar yang sama dilihat lebih dekat**, bukan gaya baru |
| Komposisi | Ikuti crop referensi tiap paket (`docs/bedroom-v2/ref/adegan-*.webp`). Posisi objek boleh dirapikan, tapi tetap terbaca sebagai benda yang sama di kamar |
| Ukuran | Sisi terpanjang **1600 px**. Aspek mengikuti tabel paket. Kalau aspek berubah, tulis `aspect` di manifest |
| Format | `base` = WebP/PNG opak. Lapisan state = PNG **transparan** dengan ukuran sama persis dengan base (ditumpuk 1:1) |
| Hotspot | Kotak dalam persen `[kiri, atas, lebar, tinggi]` di manifest, satu per id hotspot di tabel paket. Minimal 6% sisi pendek (jadi ≥ 36 px di HP) |
| Teks di gambar | Tidak ada teks UI di gambar. Teks di dalam dunia (judul buku, neon "good vibes") boleh |
| Zila | Hanya di S1. Memakai karakter V2 yang sudah disetujui. Jangan menggambar Zila versi baru |
| Privasi | Foto di dinding/album berupa adegan generik (langit, kucing, tiket, jalan). **Tanpa wajah orang sungguhan**, tanpa nama, tanpa lokasi yang bisa dikenali |

**Struktur kiriman:**

```text
assets/kamar/scene/<id>/base.webp
assets/kamar/scene/<id>/base-<pagi|siang|sore|malam>.webp   (hanya S2)
assets/kamar/scene/<id>/<state>.png
assets/kamar/scene/<id>/bukti-di-game.png                   (screenshot pratinjau, lihat §3)
```

Ditambah satu entri di `assets/kamar/scene/manifest.json`:

```json
{ "scenes": { "bed": {
  "base": "assets/kamar/scene/bed/base.webp", "aspect": 0.975,
  "layers": [ { "src": "assets/kamar/scene/bed/dark.png", "state": "dark" },
              { "src": "assets/kamar/scene/bed/tucked.png", "state": "tucked" } ],
  "hotspots": { "pillow": [12, 9, 30, 14], "lamp": [73, 3, 17, 22] },
  "source": "codex", "approved": false } } }
```

`approved` hanya diubah oleh pemilik. Base boleh berupa objek per waktu:
`"base": { "pagi": "...", "malam": "..." }`.

## 2. Paket

### S1 — Kasur & tidur (prioritas 1, setelah F1)

- **id:** `bed`.
- **Aspek:** ±1:1 (crop kamar x228–540, y185–505).
- **Base:** kasur close-up dari atas 3/4, dengan **Zila rebahan** memakai piyama (satu
  desain piyama untuk adegan ini, tidak mengikuti outfit). Kepala di bantal kiri, mata
  terbuka, selimut sampai dada. Meja lampu di kanan atas dengan lampu menyala.

| State (PNG transparan) | Kapan tampil |
|---|---|
| `lamp` | Cahaya hangat lampu menyala (glow) |
| `dark` | Lampu mati: kamar biru gelap, cahaya bulan tipis dari kiri, **Zila mata terpejam** |
| `tucked` | Selimut ditarik sampai dagu |

Hotspot: `pillow`, `heart` (bantal hati), `teddy`, `blanket`, `lamp`.

Bonus (opsional): 2 frame napas pelan untuk state `dark`, sebagai `dark-1.png`.

### S2 — Jendela (prioritas 1)

- **id:** `window`.
- **Aspek:** 1,75 (crop x520–940, y25–265).
- **Base:** empat versi waktu.
  - `base-pagi`: langit pucat.
  - `base-siang`: biru terang.
  - `base-sore`: oranye.
  - `base-malam`: kota menyala dan bintang.
- **Isi tetap:** tirai pink, tanaman pot, dan pajangan kucing keramik di ambang jendela.

| State | Kapan |
|---|---|
| `closed` | Tirai tertutup rapat (lapisan tirai saja) |

Hotspot: `sky`, `curtainL`, `curtainR`, `plant`, `figure`.

### S3 — Rak buku + halaman baca (prioritas 2)

**Rak.**

- **id:** `bookshelf`.
- **Aspek:** 0,6 (crop x205–355, y445–695).
- **Base:** rak close-up dengan tanaman di atas, komik (punggung buku biru), novel, boneka,
  dan kotak catatan.
- **Hotspot:** `comic`, `novel`, `plush`, `box`, `plant`.

**Halaman** (`assets/kamar/scene/bookshelf/pages/`):

| File | Isi |
|---|---|
| `komik-1.webp` … `komik-4.webp` | 1 halaman = 2 panel tanpa balon teks (teks ditambahkan kode). Cerita: kucing oranye menemukan payung kuning saat hujan (`ZILA_LINES.scene.comic`). Kertas krem. Gaya komik lucu yang tetap cocok dengan kamar |
| `novel-hiasan.png` | Hiasan kecil pembuka bab, transparan |

Aspek halaman 3:4. Sampul `komik-sampul.webp` opsional.

### S4 — Meja teh (prioritas 2)

- **id:** `table`.
- **Aspek:** 1,2 (crop x940–1090, y690–815).
- **Base:** meja bundar dengan tanaman, buku resep kecil, lilin menyala, **teko dan cangkir
  teh** (belum ada di art kamar; cangkir CSS sekarang hanya placeholder).

| State | Kapan |
|---|---|
| `poured` | Cangkir berisi teh dengan uap tipis |
| `candleoff` | Lilin padam dengan asap tipis |

Hotspot: `candle`, `book`, `plant`. Tambah `cup` dan `teapot` di manifest; kode akan
memakai keduanya begitu tersedia.

### S5 — Dinding foto (prioritas 3)

- **id:** `photowall`.
- **Aspek:** 0,46 (crop x905–1010, y60–290).
- **Base:** kolase polaroid, lampu tumblr, dan neon "good vibes" menyala.

| State | Kapan |
|---|---|
| `neonoff` | Neon padam |

- **Hotspot:** `p1`–`p5` (lima foto), `neon`.
- **Isi foto:** generik dan aman privasi: langit sore, kucing, tiket kecil, jalan malam, dan
  satu foto blur.

### S6 — Meja rias (prioritas 3, refresh)

Isinya mengikuti `docs/AUDIT_LEMARI_MAKEUP.md` dan `docs/ASSET_REQUEST_CODEX.md`:

- cermin close-up;
- 12 alat dalam gaya yang sama;
- wajah Zila V2 di cermin, **setelah F1 disetujui**.

### S7 — Layar ZILA-PC (prioritas 3)

- Wallpaper 16:10 (versi siang dan malam).
- 6 ikon aplikasi 128 px: Surat, Game, Galeri, Catatan, Musik, Fokus.
- Bingkai jendela aplikasi (9-slice PNG).

Gaya UI lembut yang serasi dengan kamar, bukan gaya OS sungguhan.

### S8 — Kucing (opsional)

Upgrade `lemari-aktivitas-cat-*`. Empat frame dengan kanvas yang sama:

- diam;
- dielus (mata menyipit);
- mendengkur;
- main (cakar terangkat).

## 3. Bukti yang dikirim per paket

- Screenshot adegan di game. Buka `index.html` lokal, tekan objeknya, dan ambil gambar di
  desktop serta HP portrait.
- Lembar banding: crop kamar di sebelah close-up baru, untuk memeriksa konsistensi.
- Daftar hotspot di atas gambar (kotak berwarna). Claude bisa membuatnya dengan
  `node tools/bedroom-v2/test-bedroom.cjs`.

## 4. Kriteria lolos

| Cek | Lolos |
|---|---|
| Konsistensi | Close-up terlihat berasal dari kamar yang sama (warna, garis, cahaya) |
| Lapisan | Semua state tepat menumpuk di base, tanpa geser 1 px pun |
| Hotspot | Semua id ada, ≥ 6% sisi pendek, tidak saling menutupi |
| HP | Detail utama tetap terbaca pada lebar 360 px |
| Privasi | Tanpa wajah atau identitas orang sungguhan |

Kalau ada yang tidak lolos, Claude meminta revisi art. Claude tidak menambal dengan skala
atau offset.
