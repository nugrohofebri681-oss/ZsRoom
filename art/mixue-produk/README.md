# Mixue HD · Sampel produksi tujuh kategori

Checkpoint review Issue #101, berbasis katalog Claude di `22c3bd3`. Paket ini mencakup **7 dari 40 ID** dan satu pembanding ukuran L. Seluruh desain berstatus `approved:false`.

| Kategori | Sampel | Bukti |
| --- | --- | --- |
| Es Krim | King Cone | [Katalog, held, table](review/kategori-eskrim.png) |
| Sundae | Lucky Sundae Chocolate | [Katalog, held, table](review/kategori-sundae.png) |
| Mi-Shake & Smoothie | Creamy Mango Boba | [Katalog, held, table](review/kategori-shake.png) |
| Fruit Tea | Fresh Squeezed Lemonade | [Katalog, held, table](review/kategori-buah.png) |
| Milk Tea | Brown Sugar Pearl Milk Tea, M dan L | [Katalog, held, table](review/kategori-tehsusu.png) |
| Ice Cream Tea | Ice Cream Jasmine Tea | [Katalog, held, table](review/kategori-tehes.png) |
| Coffee | Americano Coffee | [Katalog, held, table](review/kategori-kopi.png) |

[Lembar native 512 px](review/montase-512.png) · [Lembar runtime 28 px](review/montase-runtime-28.png) · [Kartu di UI game](review/katalog-aktual.png) · [Manifest](../../assets/mixue-hd/produk/manifest.json)

## Desain dan referensi

Lukisan asli dibuat dengan imagegen dari acuan material dan pencahayaan [Mixue R2](../../assets/mixue-hd/latar-a2-r2.webp) serta [Bedroom V2 aktif](../../assets/kamar/latar-kamar-bersih.webp). Dua lembar ilustrasi sumber dipertahankan di [sumber/sampel](sumber/sampel/). Cetakan merah-putih memakai tulisan MIXUE dan maskot es lukis versi game, mengikuti tata letak dari foto pembanding kemasan. Isi dibedakan dengan bentuk, tekstur, dan topping seperti wafel, saus cokelat, lemak susu, boba, irisan lemon, soft serve di atas teh, dan es di dalam kopi.

| Sampel | Rujukan yang diperiksa dan batas verifikasi |
| --- | --- |
| King Cone | [Ilustrasi OG Vanilla](../../assets/mixue/es-krim-original.webp) dan deskripsi katalog Claude. Selongsong kertas merupakan keputusan ilustrasi sampel. |
| Lucky Sundae Chocolate | [Ilustrasi OG O Choco](../../assets/mixue/o-choco-sundae.webp) untuk keluarga cup dan cokelat. [Foto Boba Sundae](https://github.com/editingproject01-creator/Mixue/blob/875887160c62f7aa5422689b7ecd43a223500b6d/image/product1.jpg) memberi pembanding bentuk cup, bukan rasa yang sama. |
| Creamy Mango Boba | Deskripsi Claude untuk mangga kental dan boba. [Foto Mango Sundae dari sumber sekunder](https://github.com/editingproject01-creator/Mixue/blob/875887160c62f7aa5422689b7ecd43a223500b6d/image/product4.jpg) hanya dipakai untuk pembanding warna mangga. |
| Brown Sugar Pearl Milk Tea | [Ilustrasi OG Twin Topping](../../assets/mixue/twin-topping-milk-tea.webp) dan [foto berlabel Pearl Milk Tea](https://github.com/editingproject01-creator/Mixue/blob/875887160c62f7aa5422689b7ecd43a223500b6d/image/product5.jpg) untuk pembanding gelas, cairan dan kepadatan boba. Ukuran fisik M/L belum terverifikasi. |
| Lemonade, Ice Cream Jasmine Tea, Americano | Rasa, bentuk dan bahan mengikuti data Claude. Detail geometri gelas, tutup dan sedotan masih merupakan interpretasi untuk review. |

Foto menu yang dapat diakses ditemukan di [halaman sekunder yang menampilkan gerai Wonogiri](https://github.com/editingproject01-creator/Mixue/blob/875887160c62f7aa5422689b7ecd43a223500b6d/index.html). Foto dipakai sebagai pembanding visual di tahap review dan tidak disalin ke aset. Google Images, Bing, DuckDuckGo, Wikimedia Commons, situs merek, dan halaman rujukan katalog yang dicoba ditolak oleh jaringan cloud. URL menu dari Claude tetap tercatat per ID dalam manifest. Verifikasi foto produk per varian dan pemasok kemasan masih terbuka.

## Ekspor

- **Catalog.** Master PNG dan WebP lossless 512×512 dengan dasar di y470 dan sumbu x256.
- **Held.** WebP lossless 64×64, tinggi visual 26–34 px dan anchor genggam di badan kemasan. Preview memakai sel idle Pink asli sebagai komposit skala.
- **Table.** WebP lossless 64×64 dengan pivot dasar (32,53). Tinggi visual 24–33 px. Perspektif sedikit dari atas sudah terdapat dalam lukisan master dan dipertahankan di ekspor meja.
- **M/L.** Brown Sugar memakai master visual yang sama dengan skala seragam. L sekitar 12% lebih tinggi di katalog, 13% di held, dan 14% di table. Tinggi ini adalah proporsi review dan bukan ukuran kemasan yang diukur.
- Renderer saat ini memakai satu file katalog untuk semua konteks. Held, table, dan pilihan ukuran L dalam paket ini diperiksa sebagai ekspor dan komposit terpisah. Anchor genggam pada pose animasi dan penempatan cone tegak pada dudukan keramik perlu dinilai saat review integrasi.

## Validasi

- **24/24 WebP** didekode melalui HTTP lokal dengan dimensi yang benar. Lossless dibandingkan dengan raster sebelum ekspor. Alpha 0 memakai RGB 0 dan tidak ada komponen alfa terpisah pada ambang uji 20.
- **7/7 kartu sampel** memakai artwork di UI game. [Log pemuatan](review/browser-samples.json)
- **39/39 regresi pemesanan** lulus di Chromium desktop serta emulasi A05 portrait dan landscape. [Log regresi](review/regresi.txt)
- Pemeriksaan visual dilakukan pada kartu 200 px, montase runtime 28 px, dan komposit held/table skala 1×. Pengujian ponsel fisik masih terbuka.
- Manifest menyimpan SHA‑256 file master dan setiap ekspor. File visual diserahkan untuk persetujuan sampel sebelum produksi 33 ID berikutnya.
