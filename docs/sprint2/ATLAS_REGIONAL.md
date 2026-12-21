# Atlas regional Sprint 2: dunia yang bisa dijelajahi

Sumber brief: issue #170 (perubahan scope). Dokumen ini adalah kontrak teknis dunia regional:
- daftar 28 kawasan;
- konektivitas antarkawasan;
- spesifikasi kanvas, kamera, collision, layer dan anchor;
- NPC, POI, interior, transportasi, aktivitas;
- save/load, performa, QA;
- status per zona.

Kontrak seni per zona untuk Codex ada di `KONTRAK_ZONA_WAVE1.md`. Laporan penutupan Sprint 1 (`docs/sprint1/LAPORAN_PENUTUPAN_SPRINT1.md`) tidak diubah. PR #169 dipakai hanya sebagai referensi.

> Permintaan owner adalah izin untuk merencanakan dan memulai. **Itu bukan persetujuan visual.** Semua zona di bawah ini masih blockout: bentuk dan label pengganti seni, bertanda air "BLOCKOUT · bukan seni final". Sesuai Workflow Q, blockout hanya terlihat di mode review (`?seni=review` / `?seni=sementara`) atau dengan `?dunia=1`. Pemain tetap memakai tujuan perjalanan lama, yang tidak berubah sama sekali.

## 1. Prinsip

- **Mesin tidak diulang.** Setiap zona adalah lokasi `ZLok` (`kota/zlok.js`), yaitu kit yang sama dengan Mixue. Karena itu semua zona otomatis memakai:
  - kontrak jalan kamar (sprite D, 110 u/s, Shift 165);
  - y-sort dan cue kedekatan;
  - dialog ZDialog dan sheet ZUI;
  - kamera potret/landscape.
- **Perluasan mesin yang ditambahkan** (`ZLok.define`):
  - `world: {w,h}`: dunia lebih besar dari layar;
  - `viewH`: tinggi pandang;
  - `tiles`: background dipecah per chunk, dimuat hanya saat terlihat dan dilepas saat keluar;
  - `drawBg`: blockout yang digambar kode.
- **Data zona terpisah dari mesin.** Runner ada di `dunia/dunia.js`. Datanya ada di `dunia/data/atlas.js` (28 kawasan) dan `dunia/data/zona-wave1.js` (geometri wave 1).
- **Terinspirasi tempat nyata, dipadatkan untuk bermain.** Jarak tidak 1:1 dan tidak ada perjalanan panjang yang disimulasikan. Kawasan besar dipecah menjadi zona yang terhubung, ditambah interior.
- **Tempat sakral hanya dari jalur publik.** Tidak ada jual-beli di area ibadah. Ini berlaku untuk Pura Luhur Poten, Tanah Lot, Ulun Danu, Prambanan, Borobudur dan Keraton.
- **Yang lama dipertahankan**:
  - sprite utama, jalan original, lemari, inventory;
  - ZAdegan, Workflow Q, Policy R, `approved:false`;
  - lock 63 file;
  - seni lama yang masih berkualitas.

  Kolom "Yang dipertahankan" di §2 menyebut isinya per zona. Map Jogja, Sabang, Bromo dan Bali yang lama tetap ada sebagai legacy sampai zona penggantinya disetujui owner.
- **Outfit lokasi bukan K2.** `bromo-blue` adalah windbreaker, bukan piyama biru. Produksi travel tidak menunggu K2.
- **Sate dan bakpia tetap di balik gerbang owner** (`ADEGAN.pilihanBaru`).

## 2. Daftar kawasan dan konektivitas

Totalnya 28 kawasan eksplorasi: Bali 9, Jogja dan sekitarnya 7, Sabang 7, Bromo 5. Interior tidak dihitung; saat ini baru ada satu, Pasar Beringharjo. Uji D2 memeriksa jumlah ini dan memastikan setiap tautan menunjuk zona yang ada.

### Bali (9 kawasan, hub: `bali-gwk`)

| Zona | Inspirasi nyata | Jenis | Gelombang | Tahap | Isi | Yang dipertahankan | Terhubung ke |
|---|---|---|---|---|---|---|---|
| `bali-gwk` | Taman Budaya Garuda Wisnu Kencana | baru | 1 | blockout | gerbang & parkir; Street Theatre (toko, tari Barong/Legong); lorong tebing kapur; Lotus Pond; Plaza Garuda; Plaza Wisnu & patung GWK; Indraloka Garden | — | `bali-uluwatu`, `bali-pandawa`, `bali-kuta` |
| `bali-uluwatu` | tebing & area pertunjukan Kecak (publik) | bangun-ulang | 2 | blockout | jalur tebing; titik pandang senja; amfiteater Kecak (penonton) | spot-uluwatu-aside.webp (momen senja, dipertahankan) | `bali-gwk`, `bali-pandawa` |
| `bali-pandawa` | jalan tebing kapur & patung Pandawa, Desa Kutuh | baru | 2 | blockout | jalan tebing kapur; pantai; kayak (opsional) | — | `bali-gwk`, `bali-uluwatu` |
| `bali-sanur` | promenade pantai Sanur | bangun-ulang | 2 | blockout | promenade; pantai pagi; layangan; sunrise | S02 Sanur di (0,0) + S03 perluasan selatan (#206/#234), geometri dijiplak dari lukisan, layangan | `bali-gwk`, `bali-kuta`, `bali-ubud` |
| `bali-kuta` | promenade & pantai Kuta | baru | 3 | blockout | promenade pantai; deretan toko; senja | — | `bali-gwk`, `bali-sanur`, `bali-tanah-lot` |
| `bali-tanah-lot` | titik pandang pantai publik | baru | 4 | blockout | jalur pandang publik; suara pasang; senja | — | `bali-kuta` |
| `bali-ubud` | pasar seni, desa, sungai | bangun-ulang | 3 | blockout | pasar seni; jalan desa; sungai & puzzle pintu air; kafe | puzzle tiga pintu air, ubud-aside | `bali-sanur`, `bali-tegallalang`, `bali-bedugul` |
| `bali-tegallalang` | sawah terasering | baru | 3 | blockout | jalan pematang; titik foto | — | `bali-ubud` |
| `bali-bedugul` | tepi Danau Beratan (Ulun Danu, publik) | baru | 4 | blockout | tepi danau; taman; titik foto | — | `bali-ubud` |

### Jogja & sekitarnya (7 kawasan, hub: `jogja-malioboro`)

| Zona | Inspirasi nyata | Jenis | Gelombang | Tahap | Isi | Yang dipertahankan | Terhubung ke |
|---|---|---|---|---|---|---|---|
| `jogja-malioboro` | Jl. Malioboro: Tugu → Titik Nol, Pasar Beringharjo, Benteng Vredeburg (luar) | bangun-ulang | 1 | blockout | trotoar & toko; Teras Malioboro; andong & becak; pintu Pasar Beringharjo; Benteng Vredeburg (luar); Titik Nol; angkringan | angkringan Bu Sari + tiga menu, #167 bakpia (gerbang owner) | `jogja-beringharjo`, `jogja-keraton`, `jogja-kotagede` |
| `jogja-beringharjo` (interior) | interior pasar: batik, jamu, jajanan | baru | 1 | blockout | lorong batik; jamu; jajanan & bakpia | — | `jogja-malioboro` |
| `jogja-keraton` | halaman & jalur sejarah publik | baru | 2 | blockout | alun-alun; halaman publik; Taman Sari | — | `jogja-malioboro`, `jogja-kotagede` |
| `jogja-prambanan` | taman & pandangan candi | baru | 2 | blockout | taman; titik pandang candi | — | `jogja-malioboro`, `jogja-merapi` |
| `jogja-merapi` | rute jeep & pandangan gunung | baru | 3 | blockout | rute jeep; titik pandang | — | `jogja-prambanan` |
| `jogja-parangtritis` | pantai & senja | baru | 4 | blockout | pantai; senja | — | `jogja-keraton` |
| `jogja-kotagede` | gang heritage & kerajinan perak | baru | 3 | blockout | gang heritage; toko kerajinan | — | `jogja-malioboro`, `jogja-keraton` |
| `jogja-borobudur` (opsional) | Magelang, Jawa Tengah - BUKAN di DIY; jalur taman publik | baru | 4 | blockout | taman; pandangan candi | — | `jogja-malioboro` |

### Sabang · Pulau Weh (7 kawasan, hub: `sabang-iboih`)

| Zona | Inspirasi nyata | Jenis | Gelombang | Tahap | Isi | Yang dipertahankan | Terhubung ke |
|---|---|---|---|---|---|---|---|
| `sabang-balohan` | pelabuhan kedatangan | baru | 3 | blockout | dermaga kapal cepat; transportasi | — | `sabang-kota`, `sabang-iboih` |
| `sabang-kota` | tepi laut, toko, kuliner | baru | 3 | blockout | tepi laut; toko; kuliner | — | `sabang-balohan`, `sabang-anoi-itam`, `sabang-iboih` |
| `sabang-iboih` | Desa Wisata Iboih: pantai, kedai, homestay, dermaga ke Rubiah | bangun-ulang | 1 | blockout | pantai; deretan kedai; homestay di lereng; sewa snorkel; dermaga ke Rubiah | T1 #153/#164/#165/#168 (kedai & main air), map Sabang lama tetap legacy | `sabang-rubiah`, `sabang-km0`, `sabang-kota` |
| `sabang-rubiah` | pulau kecil ±350 m dari Iboih, snorkeling | baru | 2 | blockout | dermaga; pantai; snorkeling aman (opsional) | — | `sabang-iboih` |
| `sabang-km0` | Tugu Kilometer Nol Indonesia | baru | 2 | blockout | tugu; suvenir; sertifikat (opsional) | — | `sabang-iboih` |
| `sabang-anoi-itam` | pasir hitam & benteng (pandangan publik) | baru | 4 | blockout | pantai pasir hitam; benteng | — | `sabang-kota`, `sabang-gua-sarang` |
| `sabang-gua-sarang` | titik pandang tebing publik | baru | 4 | blockout | titik pandang | — | `sabang-anoi-itam` |

### Bromo–Tengger (5 kawasan, hub: `bromo-cemoro-lawang`)

| Zona | Inspirasi nyata | Jenis | Gelombang | Tahap | Isi | Yang dipertahankan | Terhubung ke |
|---|---|---|---|---|---|---|---|
| `bromo-cemoro-lawang` | desa basis di bibir kaldera: homestay, warung, jeep | bangun-ulang | 1 | blockout | jalan desa; homestay; warung teh; pangkalan jeep; pandangan kaldera | lemari jaket Bromo (maroon/cocoa/windbreaker biru), kedai Bu Rini | `bromo-penanjakan`, `bromo-lautan-pasir` |
| `bromo-penanjakan` | titik pandang sunrise ±2.700 mdpl | bangun-ulang | 1 | blockout | parkir jeep; tangga; dek pandang sunrise; warung teh; titik foto | panggung sunrise & foto sunrise photo-<set>-1/2 (dipertahankan) | `bromo-cemoro-lawang` |
| `bromo-lautan-pasir` | Pasir Berbisik, pandangan publik Pura Luhur Poten | bangun-ulang | 2 | blockout | pemberhentian jeep; jelajah pasir; hati di pasir | mini-game hati di pasir | `bromo-cemoro-lawang`, `bromo-kawah`, `bromo-savana` |
| `bromo-kawah` | jalur publik (fiksi aman, tanpa akses terlarang) | baru | 4 | blockout | jalur aman; titik pandang | — | `bromo-lautan-pasir` |
| `bromo-savana` | bukit hijau | baru | 3 | blockout | bukit hijau; piknik; foto | — | `bromo-lautan-pasir` |

**Cara masuk ke zona:**
- Dari kamar, buka menu perjalanan lalu pilih **Atlas perjalanan (pratinjau)**. Atlas menampilkan wilayah, lalu kawasan. Hub wilayah ditandai sebagai pilihan utama.
- Di dalam zona, tombol perjalanan membuka atlas wilayah itu.

**Antarzona:** perpindahan memakai titik keluar dan transportasi:
- jalan kaki, motor, andong, jeep, perahu;
- `masuk` untuk interior.

**Zona yang masih berstatus riset:**
- Di atlas, zona itu tampil redup dengan tanda "○ riset".
- Titik keluar menuju zona itu dijawab Zila dengan "nanti yaa.. jalannya lagi disiapin", dan Zila tidak berpindah.

## 3. Spesifikasi teknis zona

### 3.1 Kanvas dan kamera
- Satuan dunia sama dengan kamar (1536×1024). Zila setinggi kira-kira **95 u** (terukur di Bedroom V2) dan berjalan 110 u/s.
- Ukuran dunia wave 1:

  | Zona | Ukuran (u) |
  |---|---|
  | GWK | 3400×3200 (v2) |
  | Malioboro | 1800×4300 |
  | Beringharjo | 1600×1200 |
  | Iboih | 3200×2000 |
  | Cemoro Lawang | 2800×1800 |
  | Penanjakan | 2000×2400 |

- **Kunci format (v2):** landscape/desktop memakai jendela 1536×1024 yang sama dengan kamar (k identik). Kamera hanya menggulir mengikuti Zila dan berhenti di tepi dunia. Portrait memakai tinggi pandang 870 u seperti kamar. Tabel k terukur ada di `KONTRAK_ZONA_WAVE1.md` §0.1. Dijaga uji F1/F2 `tools/dunia/test-dunia-format.cjs`.

### 3.2 Collision
- **`walk`** adalah gabungan persegi lantai yang boleh diinjak. Di luar `walk` dianggap terblokir.
- **`solids`** adalah blok di dalam lantai: air kolam, pagar, dinding.
- **Jejak prop** (`x,y,w,h`) juga solid, kecuali prop bertanda `tembus`.
- Pemeriksaan memakai kotak kaki yang sama dengan kamar: ±15 horizontal, +3/−14 vertikal.
- Seni HD tidak boleh menggeser garis-garis ini. Kalau seni membutuhkan geometri lain, Claude mengubah datanya dan uji D3 dijalankan ulang.

### 3.3 Layer dan oklusi

| Layer | Isi | Aturan |
|---|---|---|
| `latar.png` | satu lukisan utuh seukuran dunia (1 u = 1 px): lantai, bangunan, pohon, monumen, latar jauh | tanpa karakter. Dipotong otomatis ke tile 1024 WebP yang dimuat lazy |
| `oklusi/<id>.png` | piksel benda yang bisa dilewati Zila di belakangnya, disalin dari `latar.png` | y-sort per `base` (garis kaki) dari `seni.json`. Format Mixue R2. `potong_zona.py --cek` menolak piksel yang dilukis ulang |
| `atas/<id>.png` | kanopi, kabel, dahan | opsional; selalu di atas semua aktor |

### 3.4 Anchor dan skala
- Pintu: 70 u tinggi pada blockout. Pintu final kira-kira 1,3× tinggi Zila, yaitu sekitar 125 u. Konter 45–55 u, meja ≈40 u, bangku ≈28 u.
- Kios: lebar konter 220–340 u.
- Monumen besar (GWK, Garuda) digambar terpotong layar. Patung GWK tidak digambar 1:1; ilusi skala dibuat lewat perspektif dan latar.
- Spot interaksi adalah persegi di depan prop. Probe kedekatan diambil 52 u di depan dada Zila, aturan yang sama dengan `room.js`.

### 3.5 NPC
- Setiap NPC punya rute titik bolak-balik dengan jeda di setiap titik.
- NPC berhenti 4 detik saat diajak bicara.
- Baris NPC ditulis dalam format "Nama: teks", sedangkan baris Zila mengikuti Policy R.
- Uji D3 memeriksa bahwa setiap titik rute berada di lantai. Uji D8 memeriksa bahwa NPC bergerak dan berhenti saat diajak bicara.

### 3.6 POI, aktivitas, interior, transportasi
- **POI** (spot):
  - menjawab dengan baris pendek bersuara Zila;
  - diingat setelah dikunjungi;
  - dihitung di HUD "langkah hari ini", kecuali POI `opsional`.
- **Aktivitas berseni** (popup ZAdegan) dipasang di POI lewat `act`. Contohnya kedai Iboih untuk T1 #153/#164/#165/#168 dan warung teh untuk B1 `bromo-teh-manis`.
- **Pemindahan aktivitas lama:** aktivitas di map lama tetap hidup di sana. Aktivitas baru dipindah ke zona hanya setelah zona itu disetujui owner, supaya tidak ada dua versi yang aktif sekaligus.
- **Interior** adalah zona tersendiri dengan `interior:true` dan `induk`. Contohnya `jogja-beringharjo`: pintu di trotoar timur Malioboro, dan keluarnya cukup berjalan ke pintu.
- **Transportasi:**
  - `via`: jalan, motor, andong, jeep, perahu, atau masuk;
  - perpindahan ditandai layar transisi singkat bertuliskan nama tujuan;
  - kendaraan di jalan adalah prop. Rute andong yang bisa dinaiki masuk wave 2.

### 3.7 Save/load
- Disimpan di `localStorage` dengan kunci `zila-dunia-v1`: `{visited, poi, last}`.
- Seperti peta lain, `currentMap` tidak disimpan: reload selalu dimulai di kamar dan progres tetap ada (uji D6).
- Save lama dan inventory tidak tersentuh.

### 3.8 Performa
- Lazy load: tile dimuat hanya bila terlihat ±64 u, lalu dilepas saat keluar zona.
- Tidak ada preload besar. Script zona hanya berisi data, sekitar 30 KB.
- Pengukuran A05 kelas 4× CPU (uji D9, GWK sambil berjalan): median 16,7 ms, p95 ≤ 33,4 ms (dua kali ukur).
- Ulangi pengukuran ini setelah seni HD masuk. Batasnya median < 34 ms.

## 4. Status per zona (gelombang 1–4)

| Zona | Riset | Blockout | Seni HD | Playable | QA | Owner |
|---|---|---|---|---|---|---|
| `bali-gwk` (flagship) | ✔ | ✔ bisa dijelajah | final Wave 1 terpasang | seni review | ✔ D3–D10 | belum |
| `jogja-malioboro` | ✔ | ✔ | final Wave 1 terpasang | seni review | ✔ | belum |
| `jogja-beringharjo` (interior) | ✔ | ✔ | final Wave 1 terpasang | seni review | ✔ | belum |
| `sabang-iboih` | ✔ | ✔ | final Wave 1 terpasang | seni review | ✔ | belum |
| `bromo-penanjakan` | ✔ | ✔ | final Wave 1 terpasang | seni review | ✔ | belum |
| `bromo-cemoro-lawang` (persiapan) | ✔ | ✔ | final Wave 1 terpasang | seni review | ✔ | belum |
| **Gelombang 2** (`KONTRAK_ZONA_WAVE2.md`) | | | | | | |
| `bali-sanur` | ✔ | ✔ | S02 + S03 (#234) terpasang 1536×1920; S02 byte-identik | seni review | ✔ D3/D6, N1–N3 | belum |
| `bali-uluwatu` | ✔ | ✔ | #233/#236 final terpasang (ghosting diperbaiki) | seni review | ✔ | belum |
| `bali-pandawa` | ✔ | ✔ | #231/#235 final terpasang (petak pasir diperbaiki) | seni review | ✔ | belum |
| `jogja-keraton` | ✔ | ✔ | #230 revisi terpasang; walk dijiplak ulang dari kanstin | seni review | ✔ | belum |
| `jogja-prambanan` | ✔ | ✔ | #232 revisi terpasang; walk dijiplak ulang dari kanstin | seni review | ✔ | belum |
| `sabang-rubiah` | ✔ | ✔ | #228/#238 final terpasang | seni review | ✔ | belum |
| `sabang-km0` | ✔ | ✔ | #227/#237 final terpasang | seni review | ✔ | belum |
| `bromo-lautan-pasir` | ✔ | ✔ | #229 revisi terpasang (pasir dilukis ulang, ketajaman 4,6) | seni review | ✔ | belum |
| **Gelombang 3** (`KONTRAK_ZONA_WAVE3.md`, prioritas konektivitas) | | | | | | |
| `bali-ubud` | ✔ | ✔ bisa dijelajah | #251 final terpasang; jembatan & pematang dijiplak; pintu air = puzzle subak legacy (D12) | seni review | ✔ D3/D6/D9b/D11/D12, N1–N3 | belum |
| `bali-kuta` | ✔ | ✔ | #253 final terpasang; footprint toko & rak selancar dari lukisan | seni review | ✔ | belum |
| `jogja-kotagede` | ✔ | ✔ | #256 final terpasang; gang dijiplak tangan; pengrajin perak (#249) pose kerja | seni review | ✔ | belum |
| `bromo-savana` | ✔ | ✔ | #250 final terpasang | seni review | ✔ | belum |
| `jogja-merapi` | ✔ | ✔ | #254 final terpasang; jalur jeep dijiplak, lava gelap bukan lantai | seni review | ✔ | belum |
| `sabang-balohan` | ✔ | ✔ | #252 final terpasang; dermaga & lajur perahu dari lukisan | seni review | ✔ | belum |
| `sabang-kota` | ✔ | ✔ | #255 final terpasang; tepi laut & deretan toko dari lukisan | seni review | ✔ | belum |
| `bali-tegallalang` | ✔ | ✔ | #257 final terpasang; pematang & tangga dijiplak; petani Bali (#248) pose kerja | seni review | ✔ | belum |
| **Gelombang 4** (`KONTRAK_ZONA_WAVE4.md`, gelombang renovasi regional terakhir Sprint 2) | | | | | | |
| `bali-tanah-lot` | ✔ | ✔ bisa dijelajah | #265 final terpasang; tapak kios & lorong selatan dari lukisan; kios kelapa; tangga parkir | seni review | ✔ D3/D6/D11/D13, N1–N3 | belum |
| `bali-bedugul` | ✔ | ✔ | #266 final terpasang; tapak kios stroberi, pasar buah & jagung; pura dilihat dari taman publik | seni review | ✔ | belum |
| `bromo-kawah` | ✔ | ✔ | #268 final terpasang; koridor tangga sampai kaki tangga y≈1900; plaza, POI & tambatan kuda diselaraskan | seni review | ✔ D5 | belum |
| `sabang-anoi-itam` | ✔ | ✔ | #270 final terpasang; walkable mengikuti garis pasir hitam kering; exit barat/timur dipindah ke jalan yang dilukis | seni review | ✔ | belum |
| `jogja-parangtritis` | ✔ | ✔ | #269 final terpasang; tapak warung, gazebo, Pos SAR; batas pasir kering y 1410 | seni review | ✔ | belum |
| `sabang-gua-sarang` | ✔ | ✔ | #267 final terpasang; pagar dek, batas tangga publik, akses exit barat | seni review | ✔ | belum |
| `jogja-borobudur` (opsional) | ✔ | ✔ | #271 final terpasang; tapak museum, kios, pohon; titik museum di depan pintu; lorong suvenir dari plaza; pagar konservasi y 865–940 | seni review | ✔ | belum |

**Ringkasan akhir Sprint 2:** 28 kawasan eksplorasi + interior Beringharjo = 29 peta, semuanya punya seni HD final terpasang dalam mode `?seni=review`, semuanya `approved:false`. Tidak ada peta yang disetujui owner dan tidak ada yang diuji di ponsel fisik.

Sejak Wave 4 tidak ada lagi exit atau tautan atlas yang menjawab "nanti" (`test-dunia` D13).

Sebuah zona dihitung sebagai kawasan regional baru setelah mencapai tahap `playable` dengan seni HD. Popup saja tidak membuat sebuah zona dihitung.

## 5. Pipeline per zona (#170)

1. **Papan referensi nyata:** sumber publik, dicantumkan di §7.
2. **Tata letak regional yang terhubung:** blockout dan peta di `docs/sprint2/bukti/peta-<zona>.png`.
3. **Blockout yang bisa dijalani:** exit, NPC, POI, collision; uji D3.
4. **Satu vertical slice HD penuh.** GWK adalah flagship. Codex menggambar mengikuti kontrak; Claude mengintegrasikan tile dan prop, lalu mengulang D3 dan D9.
5. **Review owner.**
6. **Produksi batch** untuk zona berikutnya, setelah satu zona memenuhi standar.

## 6. QA

`node tools/dunia/test-dunia.cjs` menjalankan 15 cek dan menyimpan bukti di `docs/sprint2/bukti/`:

| Cek | Isi |
|---|---|
| D1 | gerbang pemain |
| D2 | atlas 28 kawasan dan tautan |
| D3 | jangkauan flood fill per zona: semua POI, exit, entry dan rute NPC |
| D4 | kamar → atlas → GWK → jalan dengan keyboard → berhenti di kolam → parkir → atlas → pulang |
| D5 | pintu pasar dan jalan keluar; jeep pulang-pergi; zona riset |
| D6 | semua POI menjawab; save; reload |
| D7 | tombol perjalanan di dalam zona |
| D8 | NPC |
| D9 | performa 4× CPU dan potret |
| D10 | tanpa error |

`node tools/dunia/peta-blockout.cjs` menggambar ulang peta rencana per zona.

## 7. Sumber riset (gelombang 1)

**GWK**
- Wikipedia, *Garuda Wisnu Kencana Cultural Park*: zona Street Theatre, Lotus Pond, Plaza Garuda, Plaza Wisnu, Indraloka Garden; patung sekitar 121 m.
- The Jakarta Post, *Six things to do at Garuda Wisnu Kencana*: lorong tebing kapur dan Lotus Pond.

**Malioboro**
- Wikipedia, *Jalan Malioboro*: dari Tugu ke Titik Nol.
- detik.com, artikel Titik Nol Kilometer Jogja: Monumen Serangan Umum 1 Maret.
- Pasar Beringharjo berada di sisi timur, dan Benteng Vredeburg sekitar 100 m dari pasar.

**Iboih**
- rri.co.id (Sabang), wisata Iboih: perahu ke Rubiah sekitar 350 m, glass-bottom boat.
- indonesia.travel, *Desa Wisata Iboih*: homestay dan bungalow di lereng, snorkeling.

**Bromo**
- saltinourhair.com, *Visit Bromo tour*: jeep sekitar pukul 03.00, Penanjakan ramai.
- theworldtravelguy.com, *Mount Bromo*: Cemoro Lawang sebagai desa basis di bibir kaldera.
- journeyera.com, *Mount Bromo sunrise*: Penanjakan sekitar 2.700 mdpl, titik pandang alternatif.

Semua penjelasan di atas adalah ringkasan; kalimat sumber tidak disalin. Tidak ada foto sumber yang dimasukkan ke repo. Papan referensi gambar adalah tugas Codex, dengan tautan saja (§ kontrak).
