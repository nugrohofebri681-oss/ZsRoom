# Brief Codex — Kondisi Produk dan Animasi Konsumsi Mixue (P1.3)

Status: **DIKIRIM**. Semua aset bertanda `approved:false` sampai owner menyetujuinya sendiri.
Dasar: art produk PR #103 (commit `c4ed6d4`, 40 produk + 6 varian L, peran `catalog` / `held` / `table`).
Runtime: `kota/toko/aset.js`, `kota/toko/konsumsi.js`, `kota/toko/meja.js` (cabang `claude/mixue-integrasi`).

## 1. Mengapa brief ini ada

Mekanisme konsumsi P1.3 sudah berjalan dengan art yang ada:

- **cone:** dijilat, 4 langkah;
- **sundae:** pakai sendok, 5 langkah;
- **minuman (tall / shake):** lewat sedotan, 5 langkah.

Isi berkurang bertahap, produk bisa ditaruh di meja dan diambil lagi, lalu kemasan kosong dibuang ke tempat sampah.

Kondisi "setengah" dan "kosong" sekarang **digambar sementara oleh kode** dari art penuh, bukan dari art buatan:

- cone: bagian es krim dipotong dari atas;
- cup: bagian di atas garis isi ditutup warna putih susu transparan.

Hasilnya terbaca, tetapi bukan gambar akhir. Brief ini meminta art kondisi yang sebenarnya, dan juga alat makan beranimasi.

**Sprite Zila tidak diubah.** Pose duduk sambil makan atau minum tetap di issue #99 (sampel pose Pink) dan bukan bagian brief ini.

## 2. Art kondisi produk (per produk dan per ukuran)

Untuk setiap `id` (dan setiap varian `L`), gambar dua kondisi di samping kondisi penuh yang sudah ada:

| Kondisi | Arti | cone | sundae | tall / shake |
|---|---|---|---|---|
| `setengah` | sekitar 50% | es krim tinggal separuh, bekas jilatan | es krim dan topping berkurang, sendok tertancap | isi turun ke tengah gelas, boba / jeli masih di dasar |
| `kosong` | habis | tidak perlu (cone ikut dimakan) | cup bening kosong, sisa saus tipis, sendok di dalam | gelas kosong dengan sisa es / tetes, tutup dan sedotan tetap |

- Peran yang dibutuhkan sama dengan produk penuh:
  - `catalog` 512×512, anchor (256, 470);
  - `held` 64×64, anchor genggam **sama persis** dengan file penuhnya;
  - `table` 64×64, anchor (32, 53).
- Anchor dan bbox bawah harus identik dengan kondisi penuh, supaya produk tidak "melompat" saat isinya berubah.
- Path: `assets/mixue-hd/produk/kondisi/<kondisi>/<peran>/<id>.webp`. Untuk varian L: `.../kondisi/<kondisi>/ukuran-l/<peran>/<id>.webp`.
- Manifest: tambahkan `states: { setengah: {...}, kosong: {...} }` pada setiap produk di `assets/mixue-hd/produk/manifest.json`, dengan format yang sama seperti `representations`.
- Runtime akan memakai art kondisi terdekat: level > 0,66 → penuh, 0,66–0,01 → setengah, 0 → kosong. Penurunan per langkah tetap dihaluskan oleh kode. Tidak perlu art 25% / 75%.

**Prioritas jika waktu terbatas:**

1. `kosong` untuk semua cup (sundae, tall, shake), karena kemasan ini terlihat di meja dan dibawa ke tempat sampah;
2. `setengah` untuk peran `table` dan `held`;
3. `setengah` untuk `catalog` (panel makan).

## 3. Alat makan beranimasi (panel konsumsi)

Panel konsumsi menampilkan art `catalog` produk pada 512 px, dengan alat yang bergerak di atasnya. Saat ini alat itu digambar dengan bentuk sederhana dari kode. Yang diminta:

- `sendok`: sendok plastik merah muda, 4 frame (masuk ke cup → menyendok → terangkat penuh → kembali).
- `sedotan`: 4 frame gelembung / isi naik di sedotan; sedotan sendiri tetap milik art produk.
- `jilat`: 4 frame jejak jilatan di permukaan es krim. **Bukan lidah realistis**; cukup lengkung kilap dan sedikit perubahan bentuk.

Format: strip PNG/WebP 4×(256×256) per alat, transparan, anchor tengah bawah. Path: `assets/mixue-hd/produk/alat/<alat>.webp`, plus `alat.json` berisi anchor per frame.

## 4. Batasan

- Jangan mengubah sprite Zila, outfit, atlas jalan, Bedroom V2, latar Mixue R2, maupun art produk penuh yang sudah dikirim.
- Jangan menyalin logo Mixue atau maskot Snow King secara persis.
- Kirim lewat Draft PR ke `claude/mixue-integrasi`. Jangan merge ke main. `approved:false`.

## 5. QA sebelum kirim

1. Montase: setiap produk dalam tiga kondisi berdampingan (penuh / setengah / kosong), pada 512 px dan 28 px.
2. Overlay anchor: kondisi setengah dan kosong ditumpuk di atas kondisi penuh, dan dasar gelas tidak bergeser.
3. `python3 tools/toko/build_aset.py --check` lulus. Skrip build akan diperluas untuk `states` setelah art masuk.
4. `node tools/lokasi/test-mixue-toko.cjs` tetap lulus semua.
