# Kontrak produksi zona: gelombang 1 (v2)

Kontrak seni dan produksi untuk issue #170, Sprint 2 "Regional Wave 1: Playable World Production". Konteks teknis ada di `ATLAS_REGIONAL.md`.

**v2 menggantikan v1.** v1 salah menulis tinggi Zila (≈230 u). Tinggi yang benar ≈95 u, terukur di Bedroom V2. v1 juga meminta prop terpisah. v2 memakai metode Mixue R2: satu lukisan utuh ditambah layer oklusi yang dipotong dari lukisan itu.

Yang harus dibuat adalah **map 2D HD yang bisa dijalani**, setara kualitas Mixue / Bedroom V2 dan berdasarkan referensi nyata. **Bukan panorama statis yang menggantikan map.**

## Paket kontrak per zona (siap dipakai Codex)

| Berkas | Isi |
|---|---|
| `docs/sprint2/kontrak/<zona>.json` | Dibuat dari data game yang sama oleh `node tools/dunia/kontrak-zona.cjs`. Isinya: ukuran dunia/kanvas, kamera, kotak kaki Zila, `walk`, `solids`, prop (jejak + `base` oklusi), spot interaksi, exit, entry, rute NPC, kandidat oklusi, daftar file yang diharapkan. |
| `docs/sprint2/kontrak/<zona>-zila-1u1px.png` | Frame game asli pada **1 u = 1 px** dengan Zila berdiri di entry zona. Ini referensi karakter dan skala: tempelkan di atas lukisan untuk mengukur pintu, konter dan bangku. |
| `docs/sprint2/bukti/peta-<zona>.png` | Denah seluruh zona: hijau = jalan, merah = solid, oranye = jejak prop (garis = tinggi blockout), biru = POI, ungu = keluar/masuk, garis titik = rute NPC, grid 500 u. |
| `docs/sprint2/bukti/zona-<zona>.png` | Screenshot game dalam mode review. |

Kalau ada perbedaan antara dokumen ini dan JSON, **JSON yang berlaku**, karena JSON dibuat langsung dari data game.

## 0. Aturan bersama semua zona

### 0.1 Kunci format (sama dengan Bedroom V2 dan Mixue)

- **Perspektif:** 3/4 dari atas, sama seperti Bedroom V2 dan Mixue R2.
  - Garis vertikal tetap vertikal.
  - Lantai memendek ke atas.
  - Bangunan memperlihatkan fasad depan dan sedikit atap.
  - Tidak ada titik hilang yang dramatis dan tidak ada isometrik 30°.
- **Zila:**
  - Sprite, walk dan outfit terkunci (`zila_lock.py`: intact, 63 file).
  - Tinggi **≈95 u** dari kaki ke ujung rambut.
  - Kecepatan jalan 110 u/s, lari 165 u/s.
- **Kamera:** sama persis dengan kamar.

  | Perangkat | Kamar | Mixue | Zona |
  |---|---|---|---|
  | Desktop 1280×800 | k 0,7813 | 0,7813 | 0,7813 |
  | A05 landscape 915×412 | 0,4023 | 0,4023 | 0,4023 |
  | A05 portrait 412×915 | 0,7572 | 0,724 | 0,7572 |

  - Landscape dan desktop memakai jendela 1536×1024 u yang sama dengan kamar. Kamera menggulir mengikuti Zila dan berhenti di tepi dunia.
  - Portrait memakai tinggi pandang 870 u, sama dengan kamar.
  - Beringharjo memakai 1024 karena interior.
  - Uji F1/F2 (`tools/dunia/test-dunia-format.cjs`) menjaga kunci ini. Bedroom V2 dan Mixue tidak berubah.
- **Kontrol:** joystick, ketuk-jalan, tombol A dan E/Spasi, sama dengan kamar.

### 0.2 Skala prop terhadap Zila 95 u

| Prop | Tinggi | Catatan |
|---|---|---|
| Pintu | ≈125 u (1,3× Zila) | lebar ≈64 u |
| Konter kios | 45–55 u | |
| Meja | ≈40 u | |
| Bangku | ≈28 u | |
| Fasad toko satu lantai | 200–240 u | |
| Pohon | 200–260 u | |

- Monumen raksasa menjulang keluar layar. Contoh: GWK ≈1500 u di blockout, sedangkan layar setinggi 1024.
- Ukur di frame `<zona>-zila-1u1px.png`.

### 0.3 Metode seni: lukisan utuh + oklusi (metode Mixue R2)

1. **`art/dunia/<zona>/latar.png`**
   - Satu lukisan utuh seukuran dunia, 1 u = 1 px. Contoh: GWK 3400×3200 px.
   - Semua bangunan, pohon, patung, lantai dan latar jauh ada di lukisan ini dalam satu cahaya dan satu gaya.
   - Tanpa Zila, tanpa NPC, tanpa teks UI.
2. **`art/dunia/<zona>/oklusi/<id>.png`**
   - Untuk setiap benda yang bisa dilewati Zila di belakangnya.
   - Kanvas penuh seukuran `latar.png`, hanya berisi piksel benda itu, **disalin dari `latar.png`, bukan dilukis ulang**.
   - Daftar `id` dan `base` (garis kaki) ada di `oklusi.kandidat` JSON zona.
   - Benda pendek (meja, bangku) tidak perlu oklusi.
3. **`art/dunia/<zona>/atas/<id>.png`** (opsional): kanopi, kabel, dahan yang selalu di atas kepala.
4. **`art/dunia/<zona>/seni.json`**: `{ "zona": "<id>", "oklusi": { "<id>": <base>, ... } }`.
5. **Pemrosesan:**
   - Claude menjalankan `python3 tools/dunia/potong_zona.py art/dunia/<zona>`. Hasilnya tile 1024 WebP, atlas `oklusi.webp`, dan `dunia/data/seni-zona.js` (status review, `approved:false`).
   - `--cek` menolak oklusi yang pikselnya tidak sama dengan latar. Itu tanda dilukis ulang dan tidak akan menempel rapi.
   - Runtime memuat tile secara lazy (hanya yang terlihat) dan melepasnya saat keluar zona. Uji F4 dan F8: A05 4× CPU, median 16,7 ms.
6. **Geometri tetap kontrak.**
   - `walk`, `solids`, jejak prop, spot dan exit tidak boleh bergeser karena lukisan.
   - Pintu, konter dan tepi kolam di lukisan jatuh tepat di garis data.
   - Kalau komposisi butuh geometri lain, tulis usulannya di PR (koordinat + alasan). Claude yang mengubah data dan menjalankan ulang uji. Jangan mengubah data di PR seni.

### 0.4 Gaya, cahaya, referensi

- **Gaya:** cozy painterly HD, garis bersih, palet hangat, konsisten dengan Bedroom V2 dan Mixue R2. Bukan foto, bukan pixel art. Master 2× PNG lossless disimpan di `arsip/master-seni`.
- **Cahaya:**

  | Zona | Waktu |
  |---|---|
  | GWK | siang cerah |
  | Malioboro | sore keemasan |
  | Iboih | pagi terang |
  | Penanjakan | subuh → sunrise |
  | Cemoro Lawang | pagi berkabut tipis |

- **Referensi nyata:**
  - Tautan ke sumber publik ada di `docs/sprint2/regional-wave1/SUMBER.md`.
  - Jangan menyalin foto.
  - Logo merek, papan nama toko asli dan wajah orang nyata tidak digambar.
- **Tempat sakral:** hanya jalur publik. Tidak ada jual-beli di area ibadah. Pakaian NPC sopan.

### 0.5 Sampel arah gaya → master → integrasi

1. **Sampel:** satu potongan 1536×1024 px pada 1 u = 1 px. Tulis koordinat dunia sudut kiri-atasnya di PR, misalnya `bali-gwk (932,2176)` untuk area kedatangan + Street Theatre.
2. **Review (Claude):** `python3 tools/dunia/tinjau_sampel.py <sampel.png> <zona> <x0> <y0>` membuat empat lembar:
   - garis kontrak di atas sampel;
   - Zila 95 u (`docs/sprint2/kontrak/zila-95u.png`) di setiap titik interaksi;
   - tampilan A05 portrait dan landscape dalam piksel ponsel asli.

   Yang dinilai: perspektif sama dengan Bedroom V2 / Mixue, ukuran sprite, skala bangunan, cahaya, keterbacaan portrait.
3. **Owner menyetujui sampel.** Setelah itu Codex melukis master utuh.
4. **Integrasi (satu koordinator: Claude di `claude/p1_4-adegan-oyen`):**
   - `potong_zona.py --cek`;
   - uji `test-dunia` + `test-dunia-format` + regresi map lama;
   - satu playable terpadu per zona yang masuk.

   Zona berjalan independen: zona yang siap tidak menunggu zona lain.

### 0.6 Paket PR

- Satu zona per PR, Draft, base `claude/p1_4-adegan-oyen`.
- Isi PR: `latar.png`, `oklusi/`, `atas/` dan `seni.json`.
- Bukti:
  - overlay `latar.png` × `peta-<zona>.png`;
  - frame Zila 1u1px di atas lukisan;
  - `zila-lock.txt` (intact, 63 file).
- `approved:false` sampai owner menyetujui. Jangan merge ke main.

### 0.7 Outfit lokasi

- Awalan `bromo-*`, `bali-*`, `jogja-*`, `sabang-*`.
- `bromo-blue` = windbreaker, bukan piyama K2.
- Outfit lokasi hanya untuk adegan popup. Sprite jalan tetap outfit lemari sampai owner memutuskan lain.

## 1. `bali-gwk` (flagship: area jelajah utuh)

- **Dunia:** 3400×3200 u. Data lengkap ada di `kontrak/bali-gwk.json`.
- **Alur ruang dari selatan ke utara** (diringkas dari taman aslinya, jarak dikompresi untuk gameplay):
  1. **Kedatangan** (y 2780–3150): drop-off, gerbang & loket kembar, papan arah ke Uluwatu / Pandawa / Kuta (exit ke zona berikutnya), drop-off kembali ke atlas Bali.
  2. **Street Theatre** (y 2250–2790): plaza batu.
     - Barat: toko suvenir dengan pintu dan kios kain & ukiran.
     - Timur: kedai kopi & es kelapa dengan dua meja (area makan/istirahat).
     - Tengah utara: panggung tari Barong & Legong (area pertunjukan).
  3. **Lorong tebing kapur:** jalur berkelok selebar 240 u di antara dinding kapur hasil pahatan bukit, yang menjulang dan memberi bayangan. Dinding tebing adalah bagian lukisan di luar `walk`; puncak tebing di sisi depan layak jadi oklusi.
  4. **Lotus Pond** (y 900–1490): lapangan rumput luas, kolam teratai (solid) dengan titik foto di tepi selatan.
  5. **Amfiteater** di sayap barat dengan tiga undakan batu (solid) dan panggung.
  6. **Plaza Garuda** di sayap timur dengan patung Garuda.
  7. **Indraloka Garden** di barat laut: taman bunga, bale bengong untuk istirahat, kios minuman, titik foto.
  8. **Tangga besar** menuju **Plaza Wisnu**: monumen GWK di utara, podium plus figur yang menjulang jauh melewati layar. Titik foto Plaza Wisnu ada di selatan plaza.
- **Interaksi:** 16 spot (13 wajib + 3 opsional), termasuk 3 titik foto.
- **NPC:** 7, dengan rute di data. NPC tidak solid; uji F5 dan D5 memastikan NPC tidak pernah menghalangi.

  | NPC | Rute / posisi |
  |---|---|
  | pemandu | sepanjang Street Theatre |
  | penari | di panggung |
  | pedagang suvenir | di toko suvenir |
  | wisatawan | keliling Lotus |
  | keluarga | Indraloka |
  | fotografer | Plaza Wisnu |
  | petugas | lorong tebing |

- **Oklusi:** 21 kandidat. Minimal gerbang & loket, toko suvenir, kain & ukiran, kedai, panggung tari, pohon, patung Garuda, bale, kios Indraloka, dan **podium monumen** (base 350): Zila bisa berdiri di depan podium, kepala patung ada di lukisan.
- **Siluet monumen (koordinasi PR #172):**
  - Studi komponen masih terlalu kompak.
  - Sesuaikan dengan monumen asli:
    - Wisnu berdiri tegak di atas Garuda;
    - bentang sayap Garuda sangat lebar dan mendominasi siluet horizontal;
    - podium bertingkat jelas terpisah dari figur.
  - Gambar dalam proyeksi 3/4 yang sama dengan lukisan, bukan tampak depan datar.
  - Di layar 1024 u, Zila (95 u) di Plaza Wisnu hanya melihat podium dan bagian bawah figur. Puncaknya terpotong di atas, dan rasa raksasa datang dari situ.
  - Jangan menggambar ulang wajah patung secara presisi; siluet dan material (tembaga/kuningan berpatina, kapur) sudah cukup.
- **Adegan popup susulan** (kontrak terpisah setelah map disetujui):
  - `bali-gwk-tari`: Zila menonton dan bertepuk tangan;
  - `bali-gwk-foto`: Zila berpose dengan latar monumen.

## 2. `jogja-malioboro` dan interior `jogja-beringharjo`

### Malioboro
- **Data:** `kontrak/jogja-malioboro.json`. Oklusi: fasad toko, lampu, pohon, andong, angkringan.
- **Dunia:** 1800×4300 u, memanjang utara–selatan.
- **Tata ruang:**
  - jalan raya di tengah (x 700–1100), hanya prop kendaraan, tidak diinjak kecuali di dua penyeberangan;
  - trotoar barat dan timur;
  - deretan toko lama bergaya indis di tepi barat (x 0–300) dan timur (x 1500–1800);
  - ujung utara: papan jalan Malioboro, arah Stasiun Tugu;
  - ujung selatan: plaza Titik Nol dengan Monumen Serangan Umum 1 Maret;
  - Teras Malioboro di barat;
  - fasad Pasar Beringharjo di timur dengan pintu di y ≈ 2250;
  - Benteng Vredeburg di timur, tampak luar saja.
- **Prop:**
  - deretan fasad toko: modular, 4–5 varian;
  - lampu jalan khas;
  - pohon;
  - angkringan;
  - andong dengan kuda;
  - becak;
  - bangku trotoar;
  - monumen;
  - kanopi trotoar di layer `atas` bila ada.
- **POI:** papan jalan, Teras Malioboro, andong, angkringan, Vredeburg, Titik Nol, bangku.
- **Seni lama yang dipakai ulang:**
  - angkringan memakai karakter dan suasana Bu Sari dari map Jogja lama;
  - bakpia #167 tetap di balik gerbang owner.

### Pasar Beringharjo (interior)
- **Data:** `kontrak/jogja-beringharjo.json`. Tinggi pandang portrait 1024 (interior). Oklusi: tudung los kios.
- **Dunia:** 1600×1200 u.
- **Isi:**
  - lorong kios dengan atap pasar tua;
  - 3 baris kios batik di barat: tulis, cap, kain & kaos;
  - jamu, jajanan pasar dan bakpia di timur;
  - pintu keluar di selatan.
- Cahaya dalam ruang hangat, dengan cahaya jatuh dari atap.

## 3. `sabang-iboih`

- **Data:** `kontrak/sabang-iboih.json`. Oklusi: atap dan tiang kedai, homestay, pohon kelapa.
- **Dunia:** 3200×2000 u.
- **Tata ruang:**
  - laut di utara (y < 520), air jernih bergradasi toska → biru tua, Pulau Rubiah terlihat di cakrawala;
  - pantai pasir putih;
  - dermaga kayu menjorok ke laut (x 1500–1640);
  - di belakang pantai: deretan kedai, yaitu Kedai Kak Nur, sewa snorkel dan kedai rujak;
  - lereng hijau dengan jalan setapak ke dua homestay;
  - ayunan pantai di timur.
- **Prop:** 3 kedai, 2 homestay, ayunan, pohon kelapa/ketapang, perahu tambat (bagian lukisan, tidak perlu oklusi), papan sewa snorkel.
- **POI:** bibir pantai, Kedai Kak Nur, sewa snorkel, kedai rujak, ayunan, homestay, pemandangan lereng (opsional).
- **Hubungan dengan T1:**
  - adegan T1 yang sudah ada (#153, #164, #165, #168) akan dipasang di Kedai Kak Nur dan bibir pantai setelah zona ini disetujui owner;
  - adegan-adegan itu tidak perlu digambar ulang;
  - kedai harus menyediakan meja dan bangku yang cocok dengan latar adegan kedai T1, yaitu papan referensi kedai bersama.

## 4. `bromo-penanjakan` dan `bromo-cemoro-lawang`

### Penanjakan
- **Data:** `kontrak/bromo-penanjakan.json`.
- **Warung Bu Rini:** sudah memutar adegan B1 #171 `bromo-teh-manis` (outfit `bromo-maroon`) saat seninya siap. Lukisan warung harus memberi meja dan bangku yang cocok dengan latar adegan itu.
- **Dunia:** 2000×2400 u.
- **Tata ruang:**
  - parkir jeep di selatan;
  - tangga batu di tengah;
  - teras warung kopi & teh;
  - dek pandang dengan pagar di utara;
  - lautan awan dan siluet Bromo berasap, Batok dan Semeru di latar.
- **Cahaya:** dua varian `latar.png`, `subuh` dan `sunrise`, dengan oklusi yang sama. Runtime akan memudar dari subuh ke sunrise saat Zila berdiri di pagar.
- **Prop:** warung, bangku, 2 jeep, pohon cemara gunung.
- **POI:** pagar sunrise, titik foto, warung, bangku, tangga.
- Seni lama yang dipertahankan adalah foto sunrise `photo-<set>-1/2`.

### Cemoro Lawang
- **Data:** `kontrak/bromo-cemoro-lawang.json`. Warung teh juga memutar adegan B1 #171.
- **Dunia:** 2800×1800 u.
- **Tata ruang:**
  - jalan desa melintang;
  - di sisi utara: warung teh, dua homestay, toko jaket & syal;
  - bibir kaldera di timur laut dengan pandangan lautan pasir;
  - pangkalan jeep di barat daya.
- **POI:** warung teh, homestay, toko jaket, pandangan kaldera, pangkalan jeep.
- **Outfit:** set jaket Bromo yang ada (maroon / cocoa / blue windbreaker) tetap milik lemari Bromo. Toko jaket adalah tempat penjelasannya; ini bukan sistem baru.

## 5. Urutan kerja yang disarankan

1. Mulai dari **GWK**: siluet monumen terkoreksi (#172) → satu potongan lukisan Street Theatre 1536×1024 pada 1u=1px dengan frame Zila di atasnya. Owner meninjau arah gaya sebelum lukisan utuh dibuat.
2. Paralel, karena kontraknya sudah stabil: Malioboro–Beringharjo, Iboih, Penanjakan, Cemoro Lawang. Masing-masing dimulai dari satu potongan 1536×1024.
4. Setiap zona yang lolos review owner menjadi standar untuk produksi batch gelombang 2. Daftarnya ada di atlas.
