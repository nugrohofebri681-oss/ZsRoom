# Backlog Sprint 2: renovasi peta paralel (Bromo, Bali, D'Mentai)

Sprint 2 berfokus pada renovasi peta secara paralel. Dokumen ini hanya menyusun pekerjaan dan dependensinya. **Belum ada produksi seni.**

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
| G1 | K2: pilot outfit biru disetujui owner. Setelah itu 15 adegan biru, lalu 6 outfit lain | owner → Codex | adegan per outfit di Bromo/Bali (outfit Bromo memakai `blue`) |
| G2 | Persetujuan visual Mixue + M1, termasuk revisi #160 | owner / Codex | pola toko yang dipakai ulang D'Mentai |
| G3 | Keputusan owner untuk `sabang-makan` dan `jogja-bakpia` (`docs/t1/AUDIT_BERSAMA_DAN_BACKLOG.md` §2) | owner | penutupan T1 |
| G4 | Portrait ekspresi Zila: `approved:false`, sehingga pemain belum melihat potret | owner | tampilan potret di semua peta |

## 1. Bromo

Peta dan geometrinya **tidak diubah**. Aktivitas ditambahkan lewat manifest popup.

| ID | Pekerjaan | Jenis | Dependensi | Uji |
|---|---|---|---|---|
| B0 | Audit penutupan Bromo dengan pola `PENUTUPAN_MIXUE.md`: spot, dialog Policy R, save/travel, A05 | kode/audit | — | tes baru `test-bromo-tutup` |
| B1 | `bromo-teh` di spot `drink`, pilot satu outfit | seni + jalur | G1 | pola `test-t1` (fallback kartu lama) |
| B2 | foto sunrise: hanya bila foto lama dinilai kurang | keputusan owner | — | — |
| B3 | jalan di pasir / tunjuk kawah | seni (prioritas rendah) | B1 | fallback |

## 2. Bali (Sanur, Ubud, Uluwatu)

S02 Sanur tidak diubah.

| ID | Pekerjaan | Jenis | Dependensi | Uji |
|---|---|---|---|---|
| L0 | Audit penutupan tiga spot Bali | kode/audit | — | `test-bali-tutup` |
| L1 | `sanur-layangan` (`idle` 2 + `tarik` 6) | seni + jalur | G1 untuk outfit Bali | fallback |
| L2 | `ubud-air` | seni + jalur | L1 (pola) | fallback |
| L3 | Uluwatu duduk lihat laut: hanya bila ilustrasi lama kurang | keputusan owner | — | — |

## 3. D'Mentai (setelah G2)

| ID | Pekerjaan | Jenis | Dependensi | Uji |
|---|---|---|---|---|
| D0 | Pindahkan D'Mentai ke ZLok/ZToko: alur pelanggan (pesan → tunggu → ambil → makan) **di samping** mini-game kasir yang ada | kode | G2 | tes kasir lama tetap hijau + `test-dmentai` baru |
| D1 | Katalog dimsum sumber riset + kondisi produk (pola builder M1) | data/kode | D0 | pola `test-m1` dengan fixture |
| D2 | Interior HD (A2 di P0_AUDIT): posisi POS dan uap dipertahankan | seni | D0, keputusan owner | oklusi pola `test-r2` |
| D3 | Seni produk dimsum + kemasan per tahap | seni | D1 | 411-style matrix |
| D4 | Landscape `#dsPanel` + keluar dengan transisi | kode | — | — |

## 4. Urutan paralel yang disarankan
- **Jalur kode:** B0 + L0 + D0, karena tidak menunggu seni.
- **Jalur seni Codex:** B1 dan L1 setelah G1; D3 setelah D1.
- **Jalur owner:** G1 → G2 → G3. Owner tidak perlu menunggu kode.

## 5. Status penyelesaian per peta (akhir Sprint 1)

| Peta | Gameplay | Seni adegan | Persetujuan visual |
|---|---|---|---|
| Kamar (Bedroom V2) | selesai, terkunci | K1 selesai; K2 pilot biru menunggu owner | menunggu |
| Mixue | **selesai teknis** (`docs/mixue/PENUTUPAN_MIXUE.md`) | M1 137/137 sel; revisi #160 di Codex | menunggu |
| Sabang | kelapa aktif; jeruk/teh/main-air jalurnya siap | kelapa (#153); 3 menunggu Codex; 2 menunggu keputusan owner | menunggu |
| Jogja | tanpa perubahan | belum (G3) | — |
| Bromo / Bali | tanpa perubahan | Sprint 2 | — |
| D'Mentai | tanpa perubahan | Sprint 2 setelah G2 | — |
