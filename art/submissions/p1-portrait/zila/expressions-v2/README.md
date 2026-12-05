# P1 R2 · Fokus dan sedih

Dua ekspresi ini memakai netral B sebagai acuan identitas dan master R1 masing-masing sebagai dasar retouch lokal. Imagegen bawaan dipakai untuk memperjelas alis yang menurun ke tengah dan tatapan waspada pada fokus, serta alis bagian dalam terangkat, pantulan mata kecil, dan mulut melengkung turun pada sedih. Hasil asli berada di `source/`.

Ekspor 512×512 RGBA dan 192×192 WebP. Alpha identik dengan R1. RGB di luar zona mata, alis, dan mulut identik dengan R1. Mask perubahan [fokus](review/fokus-diff.png) dan [sedih](review/sedih-diff.png) serta [data diff](review/diff.json) tersedia. Kiriman berisi dua ekspresi revisi. Untuk uji, validator resmi memakai salinan sementara netral B dan lulus 32/32. Tidak ada salinan ekspresi yang sudah disetujui di paket.

- [ZDialog 64 px](review/zdialog-mobile-64.png) dan [96 px](review/zdialog-desktop-96.png)
- [Detail 64 px diperbesar 3× tanpa interpolasi](review/detail-64px-x3.png)
- [Perbandingan portrait sebelum dan sesudah](review/portraits-before-after.png)
- [Validator](review/validator.txt) dan [ukuran Chromium](review/browser.json)

Dua belas tangkapan dari ZDialog asli memakai teks, ukuran, dan posisi yang sama per viewport, termasuk netral dan capek sebagai pembanding. Pemeriksaan mobile masih memakai emulasi. Di 64 px, pembeda fokus adalah alis lebih rata dan mata lebih terbuka daripada capek. Bedanya tetap lebih halus daripada ekspresi sedih. Keduanya menunggu review visual. Claude dapat memasang dua WebP setelah persetujuan.
