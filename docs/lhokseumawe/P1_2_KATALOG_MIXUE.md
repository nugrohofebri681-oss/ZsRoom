# P1.2 — Katalog & Sistem Pemesanan Mixue

Status: **preview, belum final** (aset produk dan pose duduk menunggu Codex; `approved:false`).
Cabang: `claude/mixue-katalog` (di atas `claude/mixue-r2-runtime`). Tanggal: 2026-12-09.

## 1. Riset menu

### 1.1 Upaya sumber primer (cabang Lhokseumawe)

| Sumber | Hasil | Tindakan |
|---|---|---|
| GoFood Mixue Jl. Merdeka Lhokseumawe | Diblokir WAF anti-bot (HTTP 403) | Dilaporkan, **tidak** dibypass |
| GrabFood Mixue Suzuya Lhokseumawe | HTML tidak memuat menu (menu diambil dari API internal) | Hanya nama produk yang tampak di halaman dipakai; API **tidak** dipanggil |

Keputusan owner:
- Putaran 1: **"Sumber sekunder, ditandai"**.
- Putaran 2: **"masukkan menu yang ada, ga harus sama persis, harganya dibuat umum"**.

Karena itu seluruh harga berstatus `priceStatus: 'umum'`, yaitu harga umum nasional yang dibulatkan ke tingkat harga Mixue yang biasa. Ini **bukan** harga gerai Lhokseumawe. Google Maps tidak bisa dibuka dari lingkungan ini, dan menu di Maps umumnya berupa foto.

### 1.2 Aturan pemilihan produk

- Putaran 1: produk disebut **≥ 2 sumber independen**, atau disebut Grab Suzuya Lhokseumawe + 1 sumber lain.
- Putaran 2: produk asli Mixue Indonesia yang disebut minimal 1 situs daftar harga atau berita, termasuk menu baru 2026 (taro, grape). Kepercayaannya ditandai `umum`.
- Tidak ada produk karangan. Menu kolaborasi terbatas dan produk yang belum jelas dijual di Indonesia masuk `pending`.
- Bila harga antar sumber berbeda, dipakai angka terbaru yang lebih rendah. Rentangnya disimpan di `priceRange`.
- Tingkat keyakinan per produk: `tinggi` (≥ 3 sumber, harga konsisten), `sedang` (2 sumber), `rendah` (nama terkonfirmasi, harga lemah), `umum` (1 sumber, harga umum).

### 1.3 Hasil: 40 produk, 7 kategori, 4 topping

| Kategori | Produk |
|---|---|
| Es Krim | Mixue Ice Cream (King Cone) |
| Sundae | Sundae Original, Boba, Strawberry, Mango, Lucky Chocolate, Oreo, Coffee Boba, Berry Bean, Coffee Cookies, Cookies Sundae Taro, Super Sundae |
| Mi-Shake & Smoothie | Strawberry Mi-Shake, Mocha Mi-Shake, Creamy Mango Boba, Chocolate Cookies Smoothies, Coffee Smoothies, Kiwi Smoothies, Creamy Taro Boba |
| Fruit Tea | Original Jasmine, Lemonade, Lemon Jasmine, Lemon Black Tea, Peach Earl Grey, Peach Jasmine, Grape Lemon, Grape Jelly, Strawberry Peach Jasmine, Passion Fruit Jasmine, Hawaiian |
| Milk Tea (M/L + topping) | Brown Sugar Pearl, Pearl, Supreme Mixed, Coconut Jelly, Oats, Red Bean |
| Ice Cream Tea | Ice Cream Jasmine Tea, Ice Cream Earl Grey Tea |
| Coffee | Americano, Lemon Americano |

Topping: Boba, Coconut Jelly, Red Bean, Oats. Masing-masing Rp2.000, sesuai sumber blog Lhokseumawe. Topping hanya tersedia untuk produk yang datanya mengizinkannya.

**Target 30–40 tercapai (40).** Ada 2 kandidat di `pending`: Punched Fresh Orange dan Matcha Booyah (kolaborasi terbatas).

### 1.4 Sumber

Grab Suzuya Lhokseumawe, explorepublic (Lhokseumawe), steemitkorea (Lhokseumawe), pikiran-rakyat (Lhokseumawe),
menusmixue.com, menumixue.id, themixuemenu.us, mamikos, kumparan, tempo, horego, yummy, hargaalat, orami,
foodierate, mixuemenus, mixuemenuu, menumakan, Mixue US, tempo 2024, Tribun Lombok, kumparan 2026, Shopee Inspirasi, majoo. URL lengkap ada di `MIXUE_KATALOG.sources`.

## 2. Skema data (`kota/data/mixue-katalog.js`)

```
MIXUE_KATALOG = {
  version, updated, currency, priceStatus: 'umum' | 'referensi' | 'gerai', outlet,
  categories: [{ id, name, note }],
  forms: { <form>: { hold: 'hand', act: 'eat' | 'drink', label } },   // cone, sundae, tall, shake
  toppings: [{ id, name, price, src }],
  products: [{ id, name, category, form, price, priceRange|null, sizes: [{id, price}]|null,
               toppings: [toppingId], desc, src: [sourceKey], confidence, art }],
  pending: [{ name, why, src }],
  sources: { key: url },
}
```

- `art` otomatis bernilai `assets/mixue-hd/produk/<id>.webp`. Jika file belum ada, UI menggambar siluet netral sesuai `form` dengan label **"gambar menyusul"**. Siluet ini bukan hasil final.
- `form` menentukan cara Zila memegang produk dan aksi yang diputar (makan atau minum).
- **Memperluas katalog cukup dengan mengedit data.** Menambah produk, kategori, topping, ukuran, atau harga tidak menyentuh `kota/mixue-pesan.js` maupun `kota/mixue.js`. Tes `extensible` membuktikannya: produk yang disuntik langsung tampil di kategorinya.
- Saat harga sudah dicek di gerai, ubah `priceStatus` ke `'gerai'` dan perbarui `price` setiap produk.

## 3. Alur gameplay (R2)

1. **Kasir**: sapaan kasir, lalu katalog terbuka (`#mxShop`). Isinya tab kategori, grid kartu (gambar, nama, deskripsi, harga), dan detail produk (ukuran, topping, jumlah).
2. **Keranjang**: ubah jumlah, hapus item, lihat total. Maksimal 6 item per pesanan.
3. **Bayar virtual**: QRIS dengan QR dekoratif berlabel "contoh untuk game", atau Tunai. Tidak ada transaksi sungguhan.
4. **Nota**: nomor antrean `A-NN` dan rincian pesanan. Waktu siap = min(12 dtk, 3,5 dtk + 1,2 dtk × item).
5. **Dipanggil**: kasir memanggil nomor antrean dan produk muncul di konter pengambilan.
6. **Ambil**: satu item dipegang di tangan Zila. Dua item atau lebih dibawa di nampan kecil (maksimal 3 terlihat, sisanya ditandai badge +N). Saat menghadap atas, nampan tertutup punggung Zila.
7. **Duduk** di meja 2 atau meja 4: Zila pindah ke kursi dan semua item tampil di atas meja.
8. **Makan/minum**: item dihabiskan satu per satu dengan panel aksi berisi gambar produk. Cone dan sundae memakai aksi makan, gelas memakai aksi minum. Setelah semua habis, pesanan selesai.

Panel katalog menghentikan gerakan dan interaksi (`ZLok.panelOpen()` juga mengecek `.zl-modal.on`).
Mode lama `?mixue=p1` tidak berubah (sudah diuji).

## 4. Yang belum final

| Item | Status | Pemilik |
|---|---|---|
| Gambar HD 2D 40 produk | Brief (`CODEX_BRIEF_PRODUK_MIXUE.md`) dan issue #101 sudah dikirim | Codex |
| Pose duduk, makan, dan minum (tangan tanpa produk + anchor `hand`) | Issue #99 | Codex |
| Harga gerai Lhokseumawe | Masih harga umum nasional | Cek langsung oleh owner |

Sampai pose duduk tersedia, Zila memakai sprite berdiri yang ditempatkan di kursi. Produk sudah tampil di meja, dan panel aksi menampilkan gambar produk.

## 5. Uji

`node tools/lokasi/test-mixue-pesan.cjs`: 39/39 lulus di desktop, A05 portrait 360×800, dan A05 landscape 800×360. Bukti tersimpan di `docs/lhokseumawe/p1_2/`.
