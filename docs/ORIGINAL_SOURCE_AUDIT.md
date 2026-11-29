# ORIGINAL SOURCE AUDIT — ZsRoom / Zila's Room

## 1. Ringkasan

| Item | Nilai |
|---|---|
| Repositori | `nugrohofebri681-oss/ZsRoom` |
| Commit original yang dipakai | **`1d9399f99c7b54c8fa4941ecf0b7e51179ec8d86`** (2026-09-09, "Add files via upload") |
| File | `zilas-room-v8.1-approved-interaction-assets.html` (7.909.308 byte, 397 baris) |
| Judul internal | *Zila's Room — Approved Interaction Assets v8.1* |
| Backup | Branch remote **`backup/original-v8.1`** → `1d9399f` (push tag diblokir proxy git sesi ini; tag `original-v8.1` dibuat lokal, bisa dibuat pemilik dengan `git tag original-v8.1 1d9399f && git push origin original-v8.1`); salinan identik byte-per-byte dapat dimainkan di `original/index.html` pada branch remaster |
| Branch remaster | **`remaster/zila-room-hd`** (bercabang langsung dari `1d9399f`, sehingga riwayat original tetap utuh) |
| Branch `main` | Tidak disentuh |

## 2. Cara menentukan "versi original paling awal yang dapat dimainkan"

Seluruh 113 commit di `main` dan 70+ branch remote ditelusuri (`git log --reverse`, `git show --stat`).

| Commit | Tanggal | Isi | Catatan |
|---|---|---|---|
| **1d9399f** | 09-09 | Zila's Room v8.1 *Approved Interaction Assets* | **Paling awal. Dapat dimainkan. 8 pose interaksi.** |
| 421803e / c57730e | 09-09 | rename → index.html lalu dihapus | operasi file |
| 9de6e19 / 2b932fd / 4bef7a2 | 09-09 | v8.1 "Interaction Assets" (varian) | hanya 3 pose interaksi (desk, vanity, bed) — lebih sedikit |
| ab4fb73 | 09-09 | v8.1 + **"Android/mobile controls v8.2"** + PWA | Pemilik memperbaiki kontrol mobile di varian 3-pose |
| fec5924 | 09-20 | *Zila — Kamar, Mixue & Toko Dimsum* | Ekspansi pertama milik pemilik (art Mixue/Dimsum) |
| c79454a | 09-20 | Kamar, Mixue & D'mentai | |
| 4e45885 … f2b5b5f | 09-30 → 10-02 | "Satu Sore di Jogja", "Jogja dan Sabang" (21–26 MB single file) | Pivot ke perjalanan |
| eced983 → f9785bf | 10-14 → 11-04 | Paket "Zila's World" (Bali, Bromo, surat/, assets/) | Isi `main` saat ini |
| `reboot/foundation`, `claude/world01-*`, `codex/art/*` | 11-19 → 11-23 | Rebuild Phaser 4 + TypeScript, "Living City" | **Pengembangan kota terbaru — sesuai instruksi TIDAK dipakai sebagai fondasi** |

Keputusan: `1d9399f` dipakai sebagai fondasi karena (a) paling awal, (b) dapat dimainkan, (c) memiliki set pose "approved" terlengkap. Dua kontribusi pemilik yang datang belakangan **direstorasi secara selektif** karena berasal dari era/identitas yang sama:

* Ide kontrol mobile v8.2 dari `ab4fb73` (diimplementasi ulang, joystick analog).
* Art & alur Mixue + Toko Dimsum dari `fec5924` (11 hari setelah original, gaya art identik) — supaya pintu kamar benar-benar berfungsi tanpa membuat art procedural.

## 3. Arsitektur original (v8.1)

* **Satu file HTML** berisi CSS, JS, dan **25 gambar PNG base64** + **3 aplikasi HTML base64** (Sayang OS 194 KB, Letters 25 KB, Special Delivery 3,66 MB dengan video MP4 di dalamnya).
* Engine: Canvas 2D vanilla JS, kanvas tetap 1536×1024 diskalakan CSS (`aspect-ratio:3/2`).
* `BG` — satu lukisan 1536×1024 (2,5 MB PNG) yang ternyata **mockup UI game lengkap**: kamar di tengah + panel HUD palsu (profil Zila Lv.1, status 100/80/75, jam 06:30, task, location minimap, notes "Talk to the cat", music player "morning lo-fi", hotbar 10 slot).
* `CHAR` — 4 arah × 4 frame jalan Zila (PNG ~95 px).
* `INTERACTION_ASSET_SRC` — 8 pose (desk, vanity, bookshelf, mirror, bed, wardrobe, table, cat).
* Logika: `P` (player), `solids` (13 rect collision), `interactables` (12), `lines` (dialog), `nearest()` (titik di depan karakter), `interact()`, `update()`, `render()`.
* Overlay DOM: ZILA-PC laptop (6 ikon), menu tidur (telpon/scroll/paksa tidur → telpon Febri via HelloTalk/WhatsApp), "DEMPUL MODE" makeup.

## 4. Konten & identitas yang wajib dipertahankan (dan dipertahankan)

* Karakter Zila (desain chibi, piyama pink, rambut panjang coklat) dan Oyen.
* Lukisan kamar: perspektif 3/4 top-down, palet plum/pink/kayu hangat, lampu peri, neon "good vibes", jendela kota malam.
* **Semua dialog original** — disalin kata-per-kata ke `src/game/data.js` (`ORIGINAL_LINES`, `V9_LINES`), diverifikasi oleh tes regresi.
* Aktivitas: dandan (dempul mode), ngaca, laptop & 3 aplikasi personal, tidur → telpon Febri, Oyen, kucing tidur, pintu.

## 5. Preservasi

```
backup/original-v8.1  (branch remote)   # pointer permanen ke versi original 1d9399f
original/index.html                      # byte-identik, tetap bisa dimainkan
```
Tes otomatis `original v8.1 build still loads` memastikan backup tetap berjalan tanpa error.
