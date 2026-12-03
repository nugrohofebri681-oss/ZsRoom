# Sanur S02 · full-map artwork

Sanur S02 adalah papan review **1536 × 1024** pada skala 1 px per unit dunia. Papan utuh dilukis dalam satu generasi dasar dengan ImageGen bawaan, memakai Sanur Original untuk isi dan suasana, S01 untuk material, dan kamar Zila untuk perspektif tiga perempat bidang jalan dan perabot. Universal Map Art Contract tetap menjadi standar bagi map lain dengan identitas lokasi masing-masing. [Issue #67](https://github.com/nugrohofebri681-oss/ZsRoom/issues/67) · [PR #66](https://github.com/nugrohofebri681-oss/ZsRoom/pull/66)

![Papan lengkap Sanur S02](sanur-full-clean.png)

| Ciri Sanur Original | Bukti S02 |
| --- | --- |
| Fajar jingga, merah muda dan ungu, pulau serta gunung pesisir | Vista penuh dengan pantulan emas pada air biru-toska. [Papan](sanur-full-clean.png) |
| Tiga jukung tradisional di air | Tiga siluet berskala berbeda, katir bambu, warna lambung berbeda, dan refleksi. [Detail 1:1](review/boats-100percent.png) |
| Warung layangan di kiri | Atap rumbia S01, layangan warna-warni, lentera gantung, anyaman dan counter. [Detail 1:1](review/warung-100percent.png) |
| Kelapa, batu dan bunga | Kelapa di kedua sisi dengan bayang frond panjang. Bunga depan putih, kuning, dan pink dipisah agar bisa menutup karakter. [Detail 1:1](review/foliage-100percent.png) |
| Pagar bambu dan lentera batu | Dua pagar berbeda dan tiga lentera yang memakai master ukiran S01 pada skala yang konsisten. [Detail lentera 1:1](review/lanterns-100percent.png) |
| Pasir basah, pasir kering dan promenade berpaving | Ombak menyatu dengan pasir dan teras batu pasir. Bagian tengah tetap terbuka, dengan alas layangan, bangku, dan payung sebagai aksen. [Ombak](review/shore-100percent.png) · [Paving](review/paving-100percent.png) |
| Interaksi perahu POC | Lambung tarik-darat tanpa kanopi, terpisah dari tiga jukung di laut. Foot y=940, memakai posisi prop dan hotspot POC. |

## Galeri

- [Sanur Original dan S02](original-vs-full.png)
- [S01 dan crop S02 pada koordinat dunia yang sama](s01-vs-full.png)
- [Kamar Zila dan S02](bedroom-vs-full.png)
- [Penggaris tiga kedalaman](sanur-full-ruler.png), sprite OG Zila 95 u dan Febri 99 u pada y kaki 586, 755, dan 916
- [Overlay garis jalan, foot y dan hotspot](review/geometry-overlay.png)

## Layer untuk Claude

- [Ground WebP Q92](sanur-ground.webp) atau [ground PNG](sanur-ground.png), dipasang di (0,0). Berisi vista, tiga jukung di air, unsur statis pinggir, paving, dan bayangan kontak.
- [Manifest artwork](manifest-art.json) memetakan **12 PNG RGBA**. Gambarkan alas layangan di atas ground. Gambar sembilan prop y-sort bersama aktor berdasarkan foot y. Akhiri dengan [foreground](sanur-foreground.png) di (0,0), atau pakai kedua PNG semak secara terpisah.
- [Anchor changes](anchor-changes.json) mencatat koordinat lama dan usulan baru. Ketujuh ID prop POC memiliki pasangan. Garden semula keluar 10 px dari papan, dan kaki garden baru berada di y560. Lentera kanan dan pagar kiri menambah titik yang perlu dicek terhadap collider. Air di tengah dan kanan mencapai lebih jauh ke selatan daripada garis jalan POC. Overlay menunjukkan usulan batas pasir kering. Koordinat hotspot, termasuk layangan dan perahu, dipertahankan untuk review.
- [Sumber OpenRaster](source/sanur-s02.ora) berisi 15 layer yang dapat diedit. [Sumber generasi dan prompt](source/prompts.md) mencatat master baru dan dua aset S01 yang dipakai ulang. Komposit bersih digunakan untuk meninjau artwork, sedangkan ground dan prop terpisah dipakai untuk integrasi.

## Validasi dan batas review

**PASS untuk pemeriksaan ekspor.** Papan, ground WebP dan foreground tepat 1536 × 1024. Semua kotak prop berada dalam papan. Sudut transparan dan garis foot lolos cek pada 12 PNG. CRC OpenRaster lulus dan susunan ulang seluruh layer menghasilkan komposit yang identik per piksel. [Skrip perakitan](source/build.py) · [SHA‑256](checksums.json)

**Review visual masih diperlukan.** Vista, air, pasir, dan jalur batu berasal dari satu lukisan dasar sehingga sambungan crop S01 ke konteks POC hilang. Paving di bawah bunga kiri depan memakai satu perbaikan lokal supaya tanaman dapat dipisah. Pada inspeksi 1:1, beberapa nat batu di sekitar perbaikan ini lebih lunak. Warung dan lentera tampak lebih kontras daripada paving, terutama di bawah cahaya fajar. Tidak ada klaim playtest dari gambar statis ini. Kamera, navigasi, oklusi, dan collider perlu diverifikasi Claude setelah review visual.
