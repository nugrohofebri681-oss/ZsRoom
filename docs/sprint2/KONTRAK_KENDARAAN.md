# Kontrak kendaraan: Wave 2 (lajur produksi dibuka)

Kontrak ini menjawab handoff Codex di #202 (perahu), #203 (becak), #204 (jeep) dan #205 (andong). Codex meminta ukuran sel atlas, pivot, tinggi dan lebar dalam u, posisi pengemudi/penumpang, frame dan rute.

Lajur ini membuka backlog kendaraan dari `STANDAR_LIVING_WORLD.md` §4. Prinsipnya:

- **Tidak ada sistem baru dan tidak ada simulator mengemudi.**
- Kendaraan adalah **aktor terpisah** yang memakai renderer NPC yang sudah ada (`ZNpc` di `dunia/dunia.js`): rute, y-sort, culling, atlas dimuat saat masuk zona dan dilepas saat keluar.
- Zila naik kendaraan hanya lewat **node travel yang sudah ada**, yaitu exit dengan `via` (`andong`, `jeep`, `perahu`, `motor`).

## 1. Daftar dan urutan

| # | Kendaraan (rupa) | Zona | Perilaku | Pangkalan / rute |
|---|---|---|---|---|
| 1 | `becak` (+ tukang becak) | Malioboro, Keraton | Melintas pelan di jalur jalan; berhenti di pangkalan, tukang becak duduk menunggu | Malioboro: lajur timur jalan; Keraton: tepi alun-alun |
| 2 | `andong` (kuda + kereta + kusir) | Malioboro, Keraton | Melintas pelan; parkir di pangkalan dengan kuda idle (kepala, ekor) | Keraton: prop "Pangkalan andong" (spot `andong`); Malioboro: dekat entry `selatan` |
| 3 | `jeep` (jeep 4×4 + sopir) | Cemoro Lawang, Lautan Pasir, Penanjakan (parkir) | Datang dan berangkat berkala; parkir berjajar | Lautan Pasir: prop Jeep (250,2150) dan (700,2200), spot `jeep`; Cemoro: entry `jeep` |
| 4 | `perahu` (perahu kayu Sabang) | Iboih, Rubiah | Bergoyang di dermaga; sesekali berangkat ke luar layar dan kembali | Rubiah: ujung dermaga (1900–2040, 300–720); Iboih: entry `dermaga` |
| 4b | `jukung` (jukung Bali bercadik) | Sanur, Pandawa | Diam di pasir atau bergoyang di air dangkal | Sanur: jukung darat sudah dilukis di S02 (prop y-sort, foot 940), jadi tidak ada aktor jukung di Sanur; Pandawa: (2580, 640) |
| 5 (opsional) | `kuda` (kuda tunggang Tengger) | Lautan Pasir | Berjalan bersama `bromo-penyewa-kuda`; idle di spot `kuda` | Lautan Pasir: spot `kuda` (1100,1700) |

Urutan produksi: becak → andong → jeep → perahu + jukung → kuda.

Setiap kendaraan adalah PR sendiri. Kendaraan yang selesai langsung dipasang tanpa menunggu yang lain.

## 2. Format atlas: sama dengan NPC v1.1, sel lebih besar

Formatnya `npc.json` (lihat `KONTRAK_NPC.md` §2). Renderer membaca `frame`, `pivotKaki` dan `pixelPerUnit` per rupa, jadi sel besar tidak perlu kode baru.

Ukuran ditetapkan lewat **tinggi titik tertinggi** dalam unit dunia (Zila 95 u ≈ 155 cm, jadi 1 m ≈ 61 u). Lebar sprite mengikuti rasio master Codex di tampak 3/4.

| Kendaraan | Tinggi target | Lebar sprite (dari rasio master #202–#205) | Sel `frame` | `pivotKaki` | Lebar sementara di PR | Koreksi |
|---|---|---|---|---|---|---|
| becak | **103 u** (atap ≈ 1,7 m) | ≈ 140 u → 362 px | 512 × 384 | (256, 368) | 185 u | ×0,76 |
| andong | **145 u** (atap ≈ 2,4 m) | ≈ 211 u → 546 px | 768 × 448 | (384, 432) | 318 u | ×0,66 |
| jeep | **122 u** (rak atap ≈ 2,0 m) | ≈ 187 u → 485 px | 768 × 384 | (384, 368) | 250 u | ×0,75 |
| perahu Sabang | **125 u** (kanopi ≈ 2,0 m dari garis air) | ≈ 250 u → 647 px | 768 × 384 | (384, 368) | 310 u | ×0,81 |
| jukung (baru) | ≈ 70 u (tiang/haluan) | ≈ 300 u dengan cadik | 896 × 320 | (448, 296) | — | — |
| kuda (opsional) | 105 u (kepala) | ≈ 140 u | 512 × 384 | (256, 368) | — | — |

Kalau ukuran sementara di PR dipakai, becak setinggi 136 u, atau 1,43× Zila. Untuk becak dengan pengayuh duduk, perbandingan nyata dengan orang 155 cm sekitar 1,1×. Tinggi target di atas adalah kontraknya. Claude memeriksa ulang di kamera gameplay A05 setelah atlas masuk.

**Arah.** Keempat master adalah tampak 3/4 **menghadap kiri**. Itu menjadi baris `left`.

- `right`: becak, andong dan perahu **boleh dicerminkan** dari `left`, asal ornamen tidak memuat teks. Jeep dilukis sendiri karena setir di kanan.
- `down` (menghadap kamera) dan `up` (membelakangi) dilukis baru. Jalan Malioboro membujur utara–selatan, jadi becak dan andong membutuhkan keduanya.
- Perahu hanya butuh `left` dan `right` (mendekat/menjauh dermaga dengan sedikit miring). Baris `down`/`up` boleh salinan `left` sampai ada rute vertikal.

**Anchor dan titik naik.** Zila tidak digambar duduk di kendaraan. Naik tetap fade travel lewat exit yang sudah ada. Yang dibutuhkan hanya posisi parkir kendaraan (pivot) di sebelah exit. Jaraknya ≥ 60 u dari exit dan ≥ 90 u dari entry, sesuai aturan N2:

| Zona | Exit (`via`) | Parkir aktor (pivot, u) | Hadap |
|---|---|---|---|
| `jogja-keraton` | `malioboro` (andong) [1450,140,300,60] | (2100, 230) di paving lukisan final | `left` |
| `jogja-keraton` | pangkalan andong, prop [2550,230,420,80] | (2640, 345) dan (2890, 345), di depan kotak pangkalan; spot `andong` turun ke y 400 | `left` |
| `jogja-malioboro` | `keraton` (andong) [1300,4100,180,120] | (1200, 3960) plaza timur Titik Nol, bebas dari pot dan pagar Tugu | `left` (pose `parkir` hanya ada untuk kiri) |
| `bromo-lautan-pasir` | `cemoro` (jeep) [1050,2260,300,90] | (1900, 2300); (1500, 2300) terlalu dekat exit `savana` | `left` |
| `bromo-cemoro-lawang` | `pasir` (jeep) [1710,420,110,120] | (1920, 520) | `left` |
| `sabang-rubiah` | `iboih` (perahu) [1900,300,140,40] | (1760, 330) di air sisi barat dermaga | `right` |
| `sabang-iboih` | `rubiah` (perahu) [1500,180,140,70] | (1340, 215) di air sisi barat dermaga | `right` |

Jeep parkir dan andong pangkalan yang **sudah dilukis** di master Wave 1 tetap bagian latar. Aktor kendaraan adalah yang datang, berangkat atau melintas.

**Kecepatan dan cadence** (gerak dikunci ke jarak):

| Kendaraan | Kecepatan rute | `langkahU` (u per frame jalan) | Keterangan |
|---|---|---|---|
| becak | 45 u/s | 24 | roda Ø ≈ 0,6 m, 4 frame per putaran; kaki pengayuh ikut siklus |
| andong | 55 u/s | 25 | siklus langkah kuda 4 frame ≈ 1,6 m; roda ikut |
| jeep | 90 u/s | 30 | roda Ø ≈ 0,8 m; getar bodi idle 2 frame |
| perahu | 40 u/s | — | goyang idle 2 frame (±2 px); jalan = idle dipercepat |

Aturan atlas:

- **Skala 2,5895 px/u**, sama dengan Zila dan NPC. Tidak boleh diskala sendiri, dan figur tidak boleh dikecilkan supaya muat sel.
  - Kalau sel kurang, perbesar sel dan tulis ukurannya di `npc.json`.
  - Sisakan minimal 8 px di tepi atas dan di kiri-kanan.
- **Pivot** di titik kontak tengah dengan tanah (antara roda/kaki), atau garis air untuk perahu. Pivot ini dipakai untuk y-sort.
- **Grid sama dengan NPC v1.1:** baris 0–3 = arah bawah, kiri, kanan, atas.
  - Kolom 0–1: idle 2 frame. Isinya napas kuda, mesin jeep bergetar halus, atau goyang perahu.
  - Kolom 2–5: jalan 4 frame. Roda berputar atau kuda melangkah.
  - Gerak dikunci ke jarak seperti NPC. Untuk roda, tulis `langkahU` di `npc.json` (keliling roda dalam u ÷ 4), karena pengukur langkah kaki otomatis tidak berlaku untuk roda.
  - Baris 4+ untuk pose:
    - `parkir`: pengemudi duduk menunggu; kuda andong menunduk atau mengibas ekor;
    - `naik`: opsional, kendaraan berhenti dengan pengemudi menoleh.
- Pengemudi atau kusir adalah **bagian atlas kendaraan**. Wajah bukan orang nyata, pakaian sesuai daerah: kusir Jogja berblangkon, sopir jeep Tengger memakai kupluk dan sarung, tukang perahu Sabang memakai topi.
- Perahu: air **tetap di lukisan latar**. Atlas hanya berisi lambung dan badan di atas garis air, tanpa pantulan. Goyangan memakai frame idle; offset gelombang dikerjakan runtime.
- Debu jeep dan jejak roda adalah efek runtime, bukan dilukis.
- Gaya mengikuti NPC Wave 1 / Mixue R2: chibi HD painterly, garis bersih, tanpa logo merek, tanpa plat nomor asli.

## 3. Perilaku di game (Claude)

Data kendaraan masuk tabel yang sudah ada:

- `ZDUNIA_RUPA`: rupa kendaraan;
- `npcs` / `ZDUNIA_KERAMAIAN`: rute dan titik parkir.

Perilaku:

- **Tidak solid bagi Zila** dan tidak menghalangi spot. Rute tidak berhenti di exit, entry atau spot; ini diuji `test-dunia-npc` N2.
- **Jalur kendaraan** adalah walk rect yang sudah ada.
  - Becak dan andong lewat jalan.
  - Jeep lewat pasir dan parkir.
  - Perahu dan jukung berada di air. Zona punya field data `lajur: [[x,y,w,h],...]` (jalan atau air) yang hanya dibaca `test-dunia-npc`: titik dan rute aktor `kendaraan:true` boleh di `walk` **atau** `lajur`. Terpasang di Malioboro (jalan), Iboih, Rubiah (air).
  - Rute kendaraan memakai grup keramaian `{ rute: [[x,y],...], rupa, kecepatan, jeda }`: bolak-balik di rute tetap (satu baris di `keramaian()` `dunia/dunia.js`).
- **Naik kendaraan** tetap lewat exit `via`:

  | Exit | Kendaraan |
  |---|---|
  | Keraton `malioboro` | andong |
  | Lautan Pasir `cemoro` | jeep |
  | Rubiah `iboih` | perahu |

  Kendaraan parkir diletakkan di dekat exit itu supaya terlihat seperti yang dinaiki. Transisi tetap fade travel yang sudah ada.
- **Performa:** kendaraan dihitung dalam anggaran atlas zona. Maksimal 2 atlas kendaraan per zona, dan uji A05 4× CPU tetap < 34 ms median.

## 4. Paket PR Codex

- Satu kendaraan per PR, Draft, base `claude/p1_4-adegan-oyen`.
- Isi PR:
  - `art/kendaraan/<rupa>/atlas.png` (lossless);
  - `npc.json`;
  - lembar kontak 4 arah;
  - perbandingan skala dengan Zila 95 u (`docs/sprint2/kontrak/zila-95u.png`) dan dengan satu NPC dewasa.
- Claude memasang dengan `pasang_npc.py`. Validator memeriksa pivot dan tepi sel, `test-dunia-npc` dijalankan, lalu kendaraan diletakkan di zona.
- `approved:false` sampai owner menyetujui. Tanpa merge ke main. Sprite lock Zila 63 file utuh.

## 5. Status integrasi (Wave 2)

Keenam atlas (#216–#226) terpasang lewat `pasang_npc.py` dengan `approved:false`. Data di `dunia/data/npc-wave2.js` (blok `KENDARAAN`).

| Zona | Kendaraan |
|---|---|
| Malioboro | becak melintas utara–selatan x 700 (45 u/s), andong x 900 (55 u/s); parkir andong (1200,3960), becak (450,3900) |
| Keraton | tiga andong parkir (2100,230), (2640,345), (2890,345); becak (450,1100) — di paving lukisan final #230 |
| Cemoro Lawang | jeep parkir (1920,520) |
| Lautan Pasir | jeep parkir (1900,2300); jeep melintas (1700,2120)↔(3300,1100), 90 u/s, jeda 4 s; kuda (1000,1690) |
| Iboih / Rubiah | perahu di air (1340,215) / (1760,330) |
| Pandawa | jukung (2580,640) |

Skala yang dipakai (tinggi u): becak 103, andong 145, jeep 122, perahu 125, jukung 70, kuda 105. Diperiksa pada kamera gameplay terhadap Zila 95 u.
