# Sprint 3 · Kontrak produksi peta penuh · Batch 1: Kuta, Ubud, Kawah Bromo

Status: **DIBUKA.** Pemilik mengonfirmasi gaya pilot R2, dan issue produksi untuk Codex sudah dibuat (lihat §8). Semua keluaran lewat Draft PR dengan `approved:false`, dan tidak digabung ke main. Konfirmasi gaya bukan persetujuan aset runtime: setiap zona tetap dinilai pemilik sebelum integrasi.

Acuan:
- `STANDAR_VISUAL.md` (standar permanen);
- `TINJAUAN_PILOT.md` §9 (tinjauan R2);
- pratinjau `docs/sprint3/pratinjau/`;
- `GEOMETRI_BEKU.json`.

## 1. Acuan gaya: pilot R2

| Zona | PR | Commit R2 | Master R2 (SHA-256) | Dipakai sebagai |
|---|---|---|---|---|
| Kuta | #277 | `93c6bbe` | `a580ff7b…` | acuan bangunan, furnitur, lampu, paving berbutir, palet senja mauve-merah |
| Ubud | #276 | `3fa3aeb` | `34112760…` | acuan tanah terakota berbutir, air, tembok batu berlumut, padi, pintu air. **Pikselnya tidak dipakai apa adanya** (halo, lihat §4.3) |
| Kawah Bromo | #278 | `b6a64da` | `04247889…` | acuan pasir vulkanik abu-arang berbutir, riak dan jejak, tangga, cahaya fajar dari kiri atas |

**Palet acuan.** Median sampel dari README R2, untuk diturunkan ke seluruh peta:

| Zona | Sampel | Warna |
|---|---|---|
| Kuta | paving mauve | `#C46464` |
| Kuta | bayangan paving | `#BD5F63` |
| Kuta | genteng | `#CB4F46` |
| Kuta | alang-alang | `#FDA75A` |
| Ubud | tanah plaza | `#A15D51` |
| Ubud | tanah teduh | `#9C584E` |
| Ubud | padi | `#9A7B3D` |
| Ubud | air | `#3B5E5A` |
| Kawah | pasir abu-arang | `#684B4A` |
| Kawah | batu pijakan | `#AF7870` |
| Kawah | kanopi fajar | `#FDB585` |

**Bahasa gaya** (STANDAR §3, dengan R2 sebagai contoh nyata):
- kontur hangat cokelat-plum 1–2 px pada objek berdiri;
- bentuk disederhanakan;
- cel shading 2–3 nada;
- satu arah cahaya per peta;
- lantai jalan tenang dalam bentuk, tetapi **berbutir halus** dalam permukaan (§3.2);
- Zila tetap elemen paling kontras.

## 2. Yang dibekukan (tidak boleh berubah)

- **Geometri** (`node tools/dunia/beku-geometri.cjs --cek` harus lolos): ukuran dunia, walk, lajur, prop padat, POI, exit, entry, rute NPC, keramaian, kendaraan dan base oklusi.
- **Sektor:** grid dan offset sektor Sprint 2 (`art/dunia/<zona>/sektor.json`), 1536×1024, overlap 128 px.
- **Identitas lokal:** §5.
- **Tanpa pengecualian:**
  - sprite Zila (63 file);
  - Bedroom V2;
  - gameplay;
  - `assets/`, `dunia/data/` dan kode (tidak disentuh Codex).
- **Master Sprint 2 diarsipkan**, tidak ditimpa: `art/dunia/<zona>/{latar.png, sektor/, oklusi/, raw/, seni.json, sektor.json}` tetap ada sebagai versi sebelumnya.

## 3. Keluaran per zona (satu Draft PR per zona)

Cabang `codex/art/s3-batch1-<zona>` → `claude/p1_4-adegan-oyen`, `approved:false`.

```
art/dunia/<zona>/s3/latar.png             RGB lossless, ukuran dunia penuh, 1 u = 1 px
art/dunia/<zona>/s3/sektor/<cXrY>.png     grid & offset sama dengan Sprint 2, 1536×1024 native
art/dunia/<zona>/s3/sektor.json           grid Sprint 2 + provenance (keluaran generasi, sha256, detail pass)
art/dunia/<zona>/s3/oklusi/<id>.png       SEMUA id oklusi zona, kanvas penuh, piksel = latar baru
art/dunia/<zona>/s3/seni.json             peta {id: base} identik dengan Sprint 2
art/dunia/<zona>/s3/README.md             palet + titik sampel, arah cahaya, keputusan per area, hash
art/dunia/<zona>/s3/SHA256SUMS
art/dunia/<zona>/s3/review/               opsional: frame renderer, contact sheet
```

- `latar.png` harus sama piksel dengan sektor-sektornya, dengan overlap disambung halus.
- Sektor pilot R2 boleh menjadi sektor awal:
  - Kuta `c1r2` dan Kawah `c1r2` dipakai apa adanya;
  - Ubud `c1r1` wajib diperbaiki dulu (§4.3).
  - Sambungan sektor pilot dengan sektor baru di sekitarnya juga wajib halus.

## 4. Aturan produksi

### 4.1 Native, tanpa jalan pintas
- Setiap sektor dilukis pada 1 u = 1 px.
- Tidak boleh upscale, downscale lalu upscale, filter pixelation atau posterize, maupun me-retouch master Sprint 2 dengan filter.
- Gerbang per sektor: energi setelah resample 2× ≤ 0,75 dan tetangga identik < 50%.

### 4.2 Sambungan sektor
- Overlap 128 px disambung halus. Tidak boleh ada garis, lompatan warna, objek terpotong, atau pola terulang di sambungan.
- `sektor.json` mencatat sambungan seperti Sprint 2 (`sambunganSumber`).

### 4.3 Oklusi dan halo
- Base dan tapak beku.
- Piksel oklusi = latar baru. Default: dibangun ulang dengan mask Sprint 2 (`oklusi_ulang.py --latar-baru`).
- Mask boleh dipotong ulang mengikuti siluet baru, dalam batas `oklusi_ulang.py --cek`:
  - bawah objek ±16 px;
  - luas 0,6–1,6×;
  - bbox tumpang ≥ 50%.
- **Tanah di dalam margin mask ikut dilukis ulang.** Jangan menyalin piksel lama di dalam mask.
  - Pelajaran dari Ubud R2: tanah oranye R1 tersisa di sekitar kafe, semak dan lapak.
  - Diperiksa dengan `oklusi_ulang.py --cek ... --latar-baru s3/latar.png --pembanding art/dunia/<zona>/latar.png` (halo terhadap Sprint 2), dan terhadap pilot R2 di sektor pilot.
- Objek besar yang menempel di tepi sektor (misalnya warung Kuta di batas `c1r2`/`c2r2`) dilukis utuh. Tidak boleh setengah gaya lama.

### 4.4 Gaya dan keterbacaan
- STANDAR §3 lengkap.
- Di seluruh area jalan:
  - bidang polos (mikrotekstur < 3) ≤ ~10%;
  - `teksturLantai` mendekati kamar.
- Indikator membantu mata, tetapi **bukan gerbang**. Keputusan gaya tetap milik pemilik.
- Terbaca di HP potret (A05) dan desktop: POI, exit dan pintu jelas; Zila paling kontras; tanpa halo atau potongan kasar.
- Satu arah cahaya per peta, konsisten antarsektor.

### 4.5 Batasan
- Tidak ada objek, POI, jalur atau zona baru.
- Tidak ada engine baru. Workflow Q dan Policy R tetap berlaku.
- Tempat suci hanya terlihat dari jalur publik.
- NPC dan kendaraan **tidak** dilukis ulang di batch ini (roadmap fase N dan K).

## 5. Per zona

### Kuta (`bali-kuta`, 3000×2000, 9 sektor, 9 oklusi)
- **POI:** Senja di Kuta, rak papan selancar, pos penjaga pantai, toko suvenir, kafe pantai, warung.
- **Exit:** Sanur, GWK, Tanah Lot.
- **Palet senja mauve-merah** (keputusan pemilik) untuk seluruh peta. Langit, matahari terbenam, laut, perahu jukung di kejauhan, pasir pantai dan promenade ikut menyesuaikan. Tidak ada lagi oranye Sprint 2.
- Tiga *detail paint pass* Sprint 2 (`sunset-left`, `sunset-right`, `tree-west`) dilukis ulang dalam gaya baru, bukan ditempel dari master lama.
- Paving R2 dipakai di seluruh area berpaving. Pasir pantai berbutir halus. Garis air tenang.
- Oklusi (base): `rak-papan-selancar` 650, `payung` 850, `pos-penjaga-pantai` 569, `toko-suvenir` 1358, `kafe-pantai` 1367, `toko-papan-selancar` 1365, `warung` 1368, `pohon-1` 1060, `pohon-2` 1210.

### Ubud (`bali-ubud`, 2800×2000, 6 sektor, 11 oklusi)
- **POI:** tiga pintu air, pura desa, pandang sawah, pasar seni Ubud, kafe, meja kafe.
- **Exit:** Sanur, Tegallalang, Bedugul.
- Sektor pilot `c1r1` **diperbaiki dulu**: halo di sekitar `kafe`, `lapak-seni-3` dan `pohon-2` dihapus, dengan tanah di margin mask dilukis ulang.
- **Variasi permukaan tanah** (catatan pemilik): plaza R2 terlalu seragam. Tambahkan variasi yang tenang:
  - jalur tapak yang lebih terang;
  - teduh lembut hanya di bawah pohon yang terlihat;
  - daun kamboja gugur;
  - sedikit batu di tepi.
  - Area jalan Zila tetap lapang.
- Termasuk BK-7: komposisi plaza Ubud.
- **Tiga pintu air** (puzzle subak) tetap di posisi beku dan jelas terbaca sebagai pintu air kayu.
- Teras sawah memakai padi R2 yang bervariasi.
- **Pura desa** tetap terlihat dari jalan saja (`pura-desa-dilihat-dari-jalan`, base 660). Tidak ada akses baru, dan ornamen sakral tidak dijadikan dekorasi.
- Oklusi (base): `pura-desa-dilihat-dari-jalan` 660, `pintu-air-1/2/3` 810, `lapak-seni-1/2/3` 1210, `kafe` 1230, `pohon-1` 1090, `pohon-2` 1590, `pohon-3` 1090.

### Kawah Bromo (`bromo-kawah`, 2400×2400, 6 sektor, 3 oklusi)
- **POI:** bibir kawah (di balik pagar), tangga kawah, Pura Luhur Poten (dari jauh), tambatan kuda, warung tenda.
- **Exit:** satu, ke Lautan Pasir.
- Pasir R2 (abu-arang hangat, riak, butiran, jejak kaki dan tapak kuda) di seluruh peta. Ungu hanya untuk bayangan dan latar jauh.
- Cahaya fajar dari kiri atas, konsisten di semua sektor.
- **Bibir kawah** tetap di balik pagar (`kawah-bromo-dilihat-dari-balik-pagar`, base 480). Pagar utuh dan terbaca, dan kaldera hanya sebagai pemandangan.
- **Pura Luhur Poten** hanya dari kejauhan.
- Tangga dan pegangan mengikuti R2. Anak tangga tetap di koridor jalan.
- Oklusi (base): `kawah-bromo-dilihat-dari-balik-pagar` 480, `batu` 1588, `warung-tenda` 2029.

## 6. Tinjauan dan integrasi

1. **Claude, gerbang teknis per zona:**
   - native per sektor;
   - `sektor.json` sama grid;
   - `latar.png` = sektor;
   - `oklusi_ulang.py --cek` dengan `--seni`, `--latar-baru` dan `--pembanding` (halo);
   - `beku-geometri.cjs --cek`;
   - lock Zila.
   - Alat tinjau peta penuh (`tinjau_peta.py`, perluasan `tinjau_pilot.py` ke semua sektor) disiapkan Claude **setelah pemilik mengonfirmasi R2**, sebelum PR pertama ditinjau.
2. **Claude, tinjauan di game** lewat salinan sementara (`ZDunia.pasangSeni`), tanpa menyentuh `assets/`:
   - frame renderer dengan kamera identik Sprint 2 vs S3 di setiap entry, POI dan exit;
   - potret HP dan lanskap;
   - sambungan sektor;
   - halaman pratinjau HP diperbarui per zona.
3. **Pemilik:** keputusan gaya per zona.
4. **Integrasi**, hanya setelah pemilik menyetujui zona:
   - Claude memotong `s3/` ke `assets/dunia/<zona>/` (`potong_zona.py`);
   - menjalankan regresi penuh secara berurutan;
   - mengajukannya sebagai Draft PR integrasi.
   - `approved:true` hanya diubah pemilik.
   - Master Sprint 2 tetap diarsipkan di `art/dunia/<zona>/`.

## 7. Di luar lingkup batch 1

- 26 peta lain (roadmap).
- NPC dan kendaraan.
- Wave 5 dan zona baru.
- Perubahan geometri atau gameplay.
- Revisi Bedroom V2.

## 8. Pembukaan

- Pemilik: **"konfirmasi"** (gaya R2).
- Issue produksi: ditautkan di handoff #275.
- Sektor acuan R2 diambil dari cabang Codex:
  - `git show 93c6bbe:art/dunia/bali-kuta/pilot-s3/sektor/c1r2.png`;
  - `3fa3aeb:art/dunia/bali-ubud/pilot-s3/sektor/c1r1.png`;
  - `b6a64da:art/dunia/bromo-kawah/pilot-s3/sektor/c1r2.png`.
- PR pilot #276–#278 tetap Draft sebagai arsip acuan dan tidak digabung.
