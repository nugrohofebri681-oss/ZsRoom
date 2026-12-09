# Mixue P1.1f: integrasi runtime R2 dan audit teknis

Status: **preview, belum disetujui.** Cabang `claude/mixue-r2-runtime` berisi art PR #98 commit `246f76f`. Draft. `approved:false` tidak diubah. Belum ada merge ke `main` dan GitHub Pages produksi tidak diubah. D'Mentai dan NPC belum dimulai.

## 1. Apa yang dipasang

| Bagian | Isi |
|---|---|
| Latar | `assets/mixue-hd/latar-a2-r2.webp`, dari `konsep-A2-r2.webp` PR #98. Ukuran asli 1536×1024 = ukuran dunia, jadi 1 px = 1 u tanpa skala ulang. WebP q95, 348 KB. |
| Oklusi | 26 layer alfa dari PR #98 dipak menjadi satu atlas `assets/mixue-hd/oklusi-a2-r2.webp` (1024×260, lossless, 223 KB). Data ada di `oklusi-a2-r2.json`. Piksel RGB layer diambil dari latar runtime. Setelah ke-26 layer ditempel ulang ke latar, **0 piksel berubah**. Pembuatnya `tools/lokasi/build_mixue_r2.py`. |
| Kedalaman | Tiap layer punya garis dasar (base). Zila tertutup layer jika kakinya di atas base (`P.y ≤ base`). Ini aturan urutan yang sama dengan seluruh kit ZLok, bukan kotak. `kota/zlok.js` kini menerima `occ: [{base, sprite}]` di samping mode kotak lama. Layer hanya digambar bila menyentuh area Zila. |
| Geometri | A2 apa adanya: walk, bukaan pintu, 23 solid, titik interaksi. Satu perubahan: kotak interaksi **pintu** diperpanjang ke ambang pintu, dari 860–900 menjadi 870–940. Sebabnya, Zila di ambang pintu yang menghadap keluar sebelumnya tidak mendapat "Keluar". |
| Kamera | Area A2 `{126, 40, 1412, 950}`. Tinggi 910 sama dengan P1, sehingga skala portrait tetap k 0,633 dan Snow King masuk kamera. |
| Karakter | Sprite D, ukuran, atlas jalan, dan kecepatan (110 u/s, Shift 165 u/s) tidak berubah. Zila lock: `intact: 63 files`. |
| Alur | Alur P1 tetap: pesan di kasir (menu), nomor antrean, dipanggil, ambil di meja ambil (gelas tampil di konter A2), lalu duduk di T2 atau T4 (selfie pertama, adegan makan). Ada juga Snow King dan pintu (menu perjalanan). |
| NPC | Belum ada art NPC Mixue yang disetujui, jadi titik Rara, Fadil, dan Pasangan **tidak aktif**. Ketiganya hanya diuji jangkauan dan penargetan. Langkah "Ngobrol" disembunyikan dari deck. |
| Pembanding | `?mixue=p1` menampilkan layout P1 (art lama, oklusi kotak). `?lok=lama` menampilkan Mixue sebelum kit. |

File yang berubah: `kota/zlok.js` (+8 baris, mode sprite) dan `kota/mixue.js` (layout R2). Ditambah aset `assets/mixue-hd/*`, tes baru, dan dokumen ini. `index.html`, kamar, outfit, atlas, dan peta lain tidak disentuh.

## 2. Audit gameplay: `node tools/lokasi/test-mixue-r2.cjs` → 37/37 lolos

Semua pengujian memakai game asli dengan rantai `update`/`render` yang sebenarnya.

**Oklusi per piksel**, diukur dengan membandingkan render dengan Zila dan render tanpa Zila:

| Layer | Zila di belakang: piksel Zila yang tampil di bawah bagian opak | Di samping objek (dalam kotak, luar alfa) | Halo | Zila di depan menutupi objek |
|---|---|---|---|---|
| 08 tiang atas, 26 tiang bawah | 0/144, 0/52 | 249/249, 225/225 tampil | 0 | 106/106, 204/204 |
| 09–20 empat meja + 8 kursi | 0 di semua (322–588 px tertutup) | 100% tampil | 0 | 100% |
| 21 Snow King | 0/483 | 378/378 | 0 | 3131/3131 |
| 23, 25 tanaman | 0/297, 0/298 | 100% | 0 | 25: 1314/1314 |
| 01 kasir, 04 etalase, 05 meja ambil, 07 tong, 22 tanaman | tidak ada titik legal di belakangnya | – | – | 100% |
| 02 mesin, 03 freezer, 06 rak gelas | di balik konter (tidak terjangkau) | – | – | – |
| 24 tanaman kiri depan | hanya bersentuhan dari samping (sudut) | – | – | – |

Artinya: tidak ada bentuk kotak (Zila tetap terlihat tepat di sebelah tepi benda) dan tidak ada halo (piksel layer sama dengan lukisan).

**Transisi dinamis.**
- Zila berjalan menyeberangi garis dasar dengan tombol panah yang ditahan, naik lalu turun.
- Ini dilakukan untuk 12 layer: tiang atas dan bawah, empat meja, kursi depan T1, T2, dan T4, Snow King, dan tanaman kanan belakang.
- Setiap frame dicek: berapa piksel Zila yang tampil di dalam alfa layer.
- Hasilnya 0 frame salah urutan dan 0 kedip 1–2 frame. Setiap layer berganti tepat sekali per penyeberangan.

**Jalan keliling seluruh interior.**
- Rute: pintu → tengah → kasir → meja ambil → tong sampah → tanaman kanan belakang → belakang dan depan Snow King → tanaman kanan depan → kursi T4 → belakang T4 → T3 → belakang T3 → tiang antrean → titik Fadil → tanaman kiri belakang → belakang T1 → T1 → belakang T2 → kursi T2 → tanaman kiri depan → pintu.
- Semua tercapai dengan berjalan, tanpa teleport.
- 2.474 frame tercatat dan 20 layer dilewati, dengan 0 frame salah dan 0 kedip.

**Sembilan titik:**

| Titik | Hasil |
|---|---|
| Kasir | Bisa didatangi; tombol menampilkan "Pesan"; menu terbuka dan pesanan tercatat. |
| Meja ambil | "Cek" saat menunggu (ditolak dengan kalimat). "Ambil" setelah dipanggil. Gelas tampil di konter A2 dan Zila membawanya. |
| Meja T2, T4 | Kursi depan bisa dicapai. Dengan pesanan di tangan muncul "Duduk", lalu selfie, adegan makan, dan pesanan selesai. Tanpa pesanan muncul "Lihat" dengan kalimat. |
| Snow King | Bisa dicapai; "Foto" dengan kalimat sendiri. |
| Pintu | "Keluar" → menu perjalanan → kamar (lapisan lokasi mati, kecepatan 110). Masuk lagi: muncul di pintu, bisa berjalan masuk, pesanan direset. |
| Rara, Fadil, Pasangan | Titik berdiri dicapai dengan berjalan dan titiknya tertarget. Tidak aktif karena belum ada art NPC. |

Ketuk-untuk-jalan di A05 portrait berhasil membuka kasir, meja ambil, T2, T4, dan Snow King.

## 3. Audit visual

Lihat `p1_1f/kamar-v2-vs-mixue-r2.jpg` (runtime, keduanya 1:1 piksel dunia) dan `p1_1f/closeup-06-13-23-24.jpg` (2×).

- **Satu keluarga dengan Bedroom V2.**
  - Zila sama persis dan terbaca jelas di atas lantai Mixue.
  - Perspektif, ukuran perabot terhadap Zila, dan arah cahaya cocok.
  - Mixue lebih terang dan garis luarnya lebih tipis daripada kamar. Itu wajar untuk toko yang terang dan tidak mengganggu.
  - Tidak ada alasan visual untuk R3.
- **#06 rak gelas.**
  - Gelas tiga warna terpisah jelas, rak kayu bervolume, tidak ada tepi ganda.
  - Rak tidak bisa didatangi dari belakang (posisinya di balik konter), jadi layer ini hanya menjaga urutan.
- **#13 kursi depan T2.**
  - Saat Zila di belakangnya, kursi menutup tepi badan Zila dengan tepi alfa yang bersih.
  - Saat Zila di depan, kursi tertutup penuh oleh Zila.
- **#23 dan #24 tanaman depan.**
  - Daun menutupi Zila mengikuti bentuk daun, bukan kotak, dan tanpa halo.
  - #24 di sudut kiri hanya bisa disentuh dari samping. Saat dilewati di rute, 21 frame benar.
- Tidak ada sprite yang terpotong, kedipan, atau lompatan kedalaman pada rekaman.

## 4. Perangkat

Semua di bawah ini emulasi Chromium dengan DPR 2 dan UA Android. **Bukan HP fisik.**

- **Desktop 1536×1024:** seluruh ruangan terlihat.
  - Bukti: `p1_1f/desktop-*.jpg` dan video `p1_1f/video/desktop-r2-gameplay.mp4` (112 detik).
- **Samsung A05 portrait 360×800:**
  - k 0,633. Kasir dan meja ambil terlihat bersamaan, baik di kasir maupun di meja ambil. Snow King terlihat saat Zila di dekatnya.
  - FPS headless 60.
  - Bukti: `p1_1f/a05-portrait-*.jpg` (10 pose + ketuk kasir) dan video `p1_1f/video/a05-portrait-r2-gameplay.mp4` (68 detik).
- **A05 landscape 800×360:**
  - Seluruh ruangan terlihat dan tombol A ada di layar.
  - Zila kecil (k 0,352). Itu perilaku landscape kit yang sama dengan P1, bukan hal baru di R2.
  - Bukti: `p1_1f/a05-landscape-*.jpg`.

## 5. Catatan kecil (tidak menghalangi)

1. Mengetuk meja dari jauh membuat Zila berjalan ke titik bebas terdekat di sekitar meja, kadang di sisi belakang. Kursi dan adegan makan tetap berfungsi karena panel makan tidak bergantung pada posisi. Bila ingin, nanti meja bisa diberi titik tujuan ketuk ke kursi depan.
2. Titik NPC tidak aktif sampai art NPC Mixue disetujui.
3. Rekaman desktop juga memuat cuplikan pengukuran (Zila sesaat dipindah oleh tes per layer). Bagian rute keliling ada di tengah video.

## 6. Regresi

Dijalankan pada cabang ini. Semua lolos:

| Tes | Hasil |
|---|---|
| `tools/lokasi/test-mixue-r2.cjs` (baru, R2) | 37/37 |
| `tools/lokasi/test-mixue.cjs` (P1, kini lewat `?mixue=p1`) | 38/38 |
| `tools/bedroom-v2/test-bedroom.cjs` | 131/131 |
| `tools/bedroom-v2/test-interactions.cjs` | 37/37 |
| `tools/bedroom-v2/zila-d-audit.cjs` | 40/40 |
| `tools/bedroom-v2/test-rc1.cjs` (dibandingkan dengan worktree `main`; termasuk perjalanan ke semua tujuan dan kecepatan per peta) | 10/10 |
| `tests/og-room-smoke.cjs`, `tests/og-album.cjs` | lolos |
| `tools/zila-v2/test-android-a05.cjs` | 14/14 |
| `python3 tools/zila-v2/zila_lock.py --check` | utuh, 63 file |

Bromo, Bali, Jogja, Sabang, Sanur S02, D'Mentai, dan kamar tidak berubah.

## 7. Coba di HP

Preview tidak menyentuh `main` atau GitHub Pages produksi. Linknya memakai hash commit, jadi selalu menunjuk versi yang tepat. Link lengkap ada di PR dan di laporan chat.

- Cabang preview: `preview-mixue-r2`, sama dengan kepala `claude/mixue-r2-runtime`.
- Bentuk link: `https://raw.githack.com/nugrohofebri681-oss/ZsRoom/<hash>/index.html`.
- Dari kamar, buka pintu lalu pilih **Mixue**.
- Pembanding: tambahkan `?mixue=p1` (layout P1) atau `?lok=lama` (Mixue lama).

Checklist singkat di HP:
1. Jalan dari pintu ke kasir, lalu pesan.
2. Tunggu nomor dipanggil, lalu ambil di meja ambil.
3. Duduk di T2 atau T4 dan makan.
4. Jalan di belakang setiap meja, kursi, Snow King, dan tanaman. Zila harus tertutup sesuai bentuk benda, tanpa kotak dan tanpa kedip.
5. Foto Snow King, lalu keluar lewat pintu.
6. Putar HP ke landscape, lalu kembali ke portrait.
