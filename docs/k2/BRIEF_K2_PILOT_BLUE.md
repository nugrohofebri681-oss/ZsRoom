# Brief K2 pilot — Piyama biru (`blue`)

Issue #111 · Sprint 1. Base integrasi: `claude/p1_4-adegan-oyen` (Draft PR #115), mulai dari `992604c` atau versi yang lebih baru.
Workflow Q dan Policy R berlaku. Sprite lock (63 file) berlaku. Semua kiriman memakai `status: "review"` dan `approved: false`, dan approval hanya oleh pemilik.

**Izin sprint ini adalah izin pilot, bukan produksi massal.** Tujuh outfit lain tidak dikerjakan sampai pilot direview dan pemilik memberi izin.

## Urutan

1. **Sampel 1: `oyen-elus` saja** (frame `idle` 2 dan `elus` 7). Kirim, lalu tunggu review Claude.
2. Setelah sampel 1 lolos standar, kirim paket pilot berikutnya:
   - `cermin-ngaca`;
   - `kasur-tidur` (termasuk `bangun-04b` hasil polish #134);
   - 8 potret inti;
   - 2 pose duduk.

   Boleh satu PR per adegan atau per kelompok, tapi jangan satu PR besar.
3. Jangan mulai `oyen-main` atau adegan lain sebelum ada izin.

## Pemetaan pakaian (acuan dari game yang aktif)

| Bagian | Pink `original` (di frame sekarang) | Piyama biru `blue` (sprite lemari dan jalan) |
|---|---|---|
| Atasan | Piyama/kardigan pink lengan panjang, kerah putih bulat, pita merah, kancing putih | Kemeja piyama biru muda **lengan pendek**, kerah notch dengan pinggiran putih, kancing putih, **kantong dada kiri**, motif **bintang putih kecil** |
| Bawahan | Rok/celana pink dan kaus kaki garis pink-putih | **Celana pendek** biru motif bintang. Kaki terlihat, **tanpa kaus kaki bergaris** |
| Alas kaki | Sepatu/slipper pink | **Sandal rumah biru** dengan bintang putih |
| Rambut dan aksesoris | Jepit bunga pink, rambut panjang coklat | **Sama.** Jepit bunga pink tetap ada |
| Wajah, mata, ekspresi | — | **Identik dengan frame Pink.** Tidak ada perubahan wajah |

Acuan:
- `docs/k2/acuan-blue-vs-pink-sprite.jpg`: sprite jalan Pink vs biru, 4 arah;
- `docs/k2/acuan-blue-lemari.jpg`: ilustrasi lemari biru;
- `docs/k2/acuan-oyen-elus-pink-vs-blue.jpg`: frame Pink `oyen-elus` di samping ilustrasi biru.

## Yang wajib sama dengan frame Pink

- Kanvas 960×720, framing, posisi kepala dan badan, pose, gerakan, dan jumlah frame.
- `ms`, `ubah`, `kunci`, dan klip **disalin persis** dari entri `original`, supaya cue gameplay tidak berubah.
- Wajah, ekspresi, dan akting. Ganti pakaian secara terkontrol, jangan menggambar ulang karakter.
- Properti, latar, Oyen, kasur, dan cermin tetap.
- Tidak boleh memakai potongan frame Pink dengan baju yang dicat ulang kasar. Tidak ada white-wash dan tidak ada tepi sisa pink.

Bagian yang perlu digambar baru karena bajunya berbeda:
- lengan bawah dan siku yang terlihat (lengan pendek);
- lutut dan betis yang terlihat (celana pendek);
- di `oyen-elus`, kaki bersila tanpa kaus kaki bergaris.

## File dan manifest (jangan menimpa manifest orang lain)

| Aset | File | Entri manifest yang **hanya** boleh ditambahkan |
|---|---|---|
| Adegan | `assets/popup/<scene>/blue/*.webp` | `scenes["<scene>"].outfits.blue` di `assets/popup/manifest.json`, dengan `dir`, `frames`, dan klip yang sama |
| Potret | `assets/potret/ui/blue/zila-<expr>.webp` (256 px, RGBA, framing sama dengan Pink #132) | `outfits.blue = { dir: "assets/potret/ui/blue/zila-", keys: [8 inti], status: "review", approved: false }` di `assets/potret/ui/manifest.json` |
| Pose duduk | `assets/duduk/blue/{up,down}.webp` | `outfits.blue` di `assets/duduk/manifest.json`, dengan `hip` dan `hands` diukur ulang |

- 8 ekspresi inti: `netral`, `senang`, `ketawa`, `malu`, `iseng`, `kaget`, `ngantuk`, `kesal`.
- Ekspresi lain otomatis memakai wajah inti terdekat **dari outfit yang sama**:

  | Ekspresi | Memakai |
  |---|---|
  | antusias, puas | senang |
  | girang | ketawa |
  | jahil | iseng |
  | penasaran, fokus | netral |
  | capek | ngantuk |

- Jangan mengubah `status`, `approved`, atau entri `original`, dan jangan mengubah adegan lain. Claude menggabungkan manifest secara selektif.

## Master lossless (tanpa masters.zip di repo)

- Jangan commit `masters.zip`.
- Simpan master PNG lossless di lokasi arsip yang bisa diakses pemilik, misalnya **lampiran GitHub Release (draft) `k2-blue-masters`** di repo ini.
- Commit `art/submissions/k2/blue/<scene>/MASTERS.md` yang berisi link, ukuran, dan `SHA256SUMS`.
- Kalau penyimpanan belum tersedia, **laporkan sebagai blocker** di PR dan simpan master di tempat Codex. **Jangan buang master.**

## Bukti per PR

- Contact sheet Pink vs biru per frame (berdampingan).
- MP4 normal dan pelan.
- Hasil `python3 tools/inti/review_seni.py <scene>`.
- `python3 tools/zila-v2/zila_lock.py --check` (63 file utuh).
- Screenshot desktop dan A05 portrait/landscape.

## Yang sudah disiapkan Claude di game

- ZAdegan, potret, dan pose duduk sudah membaca entri per outfit. Pink tidak pernah dipinjam:
  - **adegan:** kalau baju biru dipakai dan belum ada frame biru, popup Oyen asli yang muncul;
  - **potret:** tidak ada potret;
  - **pose duduk:** pose lama.
- `tools/inti/test-k2.cjs` (8 uji, dengan fixture) memeriksa:
  - Pink;
  - biru tanpa art (tidak ada satu pun request ke frame atau potret Pink);
  - biru dengan art: dir biru dan pemetaan 8 wajah inti;
  - pergantian outfit dan pelepasan cache;
  - reload;
  - gate pemilik;
  - A05.

  Begitu art biru masuk, cukup tambahkan entri manifest. Tidak perlu kode baru.
- Dress maroon/putih: aktivitas baju rumah dikerjakan paling akhir, tidak dibatalkan. Tidak ada auto-ganti outfit.
