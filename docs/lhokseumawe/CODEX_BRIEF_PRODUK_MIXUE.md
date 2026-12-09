# Brief Codex — Aset Produk Mixue HD 2D (P1.2)

Status: **DIKIRIM**. Semua aset bertanda `approved:false` sampai owner menyetujuinya sendiri.
Data produk: `kota/data/mixue-katalog.js` (40 produk). Satu produk = satu aset, digambar individual.

## 1. Spesifikasi file

- Path: `assets/mixue-hd/produk/<id>.webp`. `<id>` harus sama persis dengan `products[].id`, misalnya `king-cone.webp` dan `brown-sugar-pearl.webp`.
- Kanvas 512×512, latar transparan (alpha). Simpan master PNG di `art/mixue-produk/master/<id>.png`.
- Produk berdiri tegak dan berpusat horizontal. Dasar gelas atau cone berada di y = 470 (±4). Tinggi visual sekitar 380–440 px.
- Tidak ada bayangan lantai, teks, harga, atau latar.
- WebP lossless atau q ≥ 92, maksimal sekitar 120 KB per file.
- Satu manifest `assets/mixue-hd/produk/manifest.json` berisi `{ id, file, w, h, baseY, approved:false }` per produk.

## 2. Gaya

- Ikuti palet dan pencahayaan Mixue A2 R2 (`assets/mixue-hd/latar-a2-r2.webp`): merah-pink hangat, garis tepi gelap lembut, highlight kiri atas, tekstur lukis halus. Jangan pakai gaya fotorealistis.
- Semua produk harus konsisten dalam ketebalan outline, sudut pandang (tiga perempat sedikit dari atas), skala relatif, dan arah cahaya.
- Bentuk mengikuti `form` di data:
  - `cone`: cone wafel dengan soft serve spiral.
  - `sundae`: cup bening rendah, es krim, saus atau topping terlihat, ujung sendok kecil.
  - `tall`: gelas plastik tinggi dengan tutup dome atau sealer dan sedotan. Warna isi harus sesuai produk: teh buah bening dengan potongan buah, milk tea krem dengan boba atau jeli di dasar, kopi gelap.
  - `shake`: gelas lebih gemuk dengan isi kental dan sedotan lebar.
- Produk harus terbaca baik pada 20–34 px (ukuran di tangan Zila atau di meja) maupun 200 px (kartu katalog). Uji kedua ukuran itu.
- **Merek:** gunakan cup merah-putih generik dengan aksen hati atau bunga es kecil. **Jangan menyalin logo Mixue atau maskot Snow King secara persis.**

## 3. Daftar produk

Untuk nama dan deskripsi, lihat `products[]`. Ringkasnya:

- cone: king-cone
- sundae: sundae-original, boba-sundae, strawberry-sundae, mango-sundae, choco-sundae, oreo-sundae, coffee-boba-sundae, berry-bean-sundae, cookies-sundae, taro-cookies-sundae, super-sundae
- shake: strawberry-shake, mocha-shake, creamy-mango-boba, choco-cookies-smoothie, coffee-smoothie, kiwi-smoothie, creamy-taro-boba
- tall: original-jasmine, lemonade, lemon-jasmine, lemon-black-tea, peach-earl-grey, peach-jasmine, grape-lemon, grape-jelly, strawberry-peach-jasmine, passion-jasmine, hawaiian, brown-sugar-pearl, pearl-milk-tea, supreme-mixed, coconut-jelly-mt, oats-mt, red-bean-mt, ic-jasmine, ic-earl-grey (keduanya dengan es krim di atas), americano, lemon-americano

## 4. Batasan

- Jangan mengubah sprite Zila, outfit, atlas jalan, Bedroom V2, atau latar Mixue R2.
- Jangan menambah produk yang tidak ada di data.
- Kirim lewat Draft PR ke `claude/mixue-katalog`. Jangan merge ke main.

## 5. QA sebelum kirim

1. Montase 40 produk dalam satu lembar 512 px per sel, ditambah satu lembar versi 28 px.
2. Uji di game: tanpa perubahan kode, gambar langsung menggantikan siluet "gambar menyusul". Jalankan `node tools/lokasi/test-mixue-pesan.cjs`, yang harus tetap 39/39.
3. Periksa halo atau tepi putih di atas lantai dan meja R2.
