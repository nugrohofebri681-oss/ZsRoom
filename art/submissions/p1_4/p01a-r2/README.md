# P01A R2 · Zila Pink minum, pendekatan popup Oyen

Sampel untuk pemilik dan Claude. Target visual hanya **Zila Pink dan Brown Sugar Pearl Milk Tea L**. Status `review` dan `approved: false`. [Arsip R1 ada di Draft PR #113](https://github.com/nugrohofebri681-oss/ZsRoom/pull/113).

## Bukti visual

- [Video 1×](normal.mp4) · [Video 3× lebih pelan](slow.mp4) · [Contact sheet](contact.png) · [Onion skin per fase](review-konsumsi-sedotan-original.jpg)
- [Popup desktop](desktop.png) · [Popup Android portrait](android-portrait.png) · [Pose idle Android](android-idle.png)
- [Master PNG](masters.zip) · [Cel WebP](frames/) · [Manifest review](manifest.json) · [Hasil validator](validator.txt) · [Audit](audit.json) · [Tes browser](browser.json) · [SHA-256](SHA256SUMS.txt)

## Referensi dan pilihan produksi

Popup elus Oyen asli memakai dua ilustrasi RGBA berukuran 420 × 419 dan 420 × 420. Zila, genggaman, dan Oyen sudah menyatu pada masing-masing gambar. `kamar/lemari.js` menampilkan kedua gambar lewat `lAnimation('cat')`; `lCat()` menangani teks dan tombol secara terpisah. R2 mengikuti cara komposisi itu dan memakai fase renderer universal yang sudah ada untuk adegan minum.

Frame R2 dibuat dari PNG master lossless R1, dengan badan, gelas asli katalog PR #103, dan jari depan dikomposit sebelum ekspor. Setiap frame langsung memuat seluruh aktivitas, termasuk bibir dan sedotan, tanpa anchor item runtime. Alpha di sekeliling adegan membiarkan popup memakai latarnya sendiri. Timing dan pose R1 dipertahankan. [Studi ImageGen delapan pose](imagegen-study-original.png) disimpan sebagai alternatif yang ditinjau. Pergeseran wajah dan celah ujung sedotan saat sesapan masih terlihat pada studi itu, sehingga cel runtime berasal dari komposit master R1.

## Kontrak untuk review

[Usulan kontrak dikirim kepada Claude di Issue #107](https://github.com/nugrohofebri681-oss/ZsRoom/issues/107#issuecomment-7645356345). Sampel mengikuti skema `item: "dalam-frame"` yang didukung renderer, dengan 21 frame RGBA 1440 × 1080. Fase engine dipertahankan, yakni angkat 0–525 ms (6 cel), minum 525–1510 ms (8 cel), turun 1510–2100 ms (6 cel), dan 1 cel idle. Bibir, sedotan, dan jari sudah diregistrasi di master. Tidak ada field anchor atau ukuran item tambahan di manifest review.

Dispatch saat ini berbasis alat sedotan. Mengaktifkan manifest sampel secara global akan menampilkan gelas L untuk produk lain. Karena itu paket memakai manifest terisolasi yang hanya diterapkan oleh fixture browser. Persetujuan aturan routing per produk dan ukuran, serta cara menyinkronkan ilustrasi isi dengan level, masih menunggu keputusan Claude. Untuk sampel ini, isi yang dilukis tetap sama selama aksi; state inventori berubah ke 80%. Android ditinjau lewat emulasi Chromium 360 × 800 CSS px, bukan perangkat fisik.

## Menjalankan pemeriksaan

Jalankan dari root repositori. Fixture memerlukan Playwright dan Chromium yang sudah tersedia. Gunakan `ZSROOM_CHROMIUM` bila Chromium sistem dipakai.

```bash
d=art/submissions/p1_4/p01a-r2
python3 tools/inti/review_seni.py konsumsi-sedotan --manifest "$d/manifest.json" --out "$d"
python3 tools/zila-v2/zila_lock.py --check
sha256sum -c "$d/SHA256SUMS.txt"
node "$d/review-browser.cjs"
```

Browser memeriksa mode pemain dan outfit lain, fase idle hingga turun, serta popup Mixue asli untuk SKU sampel. Di mode review, 21 frame dimuat tanpa error dan renderer memanggil fungsi overlay gelas 0 kali. CRC master dan bounds alpha lulus. Fokus review visual adalah bobot tangan, transisi kelopak dan keterbacaan sedotan pada ukuran Android. Tahap berikutnya menunggu evaluasi sampel ini.
