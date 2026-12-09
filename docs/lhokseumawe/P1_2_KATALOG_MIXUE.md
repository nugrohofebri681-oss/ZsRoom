# P1.2 — Katalog & Sistem Pemesanan Mixue

Status: **preview, belum final** (aset produk dan pose duduk menunggu Codex; `approved:false`).
Cabang: `claude/mixue-katalog` (di atas `claude/mixue-r2-runtime`). Tanggal: 2026-12-09.

## 1. Riset menu

### 1.1 Upaya sumber primer (cabang Lhokseumawe)

| Sumber | Hasil | Tindakan |
|---|---|---|
| GoFood Mixue Jl. Merdeka Lhokseumawe | Diblokir WAF anti-bot (HTTP 403) | Dilaporkan, **tidak** dibypass |
| GrabFood Mixue Suzuya Lhokseumawe | HTML tidak memuat menu (menu diambil dari API internal) | Hanya nama produk yang tampak di halaman dipakai; API **tidak** dipanggil |

Keputusan owner: **"Sumber sekunder, ditandai"**. Karena itu seluruh harga berstatus
`priceStatus: 'referensi'` (harga referensi nasional), **bukan** harga gerai Lhokseumawe yang terverifikasi.

### 1.2 Aturan pemilihan produk

- Produk masuk `products` hanya jika disebut **≥ 2 sumber independen**, atau disebut halaman Grab Suzuya Lhokseumawe + 1 sumber lain.
- Produk dari satu sumber saja masuk `pending` dan **tidak dijual** di game.
- Bila harga antar sumber berbeda, dipakai angka terbaru yang lebih rendah. Rentangnya disimpan di `priceRange`.
- Tingkat keyakinan per produk: `tinggi` (≥ 3 sumber, harga konsisten), `sedang` (2 sumber), `rendah` (nama terkonfirmasi, harga lemah).

### 1.3 Hasil: 27 produk, 7 kategori, 4 topping

| Kategori | Produk |
|---|---|
| Es Krim | Mixue Ice Cream (King Cone) |
| Sundae | Sundae Original, Boba, Strawberry, Mango, Lucky Chocolate, Oreo, Coffee Boba, Berry Bean |
| Mi-Shake & Smoothie | Strawberry Mi-Shake, Mocha Mi-Shake, Creamy Mango Boba |
| Real Fruit Tea | Lemonade, Lemon Jasmine, Lemon Black Tea, Peach Earl Grey, Passion Fruit Jasmine, Hawaiian |
| Milk Tea (M/L + topping) | Brown Sugar Pearl, Supreme Mixed, Coconut Jelly, Oats, Red Bean |
| Ice Cream Tea | Ice Cream Jasmine Tea, Ice Cream Earl Grey Tea |
| Coffee | Americano, Lemon Americano |

Topping: Boba, Coconut Jelly, Red Bean, Oats. Masing-masing Rp2.000, sesuai sumber blog Lhokseumawe. Topping hanya tersedia untuk produk yang datanya mengizinkannya.

**Di bawah target 30–40.** Tidak ditambah produk karangan. Ada 4 kandidat di `pending`: Super Sundae, Cookie Sundae, Coffee Smoothies with Ice Cream, dan Pearl Milk Tea. Empat produk ini bisa masuk setelah dicek di gerai atau ada sumber kedua. Itu hanya perubahan data.

### 1.4 Sumber

Grab Suzuya Lhokseumawe, explorepublic (Lhokseumawe), steemitkorea (Lhokseumawe), pikiran-rakyat (Lhokseumawe),
menusmixue.com, menumixue.id, themixuemenu.us, mamikos, kumparan, tempo, horego, yummy, hargaalat, orami,
foodierate, mixuemenus, mixuemenuu, menumakan, Mixue US (hanya untuk `pending`). URL lengkap ada di `MIXUE_KATALOG.sources`.

## 2. Skema data (`kota/data/mixue-katalog.js`)

```
MIXUE_KATALOG = {
  version, updated, currency, priceStatus: 'referensi' | 'gerai', outlet,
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
| Gambar HD 2D 27 produk | Brief (`CODEX_BRIEF_PRODUK_MIXUE.md`) dan issue #101 sudah dikirim | Codex |
| Pose duduk, makan, dan minum (tangan tanpa produk + anchor `hand`) | Issue #99 | Codex |
| Harga gerai Lhokseumawe | Masih referensi nasional | Cek langsung oleh owner |
| 3–13 produk tambahan untuk target 30–40 | Hanya jika ada sumber kedua atau dicek di gerai | Owner / riset |

Sampai pose duduk tersedia, Zila memakai sprite berdiri yang ditempatkan di kursi. Produk sudah tampil di meja, dan panel aksi menampilkan gambar produk.

## 5. Uji

`node tools/lokasi/test-mixue-pesan.cjs`: 39/39 lulus di desktop, A05 portrait 360×800, dan A05 landscape 800×360. Bukti tersimpan di `docs/lhokseumawe/p1_2/`.
