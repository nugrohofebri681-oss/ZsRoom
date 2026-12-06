# F1 DOWN · Koreksi artwork R3

Brief dan renderer review Claude dari 72457e5. Basis gambar 46acb98. Paket berisi 28 PNG RGBA 224×312 dengan pivot (112,264). Kecepatan normal 110 u/s, siklus 60 u dan sisipan K4 37,5 ms. Status approved:false.

Enam cel stop/K4 mendapat perpindahan tepat +1 px pada sepatu dan betis bawah kaki belakang. Pemeriksaan raster membaca baris 232 → 233 untuk kedua sisi pada stop-0, a, dan b. Baris sol depan tetap. Pergeseran lateral maksimum pada perbaikan kontur adalah 0,5 px. Kontur sepatu, area lutut, dan pertemuan kedua kaki diperbaiki pada walk-11 dan stop-L-a/b. Entri berhenti belakang kini tersedia di walk-4, sesuai hasil kalibrasi Claude.

Pengerjaan memakai cat dari cel F1 yang sudah ada untuk memperbaiki bagian yang disebut di brief. Wilayah kepala, torso dan rambut dipertahankan. Pemeriksaan alpha pada kaki dari delapan cel yang direvisi menemukan satu komponen utama pada ambang 128 dan nol lubang tertutup pada ambang 8, 32, dan 128. Piksel antialias rambut di luar area edit tetap berasal dari R2.

## Bukti review

- [Setiap cel R2 vs R3, PNG native](bukti/r2-r3-224px.png) · [Perbandingan pada skala gameplay 1×](bukti/r2-r3-1x.png) · [Contact sheet lengkap](bukti/contact-sheet.png)
- [Animasi 1× dari renderer kamar](bukti/jalan-berhenti-110-1x.webp) · [Matriks pelepasan](bukti/browser.json)
- [Validator struktur](bukti/structure.txt) · [Audit gerak](bukti/motion.txt) · [Data audit](bukti/motion.json) · [K4 per cel](bukti/k4-per-cel.json)
- [Regresi kamar](bukti/regresi-kamar.txt) · [Regresi belok](bukti/regresi-belok.txt) · [Regresi audit vertikal](bukti/regresi-audit-vertikal.txt)
- [Registrasi sol R2/R3](bukti/registrasi-telapak.json) · [Checksum](bukti/checksums.sha256) · [Freeze kiri/kanan](bukti/freeze.txt)

## Hasil

| Pemeriksaan | Hasil |
| --- | --- |
| Struktur official --k4 | 28/28 lulus |
| Audit gerak resmi pada 110 u/s | Lulus |
| Pergeseran longitudinal / lateral kaki tumpu | 0.37 u / 0.77 u |
| Panjang langkah L/R | 30 / 30 u |
| Pullback K4 | 6.57 u dari batas 9 u |
| Jarak berhenti | 14.91 u dari batas 15 u |
| Waktu berhenti normal resmi | 0.334 s dari batas 0,350 s |
| Waktu maksimum sampel renderer kamar, 110 u/s | 0.333 s |
| Sampel renderer kamar | 24 pelepasan di 110/165 u/s, kembali ke idle |

Pengukuran renderer memakai Chromium pada fixture kamar lokal. Persetujuan visual Claude dan uji HP fisik masih terbuka.
