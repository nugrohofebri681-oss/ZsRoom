# Sprint 3 · Tinjauan Batch 1 · peta penuh Kuta, Ubud, Kawah Bromo

PR Codex (Draft, `approved:false`, basis `b0ba8e4`):

| PR | Zona | Commit |
|---|---|---|
| #284 | Kuta | `a9ef3a4` |
| #283 | Ubud | `40f800c` |
| #282 | Kawah | `4b7ae79` |

- Setiap PR hanya menambah `art/dunia/<zona>/s3/`, dan `SHA256SUMS` cocok.
- Cabang diambil lokal hanya untuk ditinjau. Tidak ada yang digabung.

Pratinjau HP: `docs/sprint3/pratinjau/index.html`. Arsip pilot ada di `pilot.html`.

## 1. Cara meninjau

- **Gerbang teknis:** `tools/dunia/tinjau_peta.py` (baru). Isinya:
  - latar RGB seukuran dunia;
  - grid, offset dan overlap sama dengan Sprint 2;
  - setiap sektor native, tanpa pixelation, dan sama piksel dengan crop latar;
  - base oklusi identik dengan Sprint 2, semua id ada, lapisan `atas/` bila ada;
  - `oklusi_ulang --cek --seni --latar-baru --pembanding` (termasuk halo);
  - `potong_zona --cek`, `beku-geometri --cek` dan lock Zila;
  - tepi *detail paint pass* tanpa transisi.
- **Renderer:** `tools/dunia/tinjau-peta.cjs` (baru). Artwork S3 dipotong `potong_zona` ke `docs/sprint3/pratinjau/aset-b1/` (tidak ke `assets/`), lalu dipasang dengan `ZDunia.pasangSeni`.
  - Frame 1536×1024 (1 u = 1 px) diambil di setiap entry, POI dan exit, untuk Sprint 2 dan S3 dengan posisi Zila dan kamera identik: Kuta 12 titik, Ubud 12, Kawah 7.
  - Posisi Zila yang terbaca kembali dari game sama dengan yang diminta, dan kamera S2 sama dengan S3 di semua titik.
- **Sambungan:** semua garis sektor dilihat sebagai strip berkontras 2×. Seluruh master juga dilihat pada 1:1 di area datar (laut, pasir, plaza, lereng).
- **Indikator tekstur:** dicatat sebagai pembantu saja. Tidak ada revisi yang diminta hanya karena angka.

## 2. Gerbang teknis

| | Kuta | Ubud | Kawah |
|---|---|---|---|
| Sektor native (energi 2×) / tetangga identik | 9/9 · 0,40–0,42 / ≤ 1,6% | 6/6 · 0,42–0,45 / ≤ 1,1% | 6/6 · 0,40–0,42 / ≤ 1,6% |
| Grid dan offset = Sprint 2; sektor = crop latar | lulus | lulus | lulus |
| Base oklusi identik; semua id ada | 9 | 11 | 3 |
| `oklusi_ulang --cek` (tapak, base, piksel, halo vs Sprint 2) | lulus | lulus | lulus |
| Halo vs pilot R1 dan R2 | n/a | **bersih** (R2 dulu gagal di 3 mask) | n/a |
| `potong_zona --cek` · geometri beku 29 peta · lock Zila 63 file | lulus | lulus | lulus |
| Tepi *detail paint pass* tanpa transisi | **1** (laut, x 2266) | 0 | 0 |
| Mikrotekstur median / bidang polos (kamar 7,3 / 0%) | 7,6 / 0% | 5,6 / 0% | 8,1 / 2% |

## 3. Temuan per zona

### Kuta (#284): revisi kecil
- **Kuat:**
  - Palet senja mauve-merah menyatu di seluruh peta: langit, laut, pasir, paving dan promenade.
  - Bangunan, furnitur dan lampu sama dengan komposisi Sprint 2.
  - Paving berbutir halus, dan Zila tetap paling kontras.
- **Cacat:**
  - Tambalan `bali-kuta-coast-continuity` (poligon pertama, ditempel di x 730) berakhir tepat di batas gambarnya pada **x 2266, y 52–313**, sehingga tidak ada transisi.
  - Akibatnya ada garis tegak keras di laut. Lompatan warna di garis itu 17, sedangkan di sekitarnya 2,8. Garis cakrawala dan siluet gunung juga terpotong.
  - Terlihat di game dari pos penjaga pantai.
  - Bukti: `pratinjau/b1/bukti-kuta-laut-game.jpg` dan `bukti-kuta-laut-master.jpg`.
- **"Garis persegi samar" di pasir:** sudut persegi tipis berwarna pink adalah penanda POI "Senja di Kuta" dari UI game, yang muncul saat Zila dekat.
  - Penanda itu ada juga di Sprint 2, hanya kontrasnya lebih rendah di atas pasir mauve. Bukan artwork, jadi tidak ada revisi.
  - Bukti: `bukti-kuta-penanda-poi.jpg`.
- Tambalan kedua (pasir tengah, tanpa jejak paving heksagonal) terbaca wajar sebagai pasir lapang. Tidak ada revisi.
- **Revisi yang diminta:**
  - Lukis ulang hanya pita laut dan cakrawala di sekitar x 2266 (kira-kira x 2150–2400, y 40–330), supaya ombak, cakrawala dan gunung bersambung.
  - Sektor dan `latar.png` diperbarui, oklusi di area itu dibangun ulang bila tersentuh (pos penjaga pantai, base 569), dan `tepiPaintPass` harus kosong.

### Ubud (#283): lulus
- Halo R2 hilang. Tanah di margin mask `kafe`, `lapak-seni-3` dan `pohon-2` dilukis ulang, dan hasilnya bersih terhadap Sprint 2, R1 dan R2.
- Variasi tanah sesuai catatan pemilik, dan plaza tetap lapang:
  - jalur tapak lebih terang dari parkir;
  - batu pijakan;
  - daun dan bunga kamboja gugur.
- Tiga pintu air jelas. Pura desa hanya dari jalan. Sawah, air dan tembok berlumut sama keluarga dengan R2.
- Mikrotekstur (5,6) di bawah kamar, tetapi butirannya terlihat dan frame tenang. Tidak ada revisi.

### Kawah Bromo (#282): lulus
- Pasir abu-arang hangat dengan riak, butiran, jejak kaki dan tapak kuda di semua sektor. Cahaya fajar konsisten.
- Blok sambungan Sprint 2 yang terlihat (tebing kanan atas dan kolom asap di atas kaldera) hilang di S3.
- Pagar bibir kawah utuh. Kaldera dan Pura Luhur Poten hanya sebagai pemandangan. Tangga, tambatan kuda dan warung tenda di posisi beku.

## 4. Keselarasan

- Geometri 29 peta utuh.
- Piksel oklusi sama dengan latar baru, dengan base identik.
- Frame S2 dan S3 di 31 titik memakai posisi Zila dan kamera yang sama.
- Zila terbaca di semua frame: potret HP dan lanskap.
- Sprite Zila, Bedroom V2, gameplay, `assets/` dan `dunia/data/` tidak berubah. Master Sprint 2 tetap di `art/dunia/<zona>/`.

## 5. Rekomendasi

- **Ubud** dan **Kawah**: siap dinilai pemilik untuk integrasi. Integrasi dikerjakan Claude lewat Draft PR terpisah, dengan regresi penuh berurutan, setelah pemilik menyetujui.
- **Kuta**: satu perbaikan lokal (laut x 2266), lalu dinilai ulang. Tidak perlu mengulang tahap pilot atau melukis ulang bagian lain.
- **Batch 2**: kontrak disiapkan di `KONTRAK_PRODUKSI_BATCH2.md` dan menunggu konfirmasi pemilik.

## 6. Keputusan pemilik

Pemilik: **"Setujui dan buka Batch 2"**.

- **Ubud** dan **Kawah Bromo** disetujui untuk integrasi ke game. Integrasi dikerjakan Claude lewat Draft PR terpisah dengan regresi penuh berurutan. `approved` di data runtime tetap `false` sampai pemilik mengubahnya sendiri.
- **Kuta** menunggu perbaikan garis laut, lalu dinilai ulang.
- **Batch 2** dibuka.
