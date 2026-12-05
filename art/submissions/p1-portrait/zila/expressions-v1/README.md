# P1 · Tujuh ekspresi Zila

Netral memakai master dan WebP Versi B dari PR #77 secara byte identik. Enam ekspresi baru dibuat dengan imagegen bawaan dan Versi B sebagai acuan utama. Hanya area mata, alis, mulut, dan blush yang diambil dari edit. Jepit, siluet, posisi dada, warna rambut, dan alpha tetap terkunci pada netral B. Raw output tersedia di `source/`. Folder netral A dan R2 tetap tersedia untuk rollback.

- [Lembar tujuh ekspresi](contact-seven.png)
- [ZDialog desktop 96 px](review/zdialog-desktop-96.png) · [ZDialog mobile 64 px](review/zdialog-mobile-64.png)
- [Validator](review/validator.txt) · [Registrasi terhadap B](review/registration.json) · [Geometri Chromium](review/browser.json)

Master 512×512 RGBA. Runtime 192×192 WebP dari master melalui Lanczos, kualitas 94. Validator resmi lulus 76/76. Chromium memuat ketujuh file dua kali di ZDialog asli, dengan bingkai dan posisi identik pada satu ukuran layar. Emulasi mobile di 390×844. Ekspresi fokus dan sedih dibedakan terutama oleh alis, tatapan dan arah mulut. Perbedaannya lebih halus pada 64 px. Persetujuan pemilik pada netral B tetap menjadi acuan, sementara paket ekspresi baru menunggu review.

Claude dapat memeriksa paket melalui `tools/p1/dialog-preview.html?potret=../../art/submissions/p1-portrait/zila/expressions-v1/`, kemudian memakai tujuh ekspor WebP pada registrasi `ZUI.PORTRAITS.zila` setelah review.
