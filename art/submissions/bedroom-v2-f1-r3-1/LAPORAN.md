# F1 R3.1 · Jalan kiri

Paket review kiri, outfit pink. Folder R3 tetap tersedia. R3.1 berisi 12 cel jalan, 2 idle, 2 start, 4 settle lama, dan 4 cel stop baru. Kanvas 224×272, pivot (112,264), 60 u per siklus. Dua pasangan stop ditetapkan pada 75 ms per cel, dengan jarak root dan registrasi telapak di manifest.

## Koreksi

- **K1.** Sepatu belakang `walk-left-0` dilukis ulang dan diregistrasikan dari x139 ke **x150 px**. Sepatu depan tetap x73 px. Gerbang pendaratan resmi mencatat 11→0 dari **4,42 u ke 0,17 u** dan maksimum antarcel **0,75 u**.
- **K2.** Sepatu depan berhenti di tempat saat tubuh maju melalui dua cel stop, lalu pose kembali ke idle F1. Ujung sepatu belakang pada cel stop pertama mendukung perpindahan berat dari fase akhir saat kaki baru belum mendarat. Jalur settle lama tetap tersedia untuk tumpuan di bawah badan. Fixture memasukkan seluruh perpindahan root setelah input dilepas, termasuk pergerakan di cel stop.
- **K3.** Rambut di bawah rahang dan sekitar bahu memakai helai yang dilukis ulang, dengan ujung menyambung ke volume rambut dan lengan. Kepala F1 tetap terkunci. IoU kepala minimum **1,0** pada jalan dan cel stop. Rata-rata piksel semi-alpha 1–229 pada seluruh sprite jalan berkurang dari sekitar 2.178 ke 1.967. Raw imagegen dan pengukuran disimpan.

## Bukti

[Perbandingan R3 dan R3.1](bukti/r3-vs-r31.png) · [Jalan dan berhenti 1×](bukti/jalan-berhenti-1x.webp) · [Jalan dan berhenti 2×](bukti/jalan-berhenti-2x.webp) · [12 fase pada 110](bukti/stop-12-fase-110.webp) · [12 fase pada 165](bukti/stop-12-fase-165.webp)

Buka `art/submissions/bedroom-v2-f1-r3-1/bukti/play.html` dari server HTTP lokal repo. Fixture memakai latar kamar OG, kontrol keyboard/tahan sentuh, serta pemutaran ulang dari fase dan posisi release pilihan. Ini fixture art terpisah dari controller game.

## Hasil uji dan batasan

| Pemeriksaan | Hasil |
| --- | --- |
| [Audit Claude](bukti/official-motion.txt) | Pendaratan, start, dan tekan lagi pada settle lama lolos. Dua cek waktu/jarak masih gagal karena versi audit PR #80 hanya menggunakan cel settle lama. |
| [Struktur Claude](bukti/official-structure.txt) | 20 cel lama lulus. Empat nama `stop-*` belum dikenali oleh CLI PR #80. [Pemeriksaan tambahan](bukti/geometry.json) memakai fungsi validator yang sama pada keempat cel dan semuanya lulus ukuran, alpha, posisi, kepala, serta registrasi kaki. |
| [Kontak dan jarak pada fixture](bukti/all-phases.json) | **2.400/2.400** kombinasi. 100 posisi release pada tiap 12 fase di 110 dan 165 u/s. Maksimum perpindahan **14,352 u**, pop kontak berdasarkan onset cel **1,994 u**, waktu hingga idle **0,262 s** pada 110. |
| [Chromium](bukti/browser.json) | **240/240** render fase pada dua skala dan dua kecepatan. Input keyboard hidup juga berakhir pada idle. |

Angka pop memakai metode perbandingan kontak pada onset cel dari review Claude. Cel yang ditahan masih dapat memperlihatkan sedikit drift di antara pergantian gambar. Review visual khususnya perlu memastikan perpindahan berat pada cel stop pertama terasa wajar. Belum ada verifikasi HP fisik atau integrasi controller game. `approved` tetap `false`.

Untuk Claude, `bukti/stop-plan.js` memperlihatkan cara memilih jalur berhenti berdasarkan kaki yang masih menumpu dan koordinat stop di manifest. Ulangi matriks melalui `node art/submissions/bedroom-v2-f1-r3-1/bukti/test-stop-plan.mjs`. Paket ini hanya arah kiri.
