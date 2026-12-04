# P1 · Zila, ekspresi netral

Kandidat visual untuk review pemilik. Sumber identitas adalah master turnaround F1 outfit pink serta palet kamar OG. Gambar bust dibuat dengan imagegen bawaan menggunakan referensi tersebut. Kandidat awal `source/initial.png` memiliki mata terlalu rendah terhadap dagu dan blush yang lebih kuat. Revisi pilihan `source/selected.png` membuka garis mata dan meredam ekspresi. Kedua PNG sumber disimpan tanpa perubahan.

Master 512×512 RGBA berasal dari skala seragam, crop bahu, dan pembersihan sisa alpha sangat samar. Garis mata 228 px, dagu 321 px, puncak rambut 42 px. Ekspor WebP 192×192 menggunakan Lanczos dan kualitas 94. Validator resmi lulus 10/10, dengan PSNR RGB 37,3 dB dan alpha 99 dB.

- [Master](netral.png) · [Perbandingan pada dua warna latar](contact.png)
- [Bilah dialog desktop 96 px](review/dialog-desktop-96.png) · [Bilah dialog Android emulasi 64 px](review/dialog-android-64.png)
- [Laporan validator](review/validator.json) · [Pengukuran Chromium](review/browser.json)

Bilah dialog menggunakan renderer ZDialog asli dari PR #76 dan dapat diuji lewat `tools/p1/dialog-preview.html?potret=../../art/submissions/p1-portrait/zila/`. Keterbacaan 64 px diperiksa pada emulasi, tanpa pengujian HP fisik. Dibandingkan F1, iris terlihat lebih besar dalam close-up, dan bentuk kedua klip sedikit lebih bulat. Arah pandang, blush, serta kecocokan identitas perlu diputuskan lewat review pemilik.

Claude dapat memakai `netral-192.webp` sebagai `ZUI.PORTRAITS.zila.netral` setelah persetujuan. Metadata tetap `approved:false` dan aset ini hanya memuat netral.
