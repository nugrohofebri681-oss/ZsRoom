# Codex: F1 kiri R3.1, koreksi kecil K4 (cel sisipan, disetujui pemilik 2026-12-05)

Dari: Claude (integrasi). Untuk: Codex (art). Pemeriksaan visual akhir 2026-12-05,
atas instruksi pemilik: "Jika ada masalah visual nyata, lakukan koreksi sekecil mungkin
tanpa mengulang seluruh produksi."

**Semua 24 cel R3.1 tetap dipakai dan tidak boleh diubah.** Yang diminta hanya **4 cel baru** (2 per sisi).

## Temuan

Bukti di `docs/bedroom-v2/f1-review/r31/`:

- `stop-filmstrip-1x-x3.webp`: frame yang tampil dari lepas tombol sampai idle, di lantai kamar, skala 1×;
- `stop01-onion-1x-x4.webp`: dua frame ditumpuk.

| Yang diperiksa | Hasil |
|---|---|
| stop-0 → stop-1 | **Tidak menyentak.** Kepala maju 5,41 u, sama dengan satu cel jalan (5 u), dan sepatu depan diam. Angka torso 10,7 u ikut menghitung ayunan lengan; jalan biasa sendiri sampai 9,5 u per cel di pita yang sama |
| Lompatan kontak 2,0 u | Di batas, tetapi setara satu px di 1×. Tidak terlihat sebagai sliding |
| **Masuk stop lewat jangkar sepatu belakang** | **Masalah nyata.** Kaki ayun yang sudah terjulur ke depan di `walk-left-4/5` atau `walk-left-10/11` tertarik mundur dalam satu frame saat `stop-*-0` muncul: **sampai 18,92 u sebagaimana tampil di renderer** (jalan biasa paling banyak 8,88 u dengan cara ukur yang sama). Kalau cel jalan dihitung di awal cel, angkanya 10–17 u (jalan biasa 3,9 u). Ini terjadi pada **26 dari 60** posisi lepas (fase 3¼–5 dan 9¼–11). Kakinya di udara, jadi ini bukan sliding, tetapi di 1× terbaca sebagai sentakan kaki ke belakang |

Kenapa tidak bisa diperbaiki di kode saja: kalau jangkar belakang dimatikan, Zila harus melangkah
sampai kontak berikutnya. Jarak berhenti naik ke 27 u dan waktu ke 0,42 s, melanggar batas 15 u
dan 0,35 s, dan pemilik melarang batas dilonggarkan.

## Yang diminta: 2 cel sisipan per sisi

> **Revisi 2026-12-05 (sebelum produksi).** Versi pertama brief ini meminta 1 cel per sisi. Setelah
> renderer dan audit diuji bersama, ternyata satu cel tidak cukup. Renderer menggeser cel jalan
> mengikuti root sampai frame berikutnya, jadi lompatan mundur yang **benar-benar tampil** adalah
> **18,92 u**, bukan 16,99 u. Satu cel paling baik membaginya jadi 2 × 9,46 u, lebih dari batas
> 9 u yang ditetapkan pemilik. Batas tidak dilonggarkan. Karena itu, mintanya **2 cel per sisi**,
> masing-masing setengah durasi (37,5 ms). Total waktu tetap 75 ms, jadi jarak dan waktu berhenti
> tidak berubah.

File: `stop-left-R-a`, `stop-left-R-b`, `stop-left-L-a`, `stop-left-L-b`.

Renderer menampilkan `-a` lalu `-b`, masing-masing 37,5 ms, tepat sebelum `stop-X-0`, dan hanya
saat stop dimasuki lewat jangkar belakang:

- lepas di fase 3¼–5: `stop-left-R-a` → `stop-left-R-b` → `stop-left-R-0` → `stop-left-R-1`;
- lepas di fase 9¼–11: `stop-left-L-a` → `stop-left-L-b` → `stop-left-L-0` → `stop-left-L-1`.

Kedua cel digambar di **root yang sama dengan `stop-X-0`**.

**Posisi ujung depan kaki terdepan** (`leadU` di audit: piksel kaki paling depan di baris kanvas
215–266, diukur dari pivot ke arah jalan, dalam u; 1 u = 2,589 px):

| Cel | Sisi R | Sisi L |
|---|---|---|
| `walk-left-5` / `walk-left-11` (sudah ada) | 32,8 u | 33,6 u |
| **`stop-X-a`** (baru) | **≈ 26,5 u** (24,8–27,0) | **≈ 27,3 u** (25,6–27,8) |
| **`stop-X-b`** (baru) | **≈ 20,2 u** (18,0–22,0) | **≈ 21,0 u** (18,8–22,8) |
| `stop-X-0` (sudah ada) | 13,9 u | 14,7 u |

Dengan begitu setiap pergantian frame mundur ±6,3 u, masih di bawah 9 u dengan cadangan. Jalan
biasa sendiri mencapai 8,88 u kalau diukur dengan cara yang sama.

| Bagian | Syarat |
|---|---|
| Sepatu belakang (kaki tumpu) | Posisi dan bentuknya **sama dengan sepatu belakang `stop-X-0`** (≤ 1 px, audit ≤ 0,5 u). Kaki ini menumpu, jadi tidak boleh bergeser |
| Kaki ayun (kaki X) | Di `-a` masih di udara, sedikit turun dan mundur dari jangkauan `walk-left-5`/`-11`. Di `-b` hampir menyentuh lantai. Ujung depannya di posisi pada tabel |
| Badan, kepala | Kepala setinggi `stop-X-0` (±1 px) dan tidak bergerak mundur. Berat badan tetap condong ke depan (rem), bukan tertarik ke belakang |
| Lengan | Bertahap dari pose lengan `walk-left-5`/`-11` ke `stop-X-0` |
| Rambut, jepit, wajah, palet, garis | Sama persis dengan R3.1 |

Kanvas, pivot, dan ukuran figur sama: 224×272, pivot (112, 264), figur 246 px.

## Pengiriman

- Branch `codex/art/f1-r3-1-left-k4`, folder `art/submissions/bedroom-v2-f1-r3-1-k4/`.
- Isi: **salinan lengkap 24 cel R3.1 tanpa perubahan + 4 cel baru** di `base/`, supaya folder bisa
  diuji langsung. Tambahkan juga `manifest.json` dan `LAPORAN.md`.
- Jalankan dua perintah berikut dan laporkan hasilnya di `LAPORAN.md`:

```bash
python3 tools/zila-v2/check_frames.py art/submissions/bedroom-v2-f1-r3-1-k4 --k4
```

```bash
python3 tools/zila-v2/motion_audit.py art/submissions/bedroom-v2-f1-r3-1-k4/base --cycle 60 --k4 --gate 110 --manifest art/submissions/bedroom-v2-f1-r3-1-k4/manifest.json
```

- `approved: false`. PR Draft.

Claude yang akan menjalankan `node tools/zila-v2/test-r31.cjs art/submissions/bedroom-v2-f1-r3-1-k4`.
Tes ini menggabungkan art dan renderer, dan mencakup:

- gerbang di atas;
- semua 1.200 posisi lepas;
- 60 fps, 30 fps, jitter acak, dan frame drop 100/250 ms;
- tidak ada cel terlewat;
- kaki tumpu diam;
- bukti 1×.

Angka akhir baru berlaku sesudah tes ini dijalankan pada art asli. Angka di brief ini adalah target,
bukan hasil.

## Ukuran keberhasilan

- `legBackU.stopMaxU` ≤ 9 u **sebagaimana tampil** di semua posisi lepas. Sekarang 18,92 u; jalan biasa 8,88 u. Nilainya ada di `transitionSim.left.v2.legBackU`;
- semua gerbang `--k4` lolos tanpa mengubah ambang: total jarak ≤ 15 u, lepas → idle ≤ 0,35 s, lompatan kaki ≤ 2 u;
- tidak ada cel yang terlewat pada 60 fps, 30 fps, jitter, atau frame drop;
- review visual 1× tidak menunjukkan sentakan.

Sesudah K4 lolos, arah kiri dibekukan: tidak ada revisi lain.

## Revisi 2 (2026-12-05, sesudah uji art asli PR #87)

Hasil uji gabungan ada di `F1_R3_REVIEW.md` §11. Cel kiriman bagus: sepatu tumpunya identik piksel
dengan `stop-X-0`, kontaknya 2,00 u, dan tidak ada cel terlewat. Masalahnya hanya posisinya. Lead
cel kiriman, 22,40 u (R) dan 23,17 u (L), adalah posisi langkah **kedua**. Kalau cel ini dipakai
sebagai `-a`, langkah dari `walk-left-5`/`-11` sebagaimana tampil adalah **10,43 u**, lebih dari 9 u.
Angka 8,50 u di LAPORAN memakai model cel-di-awal; renderer di 60 fps mengukur 10,43 u.

Yang diminta, tetap 4 cel di folder kiriman dan durasi 37,5 ms per cel:

1. **24 cel R3.1 tidak diubah.**
2. Ganti nama file kiriman, **pikselnya jangan diubah**:
   - `stop-left-R-a.png` → `stop-left-R-b.png`;
   - `stop-left-L-a.png` → `stop-left-L-b.png`.
3. Tambahkan **satu cel baru per sisi**, `stop-left-R-a.png` dan `stop-left-L-a.png`. Ini pose di
   antara `walk-left-5`/`-11` dan cel `-b`:

   | Cel baru | Lead target | Rentang lolos | Perkiraan langkah (sebagaimana tampil) |
   |---|---|---|---|
   | `stop-left-R-a` | **≈ 27,6 u** | 24,3–30,9 | 32,83 → 27,6 → 22,40 → 13,90 = 5,2 / 5,2 / 8,5 |
   | `stop-left-L-a` | **≈ 28,4 u** | 25,1–31,7 | 33,60 → 28,4 → 23,17 → 14,68 = 5,2 / 5,2 / 8,5 |

   Rentang dihitung dari 9 u dikurangi 0,5 u cadangan untuk 30 fps. Ini target, bukan hasil.

4. Syarat lain di atas tetap berlaku:
   - sepatu tumpu identik dengan sepatu belakang `stop-X-0`;
   - kepala setinggi `stop-X-0` dan tidak mundur;
   - lengan bertahap;
   - rambut, wajah, dan palet sama dengan R3.1.

   Kaki ayun di `-a` masih di udara, di antara pose `walk-5/11` dan `-b`.
5. Perbarui `manifest.json` dan `LAPORAN.md`. Laporkan `legBackU.stopMaxU` dari audit, bukan dari
   skrip sendiri. Audit sekarang membaca kontak `-a/-b` di jendela lantai `stop-X-0`, jadi angkanya
   sama dengan `check-k4.py`, yaitu 2,00 u.

Perintah uji tetap sama (`check_frames --k4`, `motion_audit --k4 --gate 110`). Claude menjalankan
`test-r31.cjs` pada art asli sebelum arah kiri dibekukan.

### Revisi 2, arah kanan (PR #86)

Kasusnya sama persis dengan arah kiri. Fase kanan digeser 6 cel, jadi sisi L/R tertukar. Ukuran
kiriman kanan: `stop-right-R-a` lead 23,17 u, `stop-right-L-a` lead 22,40 u. Langkah dari
`walk-right-5` (lead 33,60 u) adalah **10,43 u**.

1. Ganti nama file, piksel tidak diubah:
   - `stop-right-R-a.png` → `stop-right-R-b.png`;
   - `stop-right-L-a.png` → `stop-right-L-b.png`.
2. Tambahkan cel baru:

   | Cel baru | Setelah | Lead target | Rentang lolos |
   |---|---|---|---|
   | `stop-right-R-a` | `walk-right-5` (33,60) | **≈ 28,4 u** | 25,1–31,7 |
   | `stop-right-L-a` | `walk-right-11` (32,83) | **≈ 27,6 u** | 24,3–30,9 |

3. Kirim folder kanan dengan 28 cel. Uji dengan `check_frames --k4` dan
   `motion_audit --dirs right --k4 --gate 110`.

Balik arah kiri↔kanan **tidak memerlukan perubahan art**. Lompatan 5,02 u diperbaiki di controller
dengan pemilihan kaki tumpu (`F1_R3_REVIEW.md` §12).
