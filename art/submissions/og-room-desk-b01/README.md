# ZsRoom Original — art batch 01

Dua kandidat sprite duduk Zila untuk review pemilik sesuai [Issue #55](https://github.com/nugrohofebri681-oss/ZsRoom/issues/55) dan [PR #54](https://github.com/nugrohofebri681-oss/ZsRoom/pull/54). Baseline kamar `claude/og-room-layer2` pada `4094e921d9892cc31c806ec278f9962fbbbf3769`.

![Pink lama, dress maroon, dan maroon dengan rok cream di meja asli](review/room-comparison.png)

![Perbandingan ekspor pada resolusi native](review/native-comparison.png)

| Kamera game | Pink lama | Dress maroon | Maroon + rok cream |
| --- | --- | --- | --- |
| Desktop 1280 × 720 | [PNG](review/desktop-pink.png) | [PNG](review/desktop-maroon.png) | [PNG](review/desktop-cream.png) |
| Android landscape 800 × 360 | [PNG](review/android-landscape-pink.png) | [PNG](review/android-landscape-maroon.png) | [PNG](review/android-landscape-cream.png) |
| Android portrait 390 × 844 | [PNG](review/android-portrait-pink.png) | [PNG](review/android-portrait-maroon.png) | [PNG](review/android-portrait-cream.png) |

## File dan penempatan

- Dress maroon · [PNG](masters/interaksi-desk-maroon.png) · [WebP lossless](masters/interaksi-desk-maroon.webp) · [OpenRaster](source/maroon.ora) · [Sumber native](source/maroon-raw.png)
- Maroon + rok cream · [PNG](masters/interaksi-desk-cream.png) · [WebP lossless](masters/interaksi-desk-cream.webp) · [OpenRaster](source/cream.ora) · [Sumber native](source/cream-raw.png)
- Sumber OpenRaster memisahkan kepala dan badan sehingga keduanya dapat diedit. Aktifkan dua layer tersebut untuk menyunting, lalu terapkan kembali mask sandaran dan armrest saat ekspor. [Mask](source/chair-mask.png) · [Skrip ekspor](source/export.py)
- ImageGen bawaan berhasil menghasilkan dua sumber RGBA 1100 × 1430. Studi awal dengan furnitur tersimpan sebagai catatan generasi. Ekspor 264 × 234 menggunakan penurunan resolusi seragam dan registrasi bersama. Kepala, telinga, dan jepit di bagian atas memakai piksel master yang sama. [Studi awal](source/composition-study.png) · [Prompt](source/prompts.md)

Kandidat memakai meja dan kursi yang sudah dilukis di `assets/kamar/latar-kamar-bersih.webp`. Bukaan alpha memberi ruang bagi sandaran, sehingga tangan dan bahu berada di atas sandaran sementara bagian bawah tubuh tertutup kursi. Gunakan seluruh canvas 264 × 234 pada persegi gambar dunia `x=350, y=566, w=185, h=164`. Jangan trim margin sebelum menempatkan gambar. Titik registrasi ke sandaran kira-kira `(418,655)` dalam koordinat dunia atau `(97,127)` pada master. Anchor interaksi lama `(442,735)` tetap menjadi rujukan gameplay dan terletak 5 px dunia di bawah kotak gambar. Overlay menandai kotak kuning, titik sandaran sian dan anchor interaksi pink. [Overlay](review/placement-overlay.png) · [Pengukuran](measurements.json)

Untuk integrasi setelah review, petakan outfit `maroon` dan `cream` ke nama WebP di atas ketika pose meja aktif. Render kandidat pada layer kamar bersih dengan kotak yang sama. Sprite pink memakai komposisi lamanya. Screenshot review mendaftarkan pose dan tekstur lewat Playwright hanya di memori tab lokal. [Fixture](source/capture.mjs)

## Hasil pemeriksaan

Kedua pasangan PNG/WebP berukuran 264 × 234, memiliki sudut transparan dan menyimpan RGBA yang sama pada piksel terlihat. Bagian atas kedua sprite identik per piksel. Kedua OpenRaster lolos uji integritas. Sembilan screenshot diambil menggunakan kamera game asli pada tiga viewport, tanpa page error. Pemeriksaan ini mencakup render kandidat, dengan emulasi viewport Android. [Verifikasi](source/gallery.py) · [SHA-256](checksums.json)

Bagian bawah tubuh tidak dapat dinilai terpisah saat duduk karena sandaran menutup panggul dan kaki. Pose diuji sebagai komposisi terdaftar untuk kursi ini dan perlu revisi mask bila kursi atau sudut kamera berubah. Wajah menghadap laptop, jadi kecocokan wajah dari depan hanya dapat dinilai pada referensi lemari. Rok cream terlihat sebagai bidang kecil di atas sandaran dan perbedaan outfit paling halus pada landscape. Persetujuan visual masih menunggu review Creative Director.
