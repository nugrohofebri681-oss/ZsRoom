# Bedroom V2 · S2–S5

Empat checkpoint scene close-up berbasis crop kamar OG pada `claude/og-bedroom-v2` commit `9cd478e`. Setiap paket memiliki base WebP, sumber ImageGen resolusi asli, hotspot, file state yang diminta, dan gambar popup dari Chromium.

| Paket | Review | Bukti HP |
| --- | --- | --- |
| S2 Jendela | [Waktu dan tirai](window/REPORT.md) | [390×844](window/review/portrait-base.png) |
| S3 Rak buku | [Rak, komik, ornamen](bookshelf/REPORT.md) | [390×844](bookshelf/review/portrait-reading-fixture.png) |
| S4 Meja teh | [Isi teh dan lilin](table/REPORT.md) | [390×844](table/review/portrait-poured-fixture.png) |
| S5 Foto | [Kolase dan neon](photowall/REPORT.md) | [390×844](photowall/review/portrait-neonoff.png) |

Ekspor empat scene lolos ukuran, alpha state, area hotspot ≥6% sisi pendek, dan overlap pada gambar. Fixture membuka popup game asli pada desktop 1280×720, landscape 800×360, dan portrait 390×844 tanpa page error atau respons HTTP gagal. Hotspot yang tersedia semuanya ≥36 CSS px dan tidak overlap. Dua hotspot S4 belum muncul karena implementasi dasar hanya mendaftarkan tiga hotspot meja. Bukti halaman baca dan `poured` menampilkan art melalui fixture. Screenshot Android menguji viewport Chromium.

Untuk integrasi setelah review, salin hanya ekspor ke `assets/kamar/scene/<id>/` dan gabungkan fragmen scene dari tiap manifest, atau gunakan [manifest gabungan](manifest.json). Lihat catatan per paket sebelum menonaktifkan overlay sementara atau memasang halaman dan tombol yang baru. Cek ulang mobile bersama CSS final. Semua manifest berstatus `approved: false`.

[Fixture browser](capture.cjs) · [Skrip ekspor dan validasi](export.py)

Regresi resmi `tools/bedroom-v2/test-bedroom.cjs` pada baseline kamar lulus 68/68. Regresi tersebut menjalankan art yang sudah terpasang pada branch Claude. Hasil visual kandidat berasal dari fixture terpisah di atas. [Hasil regresi baseline](baseline-bedroom-tests.json)
