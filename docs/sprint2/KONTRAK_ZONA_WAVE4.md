# Kontrak produksi zona: gelombang 4

Kontrak seni dan produksi untuk Sprint 2 Wave 4 (roadmap #170, `ATLAS_REGIONAL.md`). **Wave 4 adalah gelombang renovasi regional terakhir di Sprint 2.** Setelah tujuh zona ini terpasang, semua kawasan di atlas punya zona yang bisa dijelajah.

| Prioritas | Wilayah | Zona | Ukuran dunia (u = px) | Sektor 1536×1024 | Menutup pintu "nanti" di |
|---|---|---|---|---|---|
| 1 | Bali | `bali-tanah-lot` | 2800×2000 | 2×3 = 6 | Kuta `tanah-lot` |
| 1 | Bali | `bali-bedugul` | 2800×2000 | 2×3 = 6 | Ubud `bedugul` |
| 1 | Bromo | `bromo-kawah` (jalur pandang kawah) | 2400×2400 | 2×3 = 6 | Lautan Pasir `kawah` |
| 1 | Sabang | `sabang-anoi-itam` | 2800×2000 | 2×3 = 6 | Kota Sabang `anoi` |
| 2 | Jogja | `jogja-parangtritis` | 3000×2000 | 3×3 = 9 | Keraton `parangtritis` (exit baru) |
| 2 | Sabang | `sabang-gua-sarang` | 2600×2000 | 2×3 = 6 | Anoi Itam `gua` |
| 3 | Jogja | `jogja-borobudur` (trip samping, opsional) | 3000×2400 | 3×3 = 9 | Malioboro `borobudur` (exit baru) |

Total 48 sektor.

## Dasar prioritas

- **Konektivitas.** Prioritas 1 menutup empat exit yang sekarang menjawab "nanti yaa.." di zona HD yang sudah bisa dimainkan. Parangtritis dan Borobudur mendapat exit baru di Keraton (tepi selatan plaza Taman Sari) dan Malioboro (ujung utara trotoar barat). Gua Sarang menyambung dari Anoi Itam.
- **Borobudur prioritas terakhir.** Lokasinya di Magelang, Jawa Tengah, bukan DIY. Di atlas ia tetap "trip samping" opsional.

## Audit aset lama

Tidak ada peta atau adegan lama yang khusus untuk ketujuh kawasan ini. Yang dipakai ulang:

| Aset / sistem | Dipakai untuk |
|---|---|
| 49 rupa NPC terpasang (`dunia/data/seni-npc.js`) | semua peran Wave 4. **Tidak ada rupa NPC baru.** |
| atlas kendaraan: andong, kuda, perahu, jeep | andong Parangtritis dan Borobudur, kuda Parangtritis dan kawah, perahu dayung Bedugul |
| `assets/bromo/map.webp` | referensi palet kaldera dan asap kawah saja. Jangan disalin. |
| `assets/sabang/latar-sabang.webp`, `spot-shore.webp` | referensi palet air Sabang. Pasir Anoi Itam **hitam**, bukan putih. |
| `assets/bali/spot-uluwatu-aside.webp` | referensi cahaya senja saja. Adegan ini milik Uluwatu dan tidak dipakai di Tanah Lot. |
| sistem: ZLok spot / exit / entry, ZNpc, keramaian, kendaraan, oklusi, inventori | tanpa perubahan engine |

## Status saat ini

**Integrasi final (penutupan Sprint 2).** Ketujuh master Codex (#265–#271) sudah digabung ke `claude/p1_4-adegan-oyen` dan dipasang dengan `potong_zona.py`. Semuanya `approved:false` dan berstatus `review`.

Review independen:

- checksum `SHA256SUMS` dan `potong_zona --cek` lolos di ketujuh zona;
- ketajaman native, tanpa upscale: Laplacian rata-rata minimum 13,9–23,6 per sektor, energi setelah resample 2× ≤ 0,45 (setara Wave 3);
- `geometri-usulan.json` dipakai sebagai acuan, divalidasi di atas lukisan, dan tidak diterapkan mentah-mentah.

| Zona | Penyesuaian geometri |
|---|---|
| Tanah Lot | Tapak kios selatan, lorong di belakang kios yang tertutup oklusi bukan lantai, kios kelapa (1600,1445), kaki tangga parkir. |
| Bedugul | Tapak kios stroberi, pasar buah dan jagung; pulau bunga solid; batas taman publik; exit Ubud di jalan yang dilukis. |
| Gua Sarang | Pagar dek y 600–630, batas tangga publik, meja warung dan kedai, akses exit barat ke Anoi Itam (y 1620–1710). |
| Kawah Bromo | Koridor tangga diperpanjang ke kaki tangga y≈1900; plaza, POI dan tambatan kuda diselaraskan; pagar bibir kawah tetap batas aman. |
| Parangtritis | Tapak empat warung, gazebo dan Pos SAR; batas pasir kering y 1410 (ombak tidak bisa dimasuki). |
| Anoi Itam | Walkable mengikuti garis pasir hitam kering (usulan Codex divalidasi); bunker kecil, lapak rujak kecil dan papan arah; exit barat di jalan atas (y 1320–1440, jalan bawah berakhir di laut) dan exit timur di jalan kerikil (y 1680–1880). |
| Borobudur | Tapak museum, rumah jaga, dua kios; titik museum di depan pintu (x≈450, bukan x 570 usulan, yang jatuh di jendela kanan); lorong suvenir di antara kios dari plaza bawah (jalan taman di belakangnya buntu di tembok); pagar konservasi y 865, gerbang tengah maju sampai y 940. |

**Cacat seni kecil yang dicatat (tidak memblokir):**

- Borobudur `oklusi/pohon-1` dan `pohon-2` dipotong sebagai bentuk jamur yang ikut membawa pagar dan rumput di sekitar dua ranting rendah. Pangkal ranting dibuat solid agar tidak ada karakter yang "terpotong"; Codex sebaiknya memotong ulang oklusi itu hanya selebar daun.
- Bedugul `oklusi/pohon-3` bergeser dan ikut membawa paving di sebelah cemara. Efeknya kecil karena berada di tepi jalan.
- Tanah Lot `pohon-1/2` sebenarnya tiang gerbang dan lentera, bukan pohon. Fungsinya sebagai oklusi tetap benar.

Uji: `test-dunia` 42/42, `test-dunia-npc` 14/14; regresi penuh dilaporkan di komentar #115.

### Status blockout (sebelum seni)

Semua zona adalah **blockout yang bisa dimainkan** di `?seni=review`. Datanya ada di `dunia/data/zona-wave4.js` dan `npc-wave4.js`. Blockout sudah memuat:

- jalan, solid, prop, spot, exit dan entry;
- NPC bernama dan keramaian;
- kendaraan parkir.

Pintu balik baru di zona yang sudah HD:

- Kuta entry `barat` (dari Tanah Lot);
- Ubud entry `timur` (dari Bedugul);
- Keraton exit `parangtritis` dan entry `selatan`;
- Malioboro exit `borobudur` (pulang dari Borobudur mendarat di entry `utara`);
- Lautan Pasir entry `kawah`;
- exit Kota Sabang `anoi` sekarang mendarat di entry `barat` Anoi Itam.

Seni Codex menggantikan blockout. Setelah master terpasang, geometri dijiplak ulang dari lukisan, sama seperti Wave 2 dan Wave 3. Lukisan boleh memperbaiki komposisi blockout selama POI, exit dan konektivitas tetap ada.

## Paket kontrak per zona

Sama seperti Wave 1–3:

- `docs/sprint2/kontrak/<zona>.json`: dibuat oleh `node tools/dunia/kontrak-zona.cjs`. Field `gelombang: 4`.
- `docs/sprint2/bukti/peta-<zona>.png`: denah seluruh zona (`node tools/dunia/peta-blockout.cjs <zona,...>`).

Kalau dokumen ini dan JSON berbeda, **JSON yang berlaku**.

## 0. Aturan bersama

Aturan berikut berlaku tanpa perubahan:

- `KONTRAK_ZONA_WAVE1.md` §0: format, kamera, skala Zila 95 u, oklusi, gaya, paket PR, outfit;
- `KONTRAK_ZONA_WAVE2.md` §0.8: lukisan per sektor 1536×1024 resolusi penuh dengan overlap ≥ 128 px, **tanpa upscale**; isi `sektor/` dan `sektor.json` di PR;
- `KONTRAK_ZONA_WAVE2.md` §0.9: tempat sakral dan budaya;
- catatan teknis Wave 2 di `KONTRAK_ZONA_WAVE3.md` §0 (halo stiker persegi, tekstur serat berulang, sambungan lurus).

Pembanding mutu: hasil final Wave 3 (Ubud, Kotagede, Kuta, Balohan) ditambah Bedroom V2 dan Mixue R2.

Gerbang tetap:

- `approved:false` sampai owner menyetujui. Persetujuan arah visual bukan persetujuan aset runtime.
- Draft PR ke `claude/p1_4-adegan-oyen`, tanpa merge ke main.
- Sprite lock Zila 63 file utuh. Sprite, outfit, walk atlas Zila dan Bedroom V2 tidak disentuh.
- Master PNG lossless di `arsip/master-seni`.
- Workflow Q dan Policy R.

### 0.1 Akses publik yang aman dan hormat

Wave 4 memuat tempat paling sakral dan paling berbahaya di atlas. Aturannya:

- **Tempat ibadah hanya dilihat dari jalur publik.** Tidak ada lantai yang bisa dijalani di dalamnya, tidak ada jual-beli, dan tidak ada NPC yang beribadah sebagai hiasan.
  - Pura Tanah Lot dan Pura Batu Bolong: di atas karang, dilihat dari taman tebing.
  - Pura Ulun Danu Beratan: meru di danau dan halaman pura bertembok, dilihat dari taman dan dari luar gerbang.
  - Candi Borobudur: dilihat dari taman. Naik ke candi memerlukan kuota, pemandu dan sandal khusus, jadi tidak ada di game.
  - Kawah Bromo: tempat warga Tengger membawa sesajen Yadnya Kasada. Tidak ada yang dilempar ke kawah, tidak ada lantai melewati pagar.
- **Tepi berbahaya dipagari atau ditandai, dan lantai berhenti sebelum tepi itu.**
  - Ombak Parangtritis: bendera merah dan tulisan "dilarang berenang"; NPC SAR mengingatkan.
  - Dek Gua Sarang dan tangga curam: pagar kayu di kedua sisi.
  - Bibir kawah: pagar; lantai hanya di sisi dalam.
- **Benteng Jepang Anoi Itam** adalah situs sejarah publik, dilihat dari luar.
- Perempuan Aceh di Sabang memakai hijab.
- Tidak ada penjual edelweis di kawah (memetik edelweis dilarang).

## 1. `bali-tanah-lot`: titik pandang pantai

- **Cahaya:** senja; matahari rendah di barat laut, karang dan pura bersiluet oranye.
- **Komposisi (utara → selatan):**
  - Samudra Hindia dengan Pura Tanah Lot di atas batu karang (x 1050–1570) dan Pura Batu Bolong di lengkung karang (barat), y 0–560;
  - karang dan ombak yang tidak dilalui, y 560–700;
  - taman tebing dengan pagar rendah, y 700–1020;
  - lorong pasar suvenir dengan dua deret kios, y 1020–1520;
  - candi bentar, parkir dan jalan ke Kuta di timur, y 1520–2000.
- **POI (5):** Titik pandang Pura Tanah Lot; Pura Batu Bolong (opsional); Pasar suvenir (`Mampir`); Es kelapa muda (`Mampir`); Warung kopi Bali (`Mampir`).
- **NPC:** Bli Wayan (pemandu, `bali-pemandu`), Mbok Ketut (kain, `bali-pedagang`). Keramaian 10.
- **Koneksi:** motor ke Kuta (entry `barat`).

## 2. `bali-bedugul`: tepi Danau Beratan

- **Cahaya:** pagi berkabut dan sejuk; air danau abu-biru, bukit hijau gelap.
- **Komposisi:**
  - Danau Beratan, y 0–620, dengan meru Pura Ulun Danu di atas air dan perahu dayung;
  - taman tepi danau dengan pagar, bangku dan cemara, y 620–1180; halaman pura bertembok di timur laut (hanya gerbang dari luar);
  - pasar buah dan stroberi Candikuning, y 1180–1600;
  - parkir dan jalan ke Ubud di barat, y 1600–2000.
- **POI (6):** Tepi Danau Beratan; Pura Ulun Danu Beratan (dari taman); Gerbang pura (dari luar, opsional); Kios stroberi; Pasar buah Candikuning; Jagung bakar.
- **NPC:** Bli Made (pemandu), Mbok Nyoman (stroberi). Keramaian 10, ditambah perahu.
- **Koneksi:** motor ke Ubud (entry `timur` Ubud, baru).

## 3. `jogja-parangtritis`: pantai dan senja

- **Cahaya:** senja; pasir abu-coklat basah memantulkan langit; ombak putih tinggi.
- **Komposisi:**
  - jalan dari Jogja dan parkir di utara, y 0–400;
  - deretan warung seafood, y 400–700, dengan celah jalan di tengah;
  - pantai pasir lebar dengan andong, kuda, gazebo dan pos SAR, y 700–1500; gumuk pasir terlihat jauh di barat;
  - ombak besar dengan bendera merah, y 1500–2000 (tidak dijalani).
- **POI (5):** Tepi ombak (jangan berenang); Warung seafood (`Mampir`); Andong pantai; Gumuk pasir (opsional); Gazebo.
- **NPC:** Pak Harjo (kusir, `jogja-kusir`), Mas Joko (SAR, `petugas`). Keramaian 7, ditambah andong dan kuda.
- **Koneksi:** motor ke Keraton (entry `selatan` Keraton, baru).

## 4. `jogja-borobudur`: taman candi (trip samping)

- **Cahaya:** pagi cerah; batu candi abu kehijauan, taman rapi.
- **Komposisi:**
  - bukit dan Candi Borobudur di utara (dilihat saja), y 0–800;
  - taman dengan pohon bodhi dan titik foto, y 800–1420;
  - Museum Karmawibhangga (barat), jalan ke parkir (tengah), lorong suvenir (timur), y 1420–1900;
  - parkir, y 1900–2400.
- **POI (5):** Pandang Candi Borobudur; Museum Karmawibhangga; Lorong suvenir (`Mampir`); Pohon bodhi (opsional); Titik foto taman (`Foto`).
- **NPC:** Mas Arif (pemandu, `jogja-pemandu`), Bu Narti (suvenir, `jogja-pedagang`). Keramaian 9, ditambah andong.
- **Koneksi:** pulang ke Malioboro (entry `utara`).

## 5. `sabang-anoi-itam`: pasir hitam dan benteng

- **Cahaya:** siang terang; laut biru jernih di atas pasir vulkanik hitam berkilau.
- **Komposisi:**
  - laut jernih, y 0–500;
  - pantai pasir hitam dengan batu karang dan pondok, y 500–950;
  - bukit rumput dengan Benteng Jepang dan meriam tua (barat daya), y 950–1550;
  - jalan pesisir dengan warung rujak, y 1550–2000.
- **POI (5):** Pasir hitam; Laut biru jernih (opsional); Benteng Jepang (dari luar); Pondok pantai; Warung rujak & kelapa (`Mampir`).
- **NPC:** Pak Usman (nelayan), Kak Nur (rujak, berhijab). Keramaian 6.
- **Koneksi:** motor ke Kota Sabang (entry `selatan`) dan ke Gua Sarang (entry `barat`).

## 6. `sabang-gua-sarang`: titik pandang tebing

- **Cahaya:** siang; laut biru tua, tebing kapur dengan mulut gua di garis air.
- **Komposisi:**
  - laut dan tebing dengan gua sarang burung, y 0–700;
  - dek pandang kayu berpagar, y 700–920;
  - tangga curam berpagar, x 1150–1450;
  - puncak tebing dengan warung kopi, gazebo dan jalan ke Anoi Itam, y 1300–2000.
- **POI (4):** Gua Sarang (dari dek); Tangga ke dek (opsional); Warung kopi tebing (`Mampir`); Gazebo tebing.
- **NPC:** Bang Rizal (penjaga dek, `petugas`), Kak Ainun (warung, berhijab). Keramaian 6.
- **Koneksi:** motor ke Anoi Itam (entry `timur`).

## 7. `bromo-kawah`: jalur pandang kawah

- **Cahaya:** pagi dingin; asap belerang putih-kuning, pasir abu gelap.
- **Komposisi:**
  - kawah berasap di utara (tidak dijalani), y 0–500;
  - jalan bibir kawah berpagar, y 500–700;
  - tangga beton panjang, x 1050–1350, y 700–1400;
  - lereng pasir, y 1400–1900;
  - pemberhentian kuda dan warung tenda, jalan turun ke Lautan Pasir, y 1900–2400.
- **POI (5):** Bibir kawah (di balik pagar); Tangga kawah; Pura Luhur Poten (dari jauh, opsional); Tambatan kuda; Warung tenda (`Mampir`).
- **NPC:** Pak Sutar (penyewa kuda), Bu Darmi (warung). Keramaian 7, ditambah kuda.
- **Koneksi:** jalan kaki turun ke Lautan Pasir (entry `kawah`, baru).
