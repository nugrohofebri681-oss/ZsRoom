# Integrasi Batch 1 Sprint 3: Ubud dan Kawah Bromo

Pemilik: "Setujui dan buka Batch 2". Ubud (#283) dan Kawah Bromo (#282) disetujui untuk integrasi.

## Yang diubah
- Commit art Codex dari #283 dan #282 di-cherry-pick apa adanya ke `art/dunia/<zona>/s3/`, dengan atribusi tetap.
- `potong_zona.py art/dunia/<zona>/s3` memotong art itu ke `assets/dunia/<zona>/`:
  - Ubud: 6 tile dan 11 oklusi;
  - Kawah: 9 tile dan 3 oklusi.
- Script yang sama memperbarui entri kedua zona di `dunia/data/seni-zona.js`. Zona lain tidak berubah.
- Tile runtime **identik byte** dengan yang ditinjau pemilik di `docs/sprint3/pratinjau/aset-b1/`.
- Base oklusi, geometri, walk, POI, NPC dan gameplay tidak berubah (`beku-geometri --cek`: 29 peta). Hanya bbox dan atlas mask yang dipotong ulang mengikuti siluet baru.
- `approved` tetap `false` dan `status` tetap `review`. Art tampil di mode review (Workflow Q) dan menjadi tampilan pemain hanya setelah pemilik sendiri mengubah `approved`.
- Master Sprint 2 (`art/dunia/<zona>/latar.png` dan lainnya) tetap ada sebagai arsip.
- `tinjau_peta.py` lulus untuk kedua zona di cabang ini.

## Regresi penuh, berurutan

| Tes | Baseline `5df4f84` | Integrasi |
|---|---|---|
| test-bedroom | 131/131 lolos | 131/131 lolos |
| test-interactions | 39/39 lolos | 39/39 lolos |
| test-rc1 | 8/8 lolos | 8/8 lolos |
| test-dunia-format | 9/9 passed | 9/9 passed |
| test-dunia-jalan | 2/4 passed | 2/4 passed |
| test-dunia-npc | 14/14 passed | 14/14 passed |
| test-dunia | 42/42 passed | 42/42 passed |
| test-adegan | 22/22 passed | 22/22 passed |
| test-aktivitas-lama | 4/4 passed | 4/4 passed |
| test-inventory | 34/34 passed | 34/34 passed |
| test-k1 | 13/13 passed | 13/13 passed |
| test-k2-pilot | 9/9 passed | 9/9 passed |
| test-k2 | 9/9 passed | 9/9 passed |
| test-t1 | 15/15 PASS | 15/15 PASS |
| test-m1 | 9/9 passed | 9/9 passed |
| test-mixue-npc | 12/12 passed | 12/12 passed |
| test-mixue-pesan | 42/42 passed | 42/42 passed |
| test-mixue-r2 | 37/37 passed | 37/37 passed |
| test-mixue-toko | 29/29 passed | 29/29 passed |
| test-mixue-tutup | 6/6 passed | 6/6 passed |
| test-mixue | 38/38 passed | 38/38 passed |
| test-android-a05 | 14/14 lolos | 14/14 lolos |
| og-album | all checks passed | all checks passed |
| og-room-smoke | 3 check(s) failed | 3 check(s) failed |

Lock Zila: 63 file utuh. Geometri beku: 29 peta utuh. Hasil baseline dan integrasi identik, jadi integrasi tidak menimbulkan regresi.

## Dua kegagalan yang sudah ada sebelum integrasi
1. **`test-dunia-jalan` J2 Malioboro dan J3 Iboih.**
   - Yang ditandai hanya kendaraan Wave 4 (becak, andong, perahu; `ZDUNIA_RUPA[..].kendaraan`), dan posisinya selalu di dalam `lajur` zona (Malioboro [605,160,455,3760], Iboih [0,0,3200,480]).
   - `KONTRAK_KENDARAAN` dan `test-dunia-npc.cjs` sudah mengizinkan kendaraan di lajur, tetapi tes perjalanan Wave 1 belum diperbarui sejak Wave 4.
   - **Diperbaiki** dengan aturan yang sama, di audit posisi dan pelacak per-frame: hanya kendaraan, dan hanya di dalam lajur. NPC pejalan kaki tetap wajib di lantai.
   - Setelah perbaikan: 4/4 lolos dua kali berturut-turut, semua audit `bad` kosong.
2. **`og-room-smoke`: "room lines free of omaygaddd / 😭" (3 viewport).**
   - Cek lama melarang 😭 sama sekali, padahal `ZILA_PERSONALITY_BIBLE.md` §5 (Policy R, commit `02bfa5c`) mengizinkannya.
   - Keputusan pemilik: **"Sesuaikan cek tesnya"**. Dialog tidak diubah.
   - Cek baru mengikuti Bible:
     - larangan "omaygaddd" dan "im so pretty" tetap berlaku;
     - emoji hanya dari set 😭 🙄 🤏🏻 🤍 ✨;
     - paling banyak satu emoji per baris;
     - baris beremoji paling banyak 10 % (Bible: "tidak di setiap baris").
   - Sekarang 4 dari 615 baris beremoji, dan semuanya sesuai aturan. Tes lolos di 3 viewport.
   - Uji negatif: "Omaygaddd", emoji di luar set, dua emoji dalam satu baris, dan emoji di setiap baris semuanya ditolak.
