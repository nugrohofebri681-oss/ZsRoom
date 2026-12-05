# F1 K4 R2 · right

Laporan revisi terbaru dan tautan bukti tersedia di [bukti R2](bukti/r2/README.md). Catatan berikut berasal dari kiriman sebelumnya.

# F1 · Arah kanan R3.1 + K4

Kiriman berisi 26 cel pada kanvas 224×272, pivot (112,264), figur 246 px. Ada 12 walk, 2 idle, 2 start, 4 settle, 4 stop, serta 2 cel sisipan K4. Siklus tetap 60 u dan 110 u/s. Kaki L/R dipetakan kembali ke sisi anatomis, dan fase diputar enam cel sehingga siklus dimulai pada kontak L.

Pose kiri R3.1 menjadi konstruksi kontak. Tiga lembar imagegen memakai turnaround kanan untuk melukis profil, belahan rambut, jepit sisi dekat/jauh, dan detail sorotan dari kiri-atas. Kepala kanan kompak pada semua cel dan pose lengan mengikuti fase referensi. Cel sisipan memakai lukisan langkah ayun kanan terpisah dengan raster sepatu belakang serta kepala diambil utuh dari stop-0. Sumber generasi ada di `source/`.

- [Jalan dan berhenti di kamar asli 1×](bukti/jalan-berhenti-1x.webp)
- [Perbandingan arah dan cel K4](bukti/lineup.png) · [Filmstrip stop asli dan K4 1×](bukti/filmstrip-1x.webp)
- [Preview Chromium 110](bukti/preview-browser-110.png) · [Preview Chromium 165](bukti/preview-browser-165.png)

## Validator

- [Struktur resmi](bukti/structure.txt) lulus 24/24 cel numerik. [Pemindaian folder 26 cel](bukti/structure-all.txt) menandai dua nama `-a` karena parser dari cabang Claude belum mendukungnya.
- [Audit gerak kanan resmi](bukti/motion.txt) lulus `--r31` pada 110 u/s. Chromium menjalankan preview resmi untuk berjalan dan kembali idle di 110 dan 165 u/s.
- [Audit tambahan K4](bukti/k4-validation.json) memeriksa 1.200 posisi lepas. Tarikan mundur maksimum 8,50 u, waktu hingga idle 0,3341 s, dan perjalanan 14,36 u. Kontak kaki tumpu 2,00 u memakai jendela lantai yang sama dengan stop-0. Raster kaki belakang identik. Pengukur yang menggeser jendela berdasarkan telapak lain membaca 2,144 u saat kaki depan terangkat.
- [Uji pasangan kiri↔kanan](bukti/paired-turn-audit.txt) mencatat dua kegagalan balik arah langsung (maksimum 5,02 u). Ini terbuka untuk Claude sebelum integrasi kedua arah. Siklus kanan dalam arah yang sama dan berhenti tetap lolos gerbang yang berlaku.
- Review visual masih diperlukan pada aliran lengan saat berhenti dan keterbacaan jepit yang jauh di 1×. Semua aset di paket berstatus `approved:false`.

Untuk menguji K4 ulang, jalankan `python3 art/submissions/bedroom-v2-f1-right/bukti/check-k4.py art/submissions/bedroom-v2-f1-right right` dari akar repo. Cabang integrasi Claude perlu menambahkan dukungan pembacaan `stopApproach` sebelum cel `-a` dipakai oleh renderer game.
