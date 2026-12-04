# F1 · Zila V2, Pink kesayangan

**Review terbaru** [F1 Motion R2](MOTION_R2.md). Catatan dan galeri berikut merekam pengajuan awal R1.

**Kandidat visual dengan animasi yang masih perlu revisi.** Mengikuti brief Bedroom V2 pada `9cd478e`. Paket berisi empat master 896 × 1088 dari lukisan sumber yang lebih besar, delapan cel idle, dan 32 cel jalan. Semua cel runtime berukuran 224 × 272 dengan pivot (112,264). Tinggi neutral 246 px dipetakan ke 95 unit dunia. Kiri dan kanan dilukis terpisah. Pose F2 dan outfit F3 berada di luar paket ini.

![Zila OG dan V2 pada tinggi 95 unit](bukti/identitas-og-vs-v2.png)

![Cel idle dan delapan cel jalan untuk tiap arah](bukti/motion-strip.png)

| Arah | Tempel tiga titik kamar | Animasi 1× | Animasi 2× |
| --- | --- | --- | --- |
| Down | [Kamar](bukti/di-kamar-down.png) | [WebP](bukti/jalan-down.webp) | [WebP](bukti/jalan-down-2x.webp) |
| Left | [Kamar](bukti/di-kamar-left.png) | [WebP](bukti/jalan-left.webp) | [WebP](bukti/jalan-left-2x.webp) |
| Right | [Kamar](bukti/di-kamar-right.png) | [WebP](bukti/jalan-right.webp) | [WebP](bukti/jalan-right-2x.webp) |
| Up | [Kamar](bukti/di-kamar-up.png) | [WebP](bukti/jalan-up.webp) | [WebP](bukti/jalan-up-2x.webp) |

Preview bergerak di panggung ukur pada skala asli 1 px per unit dengan garis tanah dan penanda pivot. Setiap file berjalan 3 detik dengan perpindahan 7,5 unit per cel dan interval sekitar 45,5 ms, sesuai acuan 165 u/s. Ini bukti gerak dan skala artwork. Gambar kamar memakai tiga posisi terpisah untuk melihat ketebalan garis serta kontras pada furnitur, karpet, dan lantai.

## Hasil yang perlu dinilai

- Validator resmi menjalankan **40 cek, 26 lulus, 14 gagal**. Delapan idle dan seluruh 16 cel samping lulus. Arah depan gagal pada seluruh 8 cel dan belakang gagal pada 6 dari 8 cel karena pusat piksel telapak terendah keluar dari x=112±4. Margin, canvas, alpha, dan y telapak tetap lolos. Saya memakai satu posisi horizontal per sheet agar badan tidak mengikuti kaki yang bergantian menapak.
- Pemisahan tumit samping yang diperkirakan dari tepi siluet adalah 64 dan 71 px ke kiri, serta 77 dan 81 px ke kanan. Itu setara sekitar 24,7–31,3 unit dunia. Kontak kanan kedua 3 px melewati toleransi atas acuan 62–78 px. Jarak tersebut mengukur pemisahan tumit yang terlihat. Kestabilan telapak saat cel berganti tetap memerlukan koreksi. Langkah kiri mulai menarik telapak lebih lambat daripada gerak root dan sebagian gerak depan/belakang masih terlihat meluncur.
- Rambut, jepit bunga, warna pink dan trim putih mengikuti identitas OG. Mata profil idle menampakkan sedikit sisi mata jauh yang kurang terlihat pada sebagian cel berjalan. Variasi tinggi rambut arah vertikal sekitar 8 px pada cel jalan. Tumit belakang dan bob perlu dikunci dengan gambar pose yang lebih seragam sebelum produksi outfit.
- Jangan pasang kandidat jalan ke atlas final. Setelah revisi, Claude dapat membaca [manifest](manifest.json), menggabungkan PNG ke atlas `base.webp`, dan menguji lintasan jarak, kaki, serta pergeseran idle→walk. Jaga 95 unit dan pivot tetap sama. Pengujian frame ini memakai validator resmi tanpa modifikasi. Script menyiapkan folder outfit `base` saja karena validator memperlakukan semua subfolder yang diberikan sebagai outfit.

[Output validator](bukti/validator.txt) · [Hasil JSON](bukti/validator.json) · [Pengukuran langkah](bukti/motion-measurements.json) · [Prompt dan sumber asli](source/prompts.md)
