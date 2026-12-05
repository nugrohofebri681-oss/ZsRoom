# Codex: F1 kiri R3.1, koreksi kecil K4 (2 cel sisipan)

Dari: Claude (integrasi). Untuk: Codex (art). Pemeriksaan visual akhir 2026-12-05,
atas instruksi pemilik: "Jika ada masalah visual nyata, lakukan koreksi sekecil mungkin
tanpa mengulang seluruh produksi."

**Semua 24 cel R3.1 tetap dipakai dan tidak boleh diubah.** Yang diminta hanya **2 cel baru**.

## Temuan

Bukti di `docs/bedroom-v2/f1-review/r31/`:

- `stop-filmstrip-1x-x3.webp`: frame yang tampil dari lepas tombol sampai idle, di lantai kamar, skala 1×;
- `stop01-onion-1x-x4.webp`: dua frame ditumpuk.

| Yang diperiksa | Hasil |
|---|---|
| stop-0 → stop-1 | **Tidak menyentak.** Kepala maju 5,41 u, sama dengan satu cel jalan (5 u), dan sepatu depan diam. Angka torso 10,7 u ikut menghitung ayunan lengan; jalan biasa sendiri sampai 9,5 u per cel di pita yang sama |
| Lompatan kontak 2,0 u | Di batas, tetapi setara satu px di 1×. Tidak terlihat sebagai sliding |
| **Masuk stop lewat jangkar sepatu belakang** | **Masalah nyata.** Kaki ayun yang sudah terjulur ke depan di `walk-left-4/5` atau `walk-left-10/11` tertarik mundur **10–17 u dalam satu frame** saat `stop-*-0` muncul. Jalan biasa paling banyak 3,9 u. Ini terjadi pada **26 dari 60** posisi lepas (fase 3¼–5 dan 9¼–11). Kakinya di udara, jadi ini bukan sliding, tetapi di 1× terbaca sebagai sentakan kaki ke belakang |

Kenapa tidak bisa diperbaiki di kode saja: kalau jangkar belakang dimatikan, Zila harus melangkah
sampai kontak berikutnya. Jarak berhenti naik ke 27 u dan waktu ke 0,42 s, melanggar batas 15 u
dan 0,35 s, dan pemilik melarang batas dilonggarkan.

## Yang diminta: `stop-left-R-a` dan `stop-left-L-a`

Satu cel sisipan per sisi. Renderer menampilkannya **satu cel (75 ms) tepat sebelum `stop-X-0`**,
hanya saat stop dimasuki lewat jangkar belakang:

- lepas di fase 3¼–5: `stop-left-R-a` lalu `stop-left-R-0`;
- lepas di fase 9¼–11: `stop-left-L-a` lalu `stop-left-L-0`.

Cel `-a` digambar di **root yang sama dengan `stop-X-0`**.

| Bagian | Syarat |
|---|---|
| Sepatu belakang (kaki tumpu) | Posisi dan bentuknya **sama dengan sepatu belakang `stop-X-0`** (≤ 1 px). Kaki ini menumpu, jadi tidak boleh bergeser |
| Kaki ayun (kaki X) | Masih di udara, turun dan mundur setengah jalan antara jangkauan `walk-left-5`/`-11` dan pendaratannya di `stop-X-0`. Ujung depannya kira-kira **8–9 u (21–23 px) di depan** ujung depan kaki di `stop-X-0`. Dengan begitu tiap pergantian frame mundur ≤ 9 u |
| Badan, kepala | Kepala setinggi `stop-X-0` (±1 px) dan tidak bergerak mundur dari `walk-left-5`/`-11`. Berat badan tetap condong ke depan (rem), bukan tertarik ke belakang |
| Lengan | Antara pose lengan `walk-left-5`/`-11` dan `stop-X-0` |
| Rambut, jepit, wajah, palet, garis | Sama persis dengan R3.1 |

Kanvas, pivot, dan ukuran figur sama: 224×272, pivot (112, 264), figur 246 px.

## Pengiriman

- Branch `codex/art/f1-r3-1-left-k4`, folder `art/submissions/bedroom-v2-f1-r3-1-k4/`.
- Isi: hanya 2 PNG di `base/`, `manifest.json` (tambahkan `stopApproach`: sisi → sepatu belakang),
  dan `LAPORAN.md` berisi filmstrip 1× fase 4, 5, 10 dan 11, sebelum dan sesudah.
- `approved: false`. PR Draft.

Claude yang akan:

- menambahkan cel `-a` ke renderer dan audit;
- menjalankan ulang `check_frames --r31` dan gerbang `motion_audit --r31`, dengan batas yang sama;
- mengukur ulang `legBackU`.

Waktu ke idle diperkirakan naik dari 0,262 s ke ±0,34 s, masih ≤ 0,35 s. Jarak berhenti tidak
berubah, karena root tidak bergerak di cel `-a`.

## Ukuran keberhasilan

- `legBackU.stopMaxU` ≤ 9 u, sekarang 16,99 u. Nilainya dilaporkan di `motion-r31.json` → `transitionSim.left.v2.legBackU`;
- semua gerbang `--r31` tetap lolos tanpa mengubah ambang;
- review visual 1× tidak menunjukkan sentakan.

Sesudah K4 lolos, arah kiri dibekukan: tidak ada revisi lain.
