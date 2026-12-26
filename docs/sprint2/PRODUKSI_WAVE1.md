# Produksi Wave 1: tiga jalur (dibuka 14 Desember 2026)

Owner menyetujui **arah visual** enam sampel map R2 (#177–#182) dan empat NPC pilot R2 (#184) untuk produksi. Persetujuan arah visual bukan persetujuan final aset runtime: semua tetap `approved:false`, Draft PR, base `claude/p1_4-adegan-oyen`, tanpa merge ke main.

Acuan: checkpoint `8cf4f86`. Kontrak yang berlaku dan **tidak diubah**:
- `docs/sprint2/KONTRAK_ZONA_WAVE1.md`: map;
- `docs/sprint2/KONTRAK_NPC.md`: NPC dan Mixue;
- `docs/sprint2/STANDAR_LIVING_WORLD.md`: kriteria "hidup".

Engine, blockout, pipeline (`potong_zona.py`, `pasang_npc.py`) dan optimasi atlas sudah lulus dan tidak diulang. Ketiga jalur berjalan paralel; tidak ada jalur yang menunggu jalur lain. Setiap paket yang lolos `--cek` langsung diintegrasikan Claude menjadi playable terpadu.

## Jalur 1: enam master map (#170, sampel #177–#182)

**Isi PR:** satu zona per PR, berisi `art/dunia/<zona>/`:
- `latar.png`: tepat seukuran dunia, 1 u = 1 px;
- `oklusi/<id>.png`: kanvas sama, hanya piksel penutup yang **disalin dari `latar.png`**;
- `atas/<id>.png`: opsional;
- `seni.json` berisi base y tiap oklusi.

**Bukti di PR:**
- overlay `latar.png` × peta kontrak;
- Zila 1u1px di titik interaksi;
- `zila-lock.txt`;
- master lossless dan checksum.

| Zona | Ukuran `latar.png` | Sampel | Catatan produksi |
|---|---|---|---|
| `bali-gwk` | 3400 × 3200 | #177 | Flagship. Monumen R2 (Wisnu di atas Garuda) dipakai utuh. Oklusi minimal: base panggung, pohon/pot, pagar, base monumen. |
| `jogja-malioboro` | 1800 × 4300 | #178 | Slot becak trotoar timur kosong (becak = aktor). Akses ke Beringharjo sesuai exit kontrak. |
| `jogja-beringharjo` | 1600 × 1200 | #179 | Interior. Pintu belakang tertutup, los menempel base. Oklusi los dan tiang. |
| `sabang-iboih` | 3200 × 2000 | #180 | Laut di atas tetap lukisan; perahu yang berangkat = aktor. Kaki kelapa dan semak sudut seperti R2. |
| `bromo-penanjakan` | 2000 × 2400 | #181 | Dek R2: material, jalur tengah, 2 bangku, teropong, papan, 2 anak tangga. |
| `bromo-cemoro-lawang` | 2800 × 1800 | #182 | Jeep parkir boleh dilukis; jeep yang berangkat = aktor. Kabut pagi tidak menutup jalur. |

**Geometri:** data mengikuti lukisan (#170, tabel penyesuaian). Selisih kecil footprint/collision/anchor tidak perlu dilukis ulang; Claude menyesuaikan data saat integrasi. Kalau ada keraguan, tulis koordinatnya di PR.

**Urutan:** kirim GWK lebih dulu bila memungkinkan, tetapi zona lain tidak perlu menunggu. Zona yang paling cepat selesai, itu yang pertama terintegrasi.

## Jalur 2: 16 NPC regional (#183/#184)

**Format** (sudah tetap, `KONTRAK_NPC.md` §2):
- grid `npc.json`, sel **256 × 320**, pivot **(128, 304)**, 2,5895 px/u, skala sumber sama dengan pilot R2;
- baris: bawah/kiri/kanan/atas × idle0–1 + jalan0–3; pose mulai baris 4;
- tidak ada piksel terpotong di tepi sel;
- validator `python3 tools/dunia/pasang_npc.py --cek art/npc/<rupa>`.

Dikirim dalam empat paket agar map yang membutuhkannya bisa diisi bertahap:

| Paket | Rupa (tinggi u) | Pose wajib selain idle/jalan |
|---|---|---|
| **N1 GWK** | `bali-penari` (96), `wisatawan-b` (100), `wisatawan-c` (95, berhijab), `keluarga-ibu` (96, kerudung) | penari `kerja` = menari (6–8 frame, hadap bawah; jalan opsional); wisatawan-b/c `duduk` |
| **N2 umum** | `keluarga-ayah` (104), `anak` (70), `lansia` (92, jalan pelan), `pedagang` (96) | ayah/lansia `duduk`; pedagang `kerja` (jalan opsional) |
| **N3 Jogja** | `jogja-kusir` (100), `jogja-pedagang` (94), `jogja-pelajar` (100) | pedagang `kerja`; pelajar `duduk`; kusir boleh tanpa jalan (idle 4 arah, utamakan kanan) |
| **N4 Sabang + Bromo** | `sabang-nelayan` (100), `sabang-pedagang` (95, kerudung), `bromo-sopir` (102), `bromo-warga` (98), `wisatawan-dingin` (98) | nelayan boleh tanpa jalan; sisanya idle + jalan |

Peran dan pakaian ada di `ZDUNIA_RUPA` (`dunia/data/npc-wave1.js`). Ketentuan:
- pakaian sopan;
- tanpa logo merek;
- perempuan Muslim berkerudung sesuai daerahnya.

**Pemeriksaan per paket:**
- jalan alami, kaki menapak (langkah stabil);
- variasi idle;
- tidak kembar berdampingan (warna/aksesori jelas berbeda antar-rupa);
- sit/work pose pada anchor zona;
- oklusi;
- kepadatan A05 dengan banyak atlas;
- tidak bocor cache antar perjalanan.

Populasi tetap 85 NPC di enam map (`KONTRAK_NPC.md` §4); optimasi bukan alasan mengosongkan area.

## Jalur 3: NPC Mixue (#183, PR #185)

Spesifikasi terkunci di `KONTRAK_NPC.md` §7:
- ID dan tinggi, anchor, arah pose, jalur, kursi T1/T3;
- cue cup (`bawa`, `jalan-bawa`, `makan`, `buang`);
- `potong` staf.

Latar R2 bersih, tanpa patch. Urutan paket:
- **X1:** `mixue-kasir`, `mixue-peracik`, `mixue-kebersihan`;
- **X2:** `aceh-mahasiswi`, `aceh-pemuda`, `aceh-ibu`, `aceh-pelajar`.

Format sama dengan jalur 2.

## Integrasi (Claude)

Setiap paket yang masuk ke Draft PR:
1. **Map:** `potong_zona.py --cek` → potong → sesuaikan data geometri → `test-dunia` + `test-dunia-format` + `test-dunia-npc` → playable zona.
2. **NPC:** `pasang_npc.py` → `test-dunia-npc` (N1–N14) / `test-mixue-npc` (M1–M11) → playable.
3. Regresi penuh, sprite lock 63, commit ke `claude/p1_4-adegan-oyen`, komentar review di PR paket, link playable.

**Definisi map HD playable:** master penuh terpasang, NPC nyata (bukan placeholder) terpasang di zona itu, uji zona dan regresi lulus, A05 emulasi diukur. Perangkat fisik dilaporkan terpisah.

K2 dan D'Mentai tetap mengikuti gerbangnya sendiri.
