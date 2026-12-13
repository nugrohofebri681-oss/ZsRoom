# Toples camilan Oyen · K1

Kandidat review untuk [Issue #110](https://github.com/nugrohofebri681-oss/ZsRoom/issues/110). Toples kaca bertutup pink pucat, label tapak kaki, dan biskuit ikan. Sumber ImageGen disimpan byte-identik. Arahan generasi meminta tiga kondisi pada lembar transparan dengan perspektif, skala, dan bentuk wadah yang sama, serta pencahayaan hangat dari Bedroom V2. Ekspor memakai satu siluet utama per sel, registrasi dasar, dan pengecilan Lanczos.

| Bukti | Berkas |
|---|---|
| Master 512 × 512 RGBA | `master-penuh.png`, `master-sedikit.png`, `master-kosong.png` |
| WebP lossless, kanvas 64 × 64 | `assets/kamar/toples-camilan/` |
| Tinggi dan pivot | 48 px tinggi gambar, pivot (32, 56) dari kiri atas kanvas |
| Galeri master dan penempatan 1× | [galeri-master-dan-1x.png](galeri-master-dan-1x.png) |
| Komposit kamar 1536 × 1024 | [komposit-kamar-1536.jpg](komposit-kamar-1536.jpg) |
| Validasi dan browser | [validator.txt](validator.txt) dan [browser.json](browser.json) |

## Handoff Claude

- Kandidat anchor dunia (1100, 590), di lantai sebelah kasur Oyen. Koordinat dan akses pemain perlu diperiksa saat pemasangan objek.
- Usulan pemetaan `ZToples.stok()` adalah `penuh` untuk 4 ke atas, `sedikit` untuk 1–3, dan `kosong` untuk 0. Gambar hanya merepresentasikan banyak, sedikit, dan kosong, tanpa mengodekan jumlah biskuit secara harfiah.
- Tambahkan bayangan kontak dari game saat dibutuhkan. Komposit review menggunakan latar asli dan transparansi objek tanpa bayangan lantai.
- Browser menguji persediaan dan tombol pada popup Oyen yang sudah berjalan, serta ketersediaan berkas runtime. Penempatan gambar dalam kamar masih berupa komposit.
- Pantulan dan label memiliki sedikit variasi lukisan antarversi. Periksa perpindahan gambar saat stok berganti di posisi runtime.
- Pertahankan popup Oyen asli sebagai fallback dan `approved:false` sampai review visual.
