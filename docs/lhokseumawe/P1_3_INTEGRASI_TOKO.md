# P1.3 — Integrasi Produk Mixue dan Modul Toko Reusable

Status: **preview, belum final** (`approved:false` sampai review owner). Cabang `claude/mixue-integrasi`, di atas art PR #103 (commit `c4ed6d4`). Tanggal: 2026-12-11.
Persetujuan owner untuk tahap ini adalah *integrasi runtime*, bukan finalisasi dan bukan izin merge ke main. D'Mentai belum dimulai.

## 1. Ringkasan

- **Produk:** 40 produk dan 6 varian L (138 WebP) masuk game. Setiap file dipakai sesuai perannya:
  - `catalog` di UI katalog dan panel makan;
  - `held` di tangan Zila;
  - `table` di meja dan konter ambil.
- **Ukuran:** M/L memengaruhi produk di dunia game. Gelas L lebih tinggi 4 u di tangan dan di meja, dan detail katalog berganti ke gambar L.
- **Membawa:** produk diletakkan di titik genggam tangan **kanan** Zila, diukur per cel animasi dari atlas yang terkunci, untuk 8 outfit × 4 arah × 6 cel. Satu produk = gambar `held`. Dua produk atau lebih = nampan kecil (3 tampak, sisanya ditandai +N).
- **Konsumsi:**
  - cone **dijilat** (4 langkah);
  - sundae pakai **sendok** (5 langkah);
  - minuman lewat **sedotan** (5 langkah).

  Isi berkurang bertahap. Produk bisa ditaruh di meja dan diambil lagi dengan level tetap. Cone yang habis hilang, sedangkan cup yang habis menjadi kemasan kosong di meja. Kemasan kosong dibersihkan dari meja, dibawa, lalu dibuang ke tempat sampah.
- **Modul reusable** ada di `kota/toko/`. Mixue hanya berisi konfigurasi (`kota/mixue-toko.js`) dan alur gameplay (`kota/mixue.js`).

## 2. Arsitektur modul (`kota/toko/`)

| Modul | Isi | API |
|---|---|---|
| `aset.js` — `ZToko.Aset(table)` | tabel aset per produk / ukuran / peran, muat malas, preload, gambar dengan anchor, level isi, statistik muat | `size, meta, file, img, preload, draw(g,id,size,role,x,y,{level,scale,base}), levelCanvas, stats` |
| `katalog.js` — `ZToko.Katalog(cfg)` | katalog, kategori, detail (ukuran, topping, jumlah), keranjang, bayar virtual (QRIS / tunai), nota, nomor antrean | `open({onPaid,onCancel}), close, add, image, byId, catalog` |
| `bawa.js` — `ZToko.Bawa({aset})` | produk / nampan di tangan kanan Zila, sinkron per cel | `actors(items), hand(), last` |
| `meja.js` — `ZToko.Meja({aset,tables})` | 6 tempat per meja, taruh / ambil / kosong / bersihkan | `put, take, items, full, empties, clean, actors, reset` |
| `konsumsi.js` — `ZToko.Konsumsi({aset,forms})` | panel makan / minum dengan alat sesuai `forms[form].tool` | `open(item,{onStep,onPut,onDone}), step, put, close` |
| `toko.css` | gaya katalog dan panel makan, mobile first | — |

Data pendukung:

- `kota/data/mixue-aset.js` dibuat oleh `tools/toko/build_aset.py` dari manifest Codex, dengan sha256 per file (`--check`).
- `kota/data/zila-tangan.js` dibuat oleh `tools/toko/measure_hands.py` (hanya membaca atlas).
- `forms` di `kota/data/mixue-katalog.js` mendapat field `tool`, `steps`, dan `empty`.

**Toko lain** (misalnya D'Mentai nanti) cukup membuat file seperti `kota/mixue-toko.js` berisi data katalognya, tabel asetnya, dan koordinat mejanya. Modulnya tidak perlu diubah.

Perubahan di luar `kota/toko/`:

- `kota/zlok.js` mendapat hook `busy()`, yaitu input menunggu saat Zila bergeser ke / dari kursi. Fungsi `verb(spot)` sekarang menerima spot-nya.
- `kota/mixue-pesan.js/.css` dipindah ke `kota/toko/katalog.js` / `toko.css`. Kelas CSS `mx*` menjadi `tk*`. Nama global `ZMixuePesan` dipertahankan.

## 3. Sinkronisasi tangan

- **Pengukuran:** `tools/toko/measure_hands.py` mencari blob kulit di area tangan setiap cel (192 cel per outfit-set, 8 outfit).
  - down, right, up: diukur langsung.
  - left: tangan kanan berada di balik badan, sehingga titiknya **diperkirakan** dari cermin tampak kanan di cel yang sama (ditandai `how: 'perkiraan: cermin tampak kanan'`).
  - Lembar kontak: `docs/lhokseumawe/p1_3/tangan-<outfit>.png`. Produk di titik genggam: `pegang-<outfit>.png` (titik merah = di depan, biru = di belakang badan).
- **Depan / belakang:**
  - menghadap bawah dan kanan: tangan kanan terlihat, produk digambar di depan Zila;
  - menghadap kiri dan atas: produk digambar di belakang Zila. Hanya bagian yang menyembul yang tampak.
- **Tanpa lag:** produk yang digambar di belakang Zila dirender *sebelum* sprite-nya. Karena itu `bawa.js` memprediksi cel berikutnya dengan aturan ZV2 yang sama (jarak tempuh, restart langkah). Hasil uji: prediksi = cel yang benar-benar digambar pada 100% frame.
- **Ayunan lengan:** produk mengikuti tangan pada cel yang sedang digambar, termasuk ayunan lengan yang ada di atlas yang disetujui. Di tampak samping, ayunan ini cukup lebar (lihat §6).

## 4. Alur gameplay Mixue (R2)

1. **Kasir:** pilih banyak produk (ukuran M/L, topping, jumlah, maks. 6), bayar virtual, dapat nomor antrean `A-nn`. Gambar dunia untuk pesanan langsung di-preload.
2. **Tunggu:** nomor dipanggil, dan produk pertama tampak di konter ambil (gambar `table`). Selama menunggu, tangan Zila kosong.
3. **Ambil:** produk masuk ke tangan (satu produk) atau nampan (lebih dari satu).
4. **Meja (T2 / T4) → "Duduk":** Zila bergeser ke kursi dan produk ditaruh di meja. Lembar meja berisi:
   - *Makan / Minum <produk>* per produk, dengan sisa %;
   - *Bersihkan meja* jika ada kemasan kosong;
   - *Bawa lagi*;
   - *Berdiri*.
5. **Panel makan:** tombol *Jilat / Suap / Sedot* menurunkan isi satu langkah dengan animasi alat. *Taruh di meja* mengembalikan produk dengan level yang sama. *Selesai* tersedia saat habis.
6. **Bersihkan meja:** kemasan kosong pindah ke nampan dan Zila berdiri. Spot **Tempat sampah** (di samping konter ambil, kata kerja *Buang*) hanya muncul jika ada kemasan kosong di tangan.
7. **Pintu:** menolak keluar jika masih ada pesanan atau kemasan di meja / tangan.
8. **Langkah HUD:** pesan → ambil → makan / minum → bersihkan meja dan buang kemasan → foto Snow King.

**Belum ada di P1.3 (butuh art):**

- Pose duduk dan makan / minum Zila: issue #99 (Pink). Saat ini Zila berdiri di posisi kursi menghadap meja.
- Kondisi "setengah / kosong" produk dan alat makan beranimasi: brief `CODEX_BRIEF_KONSUMSI.md`. Sementara itu, level digambar oleh kode dari art penuh:
  - cone: es krim dipotong dari atas;
  - cup: bagian di atas garis isi ditutup putih susu transparan.

## 5. Pengujian

`node tools/lokasi/test-mixue-toko.cjs` (bukti di `docs/lhokseumawe/p1_3/`, hasil `hasil-uji-toko.json`):

| Area | Hasil |
|---|---|
| Aset | 40/40 produk punya art, 46 kombinasi ukuran, 138 file termuat sesuai ukuran tabel. Semua digambar di tangan dan di meja dengan file-nya sendiri. 40 kartu katalog tanpa siluet. Detail L berganti ke art L. |
| Tangan, 8 outfit | Jalan 4 arah, diagonal, berhenti, idle, berbalik, lari. Grip tepat di titik tangan cel yang digambar (selisih 0,0000 u). Prediksi cel = cel tergambar. Urutan depan / belakang benar. Tidak pernah pindah sisi tangan. Tidak ada jitter dalam satu cel (≤ √2 u, pembulatan piksel). |
| Nampan 3 produk | Jalan → duduk (geser ke kursi, produk ke meja) → *Bawa lagi* → berdiri → jalan; tetap di tangan setiap frame. |
| Interaksi | Dialog buka / tutup sambil membawa: produk tetap di tangan. |
| Konsumsi | cone 4 jilatan (habis tanpa sisa), sundae 5 suapan, tall / shake 5 sedotan (cup kosong tinggal di meja). Taruh di tengah jalan mempertahankan level, lalu dilanjutkan dari level itu. |
| Perangkat | Desktop, A05 portrait 360×800, A05 landscape 800×360: alur penuh dengan tombol asli (tap di ponsel). Panel makan dan lembar meja muat di layar, tombol panel makan ≥ 44 px. |
| Performa | lihat tabel di bawah |

Performa saat membawa nampan 6 produk sambil berjalan, dibandingkan jalan yang sama tanpa membawa:

| Perangkat | FPS tanpa | FPS membawa | p95 |
|---|---|---|---|
| Desktop | 60,1 | 60,1 | 16,8 ms |
| A05 portrait (CPU ×4) | 46,1 | 44,1 | 33,4 ms |
| A05 landscape (CPU ×4) | 60,4 | 60,3 | 16,8 ms |

- Selisih membawa vs tidak membawa ≤ 5%. Pada A05 portrait, 46 fps itu sudah angka dasar ruangan R2 di emulasi CPU ×4.
- Gambar dunia untuk satu pesanan berukuran 12 file / 16 KB dan siap dalam 11–64 ms.
- Memuat **seluruh** 138 file (kasus terburuk, misalnya membuka semua kategori katalog): 4,4 MB transfer, ±49,7 MB terdekode (46 gambar katalog 512 px), heap JS 10,3 → 21,7 MB, 117 ms dari server lokal. Katalog memuat kartu secara malas; game hanya memuat gambar dunia untuk yang dipesan.

**Rekaman:** `docs/lhokseumawe/p1_3/video/mixue-p1_3-gameplay.mp4` (1,5 MB; pesan 2 produk → bayar → ambil → jalan ke meja → duduk → jilat cone → minum milk tea L, ditaruh lalu diambil lagi → bersihkan → buang → keluar).

**Regresi** (cabang ini):

| Uji | Hasil | Catatan |
|---|---|---|
| test-mixue-toko (baru) | 29/29 | |
| test-mixue (P1) | 38/38 | |
| test-mixue-r2 | 37/37 | ditambah spot tempat sampah |
| test-mixue-pesan | 42/42 | alur meja / makan baru |
| test-bedroom | 131/131 | |
| zila-d-audit | 40/40 | |
| test-android-a05 | 14/14 | |
| test-interactions | 36/37 | gagal juga di commit dasar `c4ed6d4`: meja belajar membuka "momen" dulu (tergantung tanggal), bukan dari P1.3 |
| test-rc1 | 7/8 | kegagalan lama "kecepatan peta lain" (Jogja / Sabang / Bromo / Bali), sama seperti sebelumnya |
| `zila_lock.py --check` | utuh, 63 file | |
| `build_aset.py --check` | 40 produk, 138 file | |

## 6. Catatan untuk review owner

1. **Ayunan lengan tampak samping.** Atlas berjalan yang disetujui mengayunkan lengan cukup lebar di tampak kiri / kanan: ke belakang di walk0/2, lalu terangkat ke depan di walk1/3 (paling lebar pada outfit hitam dan biru, ±35 u). Produk mengikuti tangan dengan tepat sehingga tidak melayang, tetapi gelas ikut berayun. Bila owner ingin gelas lebih tenang, opsinya adalah set pose "membawa" tambahan dari Codex (lengan kanan ditekuk memegang). Itu berarti **menambah** atlas, jadi menunggu keputusan owner; atlas yang ada tidak disentuh.
2. **Tampak kiri** memakai titik perkiraan (cermin tampak kanan), karena tangan kanan tertutup badan. Produk digambar di belakang badan, sehingga yang tampak hanya bagian yang menyembul.
3. **Level isi** masih stand-in dari kode sampai art kondisi Codex masuk.
