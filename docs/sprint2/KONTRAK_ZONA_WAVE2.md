# Kontrak produksi zona: gelombang 2

Kontrak seni dan produksi untuk Sprint 2 "Wave 2 Regional Expansion" (roadmap #170). Delapan zona baru:

| Wilayah | Zona | Ukuran dunia (u = px) | Sektor 1536×1024 |
|---|---|---|---|
| Bali | `bali-sanur` | 1536×1920 = S02 (y 0–1024) + S03 (#234) | 1 (S02) + 1 (S03) |
| Bali | `bali-uluwatu` | 3000×2600 | 3×3 = 9 |
| Bali | `bali-pandawa` | 2800×3000 | 2×4 = 8 |
| Jogja | `jogja-keraton` (Keraton–Taman Sari) | 3200×3000 | 3×4 = 12 |
| Jogja | `jogja-prambanan` | 3400×3000 | 3×4 = 12 |
| Sabang | `sabang-rubiah` (Pulau Rubiah) | 2800×2000 | 2×3 = 6 |
| Sabang | `sabang-km0` (Kilometer Nol) | 2600×2200 | 2×3 = 6 |
| Bromo | `bromo-lautan-pasir` (Lautan Pasir / Pasir Berbisik) | 3600×2400 | 3×3 = 9 |

Semua zona sudah **blockout yang bisa dimainkan** di `?seni=review`:

- jalan, solid, prop, spot, exit dan entry dari data game;
- NPC bernama dan keramaian sudah ada;
- terhubung ke zona Wave 1 lewat node travel yang sudah ada.

Seni Codex menggantikan blockout tanpa mengubah geometri.

## Paket kontrak per zona

Sama seperti Wave 1 (`KONTRAK_ZONA_WAVE1.md` bagian "Paket kontrak"):

- `docs/sprint2/kontrak/<zona>.json`: dibuat oleh `node tools/dunia/kontrak-zona.cjs`. Field `gelombang: 2`.
- `docs/sprint2/kontrak/<zona>-zila-1u1px.png`: frame game 1 u = 1 px dengan Zila di entry.
- `docs/sprint2/bukti/peta-<zona>.png`: denah seluruh zona (`node tools/dunia/peta-blockout.cjs <zona,...>`).
- `docs/sprint2/bukti/zona-<zona>.png`: screenshot mode review.

Kalau dokumen ini dan JSON berbeda, **JSON yang berlaku**.

## 0. Aturan bersama

Semua aturan `KONTRAK_ZONA_WAVE1.md` §0 tetap berlaku tanpa perubahan:

- kunci format dan kamera (§0.1);
- skala prop terhadap Zila 95 u (§0.2);
- lukisan utuh + oklusi yang disalin dari latar (§0.3);
- gaya, cahaya dan referensi (§0.4);
- paket PR (§0.6);
- outfit lokasi (§0.7).

Dua perubahan untuk Wave 2:

1. **Tidak ada persetujuan sampel gaya per zona.** Hasil final Wave 1 adalah referensi gaya yang sudah diterima: GWK final, Malioboro final, Iboih final, ditambah Bedroom V2 dan Mixue R2. Codex langsung melukis master. §0.5 langkah 1–3 diganti oleh standar sektor di §0.8.
2. **Metode lukis wajib: per sektor resolusi tinggi dengan overlap** (§0.8).

Gerbang tetap:

- `approved:false` sampai owner menyetujui;
- Draft PR ke `claude/p1_4-adegan-oyen`, tanpa merge ke main;
- sprite lock Zila 63 file utuh;
- master PNG lossless di `arsip/master-seni`;
- Workflow Q dan Policy R.

### 0.8 Standar seni: lukisan per sektor dengan overlap

Tujuannya: setiap bagian zona setajam Bedroom V2 dan Mixue R2, tetapi zona tetap terlihat sebagai **satu lukisan utuh**.

1. **Rencana komposisi utuh dulu.** Satu sketsa komposisi seluruh zona (boleh skala kecil) untuk menetapkan cahaya, arah bayangan, palet dan horizon.
   - Sketsa ini hanya **rencana**.
   - **Dilarang memperbesar (upscale) gambar kecil menjadi master besar.**
2. **Grid sektor.** Sektor 1536×1024 px pada 1 u = 1 px, dengan **overlap minimal 128 px** ke setiap tetangga. Jumlah sektor per zona ada di tabel atas.
   - Koordinat sektor (kolom c, baris r): x0 = c·1408, y0 = r·896.
   - Sektor terakhir di kanan/bawah dirapatkan ke tepi dunia.
3. **Setiap sektor dilukis pada resolusi penuh**, langsung pada 1 u = 1 px atau lebih (2× lalu diturunkan). Detail dilukis, bukan hasil interpolasi.
4. **Sambungan tidak terlihat.**
   - Overlap dipakai untuk mencampur sektor: cahaya, garis horizon, pasir/rumput/batu dan bayangan menyambung.
   - Tidak boleh ada garis lurus, lompatan warna atau tekstur terpotong di batas sektor.
   - Hasil akhir dirakit menjadi satu `latar.png` seukuran dunia.
5. **Pembanding mutu:** Bedroom V2, Mixue R2, GWK final, Malioboro final, Iboih final. Benda dekat jalan (konter, bangku, gapura, perahu) minimal sedetail konter Mixue R2.
6. **Validasi oleh Claude** (bukan hanya ukuran file):
   - `potong_zona.py --cek`;
   - metrik ketajaman per sektor dengan alat yang sama seperti review Wave 1;
   - potongan kamera gameplay A05 portrait dan landscape tepat di setiap sambungan sektor dan di setiap POI;
   - Zila 95 u ditempel di setiap spot.

   Sektor yang buram, sambungan yang terlihat, atau tanda upscale dikembalikan dengan koordinat.
7. **Isi PR** sama dengan §0.6. Tambahkan juga:
   - `sektor/` berisi sektor mentah, PNG lossless, nama `c<kolom>r<baris>.png`;
   - `sektor.json` berisi koordinat dan overlap tiap sektor.

### 0.9 Tempat sakral dan budaya

Berlaku untuk Uluwatu, Pandawa, Keraton, Prambanan dan Pura Luhur Poten:

- Pura Uluwatu, Pura Luhur Poten dan halaman dalam Keraton hanya **dilihat dari jalur publik**. Area ibadah tidak bisa dimasuki: solid atau di luar `walk`.
- Tidak ada jual-beli di area ibadah. Kios selalu di luar gerbang.
- Pakaian NPC sopan: pengunjung pura memakai sarung dan selendang. Perempuan Aceh di Sabang memakai hijab.
- Kecak, gamelan dan Ramayana adalah pertunjukan untuk umum. Tidak ada adegan ritual.
- Tidak ada logo merek, papan nama asli atau wajah orang nyata.

## 1. `bali-sanur`: pesisir sunrise (revisi #206: geometri mengikuti S02)

Revisi ini menggantikan blockout 3200×2000. Blockout lama menaruh S02 di (840,300) dengan susunan promenade yang tidak cocok dengan lukisan. Sekarang **lukisan S02 menjadi kebenaran**: geometri dijiplak dari lukisan, bukan lukisan yang dipaksa mengikuti blockout.

- **Tahap A (terpasang, review):** zona = layar S02 utuh, **1536×1024**, S02 di (0,0), tidak dilukis ulang.
  - Seni dikemas `tools/dunia/sanur_s02_paket.py`: latar = `sanur-full-clean.png`; 9 prop y-sort menjadi oklusi (piksel lukisan sendiri, alpha dari layer prop); bunga depan = lapisan `atas`.
  - Kontrak data: `docs/sprint2/kontrak/bali-sanur.json` dan peta `docs/sprint2/kontrak/peta-bali-sanur.png`.
- **Geometri (u = px S02):**
  - `walk`: pasir basah/kering x 244–1250 mulai y 500–515 (di selatan buih); pasir di bawah taman y ≥ 565; paving utama y 600–884 selebar layar; paving bawah x 300–1236 sampai y 1000 (sudut bunga depan tidak dijalani).
  - Jejak solid di garis kaki manifest: warung (10,560,224,40) foot 600; pagar bambu (240,506,144,16) foot 522; lampu batu foot 524 / 560 / 545; taman foot 560; tiang payung (1280,690,20,14) foot 704; bangku (1100,718,96,26) foot 744; jukung darat (1050,890,296,50) foot 940. Alas layangan = decal, tembus.
  - POI: sunrise (540,515); warung layangan (20,600); layangan di alas (722,689) — hotspot lama (768,700); bangku duduk, Zila duduk di (1148,760); jukung (1060,940) — hotspot lama (1190,960); taman bunga (opsional).
  - Exit: `gwk` bawah tengah (560,960,300,40) via motor; `kuta` tepi kiri (0,640); `ubud` tepi kanan (1476,610) — sesuai hotspot S02 lama. Entry `parkir` (710,920), `barat` (110,760).
  - NPC bernama: Bli Wayan di dekat alas layangan, Pak Nyoman di belakang jukung darat, penyewa sepeda di dekat warung. Keramaian 7 + 3 bernama.
- **Tahap B (selesai, #234, seni review):** S03 terpasang di bawah S02; kanvas 1536×1920, baris y 0–1024 diverifikasi byte-identik dengan S02.
  - `walk` S03: paving tengah x 330–1206 dari y 884; promenade x 116–1426 y 1034–1609; parkir x 35–1493 y 1468–1730; koridor exit x 560–940 sampai y 1918. Bedeng bunga sudut dan pot lentera tidak dijalani.
  - Jejak: kios seni (34,1326) dan (350,1331), rak sepeda (632,1327), warung kopi (1102,1328), dua meja kopi, dua motor, taksi, dua lentera — dari `revisi/geometri-usulan.json` dan dicek pada lukisan.
  - POI kembali: pasar seni (245,1396), sewa sepeda (644,1370), warung kopi `Mampir` (1212,1400). Exit `gwk` pindah ke parkir selatan (578,1840,348,55); entry `parkir` (752,1790).
  - Pedagang pasar seni berdiri di depan lapak (di belakang konter tertutup penuh oleh oklusi kios). Penyewa sepeda berpatroli di depan rak. Keramaian 13 + 3 bernama.
  - Catatan seni kecil: sambungan y 1024 terbaca sebagai garis lurus perubahan skala paving pada kamera gameplay. Retouch hanya di sisi S03 (y 1024–1088) bila Codex sempat; S02 tetap tidak disentuh.
- **Tetap:** layangan bersama Bli Wayan; sunrise; duduk; jukung. Tidak ada wajah orang nyata atau merek.

## 2. `bali-uluwatu`: tebing, pura dan Kecak

- **Cahaya:** sore menuju senja. Matahari rendah di barat di atas Samudra Hindia; tebing berwarna jingga.
- **Komposisi:**
  - parkir di selatan;
  - Gapura dan loket pinjam sarung;
  - jalan hutan dengan papan awas kera;
  - jalur tebing berpagar di utara;
  - pura di tanjung barat laut (hanya dilihat);
  - amfiteater Kecak di timur laut. Arena berupa pasir yang bisa dijalani, dengan obor di tengah dan tribun bertingkat.
- **POI (7):** Loket & pinjam sarung; Papan awas kera (opsional); Pagar tebing; Pandangan ke pura; Titik senja; Tari Kecak (Nonton); Obor Kecak (opsional).
- **Aktivitas:**
  - pinjam sarung;
  - jalan tebing;
  - lihat senja (memakai ulang `spot-uluwatu-aside.webp`);
  - menonton Kecak. Lingkaran 9 penari duduk bersila di arena, tangan bergetar "cak".
- **NPC:** Ibu petugas sarung, Pemandu. Keramaian 17, termasuk 9 penari Kecak dan penonton.
- **Koneksi:** motor ke GWK dan ke Pandawa.
- **Referensi:** `assets/bali/uluwatu.webp` hanya referensi komposisi; jangan disalin.

## 3. `bali-pandawa`: pantai di balik tebing

- **Cahaya:** siang cerah, laut toska, tebing kapur putih.
- **Komposisi:**
  - parkir dan titik pandang di selatan atas;
  - jalan tebing turun dengan ceruk patung Pandawa;
  - pantai di utara dengan warung tenda, payung, rak kayak dan jemuran rumput laut.
- **POI (8):** Titik pandang tebing; Patung Yudistira & Bima; Patung Arjuna; Patung Nakula & Sadewa (opsional); Warung kelapa muda; Sewa kayak; Jemuran rumput laut; Bibir pantai (Main air).
- **Aktivitas:** turun jalan tebing, lihat patung, kayak, minum kelapa muda, bicara dengan petani rumput laut.
- **NPC:** Bli Kadek (kayak), Pak Ketut (petani rumput laut). Keramaian 11.
- **Koneksi:** motor ke GWK dan ke Uluwatu.

## 4. `jogja-keraton`: Keraton dan Taman Sari

- **Cahaya:** pagi cerah, langit biru pucat.
- **Komposisi:**
  - Alun-alun Utara dengan beringin kembar;
  - Pagelaran;
  - halaman wisata timur dengan pendopo gamelan dan loket;
  - kampung batik di barat;
  - kompleks Taman Sari di selatan: Gapura Agung, Umbul Pasiraman dengan tiga kolam, menara.
- **POI (10):** Beringin kembar; Pangkalan andong; Pagelaran (opsional); Loket keraton; Pendopo gamelan (Nonton); Bengkel batik; Gapura Agung; Umbul Pasiraman; Menara Taman Sari (opsional); Lorong ke Sumur Gumuling (opsional, "nanti").
- **Aktivitas:**
  - menonton gamelan: 4 pengrawit duduk di tepi depan pendopo;
  - melihat Bu Sri membatik;
  - tur Taman Sari dengan pemandu;
  - naik andong.
- **NPC:** Abdi dalem, Bu Sri (pembatik), Pemandu Taman Sari. Keramaian 13.
- **Koneksi:**
  - andong ke Malioboro (entry `selatan`);
  - Kotagede tahap riset.
- **Batas:** halaman dalam Keraton tidak bisa dimasuki; hanya Pagelaran dan halaman wisata yang publik.
- **Integrasi #230 final (seni review):** `walk` dijiplak ulang dari kanstin dan paving lukisan final (120 rect). Spot `pagelaran` pindah ke paving depan sisi barat (1000,1150). Andong parkir (2100,230), (2640,345), (2890,345); becak (450,1100).

## 5. `jogja-prambanan`: halaman candi

- **Cahaya:** sore keemasan; candi batu andesit abu-abu kehitaman bercahaya hangat.
- **Komposisi:**
  - kedatangan di selatan dengan kios di luar gerbang, loket dan Gapura;
  - taman dengan taman rusa dan panggung Ramayana;
  - halaman luar yang mengelilingi halaman dalam;
  - halaman dalam: Siwa, Brahma, Wisnu dan candi wahana. Hanya dilihat dari pagar/gerbang dan solid di data.
- **POI (8):** Gerbang & loket; Kios suvenir; Gerbang halaman dalam; Relief di pagar candi (opsional); Pandangan ke Candi Sewu (opsional); Taman rusa; Panggung Ramayana (Nonton); Bangku taman (opsional).
- **Aktivitas:** tur dengan Mas Bayu (pemandu candi), menonton latihan Ramayana, memberi makan rusa (lihat), belanja di kios.
- **NPC:** Mas Bayu (pemandu), Petugas taman, Penari Ramayana. Keramaian 12.
- **Koneksi:**
  - motor ke Malioboro (entry `utara`);
  - Merapi tahap riset.
- **Integrasi #232 final (seni review):** `walk` dijiplak ulang dari kanstin dan paving lukisan final (88 rect + leher plaza–koridor [1660,1520,400,60]). Spot `rusa` pindah ke jalur timur pagar (2905,1880,60,300). Rute petugas di pita selatan y 2850.

## 6. `sabang-rubiah`: pulau snorkeling

- **Cahaya:** siang terang; air jernih gradasi toska → biru tua; karang terlihat di air dangkal.
- **Komposisi:**
  - dermaga kayu di utara (perahu dari Iboih);
  - pantai dengan warung, sewa alat snorkel, bale, ayunan;
  - jalan setapak hutan ke reruntuhan karantina haji di selatan.
- **POI (8):** Ujung dermaga; Snorkeling (dangkal); Perahu kaca; Sewa alat snorkel; Warung; Bale pantai (opsional); Ayunan; Reruntuhan karantina haji.
- **Aktivitas:** snorkeling dengan pemandu, perahu kaca, ayunan, jalan ke reruntuhan, makan di warung.
- **NPC:** Bang Rizal (perahu), Pemandu snorkel, Kak Ani (warung). Keramaian 10. Perempuan Aceh berhijab, termasuk wisatawan snorkel.
- **Koneksi:** perahu ke Iboih (entry `dermaga`).

- **Integrasi #228 (seni review):** `walk` dijiplak ulang dari lukisan yang diserahkan (lantai paving/pasir yang benar-benar terlukis), jejak prop tetap. Data dan peta kontrak sudah diperbarui.

## 7. `sabang-km0`: Tugu Kilometer Nol

- **Cahaya:** sore menjelang senja di atas Samudra Hindia dan hutan.
- **Komposisi:**
  - plaza paving di sekitar tugu;
  - pagar pandang di utara (tebing ke laut);
  - kios suvenir dan kantor info/sertifikat di selatan;
  - warung kopi di timur.
- **POI (6):** Tugu Kilometer Nol; Titik foto tugu (Foto); Pagar senja; Kantor info & sertifikat; Kios suvenir; Warung kopi.
- **Aktivitas:** foto di tugu bersama Bang Fikri, ambil sertifikat, lihat senja, kopi.
- **NPC:** Petugas info, Bang Fikri (fotografer). Keramaian 9.
- **Koneksi:** motor ke Iboih (entry `timur`).

- **Integrasi #227 (seni review):** `walk` dijiplak ulang dari lukisan yang diserahkan (lantai paving/pasir yang benar-benar terlukis), jejak prop tetap. Data dan peta kontrak sudah diperbarui.

## 8. `bromo-lautan-pasir`: Lautan Pasir dan Pasir Berbisik

- **Cahaya:** pagi setelah sunrise. Pasir vulkanik abu-abu gelap, debu tipis terang, Gunung Bromo berasap di utara, dinding kaldera di kejauhan.
- **Komposisi:**
  - pemberhentian jeep dan warung tenda di barat daya;
  - hamparan Pasir Berbisik di tengah;
  - lokasi "hati di pasir";
  - Pura Luhur Poten di timur laut (hanya dari luar tembok);
  - pandangan ke Bromo.
- **POI (7):** Pemberhentian jeep; Warung tenda; Sewa kuda; Pasir Berbisik (Dengar); Hati di pasir (Gambar); Pura Luhur Poten; Pandangan Bromo.
- **Aktivitas:**
  - naik jeep dari Cemoro Lawang;
  - mendengar pasir berbisik;
  - menggambar hati di pasir. Ini memakai ulang mini-game `bSand` lama dari `bromo.js`.
  - sewa kuda;
  - minum di warung.
- **NPC:** Pak Sopir Jeep, Pak Sutrisno (kuda). Keramaian 10.
- **Koneksi:**
  - jeep ke Cemoro Lawang (entry `jeep`);
  - kawah dan savana tahap riset.
- **Debu:** efek runtime, bukan dilukis.
- **Integrasi #229 final (seni review):** Pasir dilukis ulang tanpa cermin; geometri dan rute kendaraan tidak berubah.

## 9. Urutan kerja yang disarankan

Zona berjalan paralel. Zona yang selesai langsung diintegrasikan tanpa menunggu zona lain.

1. `bali-sanur`: S02 sudah terpasang sebagai zona (tahap A); S03 perluasan selatan opsional.
2. `sabang-km0` dan `sabang-rubiah`: 6 sektor.
3. `bromo-lautan-pasir`, `bali-uluwatu`, `bali-pandawa`.
4. `jogja-keraton` dan `jogja-prambanan`: 12 sektor dan arsitektur terbanyak.

NPC rupa baru: lihat `KONTRAK_NPC.md` §9. Kendaraan: lihat `KONTRAK_KENDARAAN.md`.
