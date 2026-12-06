# F1 UP · Revisi artwork R2

Kontrak R2 9bf6534 dan renderer Claude 7a1aaff. Paket berisi **28 PNG RGBA 224×312** dengan pivot (112,264), 12 walk, 2 idle, 2 start, 4 settle, 4 stop dan 4 K4 (37,5 ms per sisipan). Skala 246 px = 95 u. Animasi 110 u/s dengan siklus 60 u. Status approved:false.

Cel 0, 2, 5, 6, 8 dan 11 mendapat lukisan ulang kaki dengan kulit di bawah rok, bentuk lutut dan betis, serta sol berbayang. Pada cel 1 dan 7, batas sol dan area buram diganti dengan cat yang lebih tajam. Settle-L-0 mendapat kontur kaki utuh. Empat cel K4 a/b membagi penarikan kaki ayun menjadi beberapa tahap. Sepatu tumpu tetap di baris stop-0. Stop-0/1 serta cel di luar brief identik dengan commit R1 887234b. Checksum kiri dan kanan cocok.

Sumber ilustrasi R1 tersedia di source/. Dua lembar imagegen R2 disimpan apa adanya di source/r2/. Cat kedua kaki diregistrasikan secara lokal untuk mempertahankan kontak dan membersihkan sambungan di bawah rok. Pergeseran terbesar posisi telapak dalam 9 cel yang direvisi adalah 0.5 px.

## Bukti review

- [Contact sheet 28 cel](bukti/contact-sheet.png)
- [Perbandingan setiap cel yang diubah](bukti/avant-apres.png) · [Skala 1× dengan lantai kamar](bukti/avant-apres-1x.png). Cel K4 baru dibandingkan dengan stop-0 asli.
- [Animasi kamar 1×](bukti/jalan-berhenti-110-1x.webp). Keempat kolom melepas input pada fase yang tercantum.
- [Struktur](bukti/structure.txt) · [Audit gerak](bukti/motion.txt) · [Data audit](bukti/motion.json) · [Tarikan K4 per cel](bukti/k4-per-cel.json)
- [Kontak sebelum/sesudah](bukti/registrasi-telapak.json) · [Checksum PNG, sumber, dan manifest](bukti/checksums.sha256) · [Freeze kiri/kanan](bukti/freeze.txt)
- [Matriks pelepasan di kamar](bukti/browser.json) · [Regresi renderer kamar](bukti/regresi-kamar.txt)

## Hasil pengujian

| Pemeriksaan | Hasil |
| --- | --- |
| Struktur PNG --k4 | 28/28 lulus |
| Selip longitudinal / lateral kaki tumpu | 0.37 u / 0.39 u |
| Langkah L/R | 30 / 30 u |
| Tarikan kaki ayun saat berhenti, 1.200 titik simulasi | 6.57 u dari batas 9 u |
| Selisih Y telapak K4 terhadap stop-0 | 0.00 u |
| Pergeseran tapak tampak saat berhenti | 1.57 u |
| Jarak berhenti maksimum dalam simulasi | 14.54 u dari batas 15 u |
| Maksimum waktu lepas → idle pada 110 u/s dalam simulasi | 0.334 s |
| Renderer kamar Chromium | 20/20 lolos. Matriks tambahan mencakup 24 pelepasan pada 110 dan 165 u/s dan semuanya kembali ke idle. Cel K4 tampil pada 6 pelepasan pada 110 u/s. Kasus sampel terlama pada kecepatan ini 0.333 s. |

Gerbang resmi **lulus**, termasuk pullback K4, waktu henti, dan total perjalanan.

Kontras ukuran sepatu dekat dan jauh masih terlihat pada pose paling panjang. Review visual perlu memeriksa perpindahan bobot dan ayunan lengan saat K4. Pengujian ini memakai renderer kamar pada fixture lokal. Pengujian Android fisik dan persetujuan visual masih terbuka.
