# DRAF (belum dikirim): F1 karakter utama dengan identitas sprite lemari

Status: **DIHENTIKAN oleh pemilik (2026-12-08, §22). Tidak dikirim ke Codex; jangan dipakai.** Dasarnya F1_R3_REVIEW.md §21; disimpan hanya sebagai arsip.

Ini bukan revisi massal. Yang diminta hanya karakter utama (`original` / Pink kesayangan). Outfit lain tidak
disentuh.

## Kenapa perlu gambar baru

Pemilik menyukai **gerakan halus F1**. F1 punya 12 cel jalan per arah, ditambah cel start, stop, settle, dan K4.
Tetapi pemilik lebih menyukai **tampilan karakter dari menu lemari**: chibi, kepala besar, wajah, rambut, dan
setelan pink.

Sprite lemari untuk karakter utama hanya punya **3 gambar per arah** (`assets/bersama/zila-jalan-<arah>-1..3.webp`):
satu idle dan dua langkah. Kandidat C (`?zila=hybrid`) sudah memakai controller dan timing F1 dengan 3 gambar itu.
Hasil terukurnya:
- hanya 3 pose per siklus, padahal F1 punya 12–14;
- perubahan siluet per ganti gambar sampai 0,25;
- tidak ada gambar transisi saat mulai dan berhenti.

Kehalusan F1 tidak bisa dipertahankan tanpa pose tambahan.

## Yang diminta (4 arah × 28 cel = 112 cel)

- **Identitas:** sama dengan sprite lemari `original`, yaitu proporsi kepala:badan, wajah, rambut dan pita, serta
  setelan pink dan kaus kaki. Acuannya:
  - `assets/bersama/zila-jalan-<arah>-1.webp`, dan
  - atlas ternormalisasi `assets/karakter/zila/v2-temp/original.webp` (kolom idle0).
- **Gerak:** ikuti F1 beku cel demi cel. Posisi kedua sol di setiap cel sama dengan cel F1 beku pada arah dan
  nomor yang sama (toleransi 0,5 px). Dengan begitu data gerak, pivot, gerbang (berhenti ≤ 0,35 s, ≤ 15 u,
  K4 ≤ 9 u), dan controller dipakai ulang tanpa diubah.
- **Kontrak:** sama dengan F1:
  - frame 224×272 (kiri/kanan) dan 224×312 (bawah/atas);
  - pivot (112, 264);
  - tinggi figur 246 px;
  - nama cel sama (`walk-<d>-0..11`, `idle-<d>-0/1`, `start-<d>-0/1`, `settle-<d>-<L|R>-0/1`,
    `stop-<d>-<L|R>-0/1/a/b`).
- **Paket baru:** `art/submissions/bedroom-v2-f1-lemari-<arah>/`, dengan `approved:false`. **Paket F1 beku tidak
  boleh diubah.**

## Gerbang

```
python3 tools/zila-v2/check_frames.py art/submissions/bedroom-v2-f1-lemari-<d> --k4
python3 tools/zila-v2/motion_audit.py art/submissions/bedroom-v2-f1-lemari-<d>/base --cycle 60 --k4 --gate 110 --dirs <d> --manifest art/submissions/bedroom-v2-f1-lemari-<d>/manifest.json
python3 tools/zila-v2/f1_freeze.py --check
```

Setelah lolos, Claude membangun sheet `f4lemari`. Mode `?zila=hybrid` kemudian memakai sheet itu menggantikan
3 gambar, dengan controller yang sama.
