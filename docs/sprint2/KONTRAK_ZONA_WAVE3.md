# Kontrak produksi zona: gelombang 3

Kontrak seni dan produksi untuk Sprint 2 Wave 3 (roadmap #170, `ATLAS_REGIONAL.md`). Wave 3 masih bagian dari Sprint 2. Delapan zona baru:

| Prioritas | Wilayah | Zona | Ukuran dunia (u = px) | Sektor 1536×1024 | Menutup pintu "nanti" di |
|---|---|---|---|---|---|
| 1 | Bali | `bali-ubud` | 2800×2000 | 2×3 = 6 | Sanur `ubud` |
| 1 | Bali | `bali-kuta` | 3000×2000 | 3×3 = 9 | Sanur `kuta`, GWK `kuta` |
| 1 | Jogja | `jogja-kotagede` | 2400×2000 | 2×3 = 6 | Keraton `kotagede` |
| 1 | Bromo | `bromo-savana` | 3000×2000 | 3×3 = 9 | Lautan Pasir `savana` |
| 2 | Jogja | `jogja-merapi` | 3000×2200 | 3×3 = 9 | Prambanan `merapi` |
| 2 | Sabang | `sabang-balohan` (Pelabuhan Balohan) | 2400×1800 | 2×2 = 4 | rantai kedatangan Sabang |
| 2 | Sabang | `sabang-kota` (Kota Sabang) | 2800×2000 | 2×3 = 6 | Balohan `kota` |
| 3 | Bali | `bali-tegallalang` | 2400×2000 | 2×3 = 6 | Ubud `tegallalang` |

Total 55 sektor.

## Dasar prioritas

Urutan ini dipilih dari dua hal: konektivitas regional, lalu aset lama yang bisa dipakai ulang.

- **Konektivitas.** Setiap zona prioritas 1 dan 2 menutup exit yang sekarang menjawab "nanti yaa.." di zona HD yang sudah bisa dimainkan.
  - Ubud dan Kuta menjadikan Sanur simpul Bali: GWK – Sanur – Kuta – Ubud.
  - Kotagede menutup lingkar Jogja: Malioboro – Keraton – Kotagede.
  - Savana dan Merapi memberi tujuan kedua untuk jeep Bromo dan jeep Prambanan.
  - Balohan dan Kota Sabang membuka rantai kedatangan Sabang: kapal – Balohan – Kota – Iboih.
- **Aset lama.**
  - Ubud memakai ulang puzzle tiga pintu air (`bali.html` aktivitas `ubud`) beserta `spot-ubud-water.webp` dan `spot-ubud-aside.webp`.
  - Balohan memakai ulang adegan kedatangan `assets/sabang/kedatangan-aceh.webp` untuk papan selamat datang.
  - Semua zona memakai ulang 47 rupa NPC yang ada, ditambah 2 rupa baru (§4), dan enam atlas kendaraan (becak, andong, jeep, kuda, perahu, jukung).
  - Tidak ada kendaraan baru.

## Ditunda ke Wave 4

`bali-tanah-lot`, `bali-bedugul`, `jogja-parangtritis`, `jogja-borobudur` (opsional; Magelang, bukan DIY), `sabang-anoi-itam`, `sabang-gua-sarang`, `bromo-kawah`.

- Sudah disiapkan sebagai blockout di `KONTRAK_ZONA_WAVE4.md`. Exit Ubud `bedugul`, Kuta `tanah-lot`, Kota Sabang `anoi` dan Lautan Pasir `kawah` sekarang sampai di zona tujuan.
- D5 tidak lagi memakai exit `kawah` sebagai bukti zona riset; jawaban "nanti" untuk tujuan tanpa data diuji lewat `ZDunia.go`.

## Status saat ini

**Seni HD final terpasang untuk delapan zona** (PR #248–#257, semua `approved:false`, menunggu keputusan owner). Geometri dijiplak ulang dari lukisan final dan `geometri-usulan.json`:

- Ubud: jembatan dan jalan pematang mengikuti lukisan (x 2400–2600). Tombol **Atur** di pintu air membuka puzzle tiga pintu air legacy (`inti/ubud-air.js`): aset `assets/bali/spot-ubud-water.webp`, urutan kecil–sedang–kecil, cap Ubud ditulis ke simpanan Bali lama `zilas-world-bali-v1` tanpa mengubah cap lain. Diuji D12.
- Tegallalang: pematang atas, tiga tangga vertikal, jalur tengah dan jalan batu timur dijiplak tangan; semua spot terjangkau (D3).
- Merapi: jalur jeep dan persimpangan dijiplak; ladang lava gelap bukan lantai; rumput base camp jadi lantai supaya entry jeep tidak terkurung.
- Balohan: dermaga, loket, terminal, warung dan lajur perahu mengikuti lukisan.
- Kotagede: gang dijiplak tangan; rumah Kalang menutup jalan timur lama, sehingga exit parkir pindah ke lorong pasar.
- Kuta, Kota Sabang, Savana: footprint toko, kafe dan tenda mengikuti lukisan.
- NPC: `bali-petani` dan `jogja-pengrajin-perak` terpasang dengan pose kerja.

Riwayat persiapan (sebelum seni): semua zona adalah **blockout yang bisa dimainkan** di `?seni=review`. Datanya ada di `dunia/data/zona-wave3.js` dan `npc-wave3.js`. Blockout sudah memuat:

- jalan, solid, prop, spot, exit dan entry;
- NPC bernama dan keramaian;
- kendaraan parkir.

Pintu balik baru:

- Sanur entry `timur` (kedatangan dari Ubud);
- Keraton entry `timur` (kedatangan dari Kotagede);
- exit Sanur `kuta` sekarang mendarat di entry `timur` Kuta.

Iboih tidak diubah. Kota Sabang dan Balohan mendarat di entry `jalan` Iboih, di samping exit ojek yang sudah ada.

Seni Codex menggantikan blockout. Setelah master terpasang, geometri dijiplak ulang dari lukisan, sama seperti Wave 2. Lukisan boleh memperbaiki komposisi blockout selama POI, exit dan konektivitas tetap ada.

## Paket kontrak per zona

Sama seperti Wave 1 dan Wave 2:

- `docs/sprint2/kontrak/<zona>.json`: dibuat oleh `node tools/dunia/kontrak-zona.cjs`. Field `gelombang: 3`.
- `docs/sprint2/bukti/peta-<zona>.png`: denah seluruh zona (`node tools/dunia/peta-blockout.cjs <zona,...>`).

Kalau dokumen ini dan JSON berbeda, **JSON yang berlaku**.

## 0. Aturan bersama

Aturan berikut berlaku tanpa perubahan:

- `KONTRAK_ZONA_WAVE1.md` §0: format, kamera, skala Zila 95 u, oklusi, gaya, paket PR, outfit;
- `KONTRAK_ZONA_WAVE2.md` §0.8: lukisan per sektor 1536×1024 resolusi penuh dengan overlap ≥ 128 px, **tanpa upscale**; isi `sektor/` dan `sektor.json` di PR;
- `KONTRAK_ZONA_WAVE2.md` §0.9: tempat sakral dan budaya.

Pembanding mutu: hasil final Wave 2 (Keraton, Prambanan, Uluwatu, Sanur S03) ditambah Bedroom V2 dan Mixue R2.

Gerbang tetap:

- `approved:false` sampai owner menyetujui. Persetujuan arah visual bukan persetujuan aset runtime.
- Draft PR ke `claude/p1_4-adegan-oyen`, tanpa merge ke main.
- Sprite lock Zila 63 file utuh. Sprite, outfit, walk atlas Zila dan Bedroom V2 tidak disentuh.
- Master PNG lossless di `arsip/master-seni`.
- Workflow Q dan Policy R.

Catatan teknis dari review Wave 2, wajib dihindari:

- **Halo stiker persegi.** Prop yang ditempel di atas paving (kios, loket, tenda) tidak boleh meninggalkan kotak paving dengan warna atau skala berbeda di sekitarnya.
- **Tekstur serat halus berulang.** Pasir dan rumput jangan diberi tekstur serat frekuensi tinggi yang seragam.
- **Sambungan lurus antarsektor.** Overlap harus mencampur skala paving, bukan hanya warna.

Perempuan Aceh di Sabang memakai hijab. Tempat sakral hanya dilihat dari jalur publik:

- pura desa di Ubud;
- gapura Masjid Gedhe dan makam raja di Kotagede.

## 1. `bali-ubud`: desa, sungai dan pasar seni

- **Cahaya:** pagi lembap, kabut tipis di atas sawah, hijau pekat.
- **Komposisi (utara → selatan):**
  - sawah subak, y 0–700, dengan pura desa di barat laut (hanya dilihat dari seberang sungai);
  - sungai kecil, y 700–820, dengan **tiga pintu air** di x 700 / 1100 / 1500;
  - jalan desa, y 820–1100;
  - pasar seni di barat dan kafe di timur, y 1100–1600;
  - parkir, y 1600–2000.

  Pematang naik ke timur laut menuju Tegallalang (x 2300–2440).
- **POI (6):** Tiga pintu air (`Atur`); Pura desa (lihat dari jalan); Pandang sawah; Pasar seni Ubud; Kafe (`Mampir`); Meja kafe (duduk).
- **Aktivitas:** atur air subak (memakai ulang logika puzzle tiga pintu air lama), lihat lukisan dan ukiran, mampir kafe.
- **NPC:** Pak Made (petani subak, rupa baru `bali-petani`), Bu Ketut (lapak seni), Bli Komang (kafe). Keramaian 11.
- **Koneksi:**
  - motor ke Sanur (entry `timur`);
  - pematang ke Tegallalang;
  - Bedugul "nanti".
- **Referensi:** `assets/bali/ubud.webp`, `ubud-1/2`, `spot-ubud-water.webp`, `spot-ubud-aside.webp`. Hanya referensi komposisi; jangan disalin.

## 2. `bali-tegallalang`: sawah terasering

- **Cahaya:** siang terang, bayangan pohon kelapa di tepi teras.
- **Komposisi:**
  - lereng terasering memenuhi utara;
  - loop pematang (dua jalur horizontal y 500 dan y 1000, tiga jalur vertikal) ke gubuk petani;
  - teras pandang di selatan dengan warung dan rangka ayunan;
  - jalan ke Ubud.
- **POI (5):** Titik pandang terasering; Warung pandang (`Mampir`); Ayunan (opsional, dilihat saja); Gubuk petani; Jalan pematang.
- **NPC:** Pak Wayan (petani, `bali-petani`), Bu Nyoman (warung). Keramaian 8.
- **Koneksi:** jalan ke Ubud (entry `sawah`).

## 3. `bali-kuta`: pantai senja

- **Cahaya:** senja; matahari rendah di atas laut di utara layar; pasir keemasan.
- **Komposisi:**
  - laut di utara;
  - pantai pasir lebar dengan rak papan selancar, payung dan kursi pantai, dan pos penjaga pantai;
  - promenade;
  - deretan toko: suvenir, kafe pantai, toko papan selancar, warung. Toko generik, tanpa merek.
  - jalan dan parkir di selatan.
- **POI (6):** Senja di Kuta; Rak papan selancar; Pos penjaga pantai; Toko suvenir; Kafe pantai (`Mampir`); Warung (opsional).
- **NPC:** Bli Gede (peselancar), Penjaga pantai, Bu Made (suvenir). Keramaian 13. Ada jukung parkir di pasir.
- **Koneksi:**
  - motor ke Sanur dari tepi timur (entry `barat` Sanur);
  - taksi ke GWK (entry `papan`);
  - Tanah Lot "nanti".
- Exit Sanur `kuta` mendarat di entry `timur`, dan exit GWK `kuta` mendarat di `parkir`.

## 4. `jogja-kotagede`: gang heritage dan perak

- **Cahaya:** pagi; tembok kapur tua, genteng coklat, bayangan gang sempit.
- **Komposisi:**
  - jalan utama, y 900–1150, dengan rumah joglo dan fasad Rumah Kalang;
  - gang utara ke gapura paduraksa Masjid Gedhe (hanya dilihat, tidak dimasuki);
  - Pasar Kotagede di timur laut;
  - gang selatan ke lorong pengrajin perak, dengan bengkel dan toko.
- **POI (6):** Gapura Masjid Gedhe (lihat dari gang); Rumah joglo; Rumah Kalang; Pasar Kotagede (kipo); Bengkel perak; Toko perak.
- **NPC:** Pak Harjo (pengrajin perak, rupa baru `jogja-pengrajin-perak`), Mas Bayu (pemandu), Bu Sri (kipo). Keramaian 10. Andong dan becak parkir.
- **Koneksi:**
  - andong ke Keraton (entry `timur` Keraton, baru);
  - parkir ke atlas Jogja.
- **Batas:** masjid dan makam raja hanya dilihat. Tidak ada jual-beli di dekat gapura.

## 5. `jogja-merapi`: tur jeep lava (pandangan publik)

- **Cahaya:** pagi cerah; Merapi berasap tipis memenuhi latar utara (tidak bisa dijalani).
- **Komposisi:**
  - base camp jeep di selatan dengan pos sewa jeep dan warung;
  - jalur jeep naik ke titik pandang;
  - jalur lintas ke rumah sisa erupsi (museum, barat) dan bunker (timur, dilihat dari luar);
  - batu besar bawaan lahar.
- **POI (6):** Pandang Merapi; Rumah sisa erupsi; Bunker (dari luar); Batu besar (opsional); Pos sewa jeep; Warung (`Mampir`).
- **NPC:** Mas Joko (sopir jeep, `bromo-sopir` dipakai ulang), Mbak Ratri (pemandu). Keramaian 8. Jeep parkir dan satu jeep naik-turun jalur.
- **Koneksi:** jeep ke Prambanan (entry `kedatangan`).
- **Batas:** hanya tempat aman dan publik. Tidak ada jalur ke kawah.

## 6. `bromo-savana`: Bukit Teletubbies

- **Cahaya:** siang sejuk; bukit hijau bergelombang dengan dinding kaldera di utara.
- **Komposisi:**
  - savana terbuka yang hampir seluruhnya bisa dijalani;
  - dua warung tenda;
  - tikar piknik;
  - batu;
  - parkir jeep di selatan.
- **POI (5):** Bukit hijau; Titik foto savana (`Foto`); Tikar piknik; Warung tenda (`Mampir`); Ilalang & bunga liar (opsional).
- **NPC:** Pak Tengger (penyewa kuda), Bu Sumi (warung). Keramaian 8, ditambah jeep dan kuda.
- **Koneksi:** jeep ke Lautan Pasir (entry `jeep`).
- **Larangan:** tidak ada tekstur serat rumput berulang (catatan #229).

## 7. `sabang-balohan`: pelabuhan kedatangan

- **Cahaya:** pagi terang; air teluk biru-toska.
- **Komposisi:**
  - dermaga kapal cepat di utara, dengan kapal bersandar dan perahu;
  - pelataran dermaga, terminal penumpang, loket tiket, warung kopi dan bangku tunggu;
  - parkir ojek dan labi-labi di selatan.
- **POI (6):** Kapal cepat; Papan selamat datang (memakai ulang komposisi `kedatangan-aceh.webp`); Loket tiket; Ruang tunggu; Warung kopi (`Mampir`, kopi sanger); Bangku tunggu (duduk).
- **NPC:** Petugas pelabuhan, Bang Rizal (ojek), Kak Cut (warung, berhijab). Keramaian 10.
- **Koneksi:**
  - ojek ke Kota Sabang (entry `pelabuhan`);
  - labi-labi ke Iboih (entry `jalan`);
  - kapal ke atlas.

## 8. `sabang-kota`: kota tepi laut

- **Cahaya:** sore hangat; kapal kecil di teluk.
- **Komposisi:**
  - Teluk Sabang di utara;
  - taman tepi laut dengan pagar, bangku dan gazebo;
  - jalan kota;
  - deretan toko dan kuliner: toko kelontong, kedai kopi, warung sate gurita, toko oleh-oleh;
  - lorong ke selatan.
- **POI (6):** Teluk Sabang; Bangku taman (duduk); Gazebo (opsional); Kedai kopi (`Mampir`); Sate gurita (`Mampir`); Toko oleh-oleh.
- **NPC:** Bang Udin (sate gurita), Pak Usman (nelayan), Bang Fadil (kedai kopi). Keramaian 11, perempuan berhijab.
- **Koneksi:**
  - ojek ke Balohan (entry `parkir`);
  - motor ke Iboih (entry `jalan`);
  - Anoi Itam "nanti".

## 9. NPC dan kendaraan

- **Rupa baru (2):** `bali-petani` (Ubud, Tegallalang) dan `jogja-pengrajin-perak` (Kotagede). Format, skala dan atlas sama dengan `KONTRAK_NPC.md` §9: walk 4 arah, idle dan pose kerja.
- **Rupa dipakai ulang:** semua peran lain, termasuk `bromo-sopir` di Merapi, `sabang-pedagang` dan `aceh-pemuda` di Sabang, dan `bali-peselancar` di Kuta.
- **Kendaraan:** atlas yang ada saja.
  - Kotagede: andong dan becak;
  - Merapi: jeep (parkir dan rute);
  - Savana: jeep dan kuda;
  - Balohan: perahu;
  - Kuta: jukung.
- Harmonisasi gaya NPC dengan Zila tetap backlog (BK-1..BK-5) dan **tidak menahan** ekspansi regional.

## 10. Urutan kerja yang disarankan

Zona berjalan paralel. Zona yang selesai langsung diintegrasikan tanpa menunggu zona lain.

1. `bali-ubud` dan `jogja-kotagede`: 6 sektor, aset lama paling banyak.
2. `bali-kuta` dan `bromo-savana`: 9 sektor, komposisi sederhana.
3. `sabang-balohan` (4 sektor) lalu `sabang-kota`.
4. `jogja-merapi`, lalu `bali-tegallalang`.
