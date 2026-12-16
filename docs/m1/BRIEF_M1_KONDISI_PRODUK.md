# Brief M1 — art kondisi produk Mixue (katalog, tas, meja)

Issue #101 · Sprint 1. Kirim Draft PR ke branch **`claude/s1-m1`**. Workflow Q dan Policy R berlaku. `status: "review"`, `approved: false`, dan approval hanya oleh pemilik.

Tujuan M1 adalah gambar **kondisi isi produk** (penuh, sebagian, hampir, kosong) untuk katalog, tas, dan meja. **Bukan** animasi popup per SKU, karena popup minum dan makan sudah memakai adegan netral Batch P.

## Audit: apa yang sudah ada dan dipakai ulang (jangan dibuat lagi)

| Aset | Asal | Dipakai sebagai |
|---|---|---|
| 40 gambar produk 512 px dan 6 varian L (`assets/mixue-hd/produk/`, `ukuran-l/`) beserta versi 64 px `held/` dan `table/` | P1.2 | **Kondisi `penuh` semua produk.** Kalau produk tidak punya gambar kondisi, game menggambar gambar produk. Jangan menggambar ulang `penuh`. |
| `gelas-netral-opak` kosong (catalog/held/table) | #126 P-E | **Kondisi `kosong` semua minuman sedotan** (21 `tall` dan 7 `shake`), di atas dasar gelas produknya. Tidak perlu gelas kosong per produk. |
| `king-cone` penuh/sebagian/hampir | #126 | Selesai. Cone habis berarti hilang, jadi tidak ada `kosong`. |
| `oreo-sundae` penuh/sebagian/hampir/kosong | #126 | Selesai, dan menjadi **acuan gaya** untuk keluarga sundae. |

Hasil audit visual: semua gelas dan mangkuk Mixue di katalog **bening**, jadi isinya terlihat. Tidak ada produk yang cukup diberi penuh/kosong saja sebagai kemasan opak.

## Yang perlu dibuat

| Keluarga | Produk tanpa kondisi | Tahap yang dibuat | Role |
|---|---|---|---|
| sundae | 10 (`sundae-original`, `boba-sundae`, `strawberry-sundae`, `mango-sundae`, `choco-sundae`, `coffee-boba-sundae`, `berry-bean-sundae`, `cookies-sundae`, `taro-cookies-sundae`, `super-sundae`) | `sebagian`, `hampir`, `kosong` (sisa saus/topping di mangkuk, seperti oreo-sundae) | catalog, held, table |
| shake | 7 | `sebagian`, `hampir` | catalog, held, table |
| tall | 21 | `sebagian`, `hampir` | catalog, held, table |
| tall L | 6 (`brown-sugar-pearl`, `pearl-milk-tea`, `supreme-mixed`, `coconut-jelly-mt`, `oats-mt`, `red-bean-mt`) | `sebagian`, `hampir` untuk gelas L sendiri | catalog, held, table |

Tidak ada tahap `setengah`. Game memakai 4 tahap (`penuh` ≥ 99,9 %, `sebagian` > 35 %, `hampir` > 0 %, `kosong`), sama seperti paket yang sudah lolos. Ini menghemat sekitar 25 % gambar.

Totalnya sekitar 100 gambar catalog 512 px yang digambar. Versi 64 px held/table dibuat dari gambar 512 dengan proses yang **sama** seperti gambar produk penuh, supaya skala dan anchor-nya cocok.

## Aturan gambar

- **Kanvas, skala, dan anchor sama persis** dengan gambar produk di `kota/data/mixue-aset.js`:
  - catalog: 512×512, dasar y 470;
  - held/table: 64×64, `ax`/`ay` dan `bbox` sama.
- Gelas, tutup, sedotan, logo, dan warna gelas **tidak berubah**. Hanya isinya yang turun.
- Isi turun secara alami: es batu tetap terlihat, boba tertinggal di dasar, busa atau whipped cream menipis, dan ada sisa di dinding gelas yang wajar.
- `hampir` = sisa sekitar 15 %, masih jelas terlihat ada isinya.
- **Dilarang:** white-wash, crop kasar, atau gelas dipotong lurus horizontal. Isi harus digambar, bukan dihapus.
- Harus terbaca di 28 px (tas) dan 64 px (meja). Bandingkan berdampingan dengan gambar penuh.
- Jangan menyalin logo Mixue atau maskot Snow King secara persis (sama dengan P1.2).

## File dan manifest (tanpa menimpa)

- File: `assets/item/konsumsi/<id>/<role>/<tahap>.png`, dan `assets/item/konsumsi/<id>@L/...` untuk L.
- Manifest paket: `art/submissions/m1/<paket>/manifest.json`, dengan format `products` yang sama seperti P-E #126:

  ```json
  { "sumber": "Codex PR #…", "status": "review", "approved": false,
    "products": { "brown-sugar-pearl": { "catalog": { "sebagian": { "file": "assets/item/konsumsi/brown-sugar-pearl/catalog/sebagian.png",
        "canvas": [512, 512], "bbox": [x0, y0, x1, y1], "anchor": [256, 470] }, "hampir": { … } }, "held": { … }, "table": { … } },
      "brown-sugar-pearl@L": { … } } }
  ```

- Satu paket = satu folder baru. **Jangan mengubah manifest paket lain** atau `inti/data/item-kondisi.js`. Claude menjalankan `python3 tools/inti/build_kondisi.py` untuk menggabungkan semua paket.
- Builder menolak paket yang menimpa tahap yang sudah ada, kecuali paket itu menyebut produknya di `"revisi"` (pengganti yang sudah direview).
- Tanpa `masters.zip` besar. Master 512 cukup satu PNG per tahap, atau disimpan di lampiran release beserta SHA256 seperti di brief K2.

## Urutan

1. **Paket sampel M1-S** (satu PR): `brown-sugar-pearl` (M dan L), `mocha-shake`, `strawberry-sundae`. Tujuannya membuktikan tiga keluarga dan ukuran L. Review dulu.
2. Setelah sampel lolos, kerjakan per keluarga, satu PR per keluarga:
   1. M1-sundae: 9 sisa;
   2. M1-shake: 6 sisa;
   3. M1-tall: 20 sisa dan 5 L sisa. Boleh dipecah menjadi 2 PR.

## Bukti per PR

- Montase per produk: penuh, sebagian, hampir, (kosong), di 512 px, 64 px, dan 28 px.
- Satu screenshot gameplay: tas dan meja di Mixue.
- `node tools/lokasi/test-m1.cjs`.
- `node tools/lokasi/test-mixue-toko.cjs`.
- `node tools/lokasi/test-mixue-pesan.cjs`.
- Zila lock tetap utuh.

## Yang sudah disiapkan Claude di game

- `kota/toko/aset.js`: kondisi dicari per ukuran.
  - L hanya memakai `<id>@L`. Paket M tidak pernah dipakai untuk gelas L; tanpa gambar L, L tetap memakai stand-in level-canvas.
  - Katalog (`kota/mixue-toko.js`) meneruskan ukuran item.
- `tools/inti/build_kondisi.py`: menggabungkan paket `art/submissions/m1/*/manifest.json` tanpa saling menimpa.
- `tools/lokasi/test-m1.cjs`: 5/5 lolos. Begitu paket masuk dan builder dijalankan, gambarnya langsung tampil di katalog, tas, tangan, dan meja tanpa perubahan kode.
