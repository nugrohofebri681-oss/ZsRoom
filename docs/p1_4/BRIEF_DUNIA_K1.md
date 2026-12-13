# Brief K1 — keadaan kamar di peta utama (world state)

## Tujuan

Keadaan yang terlihat di popup K1 juga terlihat di kamar, kalau memang relevan. Tujuannya hanya membuat kamar terasa hidup.

Aturan permainannya:
- Tidak ada hukuman: meja berantakan atau kasur belum rapi tidak pernah mengurangi mood, energi, atau target harian.
- Pemain bebas membiarkan keadaan apa adanya.
- Kasur kembali rapi sendiri setiap hari baru (diceritakan Zila merapikannya di pagi hari, di luar layar).
- Tidak ada pengingat yang memaksa.

## Cara kerja (sudah terpasang, tanpa engine baru)

- `inti/kamar-k1.js` membaca `assets/kamar/dunia/manifest.json`.
- Setiap patch adalah potongan kecil artwork Bedroom V2 dalam koordinat piksel `assets/kamar/latar-kamar-bersih.webp` (1536×1024). Koordinat ini sama dengan koordinat dunia.
- Patch digambar tepat di atas latar, di bawah barang di meja (ZTempat), Zila, toples, dan cahaya lampu. Jadi patch ikut gelap/terang bersama kamar.
- Patch hanya dipakai kalau tercantum di manifest. Tanpa entri, tidak ada request dan tidak ada yang digambar. Sekarang manifest masih kosong, jadi kamar tampil persis seperti sebelumnya.
- Gambar dimuat secara lazy, yaitu baru saat keadaannya pertama kali aktif.
- Gate-nya sama dengan adegan:

  | Mode | Patch yang terlihat |
  |---|---|
  | Pemain | Hanya `"approved": true`, yang ditetapkan pemilik |
  | `?seni=review` | Juga patch dengan `status: "review"` |

- Keadaan berubah di cue klip popup, sama seperti state lainnya. Membatalkan sebelum cue tidak mengubah apa pun.
- Diuji di `tools/inti/test-k1.cjs` K12 dengan fixture uji yang tidak pernah di-commit sebagai art.

Format entri manifest:

```json
"overlays": {
  "meja-rapi": { "file": "meja-rapi.webp", "x": 345, "y": 578, "w": 200, "h": 60, "status": "review", "approved": false,
                 "sumber": "Codex PR #…" }
}
```

## Audit keadaan yang sudah ada di engine

| Keadaan | State engine | Sekarang terlihat di dunia? | Perlu art? | Keputusan |
|---|---|---|---|---|
| Lampu tidur nyala/mati | `ZR.state().lamp` | Ya, cahaya prosedural `drawLight` | Tidak | Sudah cukup |
| Toples camilan (stok) | `ZToples.stok()` | Ya, 3 gambar dari #143 | Tidak | Selesai |
| Barang diletakkan di meja belajar, meja teh, dan meja rias | `ZTempat` | Ya, ikon #126 | Tidak | Sudah cukup |
| **Meja belajar rapi / berantakan** | `meja: 'rapi' \| 'berantakan'` | Tidak (latar = meja setengah rapi) | **Ya** | Brief D1 |
| **Surat tertutup / terbuka** | `surat.dibuka{id: waktu}` + `suratBaru()` | Tidak | **Ya** | Brief D2 |
| **Kasur kusut setelah dipakai** | `kasur: 'kusut'` (baru, diset di cue tidur atau rebahan, hilang di hari baru) | Tidak (latar = kasur rapi) | **Ya** | Brief D3 |
| Meja rias setelah skincare/makeup | `M.done` (langkah makeup), `meta.dipakai` | Tidak | Tidak | Perubahannya ada di wajah Zila dan di tas, bukan di meja. Meja rias sudah ramai, jadi perubahan kecil tidak akan terbaca di peta. |
| Jurnal sudah ditulis hari ini | `journal[hari]` | Tidak | Tidak (opsional nanti) | Bisa ikut D1 sebagai detail kecil, tapi tidak wajib |
| Laptop dipakai | Tidak ada state yang menetap | — | Tidak | Layar laptop di latar sudah menyala |
| Kasur kucing / Oyen | Posisi Oyen dinamis | Ya | Tidak | — |

Kesimpulannya, ada **3 kebutuhan aset** (D1–D3), totalnya 5 file WebP kecil. Tidak ada yang menggambar ulang kamar, dan Claude tidak membuat artwork sendiri.

## Aturan umum untuk Codex (D1–D3)

- **Basis:**
  - Potong dari `assets/kamar/latar-kamar-bersih.webp`, tepat di region yang tertulis, dengan skala 1:1.
  - Gaya, garis, warna, cahaya, dan tekstur kayu harus identik dengan Bedroom V2 aktif.
  - Acuan potongan ada di `docs/p1_4/dunia/acuan-*-1x.png`, versi 3× dengan kotak hijau di `acuan-*-3x.jpg`, dan posisi di kamar di `peta-region.jpg`.
- **Ukuran:** WebP RGBA, ukuran persis sesuai region.
  - Piksel yang tidak berubah harus identik dengan latar (alfa 255), atau transparan kalau patch hanya berisi objek.
  - Tidak boleh ada garis tepi atau beda warna di batas patch. Periksa dengan menempelkan patch ke latar, lalu bandingkan di 1× dan 3×.
- **Batasan:**
  - Jangan menyentuh sprite Zila, karena sprite lock tetap berlaku.
  - Jangan mengubah objek lain di luar region.
  - Jangan memasukkan tulisan atau gambar yang terbaca sebagai pesan pribadi (Policy R).
- **Kirim:**
  - File di `assets/kamar/dunia/`.
  - Entri `overlays` di `assets/kamar/dunia/manifest.json` dengan `status: "review"` dan `approved: false`.
  - Bukti di `art/submissions/p1_4/k1-dunia/`: before/after 1× dan 3×, malam dengan lampu nyala, dan malam dengan lampu mati.
  - **Tanpa `masters.zip` besar.** Master PNG cukup satu per file.

### D1 — Meja belajar: rapi dan berantakan

- **Region:** `x 345, y 578, w 200, h 60`, yaitu permukaan meja di antara pot tanaman dan lampu meja, di atas sandaran kursi.
- **`meja-rapi.webp`:**
  - Buku terbuka ditutup dan ditumpuk rapi.
  - Kertas disusun jadi satu tumpukan, dan notes diletakkan sejajar.
  - Laptop, pot kecil, lilin, dan lampu tetap di tempatnya.
- **`meja-berantakan.webp`:**
  - Buku tetap terbuka, ditambah satu buku lagi yang terbuka miring.
  - Ada 2–3 lembar kertas berserakan (boleh satu remasan kecil), pensil, dan penghapus.
  - Kesannya habis belajar, bukan kotor. Jangan ada sampah makanan.
- Latar asli tetap menjadi keadaan netral, yaitu sebelum meja pernah dirapikan atau dipakai belajar hari itu.

### D2 — Surat di meja: tertutup dan terbuka

- **Region:** pilih tempat kosong di dalam region D1, misalnya ujung depan kiri meja. Ukurannya kecil, sekitar 26×18 px dunia.
- Tulis `x, y, w, h` yang dipakai di manifest.
- Patch ini digambar di atas D1, jadi harus transparan di luar kertas atau amplop.
- **`surat-tertutup.webp`:** amplop krem bersegel hati, sama dengan amplop di adegan `baca-surat`. Muncul selama ada surat yang belum dibuka.
- **`surat-terbuka.webp`:** kertas surat terbuka di samping amplop yang sudah dibuka. Muncul pada hari ketika surat dibaca.
- Isi surat tidak boleh terbaca, cukup garis-garis tulisan.

### D3 — Kasur kusut setelah dipakai

- **Region:** `x 255, y 222, w 197, h 215`, dari bantal sampai ujung selimut, tanpa tiang ranjang.
- **`kasur-kusut.webp`:**
  - Selimut tersibak ke satu sisi, bantal sedikit miring, dan sprei berkerut.
  - Boneka beruang dan bantal hati tetap ada, boleh bergeser sedikit.
  - Kesannya habis tidur atau rebahan, tetap cozy.
- Kasur rapi adalah latar asli, jadi tidak perlu file.

## Yang tidak diminta

- Tidak ada overlay meja rias, laptop, atau lampu.
- Tidak ada animasi di peta.
- Tidak ada varian per outfit, karena patch dunia tidak memuat Zila.
