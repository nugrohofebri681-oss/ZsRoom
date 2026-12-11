# Mixue HD · 40 produk untuk review

Artwork Issue #101 berdasarkan katalog Claude 22c3bd3. Tujuh sampel direvisi terlebih dahulu pada 43b645c dan kiriman lengkap menyusul pada cabang review yang sama. Semua produk dan manifest berstatus approved:false.

| Kategori | ID | Katalog 200 px dan komposit held/table 1× |
| --- | ---: | --- |
| Es Krim | 1 | [Galeri](review/kategori-eskrim.png) |
| Sundae | 11 | [Galeri](review/kategori-sundae.png) |
| Mi-Shake & Smoothie | 7 | [Galeri](review/kategori-shake.png) |
| Fruit Tea | 11 | [Galeri](review/kategori-buah.png) |
| Milk Tea | 6 | [Galeri](review/kategori-tehsusu.png) |
| Ice Cream Tea | 2 | [Galeri](review/kategori-tehes.png) |
| Coffee | 2 | [Galeri](review/kategori-kopi.png) |

[40 produk pada kanvas native 512 px](review/montase-512.png) · [Lembar runtime 28 px](review/montase-runtime-28.png) · [Enam pasangan M/L](review/perbandingan-m-l.png) · [Kartu di UI game](review/katalog-aktual.png)

[Referensi visual per produk](REFERENSI.md) · [Manifest, anchor, SHA-256 dan status](../../assets/mixue-hd/produk/manifest.json)

## Koreksi sampel dan produksi

- Cetakan kemasan mengikuti dua keluarga yang terlihat pada foto Indonesia, yaitu cap merah dan cetakan pucat langsung pada gelas bening. Identitas MIXUE digambar ulang dengan Snow King versi game. Foto promosi kadang memperlihatkan gelas terbuka, sementara gambar game memakai tutup, sedotan, atau sendok sesuai bentuk dan konteks pesanan.
- Cone mempunyai dudukan keramik pada ekspor table. Komposit held memakai titik (168,205) yang diperiksa pada sel idle0 Pink 256×272 dan grip lokal tiap produk. Saat data pose Issue #99 masuk integrasi, posisi draw dapat dihitung dengan mengurangkan anchorHeld dari titik tangan. Gerak tangan per cel belum terverifikasi.
- Enam produk milk tea mendapat versi M dan L dari sumber lukis yang sama dengan skala seragam. Proporsi L sekitar 12–14% lebih tinggi bergantung ekspor. Foto promosi tidak memberi ukuran fisik yang dapat diukur.
- Bahan dilukis per entri. Jeli anggur berbentuk kubus tembus cahaya, milk tea oat memakai serpihan dan butir, kacang merah berbentuk oval, dan boba membentuk bulatan gelap. Sundae kopi dengan biskuit dan sundae kopi dengan boba memiliki topping berbeda.
- Lembar gambar asli tersedia di folder sumber. File katalog utama sesuai path Claude. Ekspor held/table berdiri sendiri dengan pandangan sedikit dari atas yang sesuai meja R2. Renderer 22c3bd3 masih menggunakan katalog untuk semua konteks.

## Validasi

- 40 ID cocok dengan katalog. 46 PNG master terdiri dari 40 produk dan 6 varian L. Total **138 WebP** dengan alfa, padding tervalidasi, dan kanvas 512×512 untuk catalog serta 64×64 untuk held/table. WebP lossless diprioritaskan. Beberapa file besar memakai q94 dengan alfa tetap identik untuk batas sekitar 120 KB.
- **40/40 kartu** menampilkan artwork aktual. **138/138** ekspor berhasil didekode melalui server lokal. [Log pemuatan](review/browser-katalog.json)
- Regresi pemesanan **39/39** lulus di desktop Chromium serta emulasi Samsung A05 portrait dan landscape. Penilaian kontras di perangkat fisik dan ketepatan cap, tutup, serta kemasan menurut gerai masih terbuka. [Log regresi](review/regresi.txt)
- Deskripsi produk yang foto tepatnya belum ditemukan ditandai per ID. Pada 28 px, siluet, warna isi, dan topping utama paling mudah dibaca. Aksen cetak dan butiran topping kecil baru terbaca penuh pada kartu katalog.
