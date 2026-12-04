# F1 Motion R2 · review karakter di lantai kamar

R2 mengganti 32 cel jalan F1 dengan pose yang memakai kepala, poni, jepit, wajah, dan torso idle dari arah yang sama. Kanvas 224 × 272, pivot (112,264), tinggi idle 246 px, dan skala 95 unit tetap. Bagian kaki dirakit ulang dari lukisan F1 dengan gerak sendi pendek. Down dan up memakai pijakan dengan kedalaman berbeda. Kiri dan kanan memakai sepatu profil dari donor masing-masing. Bob badan ±1 px dan deformasi lengan terbatas pada area lengan bawah.

## Lihat geraknya

Kedua panel memakai lantai asli kamar yang diam. Karakter menempuh jarak yang sama. Penanda kuning menunjukkan posisi root. Kecepatan 72 u/s memperjelas gerak. R1 memakai 60 u per siklus dan R2 memakai 40 u per siklus sebagai **parameter kandidat review**. Replay 165 u/s disertakan untuk menunjukkan cadence pada kecepatan game saat ini.

| Arah | R1 vs R2 · 1× | R1 vs R2 · 2× | R2 · 165 u/s | R2 · pose antara |
| --- | --- | --- | --- | --- |
| Down | [Animasi](bukti/revisi/jalan-down-1x.webp) | [Animasi](bukti/revisi/jalan-down-2x.webp) | [Animasi](bukti/revisi/jalan-down-165u.webp) | [Animasi](bukti/revisi/jalan-down-continuous.webp) |
| Left | [Animasi](bukti/revisi/jalan-left-1x.webp) | [Animasi](bukti/revisi/jalan-left-2x.webp) | [Animasi](bukti/revisi/jalan-left-165u.webp) | [Animasi](bukti/revisi/jalan-left-continuous.webp) |
| Right | [Animasi](bukti/revisi/jalan-right-1x.webp) | [Animasi](bukti/revisi/jalan-right-2x.webp) | [Animasi](bukti/revisi/jalan-right-165u.webp) | [Animasi](bukti/revisi/jalan-right-continuous.webp) |
| Up | [Animasi](bukti/revisi/jalan-up-1x.webp) | [Animasi](bukti/revisi/jalan-up-2x.webp) | [Animasi](bukti/revisi/jalan-up-165u.webp) | [Animasi](bukti/revisi/jalan-up-continuous.webp) |

[Filmstrip R1](bukti/revisi/motion-strip-r1.png) · [Filmstrip R2](bukti/revisi/motion-strip-r2.png) · [Cel transisi](bukti/revisi/transition-cels) · [Zila OG dan idle F1 di kamar](bukti/identitas-og-vs-v2.png)

## Temuan validator

Validator resmi dijalankan tanpa modifikasi. Hasilnya **21/40 lulus** (R1 26/40). Validator mengukur centroid piksel dari sepuluh baris terbawah seluruh gambar. Untuk idle, angka itu merupakan pendekatan tengah kedua telapak. Untuk jalan, pita tersebut dapat berisi satu kaki saja dan bisa mengikuti sepatu yang sedang diayun. Root badan tetap pada pivot. Menggeser badan agar centroid selalu di tengah akan mengubah registrasi karakter.

Seluruh 14 cel depan/belakang yang ditandai sebelumnya dikerjakan ulang dan diperiksa melalui audit kontak. Pemeriksaan resmi masih menandai 19 cel jalan pada pusat telapak horizontal. Delapan di antaranya juga ditandai pada baris telapak. Kanvas, margin, alpha, dan delapan idle tetap lulus. Hasil R1 dan R2 tersedia per cel.

Pemeriksaan tambahan lulus untuk **32 sampel kaki tumpu**. Ia menambahkan perpindahan root ke posisi telapak lokal pada empat sampel per fase tumpu. Posisi juga harus menyentuh piksel terlihat pada PNG. Ambang pemeriksaan 2 unit dunia. Jarak maksimum terhadap posisi kontak pertama yang dihitung dari raster:

| Down | Left | Right | Up |
| ---: | ---: | ---: | ---: |
| 0,077 u | 0,041 u | 0,041 u | 0,357 u |

Angka ini berlaku di titik ganti cel. Ketika renderer menahan satu cel sambil memindahkan root terus-menerus, masih ada geser antar-sampel hingga satu interval cel, dalam kandidat ini 5 unit. Preview **pose antara** menunjukkan gerak lintasan yang sama dengan kontak di antara cel. Pose dengan kedalaman terbesar masih membuat kaus kaki depan dan belakang terlihat lebih pendek. Replay 165 u/s tampak terlalu cepat. Cel mulai dan berhenti kini berurutan dengan satu kaki bergerak lebih dulu. Berhenti bebas di setiap fase masih perlu diuji saat integrasi.

[Validator R1](bukti/revisi/validator-r1.json) · [Validator resmi R2](bukti/revisi/validator-r2.txt) · [Audit kontak dan perbandingan error per cel](bukti/revisi/contact-audit.json)

## Usulan untuk Claude

1. Pertahankan pivot dan skala. Validasi posisi root dari metadata dan registrasi badan. Pertahankan aturan centroid dan lantai untuk idle. Untuk jalan, tambah label kaki tumpu per cel dan bandingkan sepatu yang sama terhadap posisi lantai ketika root berpindah.
2. Putuskan cadence dan jarak sebelum memasang atlas. Kandidat R2 memakai langkah 20 u, siklus 40 u, 8 cel dan 5 u per cel. Menjalankannya dengan nilai 60 u dari kontrak saat ini akan menimbulkan drift lagi. Tinjau bersama apakah diperlukan lebih banyak cel atau interpolasi, dan pilih cadence yang masih terbaca pada kecepatan runtime.
3. Jika transisi diterima, mulai siklus dari kontak dan sesuaikan fase berhenti dengan kaki yang menapak. Uji pergantian arah, keyboard, dan tap navigation. Cel transisi berada di folder review agar atlas sekarang tidak membacanya sebagai pose gameplay.

Validator, renderer, dan brief resmi tetap pada versi Claude. Draft PR menyediakan tempat menyepakati usulan sebelum perubahan kontrak. [Parameter kandidat](motion-review.json) · [Sumber pose](source/motion-r2/poses.py) · [Sumber perakitan bukti](source/motion-r2/evidence.py)
