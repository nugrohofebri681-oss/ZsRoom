# Backlog Sprint 2: renovasi peta paralel (Bromo, Bali, D'Mentai)

Sprint 2 berfokus pada renovasi peta secara paralel. Dokumen ini hanya menyusun pekerjaan dan dependensinya. Audit ada di `AUDIT_SPRINT2.md`, kontrak untuk Codex ada di `KONTRAK_CODEX_SPRINT2.md`.

> **Perubahan scope (#170).** Batasan "peta dan geometrinya tidak diubah" untuk Bromo dan Bali pada dokumen ini **digantikan** oleh remake dunia regional. Seluruh destinasi perjalanan dibangun ulang menjadi kawasan yang bisa dijelajahi: 28 kawasan, dengan gelombang 1 yang sudah berupa blockout playable di mode review. Rinciannya ada di `ATLAS_REGIONAL.md` dan `KONTRAK_ZONA_WAVE1.md`.
>
> Pekerjaan di bawah tetap berlaku dengan penyesuaian berikut:
> - adegan popup (B1, L1, L2) tetap boleh diproduksi, dan nanti dipasang di POI zona baru (warung teh Cemoro Lawang / Penanjakan, Sanur, Ubud) setelah zonanya disetujui;
> - map lama tetap menjadi legacy pemain sampai saat itu;
> - D'Mentai (D1–D3) tetap mengikuti dependensi Mixue (G2);
> - K2 tetap berjalan dan tidak memblokir produksi travel.

Yang tetap berlaku:
- Workflow Q dan Policy R;
- ZAdegan;
- sprite lock 63 file;
- `approved:false`;
- master di branch `arsip/master-seni`;
- Draft PR, tanpa merge ke main.

## 0. Dependensi global (lintas peta)

| ID | Dependensi | Pemilik | Memblokir |
|---|---|---|---|
| G1 | K2: pilot **piyama** biru disetujui owner. Setelah itu 15 adegan biru berjalan paralel dengan renovasi peta. 6 outfit lain dimulai setelah standar biru selesai | owner → Codex | hanya adegan kamar. **Bromo dan Bali tidak bergantung pada G1**: outfitnya milik lokasi (`bromo-*`, `bali-*`); `bromo-blue` adalah windbreaker, bukan piyama |
| G2 | Persetujuan visual Mixue + M1, termasuk revisi #160 | owner / Codex | pola toko yang dipakai ulang D'Mentai |
| G3 | Owner mengaktifkan pilihan sate (Sabang) dan bakpia (Jogja): `ADEGAN.pilihanBaru`. Seni dan jalur kode sudah siap (#166/#167) | owner | dua pilihan menu baru |
| G4 | Portrait ekspresi Zila: `approved:false`, sehingga pemain belum melihat potret | owner | tampilan potret di semua peta |

## 1. Bromo

Peta dan geometrinya **tidak diubah**. Aktivitas ditambahkan lewat manifest popup.

| ID | Pekerjaan | Jenis | Dependensi | Uji |
|---|---|---|---|---|
| B0 | Audit penutupan Bromo dengan pola `PENUTUPAN_MIXUE.md`: spot, dialog Policy R, save/travel, A05 | kode/audit | — | tes baru `test-bromo-tutup` |
| B1 | `bromo-teh-manis` di kedai (`coffee`), pilot `bromo-maroon` | seni + jalur ZAdegan di `bCoffee` | — | pola `test-t1` (fallback cangkir CSS) |
| B2 | foto sunrise | **tetap** (sudah bagus) | — | — |
| B3 | `bromo-pasir-hati` setelah mini-game hati; tanpa spot kawah baru | seni (prioritas rendah) | B1 | fallback |

## 2. Bali (Sanur, Ubud, Uluwatu)

S02 Sanur tidak diubah.

| ID | Pekerjaan | Jenis | Dependensi | Uji |
|---|---|---|---|---|
| L0 | Jembatan: muat `inti/` (ZSeni, ZAdegan, popup, dialog) di `bali.html` (iframe); audit penutupan tiga lokasi | kode | — | `test-bali-tutup` |
| L1 | `sanur-layangan` (`idle` 2 + `tarik` 6), outfit `bali-sanur` | seni + jalur | L0 (kode); seni boleh paralel | fallback layangan CSS |
| L2 | `ubud-main-air` sebagai hadiah setelah puzzle pintu air | seni + jalur | L0 | fallback (puzzle saja) |
| L3 | Uluwatu duduk lihat senja | **tetap** (ilustrasi lama baik) | — | — |

## 3. D'Mentai (setelah G2)

| ID | Pekerjaan | Jenis | Dependensi | Uji |
|---|---|---|---|---|
| D-a | Tes karakterisasi kasir lama (`test-dmentai`, kasir saja) | kode | — | wajib hijau sebelum D0 |
| D0 | Pindahkan D'Mentai ke ZLok/ZToko: alur pelanggan (pesan → tunggu → ambil → makan) **di samping** mini-game kasir yang ada | kode | G2 | tes kasir lama tetap hijau + `test-dmentai` baru |
| D1 | Katalog dimsum sumber riset + kondisi produk (pola builder M1) | data/kode | D0 | pola `test-m1` dengan fixture |
| D2 | Interior HD (A2 di P0_AUDIT): posisi POS dan uap dipertahankan | seni | D0, keputusan owner | oklusi pola `test-r2` |
| D3 | Seni produk dimsum + kemasan per tahap | seni | D1 | 411-style matrix |
| D4 | Landscape `#dsPanel` + keluar dengan transisi | kode | — | — |

## 4. Urutan paralel yang disarankan
- **Jalur kode:** B0 + L0 + D0, karena tidak menunggu seni.
- **Jalur seni Codex:** B1 dan L1 setelah G1; D3 setelah D1.
- **Jalur owner:** G1 → G2 → G3. Owner tidak perlu menunggu kode.

## 5. Status penyelesaian per peta (penutupan Sprint 1)

| Peta | Gameplay | Seni adegan | Persetujuan visual |
|---|---|---|---|
| Kamar (Bedroom V2) | selesai, terkunci | K1 selesai; K2 pilot piyama biru menunggu owner | menunggu |
| Mixue | **selesai teknis** (`docs/mixue/PENUTUPAN_MIXUE.md`) | M1 selesai teknis: 40 produk, 46 varian, 137 sel, 411 tahap×peran; revisi #163 masuk | menunggu |
| Sabang | kelapa, jeruk, teh dan main air aktif di jalur resmi; sate siap dengan gerbang owner | 5 adegan (#153, #164, #165, #166, #168) | menunggu |
| Jogja | menu angkringan tetap; bakpia siap dengan gerbang owner | #167 | menunggu |
| Bromo / Bali | tanpa perubahan | Sprint 2 (B1, L1, L2) | — |
| D'Mentai | tanpa perubahan | Sprint 2 setelah G2 | — |

## 6. Backlog terpisah setelah Wave 1 (dicatat saat Wave 2 dibuka)

Wave 1 diterima sebagai dasar produksi lanjutan (uji owner di Samsung A05 tanpa gangguan performa berarti). Ini **bukan** persetujuan final semua aset runtime. Butir di bawah dikerjakan sebagai lajur sendiri. **Wave 1 tidak diulang hanya untuk menyelesaikan backlog ini.**

| ID | Butir | Catatan |
|---|---|---|
| BK-1 | **NPC Visual Harmonization** | Gaya NPC didekatkan ke chibi anime Zila. Dikerjakan **setelah renovasi regional**. Sprite Zila tidak diubah. NPC tidak digambar ulang seluruhnya sekarang. Perbedaan gaya NPC–Zila saat ini diterima. |
| BK-2 | K9 + render Bedroom V2 di bawah popup | Pre-existing. A/B terkontrol Wave 1: 0/8 gagal lama dan baru (`HASIL_WAVE1_FINAL.md`). |
| BK-3 | Pose duduk outfit Bromo | Pose duduk untuk outfit lokasi Bromo di adegan popup. |
| BK-4 | Varian subuh Penanjakan | Latar subuh sebelum sunrise untuk zona Penanjakan. |
| BK-5 | Uji fisik formal A05 | Protokol tertulis di perangkat nyata: fps, memori, panas, waktu muat per zona. |

| BK-6 | Potong ulang oklusi Borobudur `pohon-1/2` dan Bedugul `pohon-3` | Dicatat saat integrasi Wave 4. Mitigasi sementara: pangkal ranting dibuat solid. Lihat `KONTRAK_ZONA_WAVE4.md`. |
| BK-7 | Komposisi plaza Ubud, pinggir topi & lipatan kamen petani | Catatan visual kecil Wave 3, belum dikerjakan. |
| BK-8 | K9 dekat ambang di lingkungan CI | Pernah gagal sekali (Wave 3) lalu lulus di A/B berulang. Tidak terkait perubahan zona; dipantau. |
| BK-9 | N9 kuantisasi frame A05 | Median diukur per frame 16,7 ms, jadi nilainya melompat 16,7 → 33,3 → 50. Pernah gagal sekali di Wave 4 tepat setelah `test-dunia`; A/B base e8c1c20 vs HEAD 4/4 lulus identik. Pertimbangkan pengukuran yang tidak terkuantisasi. |

Tetap dengan gerbangnya sendiri: **K2** dan **D'Mentai** (mengikuti dependensi G2/Mixue).

### Penutupan Sprint 2 (Regional Renovation)

Sprint 2 ditutup secara teknis setelah Wave 4: 29 peta (28 kawasan + interior Beringharjo) punya seni HD final terpasang dalam mode review. Tiga status dilaporkan terpisah:

1. **Lulus teknis:** ya, lihat laporan regresi di komentar #115.
2. **Persetujuan visual owner:** belum diberikan. Semua seni tetap `approved:false`.
3. **Uji ponsel fisik:** belum dilakukan untuk Wave 2–4 (BK-5).

Wave 5 tidak dibuka. Sprint 3 menunggu keputusan owner.

### Sprint 3 dibuka: World Visual Harmonization

Owner menerima geometri dan gameplay Sprint 2. Gaya regional dinilai terlalu semi-realistis dibanding kamar dan Zila. Sprint 3 menyelaraskan gaya dunia dengan Bedroom V2 tanpa mengubah geometri.

- Audit: `docs/sprint3/AUDIT_GAYA.md`.
- Standar permanen: `docs/sprint3/STANDAR_VISUAL.md`.
- Kontrak pilot (Kuta, Ubud, Kawah, satu sektor per zona): `docs/sprint3/KONTRAK_PILOT_GAYA.md`.
- Geometri dibekukan: `docs/sprint3/GEOMETRI_BEKU.json`, dicek dengan `node tools/dunia/beku-geometri.cjs --cek`.

Pengaruh ke butir backlog:
- BK-1 (harmonisasi NPC) mengikuti STANDAR §6 dan baru dibuka sesudah pilot peta disetujui.
- BK-6 (oklusi Borobudur/Bedugul) dan BK-7 (plaza Ubud) dikerjakan saat peta itu dilukis ulang, bukan terpisah.
