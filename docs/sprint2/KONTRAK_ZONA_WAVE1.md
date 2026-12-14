# Kontrak seni zona: gelombang 1 (Codex)

Dokumen ini adalah kontrak seni zona gelombang 1 untuk issue #170. Konteks teknisnya ada di `ATLAS_REGIONAL.md`.

Yang harus dibuat adalah **map 2D HD yang bisa dijalani**, setara kualitas Mixue / Bedroom V2 dan berdasarkan referensi nyata. **Bukan panorama statis yang menggantikan map.**

Blockout di game sudah bisa dijelajahi di mode review. Tautan ada di komentar #170.

Peta rencana per zona ada di `docs/sprint2/bukti/peta-<zona>.png`, dengan kode warna:
- hijau: lantai yang boleh diinjak;
- merah: solid;
- oranye: jejak prop;
- biru: POI;
- ungu: keluar/masuk.

## 0. Aturan bersama semua zona

- **Geometri adalah kontrak.**
  - `walk`, `solids`, jejak prop dan persegi spot/exit di `dunia/data/zona-wave1.js` menentukan di mana Zila berjalan dan berinteraksi. Seni harus mengikutinya.
  - Kalau sebuah komposisi butuh geometri lain, tulis usulannya di PR (koordinat + alasan). Claude yang mengubah data dan menjalankan ulang uji jangkauan. Jangan mengubah data di PR seni.
- **Layer:**

  | Layer | Format | Isi dan aturan |
  |---|---|---|
  | `tanah` | tile 1024×1024 u, nama `tanah-<kolom>-<baris>.webp` | lantai, jalan, air, pasir, latar jauh. Tidak ada bayangan karakter. Sambungan antartile mulus: periksa garis jahitan di `lembar-tile.jpg` |
  | `prop` | satu PNG/WebP beralfa per prop, nama `prop-<id>.webp` | Anchor tengah bawah = tengah bawah jejak di data. Bayangan kontak dilukis di file prop. Lebar gambar boleh melebihi jejak (atap, dahan), tetapi kaki bangunan tepat di garis jejak |
  | `atas` | opsional, `atas-<id>.webp` | hanya untuk benda yang selalu di atas kepala Zila (kanopi jalan, kabel, dahan) |

- **Skala:**
  - Zila setinggi kira-kira 230 u, dengan sprite terkunci. Pintu sekitar 250 u, konter 100–110 u, bangku 50–60 u.
  - Monumen raksasa boleh terpotong layar.
  - Ukur terhadap screenshot `docs/sprint2/bukti/zona-<id>.png`, yang memuat Zila dalam skala game.
- **Resolusi dan cahaya:**
  - Kerapatan sama dengan Mixue R2, yaitu 1 u = 1 px pada master 1×. Master 2× PNG lossless disimpan di `arsip/master-seni`.
  - Runtime memakai WebP q90–95, setelah diperiksa visual.
  - Cahaya mengikuti waktu khas tempatnya:

    | Zona | Waktu |
    |---|---|
    | GWK | siang cerah |
    | Malioboro | sore keemasan; varian malam menyusul |
    | Iboih | pagi terang |
    | Penanjakan | subuh → sunrise |
    | Cemoro Lawang | pagi berkabut tipis |

- **Gaya:** cozy painterly HD, garis bersih, palet hangat. Konsisten dengan Bedroom V2 dan Mixue R2. Bukan foto, bukan pixel art.
- **Referensi nyata:**
  - Papan referensi berisi **tautan** ke sumber publik (Wikimedia Commons, situs resmi) dengan catatan elemen yang diambil.
  - Jangan menyalin foto atau menjiplak karya orang lain.
  - Logo merek, papan nama toko asli dan wajah orang nyata tidak digambar. Nama toko dibuat generik.
- **Tempat sakral:** hanya dari jalur publik. Jangan menggambar jual-beli di area ibadah. Pakaian NPC sopan.
- **Paket PR:**
  - satu zona per PR, Draft, base `claude/p1_4-adegan-oyen`;
  - `approved:false` di `assets/dunia/<zona>/manifest.json` (`{tiles:[{src,x,y,w,h}], props:{id:src}, status:"review", approved:false}`);
  - bukti: `lembar-tile.jpg`, `lembar-prop.jpg`, satu screenshot overlay terhadap `peta-<zona>.png`, `quality.json`, `zila-lock.txt` (intact, 63 file);
  - jangan merge ke main.
- **Outfit lokasi** (walking sprite tetap outfit lemari sampai owner memutuskan lain):
  - awalan `bromo-*`, `bali-*`, `jogja-*`, `sabang-*`;
  - `bromo-blue` = windbreaker biru + scarf putih, bukan piyama K2;
  - outfit lokasi hanya untuk adegan popup sampai ada keputusan owner tentang sprite jalan per lokasi.

## 1. `bali-gwk` (flagship, vertical slice pertama)

- **Dunia:** 3000×2800 u.
- **Alur ruang dari selatan ke utara:**
  1. parkir dan gerbang loket;
  2. **Street Theatre**: plaza berlantai batu, toko suvenir di barat, kios es kelapa di timur, panggung tari di tengah;
  3. **lorong tebing kapur**: lebar jalan 240 u, dinding batu kapur hasil tambang menjulang di kiri-kanan, digambar di tile `tanah` sebagai tebing dari atas;
  4. **Lotus Pond**: lapangan rumput luas dikelilingi dinding kapur, kolam teratai di tengah (solid);
  5. sayap timur **Plaza Garuda** dengan patung Garuda;
  6. sayap barat **Indraloka Garden**: taman, kios, titik foto;
  7. **tangga** menuju **Plaza Wisnu** dengan patung GWK di sisi utara.
- **Prop (11):**
  - loket tiket;
  - toko suvenir;
  - kios es kelapa;
  - panggung tari;
  - patung Garuda;
  - patung GWK;
  - kios Indraloka;
  - pohon ×6, boleh 2–3 varian kamboja/beringin.

  Patung GWK digambar sebagai prop besar yang terpotong di atas layar. Bagian kepala boleh berada di layer `atas` bila perlu.
- **POI (8):**
  - tari Barong & Legong;
  - toko suvenir;
  - tebing kapur;
  - Lotus Pond;
  - patung Garuda;
  - patung GWK;
  - kios Indraloka;
  - titik foto (opsional).
- **Adegan popup susulan** (kontrak terpisah, setelah map disetujui):
  - `bali-gwk-tari`: Zila menonton dan bertepuk tangan;
  - `bali-gwk-foto`: Zila berpose dengan latar patung;
  - outfit `bali-gwk` diusulkan: atasan linen terang dan topi.
- **Larangan:** jangan menggambar ulang wajah patung asli secara presisi. Siluet dan material (tembaga/kuningan, kapur) sudah cukup.

## 2. `jogja-malioboro` dan interior `jogja-beringharjo`

### Malioboro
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
- **Dunia:** 1600×1200 u.
- **Isi:**
  - lorong kios dengan atap pasar tua;
  - 3 baris kios batik di barat: tulis, cap, kain & kaos;
  - jamu, jajanan pasar dan bakpia di timur;
  - pintu keluar di selatan.
- Cahaya dalam ruang hangat, dengan cahaya jatuh dari atap.

## 3. `sabang-iboih`

- **Dunia:** 3200×2000 u.
- **Tata ruang:**
  - laut di utara (y < 520), air jernih bergradasi toska → biru tua, Pulau Rubiah terlihat di cakrawala;
  - pantai pasir putih;
  - dermaga kayu menjorok ke laut (x 1500–1640);
  - di belakang pantai: deretan kedai, yaitu Kedai Kak Nur, sewa snorkel dan kedai rujak;
  - lereng hijau dengan jalan setapak ke dua homestay;
  - ayunan pantai di timur.
- **Prop:** 3 kedai, 2 homestay, ayunan, pohon kelapa/ketapang, perahu tambat di layer `tanah`, papan sewa snorkel.
- **POI:** bibir pantai, Kedai Kak Nur, sewa snorkel, kedai rujak, ayunan, homestay, pemandangan lereng (opsional).
- **Hubungan dengan T1:**
  - adegan T1 yang sudah ada (#153, #164, #165, #168) akan dipasang di Kedai Kak Nur dan bibir pantai setelah zona ini disetujui owner;
  - adegan-adegan itu tidak perlu digambar ulang;
  - kedai harus menyediakan meja dan bangku yang cocok dengan latar adegan kedai T1, yaitu papan referensi kedai bersama.

## 4. `bromo-penanjakan` dan `bromo-cemoro-lawang`

### Penanjakan
- **Dunia:** 2000×2400 u.
- **Tata ruang:**
  - parkir jeep di selatan;
  - tangga batu di tengah;
  - teras warung kopi & teh;
  - dek pandang dengan pagar di utara;
  - lautan awan dan siluet Bromo berasap, Batok dan Semeru di latar.
- **Cahaya:** dua varian tile `tanah`, `subuh` dan `sunrise`. Runtime akan memudar dari subuh ke sunrise saat Zila berdiri di pagar.
- **Prop:** warung, bangku, 2 jeep, pohon cemara gunung.
- **POI:** pagar sunrise, titik foto, warung, bangku, tangga.
- Seni lama yang dipertahankan adalah foto sunrise `photo-<set>-1/2`.

### Cemoro Lawang (persiapan)
- **Dunia:** 2800×1800 u.
- **Tata ruang:**
  - jalan desa melintang;
  - di sisi utara: warung teh, dua homestay, toko jaket & syal;
  - bibir kaldera di timur laut dengan pandangan lautan pasir;
  - pangkalan jeep di barat daya.
- **POI:** warung teh, homestay, toko jaket, pandangan kaldera, pangkalan jeep.
- **Outfit:** set jaket Bromo yang ada (maroon / cocoa / blue windbreaker) tetap milik lemari Bromo. Toko jaket adalah tempat penjelasannya; ini bukan sistem baru.

## 5. Urutan kerja yang disarankan

1. Mulai dari **GWK**: papan referensi → 1 tile contoh + 2 prop. Owner meninjau arah gaya sebelum seluruh tile dibuat.
2. Kerjakan secara paralel bila kapasitas memungkinkan: Malioboro, Iboih, Penanjakan.
3. Cemoro Lawang dan Beringharjo dikerjakan setelah zona induknya lolos.
4. Setiap zona yang lolos review owner menjadi standar untuk produksi batch gelombang 2. Daftarnya ada di atlas.
