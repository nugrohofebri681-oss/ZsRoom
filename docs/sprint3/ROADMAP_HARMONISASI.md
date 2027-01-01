# Sprint 3 · Roadmap harmonisasi dunia: 29 peta, lalu NPC dan kendaraan

Status: **batch 1 dalam tinjauan** (PR #282 Kawah, #283 Ubud, #284 Kuta; `TINJAUAN_BATCH1.md`). **Kontrak batch 2 disiapkan** (`KONTRAK_PRODUKSI_BATCH2.md`) dan belum dibuka, menunggu konfirmasi pemilik. Batch 3–5, fase N dan fase K belum dibuka. Setiap batch dibuka hanya setelah keputusan pemilik atas batch sebelumnya. Batch 1 dibuka setelah pemilik mengonfirmasi gaya pilot R2. Semua artwork lewat Draft PR dengan `approved:false`, dan tidak ada merge ke main.

## Prinsip yang berlaku untuk semua fase

- Acuan gaya: Bedroom V2 + sprite Zila (63 file, terkunci) + pilot R2. Standarnya `STANDAR_VISUAL.md`.
- Geometri 29 peta dibekukan (`beku-geometri.cjs --cek`). Gameplay tidak berubah.
- Resolusi native 1 u = 1 px, tanpa filter.
- Identitas lokal dipertahankan, dan tidak semua zona pink:
  - tempat suci hanya dari jalur publik;
  - perempuan Lhokseumawe/Aceh berhijab (fase N).
- Master Sprint 2 diarsipkan di `art/dunia/<zona>/`. Versi baru ada di `art/dunia/<zona>/s3/`. Runtime (`assets/`) hanya diganti saat integrasi, setelah pemilik menyetujui.
- Per zona: satu Draft PR Codex, lalu tinjauan Claude, keputusan pemilik, dan integrasi Claude dengan regresi berurutan.
- Region dikerjakan utuh. Perjalanan antar-peta dalam satu region tidak boleh bolak-balik antara gaya lama dan baru terlalu lama.

## Fase W: peta (29)

| Batch | Region | Peta | Jumlah | Catatan |
|---|---|---|---|---|
| **1** | Bali + Bromo (pilot) | Kuta, Ubud, Kawah Bromo | 3 | `KONTRAK_PRODUKSI_BATCH1.md`. Mengubah sektor pilot R2 menjadi peta penuh. |
| **2** | Bali | Sanur, Tanah Lot, Uluwatu, Pandawa, Tegallalang, Bedugul, GWK* | 7 | `KONTRAK_PRODUKSI_BATCH2.md` (belum dibuka). Bali selesai (9/9). Bedugul membawa BK-6 (oklusi `pohon-3`). Uluwatu dan Tanah Lot: pura hanya dari jalur publik. |
| **3** | Bromo | Lautan Pasir, Savana, Cemoro Lawang*, Penanjakan* | 4 | Bromo selesai (5/5). Pasir dan cahaya fajar mengikuti Kawah R2. |
| **4** | Jogja | Borobudur, Prambanan, Keraton, Kotagede, Merapi, Parangtritis, Malioboro*, Beringharjo* | 8 | Borobudur membawa BK-6 (`pohon-1/2`). Candi dan keraton hanya dari area publik. Malioboro 1800×4300 adalah peta terpanjang. |
| **5** | Sabang | KM0, Kota, Anoi Itam, Balohan, Gua Sarang, Rubiah, Iboih* | 7 | Sabang selesai (7/7). Identitas pantai dan laut Aceh. |
| | | **Total** | **29** | |

\* **Peta Wave 1 tanpa master lossless di `art/dunia/`** (GWK, Cemoro Lawang, Penanjakan, Malioboro, Beringharjo, Iboih). Peta ini hanya punya tile runtime webp. Di awal batchnya, Claude menyiapkan:
- struktur `art/dunia/<zona>/`, yaitu latar acuan komposisi dari tile (lossy, hanya untuk komposisi);
- grid sektor;
- mask oklusi yang diekstrak dari `oklusi.webp` dan data `occ`, dengan base dari `GEOMETRI_BEKU.json`.

Dengan begitu kontrak dan pemeriksaan yang sama bisa dipakai. Langkah ini persiapan data, bukan perubahan geometri.

### Urutan dan gerbang per batch

1. Claude menyiapkan kontrak batch berisi data per zona, POI/exit/oklusi beku, catatan identitas, dan paket frame Sprint 2.
2. Codex melukis zona-zona batch. Beberapa zona boleh paralel, satu PR per zona.
3. Claude meninjau: gerbang teknis, halo, sambungan, geometri, lalu frame di game dan pratinjau HP.
4. Pemilik menilai per zona.
5. Claude mengintegrasikan zona yang disetujui ke `assets/` lewat Draft PR integrasi, dengan regresi penuh berurutan.
6. Batch berikutnya dibuka hanya atas keputusan pemilik.

## Fase N: NPC (BK-1), sesudah fase W selesai atau atas keputusan pemilik

- **Lingkup:** 43 arketipe NPC di `assets/npc/`. Daftar per region:
  - Aceh/Lhokseumawe: 4;
  - Bali: 9;
  - Bromo: 3;
  - Jogja: 9;
  - Sabang: 3;
  - umum: 15 (wisatawan, keluarga, anak, lansia, pedagang, petugas, staf Mixue).
- **Pilot N:** tiga NPC sebelum produksi, misalnya `bali-peselancar`, `aceh-ibu` (berhijab) dan `jogja-abdi-dalem`.
  - Tujuannya mendekatkan proporsi chibi, kontur dan cel shading ke Zila, tanpa mengubah sprite Zila.
  - Atlas, jumlah frame, titik pijak, ukuran tampil dan rute tetap.
- Produksi per region, mengikuti STANDAR §6. Sumber suara dan karakter tetap `docs/ZILA_VOICE.md` / data yang ada.

## Fase K: kendaraan dan hewan, sesudah pilot N

- **Lingkup:** 6 sprite: `andong`, `becak`, `jeep`, `jukung`, `perahu`, `kuda`.
- Pilot satu kendaraan dulu (misalnya `jeep` Bromo), lalu sisanya.
- Jalur, kecepatan, ukuran dan titik pijak (`KENDARAAN`, `KENDARAAN3`, `KENDARAAN4`) beku.

## Yang tidak termasuk

- Wave 5 dan zona baru.
- Perubahan geometri atau gameplay.
- Engine baru.
- Revisi Bedroom V2 atau sprite Zila.
- K2 dan D'Mentai mengikuti gerbang masing-masing.
