# T1 · Sabang: minum di pantai (sampel) + audit Jogja / Bromo / Bali

Sprint 1 · issue #112 · branch `claude/s1-t1` · Workflow Q dan Policy R berlaku · `approved:false` sampai pemilik setuju.

## 1. Audit jalur nyata di game

| Peta | Aktivitas | Jalur sekarang | Gambar Zila yang dipakai |
|---|---|---|---|
| Sabang | Jajan (kedai) | `sObjects.snack` → VN `sSnack` → pilihan `sData.answers.snack` (0 kelapa muda, 1 es jeruk + camilan, 2 teh hangat) → `sMark('snack')` → kartu lama `vAction('drink')` | latar `spot-snack.webp` + pose `aksi-pantai-drink.webp` (**memegang cup boba**, untuk semua pilihan) |
| Sabang | Duduk | `sSeat()` → VN `sBench` | sprite pantai (`zila-pantai-*`) di bangku |
| Sabang | Ombak | VN `sShore` → gesture `wave` | `aksi-pantai-wave.webp` |
| Sabang | Foto | VN `sPhoto` → `vPhoto` (ilustrasi `foto-rangkul/peluk/cium/lucu`) | ilustrasi pasangan utuh |
| Jogja | Jajan (angkringan) | VN `jSnack` → `jMark('snack')` → `vAction('drink')` | `aksi-zila-drink.webp` (Pink) |
| Jogja | Duduk / Foto | `jSeat()` / `jPhoto` | sprite Pink, ilustrasi foto |
| Bersama | Gandeng / peluk / duduk | `together.hand/hug/sitting` (menu Aktivitas) | ilustrasi lama, tidak ditransformasi |

**Outfit di peta perjalanan:** sprite peta Jogja dan Sabang **tidak mengikuti lemari**. Jogja selalu menggambar set Pink (`vFrames`, = `original`). Sabang selalu menggambar set pantai (`vBeachFrames`, = `casual`, "Pink santai · celana pendek"). Sebelumnya `ZSeni.outfit()` tetap melaporkan isi lemari, jadi adegan untuk Pink bisa muncul di pantai saat sprite memakai baju pantai.
**Perbaikan (kode):** `inti/seni.js` sekarang melaporkan outfit yang benar-benar digambar: `jogja → original`, `sabang → casual`, tempat lain → lemari. Akibatnya adegan Sabang hanya bisa main dengan frame outfit `casual`. Pink tidak dipinjam.

## 2. Yang sudah jalan di game (kode, tanpa art baru)

- `inti/pantai-t1.js`: setelah VN kedai, kalau ada frame yang lolos untuk minuman yang dipilih, adegan utuh dibuka di **popup gaya Oyen** (`ZAdegan`, satu `<img>`).
  - Alur: 3 teguk (tombol *Minum lagi*), dengan suara `sedot`/`gelas`.
  - Hati muncul saat habis, lalu *Udah dulu* menutup.
  - Esc di tengah teguk tidak menghitung teguk itu.
- Tanpa frame untuk minuman itu → **kartu lama tetap main, tidak berubah** (kondisi hari ini).
- `inti/data/adegan.js`: `sabang-kelapa`, `sabang-jeruk`, `sabang-teh` (klip `minum`).
- Dialog: `ZILA_LINES.t1` (kamar/dialog.js), suara Zila sesuai bible: pendek, hangat, "syg/kali/hehe".
- Tes `tools/inti/test-t1.cjs` 7/7: tanpa art; jalur penuh kedai → pilih → adegan; Esc; minuman lain tanpa art; outfit pantai; mode pemain; 0 error.

## 3. Brief Codex · sampel `sabang-kelapa` (prioritas)

Satu sampel dulu: **kelapa muda**. Setelah direview, baru es jeruk dan teh hangat.

**Format.** Sama dengan K1 (`oyen-elus`):
- frame utuh 960×960, WebP lossless, transparan di luar ilustrasi;
- satu adegan per file set;
- `assets/popup/sabang-kelapa/casual/`.

**Isi frame.**
- Zila memakai **outfit pantai** (acuan `zila-pantai-down-1.webp`):
  - blus pink lengan pendek, kerah putih, pita merah;
  - celana pendek putih;
  - sandal pink, kaus kaki pendek;
  - rambut panjang cokelat dan jepit bunga pink yang sama.
- Wajah dan proporsi sama dengan sprite utama (dikunci).
- Duduk santai di kedai/pantai, memegang **kelapa muda dengan sedotan**, bukan cup boba.
- Latar: suasana `spot-snack.webp` (pondok kedai, laut biru, pulau). Latar boleh disederhanakan di belakang tokoh, gaya sama dengan popup K1.
- Febri **tidak wajib**. Kalau dimasukkan, hanya sebagian (lengan dengan kelapanya sendiri di tepi frame), dan identitasnya harus konsisten dengan sprite Febri yang ada. Kalau ragu, Zila saja.

**Klip.**

| Klip | Frame | ms (usulan) | Catatan |
|---|---|---|---|
| `idle` | 2 | `[1600, 140]` ulang | napas/kedip, kelapa di pangkuan |
| `minum` | 5–6 | ~200–300 per frame | angkat → sedot (pipi sedikit kempis) → turunkan; **`ubah`** (ms) = saat sedot selesai |
| `minum@hampir` (opsional) | sama | sama | kalau ingin isi terlihat berkurang. Kelapa buram, jadi tidak wajib |

- Tidak perlu tahap isi: kelapa tidak tembus pandang, sama seperti aturan kemasan buram di M1.
- Ekspresi akhir: senang/puas, cocok untuk hati.

**Wajib dikirim.**
- Master lossless dan checksum: arsip terverifikasi, **jangan** commit `masters.zip`.
- Lembar 1× dan 3×.
- Video/strip klip.
- Validator: ukuran, transparansi, registrasi kepala antar-frame (tanpa lompatan kepala).
- Entri manifest `assets/popup/manifest.json` dengan `status: "review"`, `approved: false`, `item: "dalam-frame"`.

**Peluk / duduk bersama.**
- Tidak dibuat sebagai animasi sprite di sampel ini.
- Ilustrasi peluk asli (`assets/sabang/foto-peluk.webp`, menu foto dan *together.hug*) tetap dipakai sebagai fallback, **tanpa transformasi**.
- Duduk bersama tetap bangku `sBench`.
- Animasi peluk/duduk hanya diajukan kalau sampel minum lolos dan formatnya cocok. Itu jadi paket terpisah.

![acuan](acuan-sabang-minum.jpg)

## 4. Backlog Bromo / Bali (audit, tidak diubah)

**Bromo** (`bromo.js`, map sendiri):
- Punya **jaket couple sendiri** (`bData.outfit`: `maroon`, `blue`, `cocoa`; aset `assets/bromo/{outfit}-z-*.webp`), terpisah dari lemari kamar.
- ⚠️ Nama `blue` di Bromo = jaket biru, **bukan** Piyama biru K2. Kalau nanti dibuat adegan Bromo, outfit harus diberi kunci sendiri (mis. `bromo-blue`) lewat peta `PETA` di `inti/seni.js`, supaya tidak tertukar dengan K2 `blue`.
- Aktivitas: sunrise, kopi (`spot-drink.webp`), lemari jaket, bangku, kamera, jeep, pasir. Semuanya cutscene/VN `B.mode` dengan `interact` sendiri.
- Kandidat pertama: **kopi hangat** (pola sama dengan `sabang-teh`).
- Syarat: jangan menyela `B.mode === 'story'` (cutscene). Hook setelah cutscene selesai, seperti `sMark`.

**Bali** (`bali.html` dalam **iframe**):
- Tiga map (Sanur, Ubud, Uluwatu) dengan sprite sendiri (`assets/bali/*-z-*`).
- Iframe hanya memuat `motion.js`. `ZAdegan`/`ZSeni`/popup Oyen **tidak ada** di sana.
- Adegan Bali butuh: memuat `inti/seni.js` + `inti/adegan.js` + shell popup di `bali.html`, **atau** mengirim pesan ke halaman induk (`postMessage`, pola `bali:room` yang sudah ada) agar popup dibuka di induk.
- Pilihan kedua lebih kecil dan tidak menyentuh cutscene Bali. Ditunda sampai sampel Sabang disetujui.

## 5. Aturan tetap

- Sprite utama dikunci.
- Popup gaya Oyen tidak diganti.
- Tanpa art: kartu lama.
- Pink tidak dipinjam untuk outfit lain.
- Tidak ada arsip WhatsApp, foto pribadi, atau detail konflik di repo.
- `approved:false` sampai pemilik setuju. Tidak merge ke main. D'Mentai ditunda.
