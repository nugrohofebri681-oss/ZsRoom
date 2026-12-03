# Sanur S01 · review satu sampel artwork

Satu sampel Sanur kiri pada koordinat dunia `x=0, y=340, w=768, h=600`, dengan 1 px per unit dunia. Produksi mengikuti Universal Map Art Contract, yang berlaku untuk semua map ZsRoom Original. Sanur membawa identitasnya sendiri melalui cahaya fajar, warna air, warung layangan, dan lentera batu. Proporsi, perspektif tiga perempat, serta urutan layer mengacu pada standar bersama. [Issue #65](https://github.com/nugrohofebri681-oss/ZsRoom/issues/65) · [Draft PR #64](https://github.com/nugrohofebri681-oss/ZsRoom/pull/64)

![Sampel baru Sanur S01 pada resolusi dunia 768 × 600](cropped-clean.png)

## Bukti visual

- [Sanur OG dan S01 pada skala papan yang sama](original-vs-proposed.png)
- [Kamar Zila dan S01 pada skala 1:1](bedroom-vs-proposed.png)
- [Detail asli atap, counter, lentera dan buih](detail-100percent.png)
- [Penggaris Zila 95 u dan Febri 99 u pada y kaki 670](cropped-with-rulers.png)
- [Pembacaan aset pada skala desktop, landscape, dan portrait](display-scale.png)
- [Komposit konteks Sanur POC 1536 × 1024](preview-composite.png)

Vista dan jukung lama tampak di komposit konteks karena posisinya di luar crop uji. Penggaris menggunakan sprite Bali lama dan hanya tampil dalam gambar review. Skala tampilan adalah simulasi gambar diam berdasarkan rasio kamera dalam dokumentasi POC. Pengujian integrasi, gerak, dan oklusi di browser menjadi tahap Claude setelah review.

## Layer dan anchor

| File | Canvas | Posisi dunia dan penggunaan |
| --- | --- | --- |
| [cropped-clean.png](cropped-clean.png) | 768 × 600 | Komposit crop bersih untuk review |
| [ground-patch.png](ground-patch.png) | 1536 × 1024 RGBA | Buih, pasir, dan bayangan kontak. Alpha di luar crop nol. Tempel di origin papan (0,0) |
| [obj-warung.png](obj-warung.png) | 244 × 234 RGBA | x=0, y=366. Pivot lokal (122,234), foot y=600 |
| [obj-lampu-kiri.png](obj-lampu-kiri.png) | 52 × 122 RGBA | x=392, y=402. Pivot lokal (26,122), foot y=524 |
| [sanur-s01.ora](source/sanur-s01.ora) | 768 × 600 | Layer editable berupa pantai, bayangan kontak, lentera, dan warung |
| [terrain-original.png](source/terrain-original.png) | 1419 × 1108 | Master ImageGen asli untuk pantai dan ombak |
| [props-original.png](source/props-original.png) | 2061 × 763 RGBA | Master ImageGen asli untuk dua properti |
| [contact-shadows.png](source/contact-shadows.png) | 768 × 600 RGBA | Bayangan kontak lunak terpisah dalam sumber |

Kedua kotak dan foot y mengikuti manifest POC sehingga tidak ada delta anchor. Batas cat fasad lebih sempit sekitar 19 px dibanding canvas warung. Batas cat lentera lebih sempit 8 px dibanding canvas lentera. Posisi area collision terhadap alas perlu diperiksa saat G2. Saat membuat komposit G2, gunakan patch sebagai ground, dua sprite asli S01 sebagai properti y-sort, dan foreground POC sebagai layer terpisah. Jangan memuat `cropped-clean.png` sebagai ground karena properti sudah tampil di gambar review itu.

## Pemeriksaan

**PASS untuk ekspor terukur.** File crop dan papan tepat ukuran, alpha patch kosong di luar area, dua properti memiliki margin transparan, metadata mengikuti manifest, dan arsip OpenRaster lolos pemeriksaan CRC serta memuat komposit yang identik dengan PNG bersih. Semua artwork kandidat berasal dari ImageGen bawaan. Terrain di-crop sedikit ke rasio 32:25, lalu diturunkan ke ukuran ekspor. Kedua properti diekspor dengan downsample seragam. [Pengukuran](measurements.json) · [Skrip perakitan](source/build-review.py) · [Prompt](source/prompts.md) · [SHA‑256](checksums.json)

**Kandidat untuk review visual.** Atap rumbia, rangka, keranjang, dan motif batu terbaca di samping sprite penggaris. Air, buih, pasir basah, dan pasir kering menyambung dalam lukisan S01. Permukaan pasir lebih halus dan air lebih bercahaya daripada kluster piksel pada Sanur OG. Tepi atas, kanan, dan bawah patch memakai bauran selebar 46, 108, dan 76 px di dalam area S01. Perbedaan tekstur dan arah bayangan tetap terlihat ketika sampel bersebelahan dengan art POC, terutama dekat batas kanan dan pita laut. Jika pemilik memilih arah ini, kelanjutan lukisan di luar crop perlu mempertahankan kurva buih, suhu warna, dan arah bayangannya sebelum penggantian map penuh.
