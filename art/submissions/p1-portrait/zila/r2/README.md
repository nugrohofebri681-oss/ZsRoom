# P1 · Zila netral R2

**A** adalah [master awal](../netral.png) dan [runtime awal](../netral-192.webp) dari `39e8f57`. **B** adalah [master R2 512×512 RGBA](netral.png) dan [runtime R2 192×192 WebP](netral-192.webp). A dipertahankan dengan checksum byte yang sama.

Retouch menggunakan imagegen bawaan dengan A sebagai sumber utama dan turnaround F1 dari PR #72 sebagai acuan. Dua hasil mentah tersimpan di `source/`. Master R2 mengambil hanya bagian dari empat area retouch. Iris cokelat sedikit dirapatkan secara horizontal dan pantulan bawah diperhalus. Kontur kelopak serta arah tatapan mengikuti A. Kelopak jepit pink dibuat lebih terpisah dan meruncing ke tengah berdasarkan F1, dengan ukuran dan posisi yang sama. Alpha A digunakan kembali pixel demi pixel. Poni, siluet rambut, proporsi wajah, outfit, dan framing mengikuti A.

| Bukti | Isi |
| --- | --- |
| [Lembar kontak A/B](contact-ab.png) | Master 512 px pada latar krem dan plum |
| [Close-up A/B](review/detail-ab.png) | Iris, highlight, kelopak mata, dan kedua jepit |
| [ZDialog desktop 96 px](review/zdialog-ab-desktop-96.png) | Tangkap layar Chromium 1280×800 |
| [ZDialog mobile 64 px](review/zdialog-ab-mobile-64.png) | Tangkap layar Chromium 390×844 dengan emulasi sentuh |
| [Validator A dan B](review/validator.txt) | Keduanya lulus 10/10 |
| [Geometri Chromium](review/browser.json) · [Verifikasi retouch](review/retouch.json) | Posisi dan ukuran bingkai serta gambar sama. Alpha master identik dan RGB di luar empat area retouch identik. |

Cahaya iris yang lebih lembut paling jelas di close-up. Pada 64 px, A dan B memang tampak dekat. Review mobile dilakukan lewat emulasi, tanpa HP fisik. B tetap berstatus `approved:false`.

Preview manual memuat renderer `tools/p1/dialog-preview.html` melalui server repo. Untuk A, gunakan `?potret=../../art/submissions/p1-portrait/zila/`. Untuk B, gunakan `?potret=../../art/submissions/p1-portrait/zila/r2/`. Tambahkan `&touch` untuk kontrol sentuh di desktop.
