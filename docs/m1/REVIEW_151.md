# Review M1-S (PR #151) dan keputusan kemasan kosong

Status: **sampel lolos review Claude.** `status: review` dan `approved: false` tetap berlaku; approval hanya dari pemilik.

## Visual (galeri 512 / 64 / 28 px, screenshot tas dan meja)

- **Brown Sugar Pearl M dan L:**
  - gelas, tutup, sedotan, dan logo tetap;
  - isi turun dengan alami: sisa sirup di dinding, boba tertinggal di dasar;
  - `hampir` masih jelas ada isinya;
  - L memakai gelasnya sendiri.
- **Mocha Shake:** shake turun, ada residu di dinding gelas.
- **Strawberry Sundae:** sendok merah tetap ada, permukaan terlihat sudah disendok, dan mangkuk `kosong` masih punya sisa saus. Gayanya setara dengan oreo-sundae.
- **Keterbacaan:** semua tahap terbaca di 28 px dan 64 px. Tidak ada white-wash atau potongan lurus.

## Integrasi resmi (`claude/s1-m1`)

- `python3 tools/inti/build_kondisi.py` dijalankan di repo, bukan di salinan. Hasilnya: `inti/data/item-kondisi.js`, dengan sumber `Codex PR #126 (P-E) + Codex M1-S`.
- `tools/lokasi/test-m1.cjs` sekarang **menguji registry produksi**, bukan hanya fixture:
  - **S6:** semua role × tahap M1-S ada di disk dengan kanvas produk, dan L memakai file terpisah;
  - **S7:** gambar `kosong` milik produk selalu menang atas gelas netral.

## Keputusan: kemasan kosong

Ini arahan pemilik:
- di **meja dan tas**, gelas kosong tetap **kemasan asli produknya**: gelas bening, tutup, sedotan, logo, dan sisa isi;
- **gelas netral** hanya dipakai di **popup konsumsi** (adegan Batch P).

Mesin sudah siap untuk ini. `kota/toko/aset.js` selalu memakai `kosong` milik produk lebih dulu (S7). Gelas netral hanya cadangan sementara untuk minuman sedotan yang belum punya gambar kosongnya sendiri.

Art yang diminta ke Codex, bertahap:

1. **M1-S-kosong:** paket kecil berisi `kosong` untuk `brown-sugar-pearl`, `brown-sugar-pearl@L`, dan `mocha-shake` (catalog, held, table). Review dulu sebelum lanjut.
2. **Paket keluarga:** setiap paket keluarga sesudahnya (shake, tall, tall L) menyertakan `kosong` untuk tiap produk sedotan, bersama `sebagian` dan `hampir`.

Gaya gambar `kosong`:
- Gelas, tutup, sedotan, dan logo produk sama persis dengan `penuh`.
- Isinya habis, tapi tetap ada jejak yang wajar:
  - tall boba: beberapa butir boba dan es di dasar;
  - susu atau teh: lapisan tipis di dinding gelas;
  - shake: residu krim.
- Harus terbaca sebagai "gelas kosong produk X" di ukuran 28 px.

## Produksi berikutnya

Urutannya per keluarga, satu PR per keluarga, base `claude/s1-m1`. Paket yang menggantikan tahap yang sudah ada memakai `"revisi"`.

1. **M1-sundae:** 9 sisa.
2. **M1-shake:** 6 sisa + `kosong`.
3. **M1-tall:** 20 sisa + 5 L sisa + `kosong`. Boleh dipecah menjadi 2 PR.
