# F1 K4 R2 · left

Laporan revisi terbaru dan tautan bukti tersedia di [bukti R2](bukti/r2/README.md). Catatan berikut berasal dari kiriman sebelumnya.

# F1 K4 · Dua cel sisipan kiri

Dua PNG di `base/` adalah satu-satunya cel baru. Semua 24 cel R3.1 tetap menjadi referensi. Imagegen bawaan menghasilkan pose kaki ayun di antara akhir jalan dan kontak pendek stop, serta retouch lengan. Pada registrasi final, ujung sepatu ayun berada 22 px di depan stop-0 dan masih di udara. Kepala dan raster sepatu belakang identik dengan stop-0. Root sisipan sama dengan stop-0.

- [Filmstrip 1× fase 4, 5, 10, 11, sebelum dan sesudah](bukti/filmstrip-1x.webp)
- [Matriks 1.200 posisi lepas](bukti/k4-validation.json) · [Ringkasan](bukti/k4-check.txt)
- [Struktur baseline](bukti/structure-baseline.txt) · [Gerak baseline](bukti/motion-baseline.txt)

Audit tambahan menjalankan perencana resmi PR review, kemudian memasukkan cel K4 hanya jika pemain berhenti lewat jangkar sepatu belakang, dengan tambahan 75 ms. Tarikan mundur kaki ayun maksimum turun **16,99 → 8,50 u**, di bawah batas 9 u. Perjalanan total maksimum **14,36 u** dan waktu lepas hingga idle **0,3341 s** pada 110 u/s. Pop kontak maksimum **2,00 u** memakai jendela baris lantai yang sama untuk kedua raster sepatu belakang yang identik. Pengukuran adaptif yang mengikuti sepatu paling rendah bisa membaca **2,144 u** karena cel sisipan tidak membawa sepatu depan ke lantai. Uji resmi pada 24 cel baseline masih lulus. Parser dan renderer resmi menunggu dukungan `-a` dari Claude.

Untuk ulang uji gunakan `python3 art/submissions/bedroom-v2-f1-r3-1-k4/bukti/check-k4.py art/submissions/bedroom-v2-f1-r3-1-k4 left art/submissions/bedroom-v2-f1-r3-1`. Cek visual pada skala asli diperlukan untuk berat badan dan rotasi pergelangan yang terlihat saat kontak depan berikutnya. `approved:false`.
