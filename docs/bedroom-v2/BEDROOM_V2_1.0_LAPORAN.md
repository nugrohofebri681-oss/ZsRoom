# Bedroom V2 1.0: laporan final karakter dan gameplay

Baseline `f06bdc2` · cabang `claude/f1-r3-left-review` · preview `preview-f1-r3-left-review` · Draft PR #80.
Belum di-merge ke `main`. Menunggu tes di HP dan persetujuan pemilik.

## 1. Karakter: sprite D dikunci

| | |
|---|---|
| Outfit `original` / Pink Kesayangan | sprite D: `assets/karakter/zila/v2-temp/original.webp`, dari `assets/bersama/zila-jalan-*` (identik byte dengan `main` f9785bf) |
| Tujuh outfit lain | atlas ZV2 yang sudah ada (gambar sama; §24: atlas dibangun ulang tanpa serpihan dan dengan registrasi kepala, lihat bagian 8) |
| Mode bawaan | `v2` (`kamar/zila-mode.js`). F1 lama: `?zila=f1`, beku (`f1_freeze.py --check`) |
| Penjaga | `tools/zila-v2/zila_lock.py --check` (63 file + mode bawaan), dijalankan otomatis di `test-bedroom.cjs` |

Tidak ada artwork yang digambar ulang. Wajah, rambut, tubuh, pakaian, dan proporsi tetap sama. Tidak ada cel baru.

## 2. Kelancaran gerak sprite D

Diaudit dengan `tools/bedroom-v2/zila-d-audit.cjs`: renderer kamar asli, 1×, 60 fps. Hasil: **40/40 lolos**.

- **Empat arah, jalan 110 u/s dan RUN 165 u/s:**
  - kecepatan tepat;
  - gambar berganti setiap 15 u (14–16,5 u), mengikuti jarak, bukan waktu, sehingga kaki tidak meluncur di kecepatan berapa pun;
  - garis kaki dan puncak kepala berubah **0 px**;
  - tidak ada lompatan posisi.
  - Panjang langkah di gambar samping (≈ 39 u, termasuk panjang telapak) cocok dengan 30 u per langkah.
- **Diagonal:** satu arah hadap tanpa kedip, kecepatan diagonal 110.
- **Berhenti mendadak:** langsung idle, posisi tidak bergeser.
- **Berbalik dan belok:** arah berganti di frame pertama, garis kaki tetap.
- **Ganti outfit saat berjalan:** kolom animasi, garis kaki, dan tinggi kepala sama di kedelapan outfit.

**Perbaikan kecil (timing saja, `kamar/zila-v2.js`):**
- Masalahnya: saat mulai berjalan lagi, fase langkah melanjutkan sisa jarak sebelumnya. Akibatnya Zila bisa meluncur sampai 15 u dengan gambar berdiri sebelum kakinya melangkah.
- Perbaikannya: gerakan yang dimulai lagi selalu dibuka dengan gambar langkah. Kaki depan berganti-ganti sesuai titik berhenti.
- Tes `mulai jalan lagi …` (5 titik berhenti) lolos.

Bukti 1×: `zila-utama/final/`
- `original-<arah>-110-anim.webp`: animasi empat arah;
- `original-<arah>-<110|165>.webp`: jalan, lepas, berhenti;
- `belok-<arah>.webp`;
- `outfit-right-110.webp`: delapan outfit;
- `metrik.md`.

## 3. Interaksi kamar

Diuji dengan `tools/bedroom-v2/test-interactions.cjs`: game asli, keyboard asli, mode bawaan. Hasil: **37/37 lolos**.

Ke-13 objek diuji: lemari, cermin, Oyen, kasur kucing, meja rias, meja/komputer, kasur, jendela, rak buku, meja teh, dinding foto, lampu tidur, pintu. Untuk setiap objek:
- E membuka panel yang benar (popup di tengah; pintu membuka menu perjalanan);
- Zila tidak bergeser atau berubah ukuran;
- setelah ditutup, Zila berdiri lagi di lantai bebas dengan ukuran sama, tidak ada panel tersisa, dan bisa berjalan.

**Perbaikan transisi (rendering saja, gambar sama):**

| Masalah lama | Sekarang |
|---|---|
| Kasur: dari berdiri, Zila langsung tinggal 5 % opasitas lalu melayang setengah transparan di atas selimut. | Crossfade berdiri ↔ rebahan, tanpa melayang. |
| Meja: E ditekan dari sisi seberang meja, Zila berpindah seketika sekitar 250 u ke belakang kursi. | Zila memudar di tempat berdiri, lalu muncul dan bergeser ke kursi seperti sebelumnya. |

- Tes "tanpa kedip / tanpa lompatan" mengukur perubahan gambar karakter per frame. Hasil: versi lama 0,81–0,86 (gagal), sekarang 0,29–0,32 (lolos; batas 0,6).
- Dialog RPG tetap di bawah, popup interaksi tetap di tengah. Keduanya dicek di `test-bedroom.cjs` dan `test-interactions.cjs`.

Bukti: `zila-utama/interaksi/`
- `transisi-duduk-rebah-berdiri.webp`: meja/kasur × original/maroon, 1×;
- `transisi-<desk|bed>-original-anim.webp`;
- `buka-<objek>.jpg`: 13 objek;
- `interaksi-results.json`.

## 4. Android: emulasi Samsung A05

Alat: `tools/zila-v2/test-android-a05.cjs - v2`. Kondisi: portrait 360×800 DPR 2, landscape, sentuhan multi-touch, CPU throttle 4×. Hasil: **14/14 lolos**. Bukti: `zila-utama/android/`.

Yang diuji:
- joystick empat arah, delapan belokan, diagonal;
- RUN dengan jari kedua (165 → 110 u/s);
- dinding, tombol A di lemari, ketuk lantai;
- kamera portrait (kaki dan kepala tidak terpotong), landscape;
- tanpa error JS.

Frame time di emulasi:
- landscape: median 16,7 ms (60 fps);
- portrait: median 33,3 ms (30 fps).

JS game hanya butuh 1,7–2,2 ms per frame (p95 ≤ 4,1 ms) dengan throttle 4×. Jadi waktu sisanya dipakai rasterisasi perangkat lunak di container tanpa GPU, bukan oleh game. FPS asli di A05 hanya bisa dipastikan lewat tes di HP fisik. Kualitas artwork tidak diturunkan: tidak ada blur dan tidak ada penurunan resolusi.

**Ini emulasi, bukan tes di HP fisik.**

## 5. Regresi

| Suite | Hasil |
|---|---|
| test-bedroom (termasuk kunci karakter) | 131/131 |
| test-interactions | 37/37 |
| zila-d-audit | 40/40 |
| A05 v2 | 14/14 |
| A05 f1 | 14/14 |
| f1-room | 21/21 |
| f1-frames | 15/15 |
| f1-turns | 12/12 |
| og-room-smoke | lolos |
| og-album | lolos |
| cek-karakter | 10/10 |
| F1 freeze | utuh |
| Zila lock | utuh |

## 6. Preview untuk HP

- Cabang `preview-f1-r3-left-review`, buka `index.html` (mode bawaan = sprite D).
- Pembanding F1 lama: `index.html?zila=f1`.

Checklist HP:
1. Jalan ke empat arah dan diagonal.
2. RUN dengan jari kedua.
3. Berhenti, lalu jalan lagi.
4. Ganti outfit di lemari.
5. Duduk di meja, lalu tutup.
6. Rebahan di kasur (lampu dimatikan dulu), lalu bangun.
7. Meja rias, cermin, Oyen, pintu.
8. Putar HP ke landscape.

## 7. Yang masih menghalangi Bedroom V2 1.0

1. **Tes di HP fisik Samsung A05 dan persetujuan pemilik.** Satu-satunya penghalang. FPS portrait asli belum bisa diukur di container.

**Tidak menghalangi (catatan):**
- Gambar Zila di popup **Aktivitas** (regangkan badan, rapikan meja, tarik napas) dan beberapa ilustrasi popup masih memakai art aksi pink lama (`V_ACTIONS`), apa pun outfitnya. Itu ilustrasi di dalam panel, bukan karakter di kamar. Menyamakannya dengan outfit butuh art baru, jadi tidak dikerjakan sesuai instruksi.

## 8. §24: sisa artefak potong/sambungan saat jalan kiri/kanan

Perbaikan dilakukan di build atlas saja; gambar sumber dan desain tidak berubah. Rincian: `F1_R3_REVIEW.md` §24. Bukti: `zila-utama/seam/`.

| Outfit | Penyebab | Lompatan kepala (u) | Kaki / serpihan |
|---|---|---|---|
| original kanan | `zila-jalan-right-2` membawa potongan rambut figur tetangga | 4.0 → 0.1 | 0 / 0 |
| black | gambar idle dan langkah diregistrasi menurut kaki, bukan kepala | 2.8 → 0.3 | 0 / 0 |
| maroon | foto lemari membawa ujung kepala figur lain di bawah kaki | 1.8 → 0.2 | 4 → 0 u / 8 → 0 px |

Regresi tetap hijau, termasuk kunci karakter yang ditulis ulang dengan catatan §24.

**Status:** dari sisi build, Bedroom V2 siap untuk tes di HP. Sisa yang tidak menghalangi:
- ayunan kepala saat jalan bawah/atas pada outfit lemari (sifat gambar 2-pose);
- pergantian gambar foto lemari ↔ sheet jalan saat mulai/berhenti (kepala dan kaki tetap, lipatan baju bisa berbeda).
