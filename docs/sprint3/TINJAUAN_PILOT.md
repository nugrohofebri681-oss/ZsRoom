# Sprint 3 · Tinjauan independen pilot gaya

Status: **approved:false**. Tinjauan Claude atas PR #277 (Kuta), #276 (Ubud) dan #278 (Kawah Bromo). Keputusan gaya ada di tangan pemilik.
Halaman review untuk HP ada di `docs/sprint3/pratinjau/index.html`. Isinya perbandingan sebelum-sesudah dan game yang bisa dimainkan dengan toggle Sprint 2 ↔ Sprint 3.

## 1. Cara meninjau

- Ketiga cabang Codex digabung **lokal saja** di atas `e54f3ae` untuk ditinjau, lalu dilepas lagi. Tidak ada yang di-push dan PR tetap Draft.
- Setiap PR hanya menambah file di `art/dunia/<zona>/pilot-s3/`, dan `SHA256SUMS` di dalamnya cocok.
- Frame diambil dari renderer game sungguhan dengan sprite Zila asli (`tools/dunia/pratinjau-s3.cjs`). Untuk setiap zona, Bedroom V2, Sprint 2 dan Sprint 3 memakai posisi Zila dan kamera yang identik.
  - Lanskap: back-buffer 1 u = 1 px.
  - Potret: tangkapan layar halaman pada viewport HP 412×915, dpr 2.
- Pilot dipasang dengan `ZDunia.pasangSeni` dari `docs/sprint3/pratinjau/aset/<zona>/seni-s3.json`. `assets/` dan `dunia/data/` tidak disentuh.
- Angka indikator hanya membantu mata, **bukan** gerbang kelulusan. Penilaian di bawah terutama berasal dari melihat frame dan detail 2×.

## 2. Gerbang teknis

| | Kuta | Ubud | Kawah |
|---|---|---|---|
| Ukuran 1536×1024 RGB, tanpa transparansi | lulus | lulus | lulus |
| Native, bukan hasil upscale (energi setelah resample 2× ≤ 0,75) | 0,414 | 0,501 | 0,496 |
| Bukan filter pixelation (tetangga identik < 50%) | 1,3% | 4,1% | 9,1% |
| `oklusi_ulang.py --cek` (id, tapak, base beku, piksel = latar baru) | lulus | lulus | lulus |
| `beku-geometri.cjs --cek` | 29 peta utuh | 29 peta utuh | 29 peta utuh |
| Lock Zila | 63 file utuh | 63 file utuh | 63 file utuh |

### Keselarasan dengan geometri dan mask

Overlay geometri beku digambar di atas lukisan baru. Pintu, tepi bangunan, anak tangga, tepi air, jembatan, pintu air, meja dan POI tetap di tempatnya pada ketiga pilot.

Tepi semua mask oklusi juga digambar di atas lukisan baru (gambar `*-oklusi.jpg` di pratinjau):

- **Kuta:** mask Sprint 2 `kafe-pantai`, `toko-papan-selancar` dan `warung` membungkus siluet baru dengan longgar yang sama seperti sebelumnya.
- **Ubud:**
  - `pohon-3` dipotong ulang oleh Codex mengikuti mahkota kelapa baru dan kini pas. Ini memperbaiki catatan di AUDIT_GAYA.
  - Empat mask lain (`kafe`, `lapak-seni-3`, `pintu-air-3`, `pohon-2`) alpha-nya identik dengan Sprint 2.
- **Kawah:** mask `warung-tenda` pas dengan tenda baru.

## 3. Hash PNG sumber dan kesamaan piksel

Codex melaporkan bahwa SHA-256 sektor acuan berbeda dari `masterLamaSha256` di kontrak. **Penyebabnya kesalahan di kontrak (alat `paket_pilot.py`), bukan perubahan master.**

- `masterLamaSha256` diisi hash file **`art/dunia/<zona>/raw/<zona>-<sektor>.png`**, yaitu keluaran generasi mentah.
  - Sprint 2 menyambung sektor dengan overlap 128 px dan menjalankan *detail paint pass* setelah generasi (tercatat di `sektor.json`). Karena itu file raw tidak sama piksel dengan sektor final.
  - Raw dan sektor final berbeda di 63% (Kuta), 100% (Ubud) dan 65% (Kawah) piksel.
- File yang dirujuk kontrak, `art/dunia/<zona>/sektor/<sektor>.png`, identik piksel dengan crop `latar.png` checkpoint `3cfdf06`.
  - Hash-nya: Kuta `7697e460…`, Ubud `35005ac7…`, Kawah `c8b20336…`, persis yang diukur Codex.
- **Perbaikan:**
  - `paket_pilot.py` kini menulis `masterLamaSha256` dari file sektor itu sendiri.
  - Hash raw dicatat terpisah sebagai `sumberGenerasi`.
  - Ketiga `kontrak-pilot.json` sudah diperbarui. Gambar paket tidak berubah.
- Sejak `3cfdf06`, tidak ada perubahan di `art/`, `assets/` maupun `dunia/`. Master Sprint 2 tetap utuh.

Kesamaan piksel terhadap master checkpoint (latar dengan pilot ditempel, dibanding `art/dunia/<zona>/latar.png` di `3cfdf06`):

| | di luar sektor pilot | di dalam sektor | oklusi di luar sektor |
|---|---|---|---|
| Kuta | identik | = PNG pilot | identik dengan master |
| Ubud | identik | = PNG pilot | identik dengan master (alpha `pohon-3` sengaja diubah) |
| Kawah | identik | = PNG pilot | identik dengan master |

Untuk pratinjau, tile webp yang tidak menyentuh sektor pilot ternyata identik byte dengan tile runtime. Karena itu `seni-s3.json` langsung memakai tile runtime tersebut, dan hanya tile yang tersentuh pilot yang disimpan di `docs/sprint3/pratinjau/aset/`.

## 4. Penilaian gaya

Indikator pendukung:

- Mikrotekstur = simpangan baku luma setelah dikurangi blur Gaussian 1,2 px. Diukur per jendela 32 px di seluruh area jalan sektor (`audit_gaya.mikrotekstur`). Porsi polos = jendela dengan nilai < 3, yaitu bidang tanpa butiran.
- Rona = porsi piksel jenuh (S > 0,35, V > 0,25) per rentang hue.

| | Kamar | Kuta S2 → S3 | Ubud S2 → S3 | Kawah S2 → S3 |
|---|---|---|---|---|
| Tekstur lantai (keramaian bentuk) | 12,7 | 19,2 → **11,7** | 33,5 → 27,2 | 20,1 → 22,9 |
| Mikrotekstur, median per jendela | 7,3 | 11,9 → 6,3 | 8,4 → **3,6** | 7,8 → 5,6 |
| Porsi area jalan yang polos | 0% | 0% → 0% | 0% → **40%** | 1% → **46%** |
| Piksel oranye jenuh | 12% | 62% → 17% | 70% → **57%** | 15% → 2% |
| Piksel ungu | 10% | 1% → 1% | 0% → 0% | 0% → **86%** |
| Kontur gelap (garisGelap) | 0,062 | 0,026 → 0,032 | 0,022 → 0,038 | 0,005 → 0,014 |

Temuan penting dari perbandingan detail 2×: **kekayaan Bedroom V2 bukan hanya bentuk dan kontur.** Permukaannya juga punya butiran halus, seperti bintik karpet, serat kayu dan kilau kecil. Tanpa lapisan ini, gaya bergeser menjadi kartun datar. Kawah dan tanah Ubud kehilangan lapisan ini di hampir separuh area jalan. Kuta hanya sedikit lebih bersih dari kamar.

### Kuta (#277): kandidat referensi terkuat

- **Berhasil:**
  - Bangunan paling dekat dengan bahasa visual kamar: kontur cokelat-plum, cel shading genteng dan alang-alang, dengan detail tetap kaya (lampu, botol, bunga, papan selancar).
  - Palet bergeser ke merah-mauve senja yang menyatu dengan kamar.
  - Paving lebih tenang, marka parkir terbaca, dan Zila menonjol.
- **Masalah:**
  - Paving sedikit lebih bersih dari kamar (mikrotekstur 6,3 vs 7,3; tidak ada bidang polos).
  - Batu heksagon besar dan seragam, sehingga ritmenya seperti stempel.
  - Identitas senja oranye Kuta melemah. Suhu warna perlu diputuskan untuk seluruh peta, karena laut dan matahari terbenam masih Sprint 2.
- **Usulan:**
  - Tambahkan butiran halus ringan pada paving dan dinding, serta variasi ukuran batu.
  - Bangunan dipertahankan.
- **Kesimpulan:** layak menjadi acuan setelah revisi kecil pada paving.

### Ubud (#276): perlu revisi tanah dan bayangan

- **Berhasil:**
  - Tembok batu, air, jembatan dan pintu air bergaya dan terbaca.
  - Mask `pohon-3` sudah benar.
- **Masalah:**
  - Tanah polos: 40% area jalan berupa bidang tanpa butiran (lihat koreksi di bawah).
  - Tanah oranye-salmon yang jenuh dan terang menguasai frame.
  - Bayangan kanopi berbentuk puzzle bertepi keras, besar dan berulang. Kontras luma sedikit turun (p90/p10 1,68 → 1,49), tetapi tepi kerasnya membuat bayangan ini elemen paling ramai di layar, sementara pohon sumbernya tidak terlihat.
  - Lempengan batu dan kerikil tersebar di seluruh area jalan.
  - Rumpun padi identik dan berulang.
- **Usulan:**
  - Tanah menjadi cokelat-terakota yang lebih kalem, sedikit condong mauve.
  - Bayangan pohon lebih tipis, lembut dan sedikit, dan hanya dekat pohon yang terlihat.
  - Lempengan batu dikumpulkan di tepi jalur.
  - Rumpun padi divariasikan.

### Kawah Bromo (#278): perlu revisi tekstur dan palet

- **Berhasil:**
  - Tangga, pegangan, tenda dan batu besar terbaca sangat jelas, dengan geometri pas.
  - Zila paling kontras.
- **Masalah:**
  - Terlalu polos: 46% area jalan berupa bidang tanpa butiran, sehingga pasir menjadi bidang rata.
  - 86% piksel bernada ungu-lavender, sehingga pasir vulkanik abu-kehitaman khas Bromo melemah.
  - Cahaya fajar tanpa arah dan bayangan.
- **Usulan:**
  - Pasir abu-arang hangat; ungu hanya untuk bayangan dan langit jauh.
  - Tekstur ilustratif halus: butiran pasir, riak angin, jejak di setapak, kerikil kecil.
  - Cahaya fajar dari satu arah, dengan bayangan lembut di bawah tenda, batu dan tangga.

### Kesimpulan

- Arah dasar (kontur, penyederhanaan bentuk, cel shading, lantai tenang) sudah benar. Tidak ada pilot yang bergeser ke pixelation atau penurunan resolusi.
- Ketiganya **belum siap untuk produksi massal**:
  - Kuta perlu revisi kecil.
  - Ubud dan Kawah perlu revisi palet, bayangan dan tekstur.
- Usulan untuk STANDAR_VISUAL setelah pemilik memutuskan (belum diubah): tambahkan aturan "lapisan butiran halus pada permukaan luas seperti Bedroom V2". Lantai harus tenang dalam *bentuk*, tetapi tidak kosong dalam *permukaan*.

## 5. Pratinjau

`docs/sprint3/pratinjau/index.html`, dibuka lewat raw.githack di commit tinjauan:

- tab per zona;
- tampilan HP potret atau lanskap;
- Kamar / Sprint 2 / Sprint 3 dengan penggeser sebelum-sesudah;
- detail 2×, catatan tinjauan, dan bukti teknis (geometri, oklusi, sambungan);
- game asli dalam mode review, dengan tombol zona dan toggle Sprint 2 ↔ Sprint 3 yang mempertahankan posisi Zila.

Pilot hanya dipasang selama sesi halaman itu.

Pengujian di viewport HP (412×915), lokal dan lewat raw.githack:

- Semua gambar termuat.
- Toggle mempertahankan posisi Zila.
- Ketukan cepat berurutan berakhir di pilihan terakhir. Game mengabaikan `enter` selama layar fade masih tampil, jadi halaman menunggu fade selesai.
- Ubud dan Kawah memuat tile pilot.

Catatan di luar cakupan: di raw.githack, game biasa (tanpa pratinjau) melempar `Tainted canvases may not be exported` dari `vPortraits` saat start. Gambar biner dialihkan ke raw.githubusercontent, jadi lintas origin. Error ini sudah ada sebelumnya, tidak menghalangi perpindahan zona, dan tidak berasal dari pratinjau. Dicatat di sini dan tidak diperbaiki dalam tinjauan ini.

## 6. Tidak berubah

- master Sprint 2;
- sprite Zila (63 file);
- Bedroom V2;
- geometri 29 peta, gameplay, `assets/` dan `dunia/data/`.

Tidak ada produksi massal. Ketiga PR tetap Draft dengan `approved:false`.

## 7. Koreksi pengukuran (setelah keputusan pemilik)

Angka mikrotekstur di versi pertama tinjauan ini diukur pada persegi pilihan tangan, dan itu menyesatkan untuk Ubud. Persegi Ubud kebetulan penuh lempengan batu, sehingga muncul angka 9,4 dan klaim "mikrotekstur terjaga". Klaim itu **salah**.

Pengukuran ulang dipakai sejak versi ini, di `tinjau_pilot.py` dan `hasil.json`:
- dilakukan di seluruh area jalan;
- per jendela 32 px;
- dengan porsi bidang polos.

Hasilnya, tanah Ubud polos di 40% area jalan, hampir sama dengan Kawah (46%). Kuta tidak punya bidang polos.

Penilaian visual tidak berubah, tetapi Ubud kini juga mendapat permintaan butiran halus. Komentar di PR #276 sudah dikoreksi.

## 8. Keputusan pemilik

**"Revisi ketiganya dulu."**

Revisi putaran 2 untuk Kuta, Ubud dan Kawah diminta lewat `KONTRAK_PILOT_GAYA.md` §7 dan komentar di setiap PR. Aturan butiran halus masuk ke `STANDAR_VISUAL.md` §3.2.

Keputusan pemilik berikutnya: **"Mauve diterima."** Suhu warna senja Kuta mauve-merah hangat dari pilot 1 menjadi identitas Kuta. Untuk produksi peta penuh nanti (belum dibuka), laut dan matahari terbenam Kuta menyesuaikan palet ini. Produksi massal tetap belum dimulai.

## 9. Tinjauan putaran 2 (R2)

PR: #277 Kuta `93c6bbe`, #276 Ubud `3fa3aeb`, #278 Kawah `b6a64da`.

- Setiap PR hanya menambah atau mengubah file di `art/dunia/<zona>/pilot-s3/`, dan `SHA256SUMS` cocok.
- Ketiga cabang diambil lokal untuk ditinjau dan tidak digabung. R1 tetap tersedia di riwayat cabang Codex.
- Pratinjau diperbarui: Bedroom V2, Sprint 2, R1 dan R2 dengan kamera identik (potret HP dan lanskap), detail 2× R1/R2, serta game dengan toggle Sprint 2 · R1 · R2.

### Gerbang teknis R2

| | Kuta | Ubud | Kawah |
|---|---|---|---|
| Ukuran, RGB, native (energi 2×) | 0,423 | 0,469 | 0,400 |
| Bukan pixelation (tetangga identik) | 1,3% | 1,2% | 1,6% |
| `oklusi_ulang --cek` (id, tapak, base, piksel = latar baru) | lulus | lulus | lulus |
| **Halo** (baru: `--pembanding`, terhadap Sprint 2 dan R1) | bersih | **gagal: `kafe`, `lapak-seni-3`, `pohon-2`** | bersih |
| `beku-geometri --cek` / lock Zila | 29 peta utuh / 63 file | sama | sama |
| Di luar sektor = master `3cfdf06` | identik | identik | identik |

Piksel di bawah mask oklusi:

- **Kuta:** identik dengan R1 di ketiga mask. R2 hanya mengubah paving, mulai baris sekitar 465, dan sambungannya jatuh tepat di garis trotoar.
- **Ubud:** identik dengan R1 di kelima mask.
- **Kawah:** dilukis ulang penuh. Mask Sprint 2 `warung-tenda` tetap pas.

Hash master R2 cocok dengan README Codex. `masterLamaSha256` di kontrak kini juga cocok dengan hash sumber Sprint 2 yang diukur Codex.

### Cacat Ubud R2: halo

Codex menyalin utuh piksel di dalam mask oklusi dari R1, termasuk tanah oranye R1 di sela antara tepi mask dan objek. Akibatnya muncul petak oranye bersudut di sekitar atap kafe, semak kamboja (`pohon-2`) dan `lapak-seni-3` (bukti: `pratinjau/gambar/bali-ubud-halo-r2.jpg`).

- Gerbang lama tidak menangkap cacat ini, karena piksel oklusi memang sama dengan latar baru. Cacat ini ditemukan secara visual.
- Untuk mencegah terulang, ditambahkan pemeriksaan halo di `oklusi_ulang.py --pembanding`, dan dipasang di `tinjau_pilot.py` (`--putaran-lama` untuk putaran sebelumnya).
- Cara kerjanya: tepi bagian dalam mask dibandingkan per blok 24 px dengan tanah tepat di luar mask, pada seni baru dan lama.
- Diuji pada keenam lukisan (R1 dan R2 × 3 zona):
  - hanya ketiga mask Ubud itu yang ditandai;
  - Kuta, Kawah dan kelapa `pohon-3` (mask ketat) bersih.

### Penilaian visual R2

- **Kuta:** paving kini berbutir mineral halus dengan selingan batu kecil. Tetap tenang (tekstur lantai 12,2), tanpa bidang polos. Bangunan tidak berubah dari R1. **Siap menjadi acuan.**
- **Ubud:**
  - Tanah cokelat-terakota kalem dan berbutir (bidang polos 40% → 0%).
  - Bayangan puzzle hilang, dan kerikil berkumpul di tepi. Frame tenang, dan Zila menonjol.
  - Plaza menjadi sangat seragam. Variasi permukaan tanah ditangani di peta penuh, sesuai catatan pemilik.
  - **Acuan gaya kuat. Pikselnya belum boleh dipakai apa adanya** karena halo.
- **Kawah:**
  - Pasir abu-arang hangat (ungu hilang) dengan riak angin, butiran, jejak kaki dan tapak kuda (bidang polos 46% → 3%).
  - Cahaya fajar dari kiri atas.
  - Tekstur lantai naik ke 26,1 karena riak dan jejak, tetapi secara visual tetap tenang dan jalur terbaca.
  - **Siap menjadi acuan.**

Tidak ada pilot yang bergeser ke kartun datar atau pixelation. Kekayaan permukaan Bedroom V2 (butiran halus) kini ada di ketiganya.

### Kesimpulan R2

R2 layak menjadi standar harmonisasi dunia, **menunggu konfirmasi pemilik**. Kontrak produksi batch 1 (Kuta, Ubud, Kawah) disiapkan di `KONTRAK_PRODUKSI_BATCH1.md`, dan roadmap 29 peta beserta NPC dan kendaraan ada di `ROADMAP_HARMONISASI.md`.

Ketiga PR tetap Draft dengan `approved:false`.

## 10. Keputusan pemilik: gaya R2 dikonfirmasi

Pemilik melihat pratinjau, lalu menjawab **"konfirmasi"**. Gaya R2 menjadi standar harmonisasi dunia, dan batch 1 (Kuta, Ubud, Kawah peta penuh) dibuka. Halo Ubud dan variasi tanah ditangani di peta penuh. Ini bukan persetujuan aset runtime: setiap zona tetap dinilai pemilik sebelum integrasi.
