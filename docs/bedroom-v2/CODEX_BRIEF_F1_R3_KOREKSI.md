# Codex: koreksi F1 R3 arah kiri

> **Status 2026-12-05: diterima untuk uji integrasi.** R3.1 (PR #84) lolos semua gerbang resmi
> `--r31` dan dipakai sebagai referensi teknis F1 kiri (`F1_R3_REVIEW.md` §8). Pemeriksaan
> visual akhir (§9) menemukan satu masalah kecil; koreksinya K4 (`CODEX_BRIEF_F1_R31_K4.md`), lalu kiri dibekukan. K2 sekarang memakai
> definisi pemilik: **seluruh** perpindahan root dari lepas sampai idle ≤ 15 u, termasuk cel stop.
> Arah lain: `CODEX_BRIEF_F1_ARAH_LAIN.md`.

Kiriman: PR #79 (`codex/art/f1-r3-left`, `b4249ca`). Review lengkap: `F1_R3_REVIEW.md`.
**Hanya arah kiri.** Jangan kerjakan kanan, atas, atau bawah sampai arah kiri lolos review visual
pemilik. Simpan file R3 yang sekarang; kirim revisi sebagai R3.1 di folder baru
`art/submissions/bedroom-v2-f1-r3-1/`, dengan struktur yang sama.

Semua koordinat memakai px kanvas 224×272 dengan pivot (112, 264). 1 u = 2,589 px. Untuk arah
kiri, maju = x mengecil.

## K1. `walk-left-0`: kaki belakang (wajib)

- Sekarang: sepatu kanan (belakang, toe-off) berpusat di **x 139** px. Run tanah selebar 25 px.
- Seharusnya: **x 150 ± 3** px, setara kaki belakang `walk-left-6` (x 149) sebagai cerminan geraknya.
  Sepatu itu menumpu di `walk-left-11` (x 137,5). Di cel 0 root sudah maju 5 u = 12,9 px, jadi
  sepatu yang sama harus tampil di 137,5 + 12,9 ≈ 150.
- Akibat sekarang: kaki itu lompat 4,4 u setiap siklus (pergantian 11 → 0), juga saat berjalan
  biasa.
- Jangan ubah sepatu depan (kontak kiri, x 73) atau badan. Cek hasilnya lewat **pendaratan 11 → 0
  ≤ 2 u** di gerbang.

## K2. Cel berhenti dari kontak (**disetujui pemilik 2026-12-04**, wajib di R3.1)

Art sekarang hanya bisa settle dari cel 3 dan cel 9, yaitu saat sepatu tumpu ada di bawah badan.
Kalau tombol dilepas sesudah titik itu, Zila harus berjalan sampai 27,5 u (0,5 s) sebelum berhenti.
Kontrak meminta paling jauh ¼ siklus (15 u). Tambahkan dua pasang cel:

| File | Menggantikan | Isi |
|---|---|---|
| `stop-left-L-0.png`, `stop-left-L-1.png` | `walk-left-0` (kontak kaki kiri) | Cel 0 = pose mendarat (seperti `walk-left-0`, kedua kaki menapak). Sepatu kiri tetap di dunia. Badan maju ke atasnya dan kaki kanan dibawa ke samping. Cel 1 berdiri seperti idle |
| `stop-left-R-0.png`, `stop-left-R-1.png` | `walk-left-6` (kontak kaki kanan) | Sama, dengan kaki kanan sebagai tumpu |

Renderer **mengganti** cel kontak dengan `stop-X-0` tepat di awal cel kontak. Pemain melihat
`walk-left-11 → stop-left-L-0`, dan cel `walk-left-0` tidak tampil. Karena itu ada ketentuan
terukur. Root di setiap cel = root awal cel kontak + jarak maju; jarak maju **diukur dari art**,
dari sepatu tumpu.

- **Kontinuitas masuk:** `stop-X-0` menapakkan kedua kaki seperti cel kontak. Kaki belakang ada
  di tempat yang sama dengan sepatu yang menapak di cel jalan sebelumnya (`walk-left-11` / `-5`),
  **±2 u**, dan sepatu depan ada di titik mendarat. Contoh yang benar adalah pose `walk-left-0`
  sendiri (sesudah K1 diperbaiki).
- **Sepatu tumpu tetap di tempat** di kedua cel, **±2 u** di dunia.
- Jarak maju root naik dari cel 0 ke cel 1, paling jauh ½ siklus. Boleh dicatat di `manifest.json`
  sebagai `"stop": {"left": {"L": [0, 13.3], "R": [0, 13.1]}}` (u, dari root awal cel kontak),
  tetapi yang dipakai adalah ukuran dari art.
- Cel terakhir = idle (sepatu ±2 u, kepala IoU ≥ 0,93). Tanpa sambungan rambut (K3).
- 75 ms per cel.

Dengan entri settle di cel 3 dan 9, plus stop di cel 0 dan 6:

- jalan sesudah lepas paling jauh 12,5 u;
- lepas → idle paling lama ≈ 0,31 s di 110 u/s, dan ≈ 0,25 s di 165 u/s.

Angka ini diukur di fixture uji. Badan masih bergerak ≈ 13 u lagi selama cel stop. Gerak ini
bagian dari animasi berhenti, bukan langkah tambahan.

## K3. Sambungan rambut (wajib)

Di cel jalan dan cel transisi, ujung rambut belakang terpotong datar di y ≈ 130 px. Di kiri dan
kanan potongan itu ada pudar gradasi, seperti kepala idle yang ditempel lalu dipotong. Jumlah piksel
semi-transparan di cel jalan sekitar 1.200, padahal idle hanya 783.

Lukis ulang ujung rambut agar menyambung ke badan seperti di idle:

- tanpa garis potong;
- tepi alfa sebersih idle;
- jangan ubah bentuk atau ukuran kepala (IoU ≥ 0,93).

## Gerbang (semua wajib)

```bash
python3 tools/zila-v2/check_frames.py art/submissions/bedroom-v2-f1-r3-1 --r31
```

```bash
python3 tools/zila-v2/motion_audit.py art/submissions/bedroom-v2-f1-r3-1/base --cycle 60 --gate 110 --r31 --manifest art/submissions/bedroom-v2-f1-r3-1/manifest.json
```

Claude kemudian menjalankan `node tools/zila-v2/test-r31-fixture.cjs --delivery art/submissions/bedroom-v2-f1-r3-1`.
Uji ini memutar renderer pratinjau yang asli di semua 12 fase × 3 posisi lepas, di 110 dan 165 u/s,
termasuk mulai, tekan lagi, dan balik arah.

Gerbang kedua sekarang juga memeriksa mulai dan berhenti yang **terlihat** (kontrak §4a):

- pendaratan ≤ 2 u;
- berhenti ≤ 2 u di semua fase;
- jalan sesudah lepas ≤ 15 u;
- lepas → idle ≤ 0,35 s;
- mulai ≤ 2 u;
- tekan lagi ≤ 2 u.

Dukungan `stop-*` sudah ada di audit (`--r31`), validator (`--r31`), dan pratinjau. Dukungan ini
diuji dengan fixture.
Angka `stopPopByPhaseU` / `startPopCurrentWorstU` hanya diagnostik. Jangan dijadikan target.

Terakhir, review visual pemilik di `tools/zila-v2/f1-preview.html?rev=r3` dan di bukti 1×
`docs/bedroom-v2/f1-review/r3/`.
