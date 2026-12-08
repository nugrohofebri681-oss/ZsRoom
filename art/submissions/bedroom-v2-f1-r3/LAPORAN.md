# F1 Motion R3 · Kiri

Kandidat untuk review visual pemilik. Outfit pink, arah kiri, 224×272 px, pivot (112,264), tinggi 95 u, 12 cel per 60 u pada 110 u/s. Paket menyertakan dua idle F1 asli dan enam cel transisi 75 ms.

Gerak lengan, langkah, dan profil badan memakai R1 sebagai acuan. R2 menjadi acuan kontak; lalu setiap pose dilukis utuh dengan imagegen bawaan. Empat PNG asli tersimpan di `source/`, termasuk lembar koreksi fase akhir tumpuan. Ekspor memakai registrasi skala seragam per pose, koreksi kontur bertahap pada badan bawah, dan memakai kepala idle F1 secara konsisten dengan bob 4 px. Kaki tetap bagian dari ilustrasi pose yang utuh. Lembar perbandingan menunjukkan perubahan bentuk badan dan lengan dibanding R2. Langkah di fase akhir tumpuan terlihat cukup terbuka pada 2× dan masih perlu dinilai di kecepatan main.

## Bukti review

| Bukti | 1× | 2× |
| --- | --- | --- |
| 110 u/s, lantai OG tetap | [WebP](bukti/jalan-left-110.webp) | [WebP](bukti/jalan-left-110-2x.webp) |
| 165 u/s, mode cepat sementara | [WebP](bukti/jalan-left-165.webp) | [WebP](bukti/jalan-left-165-2x.webp) |

[Perbandingan fase R1/R2/R3](bukti/r1-r2-r3-phases.png) · [Permintaan berhenti dari 12 fase](bukti/berhenti-left.webp) · [Validator](bukti/validator.txt) · [Ukuran per cel](bukti/audit.json) · [Chromium](bukti/browser.json)

Audit struktur lulus 20/20, dan gate gerak 110 u/s lulus. Pergeseran maksimum antarsel selama kaki masih menumpu 0,21 u. Langkah bergantian 30,19 dan 29,81 u. Karena gambar tetap ditahan sampai cel berikutnya, audit melaporkan pergeseran kontinu 5,03 u. Pemeriksaan arah balik menunggu cel kanan.

## Batas transisi yang masih terlihat

Chromium menjalankan renderer review PR #75 pada 110 dan 165 u/s. Mulai, jalan, settle untuk kedua kaki, dan kembali idle berhasil tanpa error browser. Namun, waktu melepas tombol dapat membuat renderer PR #75 berhenti sebelum kontak yang sesuai dengan pose transisi. Pada dua rekaman uji, indikator selisih kontak terhadap idle mencatat 11,78 u dan 8,31 u. Angka ini adalah ukuran diagnostik sebelum settle, bukan ukuran pergeseran yang tervalidasi untuk setiap piksel transisi. Preview terpisah dari 12 fase memperlihatkan rancangan saat settle menunggu pose dengan tumpuan di bawah root, yaitu fase 3 atau 9. Masih perlu review terhadap aturan melepas input dan seberapa jauh pemain boleh melanjutkan langkah sebelum berhenti. Kandidat ini belum siap untuk atlas game.

## Handoff Claude

Untuk memuat aset di preview resmi, jalankan `python3 tools/zila-v2/f1_review_build.py --r3 art/submissions/bedroom-v2-f1-r3/base`. Buka `tools/zila-v2/f1-preview.html?rev=r3&policy=new&speed=110` dari server lokal. Pilih kecepatan 165 untuk perbandingan. Kontrak tetap 110 u/s, 60 u per siklus, 12 cel. Setelah review kiri, evaluasi titik masuk settle untuk kedua kaki dengan Claude sebelum mengerjakan arah berikutnya. `approved` tetap `false`.
