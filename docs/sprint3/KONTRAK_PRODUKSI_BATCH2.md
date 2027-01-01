# Sprint 3 · Kontrak produksi peta penuh · Batch 2: Bali (7 peta)

Status: **DIBUKA.** Pemilik: "Setujui dan buka Batch 2". Issue produksi ditautkan di handoff #275. Data GWK (§3) sudah disiapkan di `art/dunia/bali-gwk/`, sehingga ketujuh peta bisa dikerjakan paralel. Semua keluaran lewat Draft PR dengan `approved:false`, dan tidak digabung ke main.

Kontrak ini melanjutkan `KONTRAK_PRODUKSI_BATCH1.md`: keluaran §3, aturan §4 dan tinjauan §6 di sana berlaku penuh. Di bawah ini hanya yang baru atau khusus Batch 2.

Acuan:
- `STANDAR_VISUAL.md`;
- pilot R2 (#276–#278);
- peta penuh Batch 1 (#282 Kawah, #283 Ubud, #284 Kuta) beserta `TINJAUAN_BATCH1.md`;
- `GEOMETRI_BEKU.json`.

## 1. Lingkup

| Peta | Dunia | Sektor | Oklusi | Catatan |
|---|---|---|---|---|
| Sanur (`bali-sanur`) | 1536×1920 | 2 (1×2) | 20 + 1 `atas` | Lapisan `atas/bunga-depan` ikut dilukis ulang |
| Tanah Lot (`bali-tanah-lot`) | 2800×2000 | 6 (2×3) | 19 | 3 detail paint pass Sprint 2 |
| Uluwatu (`bali-uluwatu`) | 3000×2600 | 9 (3×3) | 10 | |
| Pantai Pandawa (`bali-pandawa`) | 2800×3000 | 8 (2×4) | 13 | |
| Tegallalang (`bali-tegallalang`) | 2400×2000 | 6 (2×3) | 5 | 8 detail paint pass Sprint 2 |
| Bedugul (`bali-bedugul`) | 2800×2000 | 6 (2×3) | 9 | Membawa BK-6 (`pohon-3`) |
| GWK · Ungasan (`bali-gwk`) | 3400×3200 | disiapkan Claude (§3) | 17 | Peta Wave 1, tanpa master lossless |

Setelah Batch 2, Bali lengkap (9/9) dalam gaya baru. Ketujuh peta bisa dikerjakan paralel, satu PR per zona.

## 2. Aturan baru dari Batch 1

1. **Tepi *detail paint pass* wajib bertransisi.**
   - Poligon tambalan tidak boleh berimpit dengan batas gambar tambalannya di bagian dalam dunia.
   - Beri jarak minimal 64 px dari batas gambar, supaya transisinya punya ruang.
   - Pelajaran dari Kuta: tepi kanan tambalan laut berhenti di x 2266 tanpa transisi, sehingga muncul garis tegak di laut dan cakrawala terpotong.
   - Diperiksa dengan `tools/dunia/tinjau_peta.py`, bagian `tepiPaintPass`.
2. **Pita yang menyambung di seluruh peta** (cakrawala, garis pantai, pagar, trotoar, tepi sawah) dicek bersambung di setiap sambungan sektor dan tepi tambalan, dengan kontras 2×.
3. Yang **tidak** dianggap cacat seni: penanda POI dari UI game (sudut persegi tipis saat Zila dekat). Penanda itu tidak boleh dilukis ke artwork.

## 3. GWK: persiapan data oleh Claude, sebelum Codex melukis

GWK hanya punya tile runtime webp (`assets/dunia/bali-gwk/`, 16 tile dan `oklusi.webp`). **Sudah disiapkan** Claude di `art/dunia/bali-gwk/` (lihat README di sana):
- `latar.png`: tile digabung lossless dari webp runtime. Ini **acuan komposisi**, bukan master, dan tidak dipakai sebagai piksel akhir.
- `sektor.json`: grid 1536×1024 dengan overlap ≥ 128 px (3×4 sektor).
- `oklusi/<id>.png`: mask 17 oklusi yang diekstrak dari atlas `oklusi.webp` dan data `occ`, dengan base dari `GEOMETRI_BEKU.json`.
- `seni.json`, `README.md` dan `SHA256SUMS`.

Langkah ini persiapan data, bukan perubahan geometri: `beku-geometri.cjs --cek` tetap harus lolos. Setelah siap, Claude membuat issue GWK. Codex melukis seluruh sektor native dari awal dengan latar acuan sebagai komposisi.

## 4. Identitas per zona

Gayanya sama, tetapi cahaya dan palet tiap zona tetap sendiri. Tidak semua zona mauve.

### Sanur: matahari terbit
- Pagi keemasan lembut dengan laut toska tenang. Bukan senja mauve Kuta.
- Cahaya dari timur, yaitu dari atas peta (laut).
- **POI:** bibir pantai · sunrise, warung layangan, layangan, bangku promenade, jukung, pasar seni, sewa sepeda, warung kopi, taman bunga.
- **Exit:** GWK, Kuta, Ubud.
- Jukung berwarna-warni di pasir dan laut. Promenade berpaving dengan butiran halus seperti Kuta R2.
- `atas/bunga-depan.png` dilukis ulang dari latar baru dengan tapak yang sama.
- Oklusi (base): `bangku` 744, `jukung` 940, `kios-seni-barat` 1365, `kios-seni-tengah` 1378, `lampu-kanan` 545, `lampu-kiri` 524, `lampu-tengah` 560, `lentera-selatan-kanan` 1760, `lentera-selatan-kiri` 1760, `meja-kopi-barat` 1436, `meja-kopi-timur` 1508, `motor-1` 1716, `motor-2` 1721, `pagar-kiri` 522, `payung` 704, `rak-sepeda` 1370, `taksi` 1738, `taman` 560, `warung-kopi` 1382, `warung` 600.

### Tanah Lot: senja di laut berombak
- Senja koral-keemasan. Laut biru-toska dalam dengan buih ombak, batu karang vulkanik gelap.
- Bedakan dari Kuta: lebih kontras, dengan laut dan batu sebagai fokus.
- **Pura Tanah Lot dan Pura Batu Bolong hanya terlihat dari taman** (`...-dilihat-dari-taman`, base 520 dan 517). Tidak ada akses baru, dan ornamen sakral tidak dijadikan dekorasi.
- Candi bentar berbatu bata dengan ukiran disederhanakan.
- Pasar suvenir: kios kain, kelapa dan suvenir tetap terbaca terpisah.
- **POI:** titik pandang Pura Tanah Lot, Pura Batu Bolong, pasar suvenir, es kelapa muda, warung kopi Bali.
- **Exit:** Kuta.
- Tiga detail paint pass Sprint 2 dilukis ulang dengan aturan §2.1.
- Oklusi (base): `candi-bentar-1/2` 1520, `kios-kain-1/2/3` 1430, `kios-kelapa-1/2` 1439, `kios-suvenir-1/2/3` 1138, `kios-suvenir-4/5/6` 1122, `kios-suvenir-7` 1439, `pohon-1/2` 910, `pura-batu-bolong-dilihat-dari-taman` 517, `pura-tanah-lot-di-batu-karang-dilihat-dari-taman` 520, `warung-kopi` 1620.

### Uluwatu: tebing senja dan Kecak
- Senja ungu-jingga di atas laut lepas. Tebing kapur, hutan tropis rimbun, amfiteater Kecak.
- **Pura Luhur Uluwatu hanya sebagai pemandangan** dari pagar tebing ("Pandangan ke pura").
- Loket dan pinjam sarung tetap terlihat sebagai tempat kain sarung dan selendang.
- Papan awas kera jelas terbaca.
- Obor Kecak hangat, tetapi tidak menyilaukan Zila.
- **POI:** loket & pinjam sarung, papan awas kera, pagar tebing, pandangan ke pura, titik senja, Tari Kecak, obor Kecak.
- **Exit:** GWK, Pandawa.
- Oklusi (base): `gapura-kanan` 1900, `gapura-kiri` 1900, `jeep-mobil` 2450, `loket-sarung` 1930, `pagar-tebing-a` 710, `pagar-tebing-b` 710, `papan-awas-kera` 1330, `pohon-1` 1330, `pohon-2` 1630, `pohon-3` 1150.

### Pantai Pandawa: siang cerah
- Laut toska terang, pasir putih hangat, tebing kapur putih berlapis.
- Lima patung Pandawa di ceruk tebing tetap di ceruknya dan dapat dibedakan. Bentuknya disederhanakan dan tetap hormat.
- Cahaya siang tinggi dengan bayangan pendek.
- Tebing kapur memakai butiran dan lapisan batu R2, bukan bidang putih polos.
- **POI:** titik pandang tebing, patung Yudistira & Bima, patung Arjuna, patung Nakula & Sadewa, warung kelapa muda, sewa kayak, jemuran rumput laut, bibir pantai.
- **Exit:** GWK, Uluwatu.
- Oklusi (base): `jemuran-rumput-laut` 1060, `mobil` 2890, `pagar-pandang-barat` 2620, `pagar-pandang-timur` 2620, `patung-pandawa-ceruk-1` 1510, `patung-pandawa-ceruk-2` 1810, `patung-pandawa-ceruk-3` 2110, `patung-pandawa-ceruk-4` 2410, `payung-kursi-1` 780, `payung-kursi-2` 820, `rak-kayak` 720, `warung-tenda-1` 1060, `warung-tenda-2` 1060.

### Tegallalang: pagi terasering
- Pagi cerah dengan terasering hijau bertingkat dan gunung di kejauhan.
- Satu keluarga visual dengan Ubud: padi R2, air sawah, pematang tanah terakota berbutir.
- Pematang, tangga tanah dan ayunan tetap di posisi beku dan terbaca sebagai jalur.
- Delapan detail paint pass Sprint 2 dilukis ulang dengan aturan §2.1.
- **POI:** titik pandang terasering, warung pandang, ayunan, gubuk petani, jalan pematang.
- **Exit:** Ubud.
- Oklusi (base): `ayunan` 1530, `gubuk-petani` 875, `pohon-1` 1715, `pohon-2` 1510, `warung-pandang` 1610.

### Bedugul: danau berkabut di dataran tinggi
- Sejuk berkabut, biru-abu-hijau. Zona ini sengaja lebih dingin daripada pantai.
- Danau Beratan dengan **meru Pura Ulun Danu yang hanya terlihat dari taman** (`meru-pura-ulun-danu-di-danau-dilihat-dari-taman`, base 414). Tembok area sembahyang (`tembok-pura-area-sembahyang`, base 852) tetap menjadi batas, dan gerbang pura hanya dari luar.
- Kios stroberi, pasar buah Candikuning dan jagung bakar memberi aksen hangat.
- Aspal basah parkir tetap tenang dan berbutir halus, tanpa pantulan yang ramai.
- **BK-6:** mask `pohon-3` (base 1072) dipotong ulang mengikuti siluet baru, dalam batas `oklusi_ulang.py --cek`.
- Tiga detail paint pass Sprint 2 dilukis ulang dengan aturan §2.1.
- **POI:** tepi Danau Beratan, Pura Ulun Danu Beratan, gerbang pura (dari luar), kios stroberi, pasar buah Candikuning, jagung bakar.
- **Exit:** Ubud.
- Oklusi (base): `kios-stroberi-1` 1369, `kios-stroberi-2` 1375, `meru-pura-ulun-danu-di-danau-dilihat-dari-taman` 414, `pasar-buah` 1370, `pohon-1` 957, `pohon-2` 1039, `pohon-3` 1072, `tembok-pura-area-sembahyang` 852, `warung-jagung-bakar` 1370.

### GWK · Ungasan: taman budaya di bukit kapur (setelah §3)
- Siang cerah. Tebing kapur berpahat, Lotus Pond, amfiteater, taman bunga Indraloka.
- **Monumen Garuda Wisnu Kencana dan patung Garuda** tetap langsung dikenali dari siluet dan warnanya, dengan bentuk disederhanakan dalam gaya R2.
- **POI:** gerbang & loket, Tari Barong & Legong, toko suvenir, kain & ukiran, kedai kopi & es kelapa, meja kedai, tebing kapur, Lotus Pond, titik foto Lotus Pond, amfiteater, patung Garuda, taman bunga Indraloka, titik foto Indraloka, Monumen GWK, titik foto Plaza Wisnu.
- **Exit:** drop-off atlas Bali, Uluwatu, Pandawa, Kuta.
- Oklusi (base): `gerbang-loket-1/2` 2794, `kain-ukiran` 2767, `kedai-kopi-es-kelapa` 2340, `kios-timur` 2770, `monumen-garuda-wisnu-kencana` 814, `pagar-lotus-barat/timur` 1410, `panggung-amfiteater` 1442, `panggung-tari` 2414, `papan-kuta` 3005, `papan-pandawa` 3037, `papan-uluwatu` 3037, `patung-garuda` 1186, `pohon-1` 2773, `pohon-2` 2778, `toko-suvenir` 2329.

## 5. Keluaran dan pemeriksaan

- Sama dengan Batch 1 §3: `art/dunia/<zona>/s3/` berisi `latar.png`, `sektor/`, `sektor.json`, `oklusi/` (semua id), `atas/` (Sanur), `seni.json` (base identik), `README.md` dan `SHA256SUMS`.
- Master Sprint 2 tidak ditimpa. `assets/`, `dunia/`, kode, sprite Zila dan Bedroom V2 tidak disentuh.
- Sebelum PR siap ditinjau, Codex menjalankan:

  ```bash
  python3 tools/dunia/tinjau_peta.py <zona> --keluar /tmp/tinjau-<zona>
  ```

  Hasilnya harus lulus gerbang teknis **dan** `tepiPaintPass` kosong. Alat ini juga menjalankan `oklusi_ulang --cek` (dengan halo), `potong_zona --cek`, `beku-geometri --cek` dan lock Zila.
- Claude meninjau lewat renderer di setiap entry, POI dan exit (`tools/dunia/tinjau-peta.cjs`), memperbarui pratinjau HP, lalu pemilik menilai per zona. Integrasi ke `assets/` hanya setelah pemilik menyetujui.

## 6. Di luar lingkup

- Batch 3–5 (Bromo, Jogja, Sabang).
- NPC dan kendaraan (fase N dan K).
- Wave 5 dan zona baru.
- Perubahan geometri atau gameplay.
- Revisi Bedroom V2 atau sprite Zila.
