# Validasi Mixue A2 R2

Hasil validasi lokal atas artwork dan file PNG yang didekode, berdasarkan A2 pada 45ee2a3. [Manifest](manifest.json) mencatat SHA-256 untuk semua file kiriman di luar manifest itu sendiri.

## Integritas raster

- Master WebP lossless RGB opak **1536×1024**, SHA-256 `e6557008747a401e5b5c843df3dc05685f5168d7813d57a768ebba70aff9d1b0`.
- **26/26** PNG RGBA 1536×1024. Seluruh kotak alfa berada dalam rect A2 dengan garis dasar yang sama.
- **146,014 piksel beralfa** dibandingkan kanal RGB satu per satu dengan master pada koordinat yang sama. Selisih **0**. Menumpuk kembali semua layer di atas master juga menghasilkan selisih **0**.
- Area di luar siluet memiliki alfa 0 dan RGB 0. Pemeriksaan erosi 3×3 menemukan **0** piksel semi-transparan di interior. Antialias hanya ada pada tepian satu piksel. **0** piksel dibagi dua layer.
- Kepemilikan setiap piksel diturunkan dari sumber furnitur terpisah sesuai urutan gambar. Bayangan kontak dan tali merah tidak memasuki peta kepemilikan. Piksel kursi dan peralatan yang tertutup adalah transparan di layer belakang.
- R1, sumber layout, Bedroom V2 aktif, atlas Pink dan manifest sprite cocok byte per byte dengan cabang dasar.

## Peta layer

| A2.occ | Layer | Base y | Piksel beralfa | Piksel antialias |
| --- | --- | ---: | ---: | ---: |
| 01 | [kasir](oklusi/01-kasir.png) | 386 | 26,989 | 781 |
| 02 | [mesin-es-krim](oklusi/02-mesin-es-krim.png) | 304 | 13,890 | 353 |
| 03 | [freezer](oklusi/03-freezer.png) | 308 | 11,757 | 314 |
| 04 | [etalase-topping](oklusi/04-etalase-topping.png) | 386 | 4,371 | 296 |
| 05 | [meja-ambil](oklusi/05-meja-ambil.png) | 400 | 16,333 | 544 |
| 06 | [rak-gelas](oklusi/06-rak-gelas.png) | 320 | 14,075 | 409 |
| 07 | [tempat-sampah](oklusi/07-tempat-sampah.png) | 390 | 1,820 | 167 |
| 08 | [tiang-atas](oklusi/08-tiang-atas.png) | 456 | 318 | 105 |
| 09 | [meja-t1](oklusi/09-meja-t1.png) | 581 | 7,015 | 464 |
| 10 | [kursi-depan-t1](oklusi/10-kursi-depan-t1.png) | 621 | 1,630 | 192 |
| 11 | [kursi-belakang-t1](oklusi/11-kursi-belakang-t1.png) | 513 | 921 | 94 |
| 12 | [meja-t2](oklusi/12-meja-t2.png) | 799 | 6,431 | 446 |
| 13 | [kursi-depan-t2](oklusi/13-kursi-depan-t2.png) | 839 | 1,630 | 192 |
| 14 | [kursi-belakang-t2](oklusi/14-kursi-belakang-t2.png) | 733 | 930 | 90 |
| 15 | [meja-t3](oklusi/15-meja-t3.png) | 628 | 7,545 | 417 |
| 16 | [kursi-depan-t3](oklusi/16-kursi-depan-t3.png) | 668 | 1,630 | 192 |
| 17 | [kursi-belakang-t3](oklusi/17-kursi-belakang-t3.png) | 558 | 909 | 94 |
| 18 | [meja-t4](oklusi/18-meja-t4.png) | 814 | 6,431 | 446 |
| 19 | [kursi-depan-t4](oklusi/19-kursi-depan-t4.png) | 854 | 1,630 | 192 |
| 20 | [kursi-belakang-t4](oklusi/20-kursi-belakang-t4.png) | 748 | 930 | 90 |
| 21 | [snow-king](oklusi/21-snow-king.png) | 635 | 6,103 | 419 |
| 22 | [tanaman-kiri-belakang](oklusi/22-tanaman-kiri-belakang.png) | 412 | 3,107 | 475 |
| 23 | [tanaman-kanan-depan](oklusi/23-tanaman-kanan-depan.png) | 890 | 3,107 | 475 |
| 24 | [tanaman-kiri-depan](oklusi/24-tanaman-kiri-depan.png) | 886 | 3,107 | 475 |
| 25 | [tanaman-kanan-belakang](oklusi/25-tanaman-kanan-belakang.png) | 440 | 3,107 | 475 |
| 26 | [tiang-bawah](oklusi/26-tiang-bawah.png) | 628 | 298 | 96 |

## Preview Pink, 1 u = 1 px

Komposit memakai sel 256×272, pivot (128,264), skala figur 95 u, serta offset kaki 7 u dari renderer kamar. Pada posisi belakang meja T2, kursi belakang #14 menutupi 480 piksel sprite dan meja #12 menutupi 46 piksel tambahan menurut topeng masing-masing. Patung #21 menutupi 2.981 piksel pada posisi belakang Snow King. Posisi di samping tali tidak tertutup tali. Ini adalah validasi komposit, belum pengujian permainan pada perangkat.

- [kasir](preview-zila-kasir.png)
- [ambil](preview-zila-ambil.png)
- [depan meja](preview-zila-depan-meja.png)
- [belakang meja](preview-zila-belakang-meja.png) · layer 14, 12
- [belakang snowking](preview-zila-belakang-snowking.png) · layer 21
- [samping tali](preview-zila-samping-tali.png)

## Perbandingan gaya dan pemeriksaan resmi

[Perbandingan R1/R2/Bedroom V2](perbandingan-R1-R2-kamar.png) memperlihatkan panel utuh dan potongan native 3× nearest-neighbor. Sampel lokal di bawah menggunakan nilai absolut Laplace luminans dan rata-rata HSV pada koordinat yang sama untuk R1 dan R2. Luas sampelnya tercatat di manifest.

| Sampel | Detail Laplace | Saturasi HSV | Kecerahan HSV |
| --- | ---: | ---: | ---: |
| ruang | 18.80 → 18.31 | 0.371 → 0.465 | 0.825 → 0.728 |
| lantai-bebas | 10.40 → 12.14 | 0.325 → 0.454 | 0.903 → 0.796 |
| meja-T2 | 25.12 → 27.45 | 0.359 → 0.457 | 0.809 → 0.713 |

Pemeriksa resmi `tools/lokasi/review_konsep.py` membaca ukuran dengan benar. Ambang kontras dasar 8 menandai #6 = 7.7, #13 = 7.8, #23 = 6.7, #24 = 3.1. Pengukuran ini mengambil rata-rata garis dasar, sehingga rak yang tertutup konter dan kaki kursi yang ramping dapat terbaca rendah meski topeng alfa tetap tepat. Periksa ulang siluet kecil ini pada perangkat saat review.
