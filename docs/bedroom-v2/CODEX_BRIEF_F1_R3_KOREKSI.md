# Codex: koreksi F1 R3 arah kiri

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

## K2. Cel berhenti dari kontak (perlu persetujuan pemilik dulu)

Art sekarang hanya bisa settle dari cel 3 dan cel 9, yaitu saat sepatu tumpu ada di bawah badan.
Kalau tombol dilepas sesudah titik itu, Zila harus berjalan sampai 27,5 u (0,5 s) sebelum berhenti.
Kontrak meminta paling jauh ¼ siklus (15 u). Tambahkan dua pasang cel:

| File | Masuk dari | Isi |
|---|---|---|
| `stop-left-L-0.png`, `stop-left-L-1.png` | `walk-left-0` (kontak kaki kiri) | Sepatu kiri tetap di dunia. Badan maju ke atasnya dan kaki kanan dibawa ke samping. Cel 1 berdiri seperti idle |
| `stop-left-R-0.png`, `stop-left-R-1.png` | `walk-left-6` (kontak kaki kanan) | Sama, dengan kaki kanan sebagai tumpu |

Ketentuan terukur (root di kedua cel = root `walk-left-0/6` + jarak maju yang kamu pilih):

- Sepatu tumpu tetap di posisi dunia yang sama dengan `walk-left-0/6`, **±2 u**. Catat jarak maju
  root per cel di `manifest.json`, misalnya `"stop": {"left": {"L": [7.5, 15.0], "R": [7.5, 15.0]}}`
  (u, dihitung dari root cel kontak).
- Cel terakhir = idle (sepatu ±2 u, kepala IoU ≥ 0,93).
- 75 ms per cel. Renderer menggerakkan root sesuai jarak di manifest.

Dengan entri di cel 0, 3, 6, dan 9, jalan sesudah lepas paling jauh ≈ 13,75 u, dan lepas → idle
≈ 0,32 s di 110 u/s.

**Pilihan lain** (pemilik yang memutuskan): tanpa cel baru, menerima jalan sesudah lepas sampai
½ siklus (27,5 u, 0,5 s).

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
python3 tools/zila-v2/check_frames.py art/submissions/bedroom-v2-f1-r3-1 --r3
```

```bash
python3 tools/zila-v2/motion_audit.py art/submissions/bedroom-v2-f1-r3-1/base --cycle 60 --gate 110 --r3 --manifest art/submissions/bedroom-v2-f1-r3-1/manifest.json
```

Gerbang kedua sekarang juga memeriksa mulai dan berhenti yang **terlihat** (kontrak §4a):

- pendaratan ≤ 2 u;
- berhenti ≤ 2 u di semua fase;
- jalan sesudah lepas ≤ 15 u;
- lepas → idle ≤ 0,35 s;
- mulai ≤ 2 u;
- tekan lagi ≤ 2 u.

Kalau K2 disetujui, Claude menambah dukungan `stop-*` di audit dan pratinjau sebelum kiriman masuk.
Angka `stopPopByPhaseU` / `startPopCurrentWorstU` hanya diagnostik. Jangan dijadikan target.

Terakhir, review visual pemilik di `tools/zila-v2/f1-preview.html?rev=r3` dan di bukti 1×
`docs/bedroom-v2/f1-review/r3/`.
