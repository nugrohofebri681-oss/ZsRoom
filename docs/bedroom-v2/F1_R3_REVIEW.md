# F1 R3 (arah kiri): review mulai/berhenti

Status: **belum disetujui untuk integrasi karakter final.** Art R3 kiri (PR #79, `b4249ca`) dan
renderer mulai/berhenti v2 ditinjau di branch `claude/f1-r3-left-review`. Ketiga arah lain **belum**
dipesan. Pesanan menunggu arah kiri lolos review visual pemilik.

## 1. Angka 13,32 u: diagnostik, bukti terlihat dipisah

`audit.json` Codex mencatat `stopPopMaxU` dan `startPopCurrentWorstU` = 13,32 u. Angka ini dihitung
dari jarak sepatu tumpu sebuah cel jalan ke sepatu idle. Artinya, itu lompatan yang terjadi kalau
renderer langsung memotong ke idle tanpa art transisi. Pemain tidak melihat angka itu, jadi gerbang
lama "lolos" walaupun angkanya besar.

Audit sekarang memisahkan dua hal:

| Data | Isi | Dipakai gerbang |
|---|---|---|
| `transitions.*.stopPopByPhaseU`, `diagnostic.snapToIdlePopByPhaseU` | Jarak ke idle bila dipotong langsung | Tidak, hanya **diagnostik** |
| `transitionSim.<dir>` | Bingkai yang **benar-benar ditampilkan** renderer saat tombol dilepas atau ditekan, di setiap fase | **Ya** |

Ukuran yang dipakai adalah "lompatan terlihat". Pada setiap pergantian bingkai, dihitung jarak
sepasang sepatu yang menapak paling dekat di dunia, dengan perpindahan root ikut dihitung. Kalau
kaki tumpu tetap di tempat, angkanya ≈ 0.

Simulasi ini memakai fungsi yang sama dengan pratinjau. Uji `test-f1-preview.cjs` menjalankan
`step()` pratinjau yang asli di 120 Hz, melepas tombol di awal tiap 12 fase pada 110 dan 165 u/s,
lalu mencocokkan urutan bingkai dan jarak jalan dengan `transitionSim.v2`. Hasilnya cocok di 24 dari
24 kasus.

## 2. Hasil per fase (R3 kiri, lompatan terlihat terburuk per cel, u)

Setiap baris menguji 12 fase × 3 posisi lepas (awal, ¼, ½ cel).

| Aturan renderer | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | maks |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Potong langsung (game sekarang) | 12,2 | 8,1 | 3,3 | 4,0 | 9,3 | 14,3 | 13,1 | 8,3 | 3,3 | 4,4 | 9,3 | 14,1 | **14,3** |
| PR #75 (cel istirahat tunggal) | 1,7 | 1,7 | 1,7 | 2,3 | 7,5 | 12,5 | 14,3 | 10,0 | 5,0 | 2,7 | 7,5 | 12,4 | **14,3** |
| **v2 (usulan ini)** | 1,7 | 1,7 | 1,7 | 1,7 | 1,7 | 1,7 | 1,7 | 1,7 | 1,7 | 4,4 | 4,4 | 4,4 | **4,4** |

Jarak jalan sesudah lepas pada v2 (u, terburuk per cel):

| Cel 0–11 | 15 · 10 · 5 · 27,5 · 25 · 20 · 15 · 10 · 5 · 27,5 · 25 · 20 |
|---|---|

Dengan aturan v2, waktu dari lepas sampai idle paling lama 0,495 s di 110 u/s dan 0,38 s di 165 u/s.

Mulai (idle → start-0 → start-1 → cel 0 → cel 1), root maju menurut jarak art:

- lompatan per pergantian: 1,7 · 0,0 · 0,0 · 0,2 u;
- dengan root diam (aturan kontrak lama), start-1 → cel 0 melompat **4,6 u**.

Tekan lagi saat settle: lompatan maks 1,7 u.

## 3. Yang diperbaiki di renderer (pratinjau `tools/zila-v2/f1-preview.html`)

Pratinjau PR #75 punya dua salah pilih.

1. **Titik masuk.** PR #75 hanya mengenal satu cel istirahat (cel 3), dipilih dari angka diagnostik.
   Kalau cel itu lebih jauh dari ¼ siklus, settle langsung diputar dari cel saat ini. Dari fase 4–8
   dan 10–11, ini menghasilkan lompatan 5–14 u.
2. **Start dengan root diam.** Art start-1 sudah melangkah 4,6 u. Root yang diam membuat kaki mundur
   lalu lompat ke cel 0.

Aturan v2 (pilihan pertama di pratinjau; PR #75 dan game sekarang tetap ada sebagai tombol banding):

- **Cel entri diukur dari art.** Cel entri adalah cel jalan yang sepatu tumpunya ada di posisi sepatu
  `settle-X-0` (±2 u). R3 kiri: L = cel 3, R = cel 9.
- **Berhenti.**
  - Kalau masih di cel entri dan paling jauh 1,25 u lewat awalnya, settle langsung.
  - Kalau tidak, jalan terus sambil melambat ke 0,45 v sampai awal cel entri berikutnya dari kaki
    **mana pun**, lalu settle dengan root diam.
- **Mulai.** start-0 dan start-1 diputar menurut jarak, melambat-masuk dari 0,45 v. Root ikut maju
  sesuai art (start-1 di 4,6 u, cel 0 di 10,4 u). Langkah yang sudah dimulai selalu diselesaikan
  (± 0,1 s).
- **Tekan lagi saat settle-0.** Jalan lanjut di cel entri tanpa start. Kalau tombol ditekan sesudah
  itu, start diputar.

Kontrak §4a dikoreksi: aturan "root diam" sekarang hanya berlaku untuk settle. Root saat start
mengikuti art.

## 4. Kriteria terima baru (`motion_audit.py --r3`)

Pemeriksaan struktur dan kontak yang lama tidak diubah. Kriteria baru ditambahkan:

| Cek | Batas | R3 kiri |
|---|---|---|
| Pendaratan tiap pergantian cel jalan, termasuk 11 → 0 | ≤ 2 u | ❌ 11 → 0: 4,42 u (yang lain ≤ 0,75) |
| Lompatan terlihat saat berhenti, semua fase | ≤ 2 u | ❌ 4,42 u (fase 9–11, lewat 11 → 0) |
| Jalan sesudah lepas (definisi lama; sejak 2026-12-05 diganti total perpindahan root lepas → idle, lihat §8) | ≤ 15 u (¼ siklus) | ❌ 27,5 u (fase 3–5, 9–11) |
| Lepas → idle di 110 u/s | ≤ 0,35 s | ❌ 0,495 s |
| Mulai | ≤ 2 u | ✅ 1,74 u |
| Tekan lagi saat settle | ≤ 2 u | ✅ 1,74 u |
| Cel entri per kaki | ≥ 1 | ✅ L 3, R 9 |

Batas boundary drift lama tidak memeriksa pergantian cel kontak, jadi pendaratan 11 → 0 tidak
pernah tertangkap. Cek pendaratan menutup celah itu.

`check_frames.py --r3`: 20/20 ✅. Gerbang `motion_audit --r3`: **4 gagal**. Keempatnya masalah art
dan tidak bisa diperbaiki dengan memilih fase.

## 5. Masalah yang tersisa di art

Rinciannya ada di `CODEX_BRIEF_F1_R3_KOREKSI.md`.

1. **`walk-left-0`: kaki belakang (kanan).** Sepatunya berpusat di x 139 px. Agar tetap di tempat
   sesudah cel 11 (x 137,5 + 12,9 px root), seharusnya ≈ 150 px, seperti kaki belakang `walk-left-6`
   (149 px). Akibatnya kaki itu lompat 4,4 u sekali per siklus, juga saat berjalan biasa.
2. **Hanya dua titik settle per siklus** (cel 3 dan 9). Akibatnya Zila bisa berjalan 27,5 u (0,5 s)
   sesudah tombol dilepas. Perlu cel berhenti dari kontak (cel 0 dan 6) agar maksimal ≤ 15 u. Ini
   **menambah lingkup art (4 cel per arah)**, jadi perlu persetujuan pemilik. Pilihan lain:
   menerima ≤ ½ siklus.
3. **Sambungan rambut.** Ujung rambut di belakang kepala terpotong datar di y ≈ 130 px kanvas,
   dengan pudar di kiri-kanan. Terlihat di 2× ke atas, samar di 1×. Kepala di cel jalan tampak
   ditempel dari idle.

## 6. Bukti (skala 1× gameplay = piksel kanvas kamar, figur 95 u)

Semua di `docs/bedroom-v2/f1-review/r3/`. Bukti dibuat dengan `node tools/zila-v2/r3_evidence.cjs`
dan `python3 tools/zila-v2/r3_evidence_pack.py`, dari `step()` pratinjau yang asli di 60 Hz.

| Berkas | Isi |
|---|---|
| `stop-12fase-v2-110.webp`, `stop-12fase-v2-165.webp` | 12 petak, satu per fase: dari idle mulai, jalan ke kiri, tombol dilepas di fase itu (titik merah), lalu berhenti. Aturan v2 |
| `stop-12fase-pr75-110.webp`, `stop-12fase-pr75-165.webp` | Sama, dengan aturan PR #75, untuk banding |
| `../sheet-r3.webp`, `../motion-r3.json` | Lembar sel R3 kiri dan data audit, termasuk `transitionSim` |

Pratinjau interaktif: `tools/zila-v2/f1-preview.html?rev=r3`, tombol Aturan "Usulan v2" / "PR #75" /
"Game sekarang".

Uji ponsel fisik: **belum dilakukan** (tidak memblokir).

## 7. R3.1: persiapan stop dari kontak (K2 disetujui 2026-12-04)

Pipeline siap sebelum kiriman Codex. Art belum ada, jadi semua angka di bawah berasal dari
**fixture uji**: cel R3 dipakai ulang sebagai cel stop (`make_r31_fixture.py`). Fixture ini bukan
art dan bukan bukti mutu art.

| Bagian | Perubahan |
|---|---|
| `check_frames.py --r31` | Menuntut `stop-<dir>-L/R-0/1`. Dengan `--r3` cel stop boleh tidak ada, tetapi kalau satu sisi dikirim, keduanya wajib |
| `motion_audit.py --r31` | Entri stop = cel kontak tiap kaki; jarak maju root diukur dari sepatu depan art. Mengecek sepatu tumpu diam ≤ 2 u dan jarak maju naik ≤ ½ siklus. Simulasi lepas di 12 fase × 3 posisi memakai entri settle dan stop. Melaporkan `overshootU` (jalan sesudah lepas, digerbang ≤ 15 u) dan `travelU` (gerak badan total termasuk cel stop, hanya dilaporkan). Semua cek lama tetap |
| Pratinjau | Kind `stop-X`: dipicu waktu (75 ms per cel), root melompat ke jarak art tanpa pernah mundur. Tekan lagi saat stop-0 melanjutkan jalan; saat stop-1, start diputar. Balik arah membatalkan transisi. OG tetap jadi cadangan |
| `f1_review_build.py --r31 <dir>` | `sheet-r31.webp` dan `motion-r31.json` untuk rev "F1 R3.1" di pratinjau |
| `test-r31-fixture.cjs` | 23 cek dengan fixture; `--delivery <dir>` untuk kiriman asli, dan gerbangnya harus LOLOS |

Hasil dengan fixture:

- jalan sesudah lepas maks **12,5 u** (≤ 15);
- lepas → idle maks **0,307 s** di 110 u/s dan **0,254 s** di 165 u/s (≤ 0,35);
- mulai 1,7 u;
- tekan lagi 1,7 u;
- sepatu tumpu di cel stop 0,0 u;
- bingkai renderer = simulasi di 72 kasus per kecepatan.

Yang masih gagal hanya warisan K1 (pendaratan 11 → 0, 4,4 u). Gerak badan total sesudah lepas bisa
sampai 25,8 u, termasuk ±13 u maju di cel stop.

**Catatan definisi (usang).** Bagian ini ditulis sebelum keputusan pemilik 2026-12-05. Sejak itu
batas 15 u berlaku untuk **seluruh perpindahan root dari lepas tombol sampai idle**, termasuk cel
stop. Fixture dan alat perbandingan alternatif sudah dihapus karena kiriman asli R3.1 memenuhinya
(§8).

Atlas produksi tidak diubah. Renderer OG tetap jadi cadangan. R3 tidak dipasang ke game.

## 8. R3.1 asli: uji integrasi (keputusan pemilik 2026-12-05)

Kiriman Codex PR #84 (`codex/art/f1-r3-1-left`, `a8c53f9`) digabung ke branch review ini tanpa
mengubah art. `manifest.json` tetap `approved: false`; persetujuan art tetap di tangan pemilik.

**Definisi jarak berhenti.** `travelU` = seluruh perpindahan root dari lepas tombol sampai idle,
termasuk semua cel stop. Gerbang `stopTotalU` ≤ 15 u. `overshootU` (jalan saja) tinggal diagnostik.

**Perencana stop berjangkar** (sama dengan `bukti/stop-plan.js` milik Codex), dipakai di
`motion_audit.py` dan `f1-preview.html`. Sesudah lepas, cel berikutnya diperiksa satu per satu:

- settle-X di awal cel kalau cel itu cel entri settle (±1,25 u);
- stop-X-0 dengan sepatu **depan** di sepatu tumpu X kalau fase kaki X 0–2;
- stop-Y-0 dengan sepatu **belakang** di sepatu tumpu X kalau fase 4–5;
- toleransi jangkar stop 2,0 u (= batas lompatan); root yang paling awal menang;
- stop-X-1 maju `stopAdv` = 5,41 u sehingga sepatu depan tetap diam.

| Cek (gerbang `motion_audit --r31 --gate 110`) | Batas | R3.1 |
|---|---|---|
| Validator `check_frames --r31` | 24 cel | ✅ 24/24 |
| Pendaratan tiap pergantian cel jalan | ≤ 2 u | ✅ 0,75 u |
| **Total perpindahan root lepas → idle** (100 posisi per cel) | ≤ 15 u | ✅ maks 14,36 u (cel 5, ±0,79); grid 12×5: 13,91 u |
| Lompatan kaki saat masuk stop/settle | ≤ 2 u | ⚠️ 2,0 u, tepat di batas (grid: 1,95 u) |
| Jalan sesudah lepas (diagnostik) | — | 8,95 u |
| Lepas → idle | ≤ 0,35 s | ✅ 0,262 s di 110 u/s, 0,225 s di 165 u/s |
| Mulai | ≤ 2 u | ✅ 1,74 u |
| Tekan lagi (saat stop-0/settle-0) | ≤ 2 u | ✅ 1,95 u |
| Kedua sisi stop dipakai | L dan R | ✅ |
| Perpindahan berat (torso terhadap sepatu depan) | menuju depan | ✅ monoton; ⚠️ lihat catatan |

**Uji renderer** (`tools/zila-v2/test-r31.cjs`, **27/27 lolos**), di `f1-preview.html?rev=r31`,
12 fase × 5 posisi × 110/165 u/s:

- bingkai renderer = simulasi audit;
- root transisi = simulasi (±0,06 u);
- jarak total = simulasi (±0,05 u) dan ≤ 15 u;
- root tidak pernah mundur;
- waktu ≤ 0,35 s;
- mulai, tekan lagi saat stop-0 (lanjut tanpa lompatan) dan saat stop-1 (start), balik arah termasuk saat stop;
- tanpa error JS.

`test-f1-preview.cjs` (R2/R3/OG) tetap **31/31**.

**Kamera kamar asli 1×.** `r31/stop-12fase-r31-v2-110.webp` dan `-165.webp`: tiap fase lepas
berakhir idle dekat titik lepas, tanpa root mundur dan tanpa kaki meluncur yang terlihat.

**Catatan untuk review visual pemilik** (lolos gerbang, tetapi perlu mata):

1. Lompatan masuk stop maksimum 2,0 u, tepat di batas.
2. Dari stop-0 ke stop-1 torso bergeser ±10,7 u dalam satu cel (cel jalan 5 u). Arahnya benar
   (berat pindah ke kaki depan), tetapi bisa terlihat menyentak di 1×.

**Status.** Semua gerbang resmi lolos. F1 kiri R3.1 dipakai sebagai **referensi teknis** untuk arah
kanan, bawah, dan atas (`CODEX_BRIEF_F1_ARAH_LAIN.md`). Pemeriksaan visual akhir ada di §9. Belum dipasang ke game; renderer OG tetap
cadangan. Uji di HP fisik belum dilakukan.

## 9. Pemeriksaan visual akhir 1× (2026-12-05)

Diminta pemilik: periksa stop-0 → stop-1 (torso 10,7 u) dan lompatan kontak 2 u di kamera kamar
asli 1×. Bekukan arah kiri kalau tidak menyentak; kalau ada masalah nyata, koreksi sekecil mungkin.

Bukti di `f1-review/r31/`:

- `stop-filmstrip-1x-x3.webp`: frame yang tampil dari lepas sampai idle di lantai kamar, untuk fase 1, 4, 5 dan 9. Dibuat dengan `tools/zila-v2/r31_filmstrip.py`;
- `stop01-onion-1x-x4.webp`: pasangan frame ditumpuk (biru = sebelum, merah = sesudah), dibandingkan dengan pasangan jalan biasa. Dibuat dengan `tools/zila-v2/r31_onion.py`.

| Yang diperiksa | Ukuran | Kesimpulan |
|---|---|---|
| stop-0 → stop-1 | Kepala maju **5,41 u** (cel jalan: 4,95–5,05 u). Sepatu depan diam. Pita "torso" 10,7 u ikut menghitung lengan; jalan biasa sendiri sampai 9,5 u di pita itu. Gerak seluruh siluet 8,4 u (jalan: sampai 7,1 u). Onion skin terlihat setara pasangan jalan 7→8 | **Tidak menyentak.** Tidak perlu koreksi |
| Lompatan kontak 2,0 u (1,95 u di grid) | ±2 px di 1×, sekali, di sepatu tumpu | Tidak terlihat sebagai sliding. Tidak perlu koreksi |
| stop-1 → idle | 0 u | Bersih |
| **Masuk stop lewat jangkar sepatu belakang** (lepas di fase 3¼–5 dan 9¼–11, 26/60 posisi) | Kaki yang terjulur ke depan di `walk-left-4/5` atau `-10/11` **tertarik mundur 10–17 u dalam satu frame** saat `stop-*-0` muncul. Jalan biasa paling banyak 3,9 u | **Masalah visual nyata.** Bukan sliding (kaki di udara), tetapi terbaca sebagai sentakan kaki ke belakang |

Audit gerbang tidak menangkap masalah ini, karena gerbang hanya mengukur sepatu yang menumpu.
`motion_audit.py` sekarang melaporkan diagnostik `transitionSim.<dir>.v2.legBackU`: kaki terdepan
(baris kanvas 215–266) yang mundur antar frame. Nilainya: jalan 3,88 u, stop 16,99 u. Ini bukan
gerbang, dan ambang lama tidak diubah.

**Koreksi kode saja tidak cukup.** Kalau jangkar belakang dimatikan, jarak berhenti naik ke 27,0 u
dan waktu ke 0,421 s, gagal di dua gerbang.

**Koreksi terkecil:** 2 cel sisipan `stop-left-R-a` / `stop-left-L-a` (`CODEX_BRIEF_F1_R31_K4.md`).
24 cel R3.1 tidak diubah. Root tidak bergerak di cel sisipan, jadi jarak berhenti tetap. Waktu ke
idle naik ke ±0,34 s, masih ≤ 0,35 s. Arah kiri **dibekukan sesudah K4 lolos**; tidak ada revisi lain.

## 10. K4 disetujui pemilik: persiapan pipeline (2026-12-05)

Pemilik menyetujui K4 dengan lima syarat sebelum arah kiri dibekukan:

1. kaki ayun ≤ 9 u di **semua** posisi lepas;
2. total ≤ 15 u dan waktu ≤ 0,35 s;
3. delta time bervariasi tanpa frame terlewat;
4. kaki tumpu diam;
5. hasil dicek di 1×.

**Pengukuran disamakan dengan renderer.** Renderer menggeser cel jalan mengikuti root sampai frame
berikutnya. Jadi lompatan yang tampil adalah selisih `leadU` dua cel, bukan selisih dari awal cel.

| Ukuran (`legBackU`) | Jalan biasa | Stop R3.1 |
|---|---|---|
| Sebagaimana tampil (dipakai gerbang) | 8,88 u | **18,92 u** |
| Cel jalan di awal cel (model lama) | 3,88 u | 16,99 u |

Renderer di 60/30 fps mengukur tepat 18,92 u, sama dengan audit.

**Brief K4 diperbaiki sebelum produksi.** Satu cel sisipan hanya bisa membagi 18,92 u menjadi
2 × 9,46 u, lebih dari 9 u. Brief sekarang meminta **2 cel per sisi** (`-a`, `-b`, 37,5 ms
masing-masing, total tetap 75 ms), dengan target ±6,3 u per langkah. Ambang tidak dilonggarkan.

**Yang sudah siap:**

| Alat | K4 |
|---|---|
| `check_frames.py --k4` | Menuntut `stop-<d>-L/R-a/b`. Tanpa `--k4` cel ini opsional, tetapi harus lengkap untuk kedua sisi begitu ada |
| `motion_audit.py --k4` | Cel sisipan dipakai hanya untuk jangkar belakang, di root `stop-X-0`. Waktu dihitung ½ cel per sisipan. Gerbang baru: `legBackU` ≤ 9 u (sebagaimana tampil, 1.200 posisi lepas + grid) dan sepatu tumpu sisipan = sepatu belakang `stop-X-0` (≤ 0,5 u). Ambang lama tidak berubah |
| `f1-preview.html` (rev `k4`) | Durasi per cel. Cel transisi **tidak pernah terlewat**: paling banyak satu cel maju per frame, dan cel terakhir tampil minimal sekali sebelum idle |
| `f1_review_build.py --k4` | `sheet-k4.webp` + `motion-k4.json` |
| `test-r31.cjs [dir]` | Otomatis memakai mode K4 kalau sisipan ada. Uji baru dengan dt yang dikirim **tanpa batas** ke `step()`: 60 fps, 30 fps, jitter acak 7–50 ms, frame drop 100/250 ms. 120 posisi lepas × 2 kecepatan per profil. Diperiksa: urutan cel transisi = rencana audit (tidak ada yang terlewat), root cel transisi = rencana dan diam selama cel tampil, jarak = rencana dan ≤ 15 u, akar tidak mundur, kaki ayun ≤ 9 u antar frame yang tampil (dibandingkan dengan jalan biasa di profil yang sama), dan waktu ≤ 0,35 s (+1 frame tampilan di 60/30 fps) |

**Hasil sekarang (art R3.1 tanpa sisipan):**

- `test-r31.cjs` **41/41**;
- `test-f1-preview.cjs` 31/31;
- kaki ayun 18,92 u di semua profil dt (dilaporkan sebagai INFO). Jalan biasa yang tampil: 7,05 u di 60 fps dan 5,22 u di 30 fps.

**Uji pipeline dengan fixture** (`stop-X-a/b` = salinan `stop-X-0`; bukan art, tidak dikomit):

- `check_frames --k4` 28/28;
- tidak ada cel terlewat di semua profil dt;
- root dan jarak = rencana;
- waktu audit 0,334 s di 110 u/s (≤ 0,35);
- yang gagal hanya kaki ayun (18,92 u), sesuai harapan karena fixture tidak mengubah pose.

Angka akhir K4 baru berlaku sesudah art asli dari Codex diuji bersama renderer.

## 11. K4 art asli dari Codex (PR #87): hasil uji gabungan art + renderer (2026-12-05)

Kiriman PR #87 berisi 2 cel: `stop-left-R-a` dan `stop-left-L-a`, 1 per sisi. Kontrak terbaru
meminta 4. Untuk uji gabungan, folder uji dirakit dari 24 cel R3.1 asli, ditambah cel kiriman
sebagai `-a` dan salinannya sebagai `-b`. Salinan `-b` hanya pengisi supaya pipeline jalan; bukan
art dan tidak dikomit. `-b` salinan berdurasi 37,5 ms di root yang sama, jadi tidak mengubah
lompatan kaki.

| Pemeriksaan pemilik | Hasil art asli | |
|---|---|---|
| 1. Kaki ayun ≤ 9 u, semua posisi lepas (1.200 + grid), sebagaimana tampil | **10,43 u** (lepas di cel 5 / 11, `walk-5 → -a`). Di 30 fps 10,72 u | **GAGAL** |
| 2. Total root ≤ 15 u | 14,36 u (audit), 14,31 u di renderer semua profil dt | lolos |
| 2. Lepas → idle ≤ 0,35 s (gameplay normal) | audit 0,334 s; renderer 60 fps 0,350 s, 30 fps 0,333 s (termasuk 1 frame tampilan) | lolos |
| 3. dt bervariasi | Tidak ada cel terlewat pada 60 fps, 30 fps, jitter, dan drop (240 lepas per profil) | lolos |
| 4. Kaki tumpu diam | Root tiap cel transisi = rencana ±0,06 u, drift 0. Sepatu belakang `-a` identik piksel dengan `stop-X-0` (0 px beda di baris 240–271) | lolos |
| Lompatan kontak ≤ 2 u | 2,00 u (lihat definisi di bawah) | lolos |

`test-r31.cjs` pada folder uji: **41/47**. Keenam kegagalan adalah satu masalah yang sama, kaki ayun:

- gerbang audit;
- cek K4;
- empat profil dt.

**Kenapa angka Codex 8,50 u berbeda dari 10,43 u.** Codex mengukur cel jalan di awal cel. Renderer
menahan cel jalan sambil menggesernya mengikuti root sampai frame berikutnya (§10). Cara ukur ini
yang dipakai gerbang: renderer di 60 fps mengukur tepat 10,43 u.

| Lead (u) | Sisi R | Sisi L |
|---|---|---|
| `walk-left-5` / `-11` | 32,83 | 33,60 |
| Kiriman (`-a`) | 22,40 | 23,17 |
| `stop-X-0` | 13,90 | 14,68 |

Langkahnya: 32,83 → 22,40 = **10,43**, lalu 22,40 → 13,90 = 8,50.

**Posisi cel kiriman cocok untuk langkah KEDUA, bukan pertama.** Ganti nama cel kiriman menjadi
`-b` tanpa mengubah piksel. Lalu tambahkan satu cel baru `-a` per sisi, dengan lead ≈ 27,6 u (R)
dan ≈ 28,4 u (L), yaitu titik tengah antara `walk-5/11` dan cel kiriman. Perkiraan langkahnya
≈ 5,2 → 5,2 → 8,5 u. Ini angka perkiraan, bukan hasil; baru berlaku sesudah art asli diuji.

Kalau cel kiriman tetap `-a` dan `-b` baru diletakkan sesudahnya, langkah pertama tetap 10,43 u.
Pilihan itu tidak bisa lolos tanpa melonggarkan ambang.

**Definisi kontak: 2,00 u vs 2,144 u.** Sepatu tumpu `-a` identik piksel dengan sepatu belakang
`stop-X-0`, dan renderer menaruhnya di root yang sama. Jadi di layar, sepatu itu bergeser persis
sejauh `walk → stop-X-0`, yaitu paling banyak 2,00 u (toleransi jangkar).

Angka 2,144 u muncul dari cara audit lama mencari jendela lantai. Jendela diambil dari piksel
terendah cel itu sendiri. Di `stop-X-0` piksel terendah ada di baris 264, karena kaki depan
menapak. Di `-a` kaki depan masih di udara, jadi piksel terendah ada di baris 263. Akibatnya
jendela naik 1 px dan ikut memasukkan kolom tumit. Pusat sepatu yang pikselnya sama pun terbaca
bergeser 0,19 u.

Audit sekarang membaca kontak cel `-a/-b` di jendela lantai `stop-X-0`. Alasannya: cel ini memang
dijangkarkan pada sepatu itu, di root yang sama. Hasil keputusan ini:

- hasilnya 2,00 u, sama dengan `check-k4.py` Codex;
- ambang tetap 2 u;
- definisi untuk semua cel lain tidak berubah. Keluaran audit R3.1 (tanpa sisipan) identik
  byte-per-byte dengan sebelumnya.

Dua definisi alternatif sudah diuji dan ditolak, karena keduanya mengubah posisi kaki tumpu yang
dipakai rencana renderer:

- **lantai tetap baris 264 untuk semua cel:** jarak berhenti R3.1 naik ke 18,74 u;
- **lantai per sepatu:** jarak berhenti naik ke 16,42 u.

Keduanya juga menggeser referensi R3.1 yang sudah diterima pemilik.

**Waktu saat frame stall (dilaporkan terpisah, bukan gameplay normal).** Untuk gameplay normal,
batas 0,35 s terpenuhi di 60 fps dan 30 fps (lihat tabel). Saat frame stall:

| Profil | Lepas → idle maks |
|---|---|
| Jitter acak 7–50 ms | 0,376 s |
| Drop 100 / 250 ms | 0,467 s |

Batas 0,35 s **tidak bisa dijamin** saat satu frame saja sudah 250 ms. Yang dijamin saat pemulihan:

- tidak ada cel terlewat;
- root tetap mengikuti rencana dan tidak mundur;
- tidak ada lompatan tambahan.

Kaki ayun saat drop sama dengan di 60 fps.

**Status:** F1 kiri **belum dibekukan**. Sudah dikirim ke Codex: permintaan revisi kecil, yaitu
ganti nama 2 file dan 2 cel `-a` baru (`CODEX_BRIEF_F1_R31_K4.md`, bagian "Revisi 2"). 24 cel
R3.1 tetap tidak berubah.

## 12. F1 kanan (PR #86) dan balik arah kiri↔kanan (2026-12-05)

**Struktur kiriman.** 26 cel: 24 cel R3.1 dan 2 cel sisipan `-a`. Kontrak K4 terbaru meminta
`-a` dan `-b`, jadi `check_frames --r31/--k4` pada folder kiriman menolak sisipan yang belum lengkap
(2 gagal). Tanpa sisipan, 24 cel dasar kanan lolos `motion_audit --r31 --gate 110`.

**Konsistensi dengan kiri.**

- Kaki dan siluet di bawah baris 200 sama persis dengan cermin kiri (0 px beda), dengan fase digeser
  6 cel. Pemetaan kaki anatomis benar: cel 0–5 menumpu kaki L, cel 6–11 kaki R. Metadata
  `support`/`contact` cocok dengan raster.
- Kepala, rambut, jepit, dan warna dilukis ulang untuk arah kanan: ±550 px beda alfa di kepala, dan
  pencahayaan dari kiri-atas. IoU kepala terhadap idle 0,941.
- Gerak jalan, jarak berhenti, dan waktu identik dengan kiri.

Review visual lengan saat berhenti dan jepit sisi jauh di 1× tetap perlu dilakukan pemilik.

**K4 kanan.** Masalahnya sama dengan kiri. Uji dengan salinan `-a` sebagai `-b` (pengisi):

| Ukuran | Hasil |
|---|---|
| Kaki ayun sebagaimana tampil | **10,43 u** (`walk-right-5 → stop-right-R-a`) |
| Total root | 14,36 u |
| Lepas → idle | 0,334 s |
| Kontak | 2,00 u |
| Sepatu tumpu | Identik |

Lead cel kiriman 23,17 u (R) / 22,40 u (L) adalah posisi langkah kedua. Permintaan ke Codex sama
dengan arah kiri ("Revisi 2", bagian kanan).

**Lompatan balik arah 5,02 u: penyebab dan perbaikan controller (tanpa mengubah art).**

Urutan pemeriksaan sesuai instruksi pemilik:

| Diperiksa | Temuan |
|---|---|
| Fase animasi | Benar. Kanan = cermin kiri dengan fase +6 cel, jadi kontak L tetap di cel 0 |
| Pemetaan kaki L/R | Benar (lihat di atas) |
| Posisi root | Tidak melompat. Pada frame balik arah, root bergerak paling jauh satu frame jalan |
| **Pemilihan kaki tumpu** | **Penyebabnya.** Aturan lama hanya mencocokkan satu titik tumpu per cel (`p`) |

Kenapa aturan lama gagal: di cel kontak (`walk-*-0` dan `-6`), kaki yang baru mendarat ada 15 u di
depan root. Sesudah berbalik, kaki itu ada 15 u di belakang. Siklus arah lawan tidak punya titik
tumpu sejauh itu di belakang, karena kaki sudah diangkat di −10 u. Akibatnya, aturan lama memilih
cel terdekat dan kaki lompat 5,02 u. Pilihan ini kadang juga jatuh ke kaki yang salah secara
anatomis.

Padahal di cel kontak **kedua kaki menapak**. Perbaikannya:

- **audit:** `reverse_match`, dengan `dirs.*.cels[k].feet` = semua sepatu yang menapak, berlabel
  kaki anatomis;
- **renderer pratinjau:** aturan yang sama.

Controller memilih cel arah baru yang membuat **kaki yang sama** (L tetap L) tetap di tempat,
memakai sepatu mana pun yang menapak. Contoh: kiri cel 0 → kanan cel 6. Kaki L baru mendarat di
depan dan menjadi kaki belakang yang masih menapak; kaki R di belakang menjadi kaki depan. Selisih
keduanya ≤ 0,58 u. Root tidak diubah, jadi tidak ada sliding.

| Balik arah | Aturan lama | Pemilihan kaki tumpu |
|---|---|---|
| Kiri → kanan, maks | 5,02 u | **0,58 u** |
| Kanan → kiri, maks | 5,02 u | **0,58 u** |

Ambang `reverseArtLimitU` tetap 2 u. Gerbang gabungan kiri + kanan (`--r31`, 48 cel) sekarang
**PASS**.

**Uji renderer** (`node tools/zila-v2/test-f1-reverse.cjs`, set gabungan `?rev=lr`): **8/8**.
Cakupannya 480 kasus: 12 cel × 5 posisi × 2 arah × 110/165 u/s × 60/30 fps.

- kaki yang dipertahankan ≤ 0,58 u;
- selalu kaki anatomis yang sama;
- root tidak melompat;
- di layar, kaki bergeser ≤ lompatan art + satu frame jalan (maks 2,41 u di 110 u/s, 60 fps);
- sesudah balik arah, geser kaki tumpu sama dengan jalan biasa (≤ 5 u di 60 fps).

Catatan: di 165 u/s dan 30 fps, satu frame menempuh 5,5 u, lebih dari satu cel. Pelacak pratinjau
bisa melewatkan cel kontak, dan angka 30 u muncul **juga saat jalan biasa tanpa balik arah**. Ini
batas mode Shift sementara di 30 fps, bukan akibat balik arah.

Regresi: `test-r31.cjs` 41/41 dan `test-f1-preview.cjs` 31/31. `motion-r31.json` hanya bertambah
field `feet`; semua angka lain identik.

## 13. K4 R2 (PR #89 kiri, PR #88 kanan): integrasi, controller Shift, pembekuan (2026-12-05)

### A. Integrasi pada art asli

Kedua kiriman di-merge ke branch review tanpa mengubah raster. Yang dicek byte-per-byte:

- 24 cel R3.1 kiri identik;
- 24 cel dasar kanan identik;
- `-b` = file `-a` lama.

Cel `-a` baru dari Codex:

| Arah | Cel | Lead |
|---|---|---|
| Kiri | `stop-left-L-a` | 28,58 u |
| Kiri | `stop-left-R-a` | 27,42 u |
| Kanan | `stop-right-L-a` | 27,03 u |
| Kanan | `stop-right-R-a` | 28,19 u |

| Pemeriksaan (alat resmi, art asli) | Kiri | Kanan |
|---|---|---|
| `check_frames --k4` | 28/28 | 28/28 |
| `motion_audit --k4 --gate 110` | PASS | PASS |
| Kaki ayun, 1.200 posisi lepas + grid (sebagaimana tampil) | **8,88 u** (= jalan biasa sendiri) | **8,88 u** |
| Jarak berhenti total | 14,36 u | 14,36 u |
| Lepas → idle (audit, 110 / 165 u/s) | 0,334 / 0,298 s | 0,334 / 0,298 s |
| Renderer 60 fps / 30 fps (+1 frame tampilan) | 0,350 / 0,333 s | 0,350 / 0,333 s |
| Kontak masuk stop | 2,00 u | 2,00 u |
| Sepatu tumpu `-a/-b` vs `stop-X-0` | 0,00 u | 0,00 u |
| Root cel transisi = rencana, drift | ±0,06 u, 0 | ±0,06 u, 0 |
| `test-r31.cjs <kiriman>` | **58/58** | **58/58** |

`test-r31.cjs` sekarang bisa menguji kiri maupun kanan; arahnya dideteksi dari kiriman. Regresi:

- R3.1 tanpa K4: 44/44;
- `test-f1-preview`: 31/31;
- balik arah kiri↔kanan pada set gabungan K4 R2 (`?rev=lr`): 8/8, maksimum 0,58 u.

**Bukti 1× di lantai kamar asli** (`docs/bedroom-v2/f1-review/k4r2/`): 12 fase lepas per file, untuk
kiri dan kanan, di 110 dan 165 u/s, pada 60 dan 30 fps.

- `stop-12fase-lr-v2-{110,165}[-30fps].webp` (kiri);
- `stop-12fase-lr-right-v2-{110,165}[-30fps].webp` (kanan).

Pada fps 30, setiap frame WebP adalah satu frame tampilan 30 fps.

### B. Kegagalan 45/47 Codex: dipisah dan diperbaiki di controller

Uji dt sekarang mengukur tiga jenis pasangan frame secara terpisah, masing-masing dengan batas 9 u.
Gerbang K4 tidak dilonggarkan.

| Pasangan frame | Kiri: maks dari 4 profil | Kanan: maks dari 4 profil |
|---|---|---|
| walk → K4 (masuk berhenti) | 5,41 u | 5,79 u |
| K4 → K4 → idle | 8,50 u | 8,50 u |
| walk → walk sebelum berhenti | 7,05 u (60 fps), 6,91 u (jitter) | 7,69 u (jitter) |

Kedua kegagalan Codex berasal dari jenis **walk → walk**, bukan dari K4:

- 30 fps: `walk11 → walk1`, 10,72 u;
- jitter: `walk5 → walk7`, 9,38 u.

Di 165 u/s satu frame 33 ms menempuh 5,5 u, lebih dari satu cel (5 u), jadi frame melewati satu cel.
Yang terlewat adalah **cel kontak** (`walk0`/`walk6`, saat kaki mendarat). Melompati cel kontak
membuat kaki depan tertarik mundur. Lompatan dua cel di tengah ayunan aman (≤ 8,4 u).

Opsi controller yang dievaluasi:

| Opsi | Hasil |
|---|---|
| Interpolasi pose (campuran dua cel) | Ditolak: menghasilkan bayangan ganda di pixel art 1× dan bukan pose yang dilukis |
| Cadence lebih pelan saat Shift (siklus > 60 u) | Ditolak: langkah art tetap 30 u, jadi sepatu tumpu meluncur 0,5 u per cel |
| **Pemilihan cel tampil berbasis kontak** | **Dipakai** |

Aturan yang dipakai (`dispCel` di `f1-preview.html`):

- Fase jalan (`celOf`), kecepatan dunia, dan semua aturan stop/belok tidak berubah. Hanya cel yang
  tampil yang dipilih.
- Kalau satu frame melompati lebih dari satu cel, controller memilih cel terjauh yang:
  - tidak melewati cel kontak;
  - tidak menarik kaki depan mundur lebih dari 9 u.
- Layar boleh tertinggal paling banyak 1 cel dari fase, lalu menyusul di frame berikutnya.
- **Masuk berhenti berbasis kontak:** cel jalan terakhir menurut rencana harus tampil minimal satu
  frame, di root entri, sebelum cel transisi pertama.
  - Tanpa aturan ini, jitter 165 u/s menghasilkan `walk6 → stop-R-0` = 9,26 u.
  - Biayanya paling lama satu frame tambahan, dan hanya terjadi saat frame melompat.

Hasil jalan biasa, 12 fase awal × 2,5 s:

| Profil | 110 u/s | 165 u/s | Cel kontak terlewat |
|---|---|---|---|
| 60 fps | 7,05 u | 6,13 u | 0 |
| 30 fps | 5,22 u | 8,40 u | 0 |
| Jitter 7–50 ms | 8,49 u | 8,71 u (kanan 8,82 u) | 0 |

Sebelumnya: 30 fps 10,72 u, jitter 9,38 u.

Pemeriksaan visual 30 dan 60 fps: lihat bukti 1× di atas dan potongan frame per frame di 165 u/s, 30
fps (fase 5 kiri dan fase 11 kanan). Kaki berganti berurutan, tidak ada sentakan saat mendarat, dan
masuk K4 → idle mulus.

### C. Pembekuan F1 kiri dan kanan

Semua audit inti dan uji visual lolos, jadi artwork kiri dan kanan **dibekukan**.

- **Catatan:** `docs/bedroom-v2/f1-review/F1_FREEZE.json`, sha256 dari 28 + 28 PNG.
- **Penjaga:** `python3 tools/zila-v2/f1_freeze.py --check`. `test-r31.cjs` juga gagal kalau satu
  byte saja berubah.
- Manifest tetap `approved:false`: persetujuan aset final tetap di tangan pemilik.
- Tidak ada revisi kosmetik.

### Batasan performa mode Shift yang belum selesai (dicatat terpisah)

Shift 165 u/s adalah mode cepat sementara, bukan animasi lari final (kontrak §4a).

| Kondisi | Yang terjadi | Status |
|---|---|---|
| 165 u/s, 30 fps | Cel kontak kadang ditahan 1 frame (14 kali dalam 12 × 2,5 s). Kaki ayun ≤ 8,4 u, sepatu tumpu ≤ 4,56 u | Dalam batas |
| 165 u/s, jitter 7–50 ms | Sepatu tumpu bergeser sampai **7,3 u** saat layar tertinggal 1 cel (jalan normal ≤ 5 u). Kaki ayun ≤ 8,8 u | **Batasan terbuka.** Solusi bersihnya siklus lari sendiri (lebih banyak cel per langkah), bukan memperlambat dunia |
| Jitter: lepas → idle | 0,374 s | Bukan gameplay normal |
| Frame stall 100/250 ms | Satu frame menempuh 11–41 u, jadi cel jalan pasti terlewat. Geser sepatu terukur 35–64 u, lepas → idle 0,467 s. Tidak ada cel transisi terlewat, root mengikuti rencana | Tidak bisa dijamin; dilaporkan saja |

### D. Arah bawah dan atas: penyesuaian sumbu Y

Diukur pada cel R2 bawah/atas yang ada. Tiga aturan arah horizontal **tidak berlaku** di sumbu Y.

1. **Kontak.** Di tampak depan/belakang kedua sol selalu tergambar, dan sol kaki tumpu tidak berada
   di baris lantai tetap. Pada R2 bawah, sol tumpu bergerak dari baris 262 ke 223 sementara posisinya
   di dunia diam (perspektif). Kaki terangkat bisa lebih rendah di layar daripada kaki tumpu. Karena
   itu, aturan "jendela lantai 2 px" dari tampak samping salah untuk arah vertikal.
   - Audit sekarang menandai kaki **menapak** kalau posisinya di dunia tetap terhadap cel tetangga
     (≤ 1,5 u), dan memberi label anatomis. Menghadap kamera, kaki kiri Zila ada di separuh kanan
     layar; membelakangi kamera, di separuh kiri. Hasilnya ada di `cels[].feet`, dan semua sol di
     `cels[].soles`.
   - Label `shoe` lama hanya separuh layar, bukan kaki anatomis.
2. **Kaki ayun.** Angkatan kaki menggeser sol ke atas layar. Itu terbaca **mundur** saat berjalan ke
   bawah dan **maju** saat berjalan ke atas. Ukuran `legBackU` tampak samping tidak dipindahkan begitu
   saja: audit mencatat `legBackU.axis = 'y', measured: false`. Ukuran per-kaki akan dikalibrasi
   terhadap review 1× pada kiriman bawah pertama, sebelum gerbang mirip K4 diberlakukan untuk arah ini.
3. **Balik arah bawah↔atas.** Saat berbalik, kaki kiri pindah dari separuh kanan ke separuh kiri
   layar, jadi aturan "kaki anatomis sama tetap menapak" dari kiri↔kanan tidak berlaku. Pada R2 hasilnya
   11,39 u. Perlu aturan sendiri (cel putar atau geser root yang terukur), diputuskan setelah art ada.

Keluaran audit kiri dan kanan tidak berubah oleh penyesuaian ini (identik byte-per-byte).

## 14. Audit sumbu Y, transisi antarah, dan kendala kanvas bawah/atas (2026-12-06)

Status per 2026-12-06: Codex **belum mengirim** F1 bawah maupun atas (tidak ada branch `codex/art/f1-down`
atau PR). Pekerjaan di bawah tidak membutuhkan art baru. Art kiri dan kanan tidak disentuh
(`f1_freeze.py --check`: 28 + 28 cel utuh). Manifest tetap `approved:false`.

### A. Temuan geometri: kanvas 272 px tidak muat untuk langkah bawah/atas

Kaki tumpu yang diam di dunia bergeser 5 u per cel melawan root. Dengan root di tengah antara kedua kaki,
seperti pada kiri dan kanan yang sudah dibekukan, sol depan saat kontak berada **+15 u = 39 px di bawah
pivot**, yaitu di baris 303. Kanvas kontrak 224×272 berakhir di baris 271, karena pivot (112, 264) hanya
menyisakan 8 px.

| Pilihan | Akibat |
|---|---|
| Gambar di 272 px | sol depan terpotong di tepi bawah (10 dari 12 cel pada fixture) |
| Langkah dipendekkan supaya muat (cara R2) | kaki tumpu meluncur: R2 = 2,5 u per cel, total 7,5–7,9 u |
| Pivot dipindah ke kaki depan | badan bergeser 15 u terhadap idle saat mulai/berhenti, dan sorting kedalaman meleset 15 u |
| **Kanvas bawah/atas 224×312, pivot tetap (112, 264)** | sol depan di baris 303 muat, root tetap di tengah seperti arah samping (**rekomendasi**) |

Rekomendasi Claude: kanvas khusus bawah/atas **224×312** dengan pivot tetap. File PNG kiri/kanan tidak
diubah (checksum tetap). Sheet dan renderer mengisi baris samping dengan transparan saat build. Ini perubahan
kontrak, jadi **menunggu keputusan pemilik**. Brief Codex sudah diberi catatan supaya kiriman final tidak
dibuat di 272 px sebelum ada keputusan.

### B. Audit sumbu Y (dikalibrasi, bukan salinan gerbang samping)

`motion_audit.py` → `vertical_walk()` / `gate_vertical()` / `warn_vertical()`. Kaki tumpu di antara dua cel
adalah kaki yang posisi dunianya (root + sol) paling sedikit berubah. Label anatomisnya diambil dari sisi
layar: menghadap kamera, kaki L ada di kanan.

| Ukuran | Batas | Asal batas |
|---|---|---|
| Kaki tumpu meluncur di dunia antar cel | ≤ 1,0 u | brief: 5 u (13 px) per cel ±1 u |
| Kaki tumpu bergeser ke samping | ≤ 1,0 u | root tidak bergerak di x pada jalan vertikal |
| Kaki ayun mundur di dunia antar cel | ≤ 2,32 u (6 px) | brief: angkat maks ~6 px |
| Langkah kiri : kanan | ≤ 1,15 | fisika langkah, sama untuk semua arah |
| Cel menyentuh tepi bawah kanvas | 0 | sol terpotong tidak bisa diukur |
| Perkiraan angkat kaki | peringatan > 6 px | **belum gerbang**: diasumsikan ayunan simetris; dikalibrasi di 1× pada kiriman pertama |
| Kerataan maju kaki ayun | dilaporkan | **belum gerbang**: dikalibrasi di 1× |

Sebuah angkatan menggeser sol ke atas layar. Di sumbu Y gerakan itu terbaca sebagai mundur (bawah) atau maju
(atas). Pada ayunan 6 cel, angkatan L mengurangi kira-kira L/2 dari maju cel pertama dan menambahkannya pada
cel terakhir. Karena itu angkat ≈ selisih maju cel terakhir dan cel pertama. Pada fixture terbaca 4,0 px
(benar 4) dan 16,0 px (benar 16).

Uji mandiri `python3 tools/zila-v2/test_vertical_audit.py`: **27/27 lolos**. Fixture sintetis dibuat oleh
`vfixture.py`: gumpalan datar dengan geometri yang diketahui, **bukan art**.

- Jalan benar di kanvas 312 px lolos untuk bawah maupun atas: tumpuan L di cel 0–5 dan R di cel 6–11,
  langkah 30/30 u, cel 0 dan 6 menapak dua kaki.
- Jalan yang sama di 272 px gagal karena sol terpotong.
- Setiap cacat tertangkap: kaki meluncur 1,52 u, melayang, pincang 1,26–1,52, goyang ke samping 1,54 u,
  dan angkat 16 px (sebagai peringatan).
- F1 R2 bawah/atas gagal karena kaki meluncur (7,89 / 7,5 u), bukan karena kanvas.
- Keluaran audit kiri dan kanan tetap identik dengan sebelumnya. Diperiksa untuk `dirs`, `transitions`,
  `transitionCels`, `transitionSim` dan `speeds` pada K4 kiri dan kanan.

### C. Balik arah bawah↔atas: aturan "sol layar"

Saat berbalik, seluruh figur berganti gambar. Kaki kiri pindah dari separuh kanan layar ke separuh kiri, jadi
mempertahankan kaki anatomis yang sama memaksa sol melompat sekitar 11,4–11,6 u. Aturan baru untuk bawah↔atas
adalah mempertahankan **sol yang sedang menapak di titik layarnya**, apa pun label anatomisnya.

| Aturan | R2 | fixture |
|---|---|---|
| Kaki anatomis sama | 11,39 u | 11,59 u |
| Sol layar | 0,77 u | 0,00 u |

Aturan ini terpasang di audit (`reverse_match(..., screen=True)`, termasuk gerbang `reverseArtLimitU`) dan di
controller preview, tetapi baru untuk pasangan bawah↔atas. Pengujiannya pada art asli menunggu art bawah/atas
12 cel. Kiri↔kanan tetap memakai aturan kaki anatomis yang sama.

### D. Transisi saat berhenti lalu berbalik arah: dua cacat controller diperbaiki

`node tools/zila-v2/test-f1-turns.cjs` menjalankan controller asli pada art kiri + kanan beku. Ada 2.064
kasus: 12 cel lepas × jeda 0–0,45 s (jalan, jalan-keluar, K4, stop, settle, idle) × 2 arah × 110/165 u/s ×
60/30 fps. Setiap frame diperiksa di dunia dengan sepatu menapak yang dibaca dari raster (`frame_shoes.py`).

| Cacat | Gejala | Perbaikan |
|---|---|---|
| Cel jalan basi | setelah start selesai, satu frame menampilkan cel jalan lama (mis. walk-11) di arah baru: kaki lompat **25,6 u** | `c.disp` dikosongkan setiap kali transisi dimulai/selesai |
| Balik arah saat cel kuda-kuda (K4 -a/-b, stop-X-0) | langsung ke start-0 yang berkaki rapat: kaki lompat **7,1–12,0 u** | tapak diselesaikan dulu sampai stop-X-1 (kaki rapat), baru start ke arah baru |

Hasilnya **11/11 lolos**.

- Di setiap fase, pergeseran kaki per frame tidak lebih buruk dari berhenti biasa tanpa balik arah.
  Maksimalnya 6,88 u, sama dengan baseline, yaitu slip tahan cel kontrak 5 u ditambah satu frame jalan.
- Root tidak pernah melompat lebih dari 5,5 u per frame.
- Karakter selalu berakhir berjalan ke arah baru.

**Harga perbaikan kedua: reaksi lebih lambat bila tombol ditekan tepat saat K4.** Dari fase lain
reaksinya ≤ 33 ms.

| Fase saat tombol ditekan | 60 fps | 30 fps |
|---|---|---|
| stop | 133 ms | 133 ms |
| K4 | 133 ms | **200 ms** |

Angka 200 ms di 30 fps berasal dari tiga cel stop yang dibulatkan ke frame (33 + 33 + 100 ms) ditambah satu
frame stop-X-1. Ini perlu dinilai di HP sungguhan; belum diuji di HP fisik.

Belok tegak lurus dan bawah↔atas sudah tercakup oleh uji yang sama. Uji itu berjalan otomatis begitu kedua
arah ada dalam satu rev; sekarang tercetak `WAITING`.

### E. Uji regresi

| Uji | Hasil |
|---|---|
| `test-r31` K4 kiri | 58/58 |
| `test-r31` K4 kanan | 58/58 |
| `test-r31` R3.1 | 44/44 |
| `test-f1-reverse` | 8/8 |
| `test-f1-preview` | 31/31 |
| `test-f1-turns` | 11/11 |
| `test_vertical_audit` | 27/27 |
| `f1_freeze --check` | utuh |

### F. Kesiapan integrasi ke controller kamar asli

**Belum siap.** Syarat pemilik adalah keempat arah lolos dulu. Yang sudah siap untuk dipindah dari preview:

- pemilih cel tampil (`dispCel`);
- masuk stop berbasis kontak;
- K4;
- aturan balik kiri↔kanan;
- dua perbaikan di D.

Yang masih menunggu:

1. keputusan kanvas bawah/atas (A);
2. kiriman Codex bawah, lalu atas;
3. kalibrasi angkat kaki dan kerataan ayun di 1× pada kiriman itu;
4. uji aturan sol layar dan belok tegak lurus pada art asli;
5. bukti 1× di kamar asli, 30/60 fps × 110/165 u/s, untuk keempat arah.

Batasan Shift (§13) tetap dicatat terpisah dan tidak berubah.

## 15. Kanvas bawah/atas 224×312 disetujui: pipeline dan geometri (2026-12-06)

Keputusan pemilik: kanvas **224×312 khusus F1 bawah dan atas**. Kiri dan kanan tetap 224×272 dengan seluruh
checksum (`f1_freeze --check` utuh). Pivot dunia sama untuk keempat arah, `approved:false` tetap, dan tidak ada
merge ke `main`.

### Yang diubah (tanpa menyentuh art)

| Bagian | Perubahan |
|---|---|
| `check_frames.py` | Dengan `--r3`/`--r31`/`--k4`, cel bawah/atas wajib 224×312. Sol bawah/atas boleh di bawah baris 264, tetapi harus menyisakan margin 4 px di tepi bawah. Kiri/kanan tetap 224×272. |
| `f1_review_build.py` `sheet()` | Setiap baris memakai tinggi kanvas arahnya sendiri, dan PNG sumber ditempel tanpa diubah. Metadata `frames`, `rowY`, dan `pivot` ditulis bila ada tinggi selain 272. Arah dengan ukuran cel campuran ditolak. Sheet lama tidak berubah. |
| `f1-preview.html` | `frameRect()` mengambil ukuran dan baris per arah. Gambar tetap berjangkar pada pivot (`x − 112·s`, `y − 264·s`), jadi tinggi kanvas hanya menambah ke bawah. `?rev=<nama>` memuat rev uji. |
| `kamar/zila-v2.js` (controller kamar) | Aturan yang sama lewat `frameRect()` / `anchor()`, dengan manifest `frames` / `rowY`. Atlas lama yang seragam dipotong persis seperti sebelumnya. |
| `motion_audit.py` | `gate_r3` melewati `legBackU` pada sumbu Y karena memang belum diukur, bukan lolos diam-diam. |
| `vfixture.py` | Opsi `--trans` membuat cel transisi pengganti untuk uji pipeline. Ini bukan art. |
| Brief Codex | Kanvas disetujui. **Produksi dibuka: bawah dulu, lalu atas**, dengan syarat langkah tidak dipendekkan, pivot tidak dipindah, dan proporsi tidak diubah. |

**Hitbox.** Tabrakan kamar memakai `P.x/P.y` (`blocked()`) dan tidak bergantung pada ukuran sprite, jadi
pergantian arah tidak mengubah hitbox.

### Uji `node tools/zila-v2/test-f1-frames.cjs`: 15/15 lolos

Uji ini memakai art kiri/kanan beku ditambah fixture sintetis bawah/atas 224×312. Hasilnya:

- Validator menerima 312 untuk bawah/atas dan 272 untuk kiri/kanan, dan menolak bawah 224×272.
- Sheet berbaris 312/272/272/312 dengan `rowY` 0/312/584/856.
- Preview memotong setiap cel dengan alpha per baris yang identik dengan PNG sumber (selisih 0 px). Sol depan
  bawah di baris ±303 ikut tergambar, dan baris terakhir tetap kosong.
- Di layar, untuk titik dunia yang sama, sol idle keempat arah berada di baris 639–640 dan kepala di baris
  545. **Karakter tidak bergeser saat berganti arah.**
- Belok antarsemua arah (384 kasus: 12 pasangan × jalan/Shift × jeda 0/3/8/20 frame × 110/165 × 60/30 fps):
  root tidak melompat, setiap frame memakai sel sheet yang sah dengan tinggi arahnya, dan karakter berakhir
  berjalan ke arah baru.
- Kamar: posisi pivot (`dx`, `dy`) identik untuk keempat arah dengan baris campuran.
- **Kamera Bedroom V2.** Di titik jalan terendah (P.y 846), sol depan berada di y 868 dan dasar kanvas 312
  di y 871,5. Keduanya masih di dalam bingkai kamar (876), yang juga menjadi batas bawah kamera potret. Di
  titik tertinggi, kepala di y 212 (batas 6). **Tidak ada yang terpotong.**

Uji ini memeriksa geometri dan controller. Kalibrasi gerak dan balik arah bawah↔atas pada animasi asli di 1×
menunggu kiriman Codex (urutan pemilik: bawah dulu, lalu atas).

## 16. F1 bawah (PR #90) dan atas (PR #91): tinjauan, kalibrasi, integrasi empat arah di kamar asli (2026-12-06)

Status: **art bawah dan atas perlu revisi** (brief [`CODEX_BRIEF_F1_VERTIKAL_R2.md`](CODEX_BRIEF_F1_VERTIKAL_R2.md),
dikomentari di PR #90 dan #91). `approved:false` di semua kiriman. Integrasi empat arah berjalan di kamar asli
memakai art ini sebagai **kandidat** (rev `f4`), bukan art final.

### A. Verdict bawah

Struktur dan geometri **lolos**:
- 24/24 cel, 224×312, pivot (112,264), checksum 29/29.
- `--r31 --gate` LULUS.
- Selip tapak tumpu 0,02–0,37 u, lateral 0,77 u, langkah 30/30 u.
- Pop berhenti 1,98 u (0,288 s).

Gambar **gagal**:
- **start-down-1 rusak:** kaki berupa lempengan, tidak tersambung ke pinggul, sepatunya ganda.
- **Sambungan tempel persegi:**
  - walk-down-0: takik di lutut dalam.
  - walk-down-10: sepatu terpotong.
  - walk-down-11: ada fragmen lepas di bawah sepatu.
  - settle-down-L-0 dan settle-down-R-0: potongan vertikal.
- **Kaki belakang terangkat ke rok** di walk 0/1/5/6/7/11. Di 1× gerak ini terbaca seperti berbaris.

Di strip kamar 1× (`kamar-1x/down.webp`), siklus jalan, mulai, dan berhenti terbaca utuh tanpa kedip.

### B. Verdict atas

Struktur dan geometri **lolos**:
- 24/24 cel, checksum OK, `--r31 --gate` LULUS.
- Selip tapak 0,02–0,37 u, lateral 0,58 u.
- Pop berhenti 1,96 u.

Gambar **gagal**, dan kekhawatiran pemilik terbukti di gerak 1×:
- **Kaki tumpu berupa tabung merah muda** di walk-up-2/5/8/11, tanpa kulit, lutut, maupun bentuk sepatu. Di strip
  kamar `kamar-1x/up.webp` (kolom u4/u7/u10/u13) kaki ini terlihat sebagai tongkat lurus yang berkedip setiap 3 cel.
- **Kaki depan lurus kaku dari pinggul ke tumit** di walk-up-0/6.
- **walk-up-7 buram.**
- **Noda sol** di walk-up-1/7.
- **Seam putih** di settle-up-L-0.

Masalah ini tidak disembunyikan di controller (aturan pemilik). Perbaikannya diminta ke Codex.

### C. Revisi Codex yang dibutuhkan

Daftar per cel ada di brief R2. Ringkasnya:
1. Atas: gambar ulang kaki di walk 0/2/5/6/8/11 dengan lutut dan anatomi, lalu bersihkan walk 1/7 dan settle-up-L-0.
2. Bawah: gambar ulang start-down-1, buang sambungan di walk 0/10/11 dan settle-L/R-0, dan turunkan angkatan lutut
   kaki belakang.
3. Kedua arah: tambahkan 4 cel K4 vertikal per arah (`stop-<arah>-L/R-a/b`).

Posisi tapak, kanvas, pivot, dan proporsi tetap. Raster kiri dan kanan tidak disentuh.

### D. Kalibrasi K4 vertikal

Gerbang 9 u dipertahankan, karena tidak ada bukti yang membenarkan perubahannya. Baseline loop jalan 5,02 u.

| Arah | Masuk berhenti dari tumpu belakang (walk5→stop-R-0, walk11→stop-L-0) | Titik lepas > 9 u |
|---|---|---|
| Bawah | 11,59 u | 26 dari 60 |
| Atas | 13,13 u | 8 dari 60 |

Semua titik lepas lain ≤ 7,72 u. Solusinya sama dengan K4 horizontal: tambah cel a/b (brief R2). Sampai cel
itu datang, controller kamar memakai stop-X-0/1 yang ada. Lompatan ini sudah diukur dan tetap tercatat sebagai
pemblokir.

Balik arah bawah↔atas memakai aturan **sol layar**: sol yang menapak tetap di tempatnya di layar, kaki
anatomis mana pun. Pencocokan terbaik 1,35 u (aturan kaki yang sama memberi 11,59 u). Belok tegak lurus
(samping↔depan/belakang) tidak bisa mempertahankan satu kaki, karena tapak samping segaris dengan root
sedangkan tapak depan/belakang menyebar ke kedalaman. Batasnya mengikuti pencocokan audit per pasangan
(8,7–14,7 u). Di strip 1× (`turn-*.webp`) pergantian ini terbaca sebagai belok seketika: tinggi badan dan
kepala tetap.

### E. Integrasi empat arah di kamar asli

**Modul baru `kamar/zila-f1.js`**, dimuat setelah `zila-v2.js` bersama `kamar/zila-f1-core.js`:
- Memakai controller yang sama dengan pratinjau: start/stop/settle/K4, belok yang menjaga sepatu tumpu,
  Shift 165 u/s, dan aturan cel tampil.
- Sheet berbaris campuran 312/272/272/312 dengan pivot dunia yang sama.
- Aktif hanya di kamar, untuk outfit original, dalam pose berdiri. Duduk, berbaring, gestur, outfit lain, dan
  peta lain tetap memakai renderer yang ada.
- `?f1=0` mematikan modul ini, `?f1rev=` memilih rev.

**Perilaku dalam permainan:**
- **Status sibuk dan pembungkus lain tetap berlaku.** Rantai `update` kamar (dialog, menu, `V.busy`, energi,
  prompt) tetap berjalan. Gerak kunci dasar dipakai hanya sebagai sinyal "boleh bergerak", lalu dibatalkan.
- **Tabrakan.** `blocked()` dicek per sumbu.
- **Menekan ke dinding.** Zila menghadap arah itu, atau berhenti dengan cel F1, tanpa jalan di tempat.
- **Ketuk-untuk-jalan.** Rute tetap menggerakkan P. F1 menampilkan cel jalan dari jarak tempuh, lalu cel
  stop/settle saat rute selesai. Arah hadap ke objek yang dituju tetap dipertahankan.
- **Empat arah.** Bila dua sumbu ditekan, sumbu hadap yang sedang dipakai dipertahankan, jadi joystick
  diagonal tidak berkedip.

**Uji `node tools/zila-v2/test-f1-room.cjs`: 20/20 lolos**, di kamar asli, langkah sinkron 60/30 fps:
- 2.880 kasus: 12 pasangan arah × 12 cel × (belok saat jalan + lepas 0/0,07/0,17/0,33 s) × 110/165 × 60/30.
- **Tapak dalam satu arah.** Paling buruk 6,96 u. Angka ini sama dengan berhenti biasa terburuk (6,95 u, slip
  tahan cel kontrak ≤ 5 u).
- **Frame ganti arah.** Tidak ada yang melebihi pencocokan audit + satu frame.
- **Root dan arah.** Root tidak melompat (≤ 5,5 u), dan arah tepat berganti sekali per kasus.
- **Reaksi.** Paling lama 200 ms di 30 fps (batas 150 ms + 2 frame).
- **Kecepatan.** 110/165 u/s ±3% di empat arah dan kedua fps.
- **Dinding dan status sibuk.** Lihat perilaku di atas.
- **Kepala idle.** Tinggi kepala sama di empat arah (88,0 u di atas P.y).
- **Kamera potret (390×844).** Sol terendah semua frame (P.y + 22,4) dan kepala tidak terpotong di batas bawah
  kamar (876).
- **Joystick (pointer emulasi).** Jalan, berhenti ke idle, dan diagonal yang bergoyang tidak berkedip.
- **Ketuk-untuk-jalan.** Berjalan dengan cel F1 dan berhenti dengan cel F1.
- **Tanpa error JS.**

**Regresi:** `test-bedroom` 130/130 (uji jalan outfit original membaca kolom F1), `test-r31` 44/44,
`test-f1-reverse` 8/8, `test-f1-preview` 31/31, `test-f1-frames` 15/15, `test-f1-turns` lr 12/12 dan f4 12/12,
`test_vertical_audit` 27/27, `f1_freeze --check` utuh.

**Bukti 1× di renderer kamar asli** ada di `docs/bedroom-v2/f1-review/kamar-1x/`, dibuat dengan
`f1_room_evidence.cjs` lalu `.py` pada viewport 1536×1024 DPR 1, yaitu 1 u = 1 px:
- Strip empat arah, normal dan Shift: idle → mulai → jalan → lepas → berhenti → idle.
- 12 strip belok.
- `potret-bawah-kamera.webp`: HP potret, Zila di titik terendah menghadap bawah dan atas, lalu setelah berjalan
  ke bawah dan berhenti.

GIF per urutan bisa dibuat ulang dengan alat yang sama. GIF tidak di-commit karena ukurannya ±36 MB.

### F. Kesiapan Android

Sudah tersedia:
- **Kontrol yang sudah ada:** joystick, RUN (Shift 165 u/s), A (interaksi), dan ketuk lantai. Semuanya
  menggerakkan F1.
- **Kamera potret:** kamera yang ada (lerp 0,14) mengikuti P dari F1.
- **Performa:** emulasi HP dengan throttle CPU 4× menunjukkan frame time yang sama dengan F1 hidup maupun mati
  (median 33,2 ms). Sheet f4 berukuran 1,5 MB WebP.
- **Service worker** memakai network-first, jadi tidak ada cache basi.

**Belum diuji di HP fisik.**

**Belum ada URL pratinjau yang bisa dipastikan.** GitHub Pages hanya menerbitkan `main` (game yang sudah
terbit, tidak disentuh), dan cabang `preview-f1-r3-left-review` tidak punya host yang terverifikasi.

**Cara main di HP Android** (build lokal dari cabang ini):
1. **Lewat komputer di Wi-Fi yang sama:**
   1. Di komputer, jalankan `git fetch origin preview-f1-r3-left-review`, lalu
      `git checkout preview-f1-r3-left-review`.
   2. Di folder repo, jalankan `python3 -m http.server 8080 --bind 0.0.0.0`.
   3. Di Chrome Android, buka `http://<IP-komputer>:8080/`. IP komputer bisa dicek dengan `ipconfig` atau
      `ip addr`.
2. **Langsung di HP dengan Termux:**
   1. `pkg install git python`
   2. `git clone -b preview-f1-r3-left-review https://github.com/nugrohofebri681-oss/ZsRoom.git`
   3. `cd ZsRoom && python -m http.server 8080`
   4. Buka `http://localhost:8080/` di Chrome.
3. **Yang dicoba:**
   - Joystick ke empat arah, termasuk diagonal.
   - Lepas joystick di tengah langkah.
   - Belok saat berjalan dan saat berhenti.
   - Tahan RUN.
   - Ketuk lantai.
   - Jalan ke dinding.
   - Jalan ke pintu bawah dalam mode potret.
   - Bandingkan dengan `?f1=0`.

### G. Pemblokir yang tersisa

1. Revisi art bawah dan atas dari Codex (brief R2), termasuk 8 cel K4 vertikal. Setelah itu kalibrasi ulang
   dengan perintah yang sama, lalu bekukan bawah dan atas seperti kiri/kanan.
2. Uji di HP fisik oleh pemilik.
3. Persetujuan art (`approved:false`) dan merge tetap keputusan pemilik. Tidak ada yang di-merge ke `main`.
4. Utang teknis lama: Shift masih memakai siklus jalan, karena siklus lari belum ada (F2).

## 17. F1 vertikal R2 (DOWN `46acb98`, UP `a0206b9`): tinjauan akhir (2026-12-06)

R2 diambil langsung dari kedua commit itu (merge `81534dd`, `780eb7a`). Masing-masing hanya mengubah folder
kirimannya sendiri. Freeze kiri/kanan tetap utuh.

Rev `f4` dibangun ulang dari R2 dengan kolom K4 di keempat arah (`--k4`). Rev R1 disimpan sebagai `f4r1`
(`?f1rev=f4r1`) untuk pembanding.

### A. Kualitas artwork

**Atas: lolos, dengan satu sisa kecil.**
- Kaki tumpu walk 2/5/8/11 sekarang punya kulit, lutut, dan kaus kaki bergaris. Di strip kamar 1×
  (`kamar-1x/up.webp`) tidak ada lagi kaki tongkat atau kedip warna.
- Kaki depan walk 0/6 masih cukup lurus, tetapi lututnya terbaca.
- Sisa: **walk-up-3, kaki kanan, masih berupa tabung polos dengan sepatu buram.** Tidak tercantum di brief R1,
  jadi saya catat sebagai perbaikan yang disarankan.
- K4 atas bersih. Ayunan lengan mereda dari a ke b, dan berat badan bergeser ke tengah.

**Bawah: hampir lolos, tetapi masih ada sambungan persegi.**
- Yang sudah benar:
  - start-down-1 utuh;
  - kaki belakang tidak lagi terangkat seperti berbaris;
  - walk-10 dan settle-L/R-0 bersih;
  - stop-R-a/b bersih.
- **Gigitan transparan persegi di sepatu depan dan takik di lutut atau sepatu belakang** masih ada di
  **walk-down-11, stop-down-L-a, dan stop-down-L-b**. Di 1× ukurannya sekitar 2×2 px dan lantai terlihat
  menembus.
- Ini ditemukan lewat pemindaian tepi alfa lurus (≥ 6 px tanpa antialias) pada semua cel R1/R2, lalu
  dikonfirmasi dengan zoom.
- Kontras ukuran sepatu dekat dan jauh, yang disebut Codex, masih wajar untuk perspektif depan.

### B. Waktu berhenti bawah 0,363 s, batas 0,350 s: penyebab pasti

Waktu ini dihitung dari dua bagian: jalan keluar setelah tombol dilepas (melambat dari v ke 0,45 v, sesuai
kontrak renderer) ditambah 75 ms per cel transisi (cel K4 masing-masing 37,5 ms). Jalur terburuk adalah lepas di
walk cel 3 pada 0,3 cel, lalu berhenti dengan tumpu belakang.

| | Bawah | Atas | Kiri / kanan |
|---|---|---|---|
| Entri stop | walk cel **5** | walk cel 4 | walk cel 4 |
| Jalan keluar | 10,82 u | 8,50 u | 8,50 u |
| Waktu (simulasi) | **0,363 s** | 0,334 s | 0,334 s |
| R1 tanpa K4 | 0,288 s | — | 0,259 s |

- **K4 menambah 75 ms di semua arah.** Bawah gagal karena entrinya jatuh satu cel lebih jauh.
- **Entri di cel 4 butuh sol belakang stop-X-0 dalam toleransi pop 2,0 u di ujung cel itu.**

| Arah | Sol belakang stop-0 | Pop di ujung cel 4 |
|---|---|---|
| Atas | −11,59 u (−30 px) | 1,57 u |
| Kiri | −11,97 u (−31 px) | 1,95 u |
| **Bawah** | **−12,36 u (−32 px)** | **2,34 u: meleset 0,34 u, kurang dari 1 px** |

**Controller.** Perencana sudah memilih entri paling awal yang sah. Fase, kuantisasi, maupun jeda idle tidak bisa
menurunkan angka simulasi tanpa mengubah kontrak. Tuas yang tersedia semuanya bagian kontrak:
- toleransi pop 2,0 u;
- perlambatan 0,45 v (brief renderer Codex);
- durasi K4 37,5 ms;
- melewati K4 (tarikan kaki kembali 11,59 u, lebih dari 9 u).

Tidak ada yang saya ubah.

**Yang saya perbaiki di renderer** (tanpa mengubah kecepatan, geometri, pivot, art, atau ambang):
- Sisa frame saat jalan keluar mencapai entri dulu dibuang. Sekarang sisa itu dikreditkan ke cel transisi
  pertama.
- Cel pertama tetap tampil di frame itu, dan cel tidak pernah terlewat.
- Hasil di kamar (lepas → idle):

| | 60 fps sebelum → sesudah | 30 fps | 120 fps |
|---|---|---|---|
| Atas / kiri / kanan | 0,350 → 0,333 s | 0,333 s | 0,342 s |
| Bawah | 0,383 → 0,367 s | 0,367 s | 0,367 s |

Renderer sekarang mengikuti simulasi dalam satu frame.

**Solusi tanpa mengubah kontrak: geser sol belakang bawah 1 px ke depan** di stop-down-L/R-0/a/b. Uji pada
salinan sementara, yang bukan art dan tidak di-commit:

| Pergeseran | Waktu | Jarak berhenti | Tarikan K4 | Pop | Gerbang |
|---|---|---|---|---|---|
| 1 px | 0,334 s | 14,91 u | 6,57 u | 1,96 u | Semua lolos |
| 2 px | — | 15,31 u (batas 15) | — | — | Gagal, karena maju stop-1 bawah 3,86 u lebih panjang dari atas 3,09 u |

Jadi **tepat 1 px**. Permintaan ke Codex ada di
[`CODEX_BRIEF_F1_VERTIKAL_R3.md`](CODEX_BRIEF_F1_VERTIKAL_R3.md), bersama perbaikan sambungan di bagian A.

### C. Kualitas gerak (1×, kamar asli)

- **Bawah dan atas.** Jalan, mulai, dan berhenti utuh, tanpa kedip.
- **K4 di kamar.** Kaki ayun turun bertahap melalui a lalu b, lalu stop-0 dan stop-1. R1 langsung lompat ke stop-0.
  Pembanding ada di `kamar-1x/banding-r1-r2-{down,up}{,-k4}.webp`.
- **Belok tegak lurus.** Terbaca sebagai belok seketika: tinggi badan dan kepala tetap.
- **Kamera potret.** Kaki dan kepala tidak terpotong di batas bawah kamar.

### D. Kepatuhan teknis

| Gerbang resmi (`--k4`, 110 u/s) | Bawah | Atas |
|---|---|---|
| Struktur 28 PNG 224×312 | Lolos | Lolos |
| Selip / lateral tapak | 0,37 / 0,77 u | Lolos |
| Langkah | 30/30 | 30/30 |
| Tarikan K4 (≤ 9 u) | 6,57 u | 6,57 u |
| Jarak berhenti (≤ 15 u) | 14,88 u | Lolos |
| Waktu lepas → idle (≤ 0,350 s) | **0,363 s, GAGAL** | 0,334 s |

Kegagalan `manifest ... metadata missing` pada rev gabungan `f4` muncul karena rev itu dibangun dari folder
symlink tanpa manifest. Setiap kiriman tetap punya manifest sendiri.

**Regresi dengan art R2 dan perubahan renderer, semua lolos:**

| Uji | Hasil |
|---|---|
| `test-f1-room` | **21/21**. Uji baru: waktu frame acak 8–50 ms, 384 kasus berhenti dan belok, tanpa cel K4 terlewat |
| `test-f1-turns` | f4 12/12, lr 12/12 |
| `test-r31` | 44/44 |
| `test-f1-reverse` | 8/8 |
| `test-f1-preview` | 31/31 |
| `test-f1-frames` | 15/15 |
| `test_vertical_audit` | 27/27 |
| `test-bedroom` | 130/130 |
| `og-room-smoke`, `og-album` | Lolos |
| `f1_freeze --check` | Utuh |

### E. Android

- Kontrol sentuh (joystick, RUN, A, ketuk lantai) dan kamera potret sudah diuji di emulasi (`test-f1-room`).
- **Belum diuji di HP fisik.** Belum ada URL pratinjau yang terverifikasi, jadi caranya tetap build lokal (§16 F).
  Bandingkan `?f1rev=f4` (R2) dengan `?f1rev=f4r1` (R1).

### F. Keputusan pembekuan

**Belum diusulkan untuk keempat arah.** Bawah masih gagal satu gerbang resmi (0,363 s) dan masih punya tiga cel
dengan sambungan persegi.

Usulan:
1. Codex mengirim R3 (brief di atas, kecil): 3 cel sambungan, ditambah geser 1 px di 6 cel bawah, ditambah
   walk-up-3 yang disarankan.
2. Bila R3 lolos semua gerbang resmi dan tinjauan visual, saya usulkan **pembekuan F1 empat arah**.
3. Atas sudah lolos semua gerbang resmi. Membekukannya sekarang adalah keputusan pemilik: bisa menerima walk-up-3
   apa adanya, atau menunggu R3.

`approved:true` dan merge ke `main` tetap menunggu persetujuan pemilik.

## 18. F1 R3 (DOWN `8a74f82`, UP `869e5c6`): penerimaan akhir (2026-12-06)

**Status: READY FOR OWNER APPROVAL.** `approved:false` tetap di keempat manifest. Tidak ada yang di-merge ke
`main`, dan tidak ada revisi art baru yang diminta.

### A. Integrasi

- Kedua commit R3 di-fetch langsung dari hash-nya, lalu di-merge ke `claude/f1-r3-left-review`: `d3fed9e` (DOWN
  `8a74f82`) dan `f8b97c3` (UP `869e5c6`). Isinya tidak diandaikan sudah ada di PR R1 yang lama.
- `motion-f4.json` dan `sheet-f4.webp` dibangun ulang dari R3 dengan K4 di keempat arah. Rev lama tetap bisa
  dibandingkan: `?f1rev=f4r1` untuk R1, `?f1rev=f4r2` untuk R2 (salinan baru), dan `?f1rev=lr`.
- Kiri dan kanan tidak berubah. Pembekuan lama tetap utuh (`f1_freeze.py --check`).

### B. Tinjauan visual di renderer kamar asli, 1×

Bukti ada di `docs/bedroom-v2/f1-review/kamar-1x/`. Setiap arah punya strip normal, Shift, dan K4, ditambah 12
belokan, perbandingan `banding-r1-r3-{down,up}{,-k4}.webp`, dan `potret-bawah-kamera.webp`.

| Cel / hal | R2 | R3 |
|---|---|---|
| walk-down-11, stop-down-L-a/b: gigitan transparan di sepatu depan | ada | **hilang**, kontur sepatu bulat |
| stop-down-L-a/b: takik di lutut kaki tumpu | ada | **hilang** |
| Sol belakang stop-down-X-0 | baris 232 | baris 233 (tepat 1 px, sesuai brief) |
| walk-up-3: kaki tabung polos | ada | **konsisten** dengan walk-up-2/4/9: lutut, kaus kaki bergaris, sepatu tajam |
| Pecahan lepas, kontur lutut janggal | — | tidak ditemukan (pindai tepi alfa di 28 cel per arah) |

Catatan kecil, **bukan pemblokir**: di walk-down-11 masih ada tambalan warna persegi sekitar 8×12 px di paha
dalam kaki belakang (sheet, sekitar x 116, y 185). Pada skala kamar (1 u = 2,589 px sheet) ukurannya sekitar
3×5 px layar dan warnanya menyatu, jadi tidak terlihat di 1×. Ini dicatat untuk putaran polish berikutnya. Karena
tidak terlihat, ini tidak memenuhi syarat "cacat yang benar-benar terlihat", sehingga tidak ada revisi baru.

### C. Validator resmi (dijalankan ulang secara independen)

| Arah | check_frames `--k4` | motion_audit `--k4 --gate 110` | Lepas→idle @110 | @165 | Jarak berhenti | Tarikan K4 | Pop |
|---|---|---|---|---|---|---|---|
| Kiri | 28/28 | PASS | 0,334 s | 0,298 s | 14,36 u | 8,88 u | 2,00 u |
| Kanan | 28/28 | PASS | 0,334 s | 0,298 s | 14,36 u | 8,88 u | 2,00 u |
| **Bawah** | 28/28 | PASS | **0,334 s** (R2: 0,363) | 0,298 s | **14,91 u** | 6,57 u | 1,96 u |
| Atas | 28/28 | PASS | 0,334 s | 0,298 s | 14,54 u | 6,57 u | 1,57 u |
| Batas | — | — | 0,350 s | — | 15 u | 9 u | 2 u |

- Checksum manifest: 0 mismatch di keempat paket. `approved:false` di keempatnya.
- Waktu lepas→idle di renderer kamar (dengan kredit sisa frame) maksimal 0,342 s pada 30, 60, dan 120 fps untuk
  semua arah.

### D. Regresi

| Suite | Hasil |
|---|---|
| test-r31 | 44/44 |
| reverse | 8/8 |
| preview | 31/31 |
| frames | 15/15 |
| belokan lr / f4 | 12/12, 12/12 |
| test-f1-room | 21/21 (matriks 2.880 kasus: 12 pasang arah × 12 cel × lepas/belok × 110/165 u/s × 30/60 fps, jitter dt 8–50 ms, dinding, busy, kamera potret, joystick, ketuk lantai) |
| vaudit | 27/27 |
| test-bedroom (semua interaksi Bedroom V2) | 130/130 |
| og-room-smoke, og-album | lulus |
| cek-karakter | 10/10 |
| f1_freeze `--check` | utuh |

### E. Kandidat pembekuan empat arah

- File: `docs/bedroom-v2/f1-review/F1_FREEZE_CANDIDATE.json`, dibuat dengan
  `python3 tools/zila-v2/f1_freeze.py --candidate`.
- Isinya, untuk tiap arah:
  - sha256 dari 28 cel;
  - sha256 manifest;
  - commit art;
  - hasil struktur dan gerbang gerak;
  - metrik berhenti.
- Statusnya `READY_FOR_OWNER_APPROVAL`, dengan `approved:false`.
- Verifikasi: `python3 tools/zila-v2/f1_freeze.py --check-candidate`.
- `F1_FREEZE.json` yang aktif sengaja tidak diubah: isinya tetap kiri dan kanan. Membekukan bawah dan atas adalah
  keputusan pemilik:
  ```
  python3 tools/zila-v2/f1_freeze.py --write art/submissions/bedroom-v2-f1-r3-1-k4 art/submissions/bedroom-v2-f1-right art/submissions/bedroom-v2-f1-down art/submissions/bedroom-v2-f1-up
  ```

### F. Android

- **Tidak ada URL pratinjau yang terverifikasi.** GitHub Pages hanya menerbitkan `main`, dan `main` tidak
  disentuh.
- Prosedur lokal ada di §16 F, memakai cabang `preview-f1-r3-left-review`. Cabang ini sekarang berisi R3:
  - lewat komputer di Wi-Fi yang sama dengan `python3 -m http.server 8080 --bind 0.0.0.0`; atau
  - langsung di HP dengan Termux.
- Bandingkan `?f1rev=f4` (R3) dengan `?f1rev=f4r2` dan `?f1=0`.
- **Belum diuji di HP fisik.** Kamera potret, joystick, dan ketuk lantai hanya diverifikasi lewat emulasi
  Playwright (390×844, DPR 2, touch).

### G. Yang tersisa (keputusan pemilik)

1. Persetujuan art F1 empat arah (`approved:true`) dan pembekuan bawah/atas (perintah di E).
2. Uji di HP Android fisik.
3. Merge ke `main`.
4. Opsional, putaran polish: tambalan sub-piksel di walk-down-11.

## 19. Persetujuan pemilik, pembekuan empat arah, dan Android playable (2026-12-06)

### A. Keputusan pemilik

"OWNER DECISION: F1 FOUR-DIRECTION ART FREEZE APPROVED", berdasarkan commit `69c33b1`.

Pembekuan dijalankan dengan:

```
python3 tools/zila-v2/f1_freeze.py --approve 2026-12-06 69c33b1
```

Mode ini hanya untuk keputusan pemilik. Perintah ini:
1. Memastikan cel yang dibekukan identik byte dengan kandidat yang ditinjau (`--check-candidate`). Kalau berbeda,
   perintah berhenti.
2. Membekukan keempat paket di `F1_FREEZE.json`: `bedroom-v2-f1-r3-1-k4` (kiri), `bedroom-v2-f1-right`,
   `bedroom-v2-f1-down`, dan `bedroom-v2-f1-up`. Totalnya 112 cel, 28 per arah.
3. Mengisi `approved: true` dan blok `approval` (oleh pemilik, tanggal, keputusan, commit yang ditinjau) di
   keempat manifest. Hanya dua isian itu yang berubah. Tidak ada PNG yang berubah.
4. Mencatat sha256 keempat manifest sesudah persetujuan di `F1_FREEZE.json`, beserta aturannya: "F1 artwork is not
   changed again unless a real bug is found in playable testing."
5. Menandai `F1_FREEZE_CANDIDATE.json` sebagai `APPROVED_AND_FROZEN`.

Sejak itu `f1_freeze.py --check` juga memeriksa persetujuannya: `approved:true` dan manifest identik byte.

### B. Verifikasi sesudah pembekuan

| Pemeriksaan | Hasil |
|---|---|
| `f1_freeze.py --check` | approved 2026-12-06 (69c33b1), 4 × 28 cel utuh |
| `f1_freeze.py --check-candidate` | utuh |
| test-r31 kiri / kanan | 58/58, 58/58 (termasuk pemeriksaan beku) |
| test-f1-turns lr / f4 | 12/12, 12/12 |
| test-f1-reverse | 8/8 |
| test-f1-preview | 31/31 |
| test-f1-frames | 15/15 |
| test-f1-room f4 | 21/21 |
| test-bedroom | 130/130 |
| og-room-smoke, og-album | lulus |
| cek-karakter selftest | 10/10 |
| **test-android-a05 (baru)** | **14/14**, stabil di 3 putaran |

Catatan: `test-r31` adalah uji paket satu arah horizontal. Uji ini tidak berlaku untuk paket bawah/atas (berhenti
karena tidak ada data `transitionSim` horizontal). Bawah dan atas diuji lewat gerbang resmi (§18 C),
`test-f1-turns f4`, `test-f1-room`, dan `test-android-a05`.

### C. Uji Android playable: `tools/zila-v2/test-android-a05.cjs`

Uji ini mengemulasikan HP kelas Samsung A05:
- potret 360×800 CSS px, DPR 2, layar sentuh, user agent Android Chrome;
- **CPU diperlambat 4×**;
- **waktu nyata** (requestAnimationFrame, bukan langkah sintetis).

Semua masukan berupa **multi-touch sungguhan lewat CDP** pada tombol di layar. Setiap frame dicatat: posisi,
arah, cel F1, dan kamera.

| Uji | Hasil |
|---|---|
| Joystick bawah / atas / kiri / kanan: jalan dengan cel F1, lepas → idle | lolos |
| Joystick diputar tanpa diangkat, 8 belokan (termasuk berbalik): urutan arah benar | lolos |
| Joystick diagonal bergoyang: arah hadap tidak berkedip | lolos |
| RUN ditahan dengan jari kedua: 165 u/s, RUN dilepas → kembali 110 u/s | lolos (diukur dalam waktu game) |
| Dorong ke dinding: menghadap dinding, tanpa jalan di tempat | lolos |
| Tombol A di depan lemari: lemari terbuka, joystick tidak menggerakkan Zila, tombol tutup berfungsi | lolos |
| Ketuk lantai: berjalan dengan cel F1, berhenti idle | lolos |
| Potret, berjalan ke bawah kamar: kaki dan kepala tidak terpotong | lolos |
| Lanskap 800×360: joystick jalan lalu berhenti | lolos |
| Tidak ada error JS | lolos |

Di semua kasus: kamera tidak pernah melompat (langkah kamera ≤ 12 u per frame), karakter tidak pernah keluar
layar, dan tidak ada lompatan posisi selain geseran pivot stop-X-0 → stop-X-1. Geseran pivot itu sesuai kontrak
(≤ 5,5 u): sepatu tetap menapak, dan pop kaki yang terlihat dibatasi ≤ 2 u di `test-f1-room`.

Median frame time dengan CPU 4× lebih lambat adalah 16,7–33 ms.

Bukti tangkapan layar ada di `docs/bedroom-v2/f1-review/android/`:
- `a05-potret-jalan.jpg`
- `a05-potret-run.jpg`
- `a05-potret-lemari.jpg`
- `a05-potret-bawah.jpg`
- `a05-lanskap.jpg`
- `a05-results.json`

Dua temuan harness, keduanya bukan bug game:
1. CDP `touchEnd` melepas tepat titik yang disebut. Melepas jari dengan `touchMove` tanpa titik itu tidak memicu
   `pointerup`.
2. Loop game membatasi dt di 33 ms (`index.html`). Jadi saat frame > 33 ms, dunia memang melambat. Kecepatan
   diukur dalam waktu game.

Catatan perilaku lama (tidak diubah): kamera potret memakai lerp 0,14 per frame, bukan per detik. Pada 30 fps,
kamera tertinggal sedikit lebih jauh daripada pada 60 fps. Gerakannya tetap halus.

### D. Pratinjau di HP

- `main` dan GitHub Pages produksi tidak disentuh. Cabang pratinjau: `preview-f1-r3-left-review`.
- Pratinjau proyek ini sebelumnya memakai pola `raw.githack.com/<owner>/ZsRoom/<cabang-preview>/index.html`.
  Dari lingkungan ini **URL tersebut tidak bisa saya verifikasi** (akses jaringan ke host itu ditolak), jadi
  statusnya **belum terverifikasi**.
- Cara yang pasti jalan adalah prosedur lokal di §16 F:
  - komputer di Wi-Fi yang sama dengan `python3 -m http.server 8080 --bind 0.0.0.0`, lalu buka
    `http://<IP>:8080/`; atau
  - Termux di HP: `git clone -b preview-f1-r3-left-review …`, lalu `python -m http.server 8080`, lalu buka
    `http://localhost:8080/`.

### E. Checklist uji HP fisik (Samsung A05)

1. **Buka game, masuk kamar.** Pastikan Zila tampil dengan art F1. `?f1=0` dipakai sebagai pembanding.
2. **Joystick empat arah.** Jalan ke bawah, atas, kiri, dan kanan. Tiap arah memakai langkah F1, kaki menapak, dan
   tidak meluncur.
3. **Lepas joystick di tengah langkah.** Zila berhenti dalam ±⅓ detik, tanpa kaki "melompat".
4. **Belok tanpa mengangkat jari.** Coba bawah→kiri→atas→kanan, lalu balik arah. Tidak boleh ada kedip atau loncat.
5. **Joystick diagonal.** Arah hadap tidak berganti-ganti.
6. **RUN.** Tahan RUN sambil berjalan: lebih cepat. Lepas RUN: kembali jalan biasa.
7. **Ketuk lantai.** Zila berjalan ke titik yang diketuk lalu berhenti rapi.
8. **Dinding dan furnitur.** Dorong ke dinding: Zila berhenti menghadap dinding, tidak jalan di tempat.
9. **Tombol A.** Coba lemari, meja (duduk), kasur, cermin/vanity, Oyen, lampu tidur, pintu. Semua terbuka, dan
   Zila diam selama panel terbuka.
10. **Kamera potret.** Kamera mengikuti dengan halus. Di dekat pintu bawah, kaki dan kepala tidak terpotong.
11. **Putar HP ke lanskap dan kembali.** Kontrol tetap berfungsi.
12. **Kinerja.** Tidak terasa patah-patah, dan HP tidak cepat panas dalam 5 menit.
13. Catat bug beserta arah, aksi terakhir, dan tangkapan layar atau rekaman bila bisa.

**Belum diuji di HP fisik.** Semua hasil di atas berasal dari emulasi Playwright. Tidak ada merge ke `main`.

## 20. Keputusan pemilik: karakter kamar kembali ke sprite lemari (2026-12-06)

> "Tolong jadikan sprite lemari yang sudah ada sebagai referensi utama … Simpan F1 baru sebagai alternatif yang
> tidak aktif."

### A. Audit: karakter di menu lemari dan renderer lamanya

Gambar Zila di menu lemari adalah gambar OG yang sudah ada (`lURL()` di `kamar/lemari.js`):

| Outfit | Pratinjau lemari | Saat berdiri/jalan di kamar (renderer lama, dipakai lagi) |
|---|---|---|
| Pink kesayangan (`original`) | `V_ZILA[dir][0]` (`assets/bersama/zila-jalan-<dir>-1..3.webp`) | `index.html` `vFrames`: 3 gambar per arah, siklus `[1,0,2,0]`, bob 0,6 |
| Pink santai (`casual`) | `V_BEACH[dir][0]` | `vBeachFrames`, siklus yang sama (`kamar/lemari.js`) |
| Maroon, coklat, hitam, putih, biru, krem | `assets/kamar/lemari-aktivitas-<o>-<dir>.webp` | `navigation.js` `Motion.draw('room-<o>')` (`assets/kamar/walk-room-<o>.webp`, 2 langkah per arah) berselang dengan gambar lemari yang sama (`kamar/lemari.js`, bob 1,3) |

Semua gambar ini sudah ada dan tidak diubah. Rantai lama ternyata masih utuh di bawah ZV2 dan F1: keduanya hanya
membungkus `drawPlayer`.

### B. Perbedaan dengan F1

| Hal | Lemari (aktif) | F1 (nonaktif) |
|---|---|---|
| Gambar | OG chibi: kepala besar, badan lebih lebar (siluet samping ±68 u) | gambar Codex baru, lebih ramping (siluet samping ±56 u) |
| Tinggi | 95 u | 95 u |
| Siklus jalan | 3 gambar, 4 fase, **berbasis waktu** (`P.frame += dt·8`): langkah sama di 110 dan 165 u/s | 12 cel berbasis jarak (60 u per siklus) |
| Mulai / berhenti | langsung (idle = gambar 0) | cel start, stop, settle, dan K4 (±0,33 s) |
| Belok | arah hadap langsung berganti | aturan sepatu menapak saat belok |
| Diagonal | gerak diagonal (0,707 per sumbu); arah hadap vertikal menang | empat arah, dengan histeresis sumbu |
| Idle | gambar statis | napas 2 gambar |
| Semua outfit | ya, dengan gambar outfit masing-masing | hanya `original` (outfit lain jatuh ke renderer lama) |

Selebihnya, kecepatan (110 u/s, Shift 165), collision, kamera, joystick, RUN, A, ketuk lantai, dan semua interaksi
sama, karena berasal dari kode kamar yang sama.

### C. Perubahan (tanpa menggambar ulang, tanpa menghapus aset)

- `kamar/zila-mode.js` (baru): `ZCHAR.mode` = `lemari` (bawaan), `v2`, atau `f1`.
  - Dipilih dengan `?zila=lemari|v2|f1`.
  - `?f1rev=<rev>` saja tetap berarti F1, supaya tautan tinjauan lama tetap jalan.
- `kamar/zila-v2.js`: pose berdiri/jalan hanya digambar ZV2 dalam mode `v2`. Pose duduk di meja dan berbaring di
  kasur tetap digambar ZV2 di semua mode, karena rantai lama tidak pernah menggambarnya per outfit (§ Bedroom V2).
  Pose itu memakai atlas yang dinormalisasi dari gambar OG yang sama.
- `kamar/zila-f1.js`: aktif hanya dalam mode `f1`. Dalam mode lain, sheet F1 tidak diunduh, dan kontrol kembali ke
  controller kamar sendiri.
- Aset F1, sheet review, pembekuan, dan persetujuannya **tidak diubah** (`f1_freeze.py --check` utuh). F1 tetap bisa
  dicoba dengan `?zila=f1`.

### D. Bukti 1× di renderer kamar asli (`docs/bedroom-v2/zila-lemari/`)

Dibuat dengan `tools/bedroom-v2/zila-lemari-evidence.cjs` dan `.py`. Viewport 1536×1024 dengan DPR 1, sehingga
1 u = 1 px, dan update/render kamar sungguhan pada 60 fps.

- `banding-<arah>.webp` (dan versi `-2x`): baris 1 lemari, baris 2 F1. Isinya idle, setiap frame ke-3 saat jalan,
  dan berhenti.
- `banding-<arah>-anim.webp`: animasi lemari vs F1 berdampingan, kecepatan asli.
- `outfit-<arah>.webp`: 8 outfit × jalan per arah, dengan sprite lemari masing-masing.
- `menu-lemari.webp`: menu lemari sebagai acuan.

### E. Uji

| Uji | Hasil |
|---|---|
| test-bedroom (mode lemari bawaan; uji jalan memakai frame yang benar-benar digambar) | 130/130 |
| test-android-a05 **lemari** (`docs/bedroom-v2/zila-lemari/android/`) | 14/14 |
| test-android-a05 **f1** (`?zila=f1`) | 14/14 |
| test-f1-room (`?zila=f1`) | 21/21 |
| test-f1-frames | 15/15 |
| test-f1-turns f4 | 12/12 |
| test-r31 kanan | 58/58 |
| og-room-smoke, og-album | lulus |
| f1_freeze `--check` | utuh, approved |

### F. Pratinjau di HP

- Cabang `preview-f1-r3-left-review`: buka `index.html` untuk versi lemari (bawaan), atau `index.html?zila=f1`
  untuk F1.
- Prosedur lokal ada di §16 F. URL githack (§19 D) masih belum terverifikasi dari lingkungan ini.
- **Belum diuji di HP fisik.** `main` tidak diubah.

## 21. Koreksi pemilik: kembalikan versi halus, sesuaikan hanya tampilan karakter utama (2026-12-08)

> "Versi sebelum seluruh renderer diganti ke mode lemari sebenarnya sudah lebih bagus dan lebih smooth. Yang saya
> tidak suka hanya tampilan sprite utama Zila."

### A. Dipulihkan: versi halus kembali menjadi bawaan

`kamar/zila-mode.js`: bawaan kembali ke `f1`, yaitu perilaku commit `c690f81`:
- **`original`:** F1 (12 cel jalan, start/stop/settle/K4, controller empat arah).
- **Outfit lain:** ZV2.

Perbaikan dari §20: gate ZV2 di mode `f1` dulu salah. Outfit lain ikut jatuh ke rantai lemari. Sekarang ZV2
menggambar mereka lagi.

**Bukti identik:** `tools/bedroom-v2/zila-abc-evidence.cjs` menjalankan worktree `c690f81` (A0) dan checkout ini
(A) di renderer kamar asli. Cakupannya 8 outfit × 4 arah × 110/165 u/s, ditambah 12 belokan. Hash siluet dan
posisi **identik di 76/76 sekuens**.

Mode lain tetap tersedia untuk perbandingan: `?zila=hybrid` (C), `?zila=lemari` (B), dan `?zila=v2`.

### B. Penyebab kurang halus dan potongan gambar di mode lemari (B)

Diukur per frame dari siluet pemain di renderer asli (`docs/bedroom-v2/zila-abc/metrik.md`):

1. **Tidak ada registrasi bersama.**
   - Gambar diam lemari dan gambar langkah `walk-room-<o>` masing-masing diletakkan di tengah kanvasnya sendiri,
     tanpa pivot bersama.
   - Akibatnya, dalam satu langkah ke samping, maroon, coklat, hitam, dan biru melompat **10–12 u** ke samping.
   - Pink ke kanan melompat **7,8 u**, karena kanvas `zila-jalan-right-1..3` lebarnya berbeda (245, 311, 237 px).
2. **Sumber gambar dicampur dengan proporsi berbeda** (AUDIT.md §2): rasio kepala:badan gambar diam dan gambar
   langkah berbeda 7–14 %. Akibatnya tinggi figur berdenyut sampai 4–5 u, dan puncak kepala bergeser sampai 4 u.
   Inilah "sambungan" yang terlihat.
3. **Posisi subpiksel tanpa pembulatan.**
   - `lemari.js` dan `Motion.draw` menggambar di `P.x` mentah dengan smoothing, sehingga gambar di-resample setiap
     frame.
   - Akibatnya set yang hanya 2–3 gambar muncul sebagai 26–48 raster berbeda, dan tepinya berkilau.
4. **Bukan penyebab:** rect lembar langkah tidak memotong figur. Figur tidak berlanjut ke luar rect, jadi tidak ada
   crop yang memotong gambar.
5. **Langkah berbasis waktu** (`P.frame += dt·8`), bukan jarak. Pada 165 u/s, kaki meluncur relatif terhadap lantai.

A dan C tidak punya masalah 1–3. ZV2 dan F1 memakai satu pivot (112, 264), satu tinggi figur, dan posisi yang
dibulatkan.

### C. Kandidat hybrid (C, `?zila=hybrid`)

- Untuk `original`, C memakai **controller dan timing F1** (start/stop/K4, empat arah, belok, dinding), tetapi
  menggambar **gambar lemari** dari atlas ZV2. Atlas itu teregistrasi: satu pivot, satu tinggi figur.
- Pemetaan kolom (`hybridCol` di `kamar/zila-f1.js`):
  - cel jalan k → fase terdekat `round(k/3)`: kontak A, melintas, kontak B, melintas;
  - transisi → idle.
- Outfit lain sama dengan A.

| Ukuran (`original`, jalan stabil) | A (F1) | C (hybrid) |
|---|---|---|
| Pose berbeda per siklus | 12–14 | **3** |
| Perubahan siluet per ganti gambar, kiri/kanan | 0,18 | 0,16–0,22 |
| Perubahan siluet per ganti gambar, bawah/atas | 0,07–0,09 | 0,08–0,15 |
| Gambar transisi mulai/berhenti | 2 + 4 + 4 per arah | 0 (langsung idle) |

**Kesimpulan:**
- **C belum bisa mempertahankan kehalusan A tanpa pose tambahan.**
- Gambar lemari karakter utama hanya punya 3 gambar per arah (1 idle, 2 langkah).
- **Perbaikannya belum selesai.** Bawaan tetap A, dan C tidak dijadikan bawaan.
- Kebutuhan artwork ada di `docs/bedroom-v2/CODEX_BRIEF_F1_LEMARI_DRAFT.md` (draf, menunggu persetujuan):
  - 112 cel, hanya untuk karakter utama;
  - identitas lemari;
  - posisi sol per cel sama dengan F1 beku, supaya controller, gerak, dan gerbang dipakai ulang.

### D. Bukti 1× (`docs/bedroom-v2/zila-abc/`)

| File | Isi |
|---|---|
| `original-<arah>-<110\|165>.webp` | baris A / B / C: idle, jalan, lepas, dan berhenti |
| `original-<arah>-110-anim.webp` | A, B, dan C berdampingan, kecepatan asli |
| `belok-<arah>.webp` | 12 belokan (A / B / C) |
| `outfit-right-110.webp` | 8 outfit (A / B / C) |
| `metrik.md`, `metrik.json` | tabel lengkap per sekuens |
| `android/a05-hybrid-*` | uji Android C |

### E. Uji

| Uji | Hasil |
|---|---|
| test-bedroom | 130/130 |
| A05 f1 / hybrid / lemari | 14/14, 14/14, 14/14 |
| f1-room | 21/21 |
| f1-frames | 15/15 |
| turns f4 | 12/12 |
| og-room-smoke, og-album | lulus |
| f1_freeze | utuh (art F1 beku tidak diubah) |

### F. Cara membandingkan di HP

Cabang `preview-f1-r3-left-review`:
- `index.html` → A (halus, bawaan);
- `index.html?zila=hybrid` → C;
- `index.html?zila=lemari` → B.

Prosedur lokal ada di §16 F. **Belum diuji di HP fisik.** `main` tidak diubah.

## 22. Koreksi arah pemilik: pakai yang mulus, ganti hanya sprite utama ke versi update Bromo/Bali (2026-12-08)

Keputusan pemilik: sistem gerak mode F1 dan outfit lemari (mulus) sudah disukai; yang tidak disukai hanya sprite utama
(outfit `original`). Brief 112 cel (`CODEX_BRIEF_F1_LEMARI_DRAFT.md`) **dihentikan dan tidak dikirim**.

**Tiga hal yang diidentifikasi**

| Yang dimaksud | Isinya |
|---|---|
| Setup mulus | commit `c690f81` (= default sampai §22, `?zila=f1`). Outfit selain `original` digambar ZV2 (`kamar/zila-v2.js`): atlas teregistrasi satu pivot, satu tinggi figur, fase jalan berbasis jarak. Controller, kamera, collision, joystick, RUN, interaksi: inti kamar yang sama. |
| Sprite lemari | `assets/karakter/zila/v2-temp/<outfit>.webp`, dibangun `tools/zila-v2/build_atlas.py` dari `kamar/lemari-aktivitas-<o>-<arah>.webp` + `walk-room-<o>.webp` (casual: `sabang/zila-pantai`). Tidak diubah. |
| Sprite utama era Bromo/Bali | Update Bromo/Bali = satu-satunya commit di `main` (`f9785bf`, 2026-11-04). Di versi itu kamar menggambar outfit `original` dengan `V_ZILA` = `assets/bersama/zila-jalan-<arah>-<1..3>.webp` (`index.html` layer V). File itu **identik byte** dengan `main`. Sprite Zila di peta Bromo (`assets/bromo/<blue/cocoa/maroon>-z-*`) dan Bali (`assets/bali/<sanur/ubud/uluwatu>-z-*`) adalah outfit perjalanan, bukan outfit utama pink, jadi tidak dipakai di kamar. |

**Yang diterapkan**

- `kamar/zila-mode.js`: default menjadi `v2`. Outfit `original` kini lewat jalur ZV2 yang sama mulusnya dengan outfit lain, memakai atlas `original.webp` yang sudah ada (dibangun dari `bersama/zila-jalan`, 4 fase: langkah A, idle, langkah B, idle; tidak ada aset baru).
- Tidak ada perubahan pada sistem gerak, controller, kamera, collision, joystick, RUN, interaksi, atau outfit lain. F1 tetap utuh dan beku (`f1_freeze.py --check` intact), tetap bisa dibuka dengan `?zila=f1`.
- Mode lain tetap: `?zila=f1` (sprite F1), `?zila=hybrid`, `?zila=lemari`.

**Perbandingan** (`docs/bedroom-v2/zila-utama/`, renderer kamar asli, 1×, 60 fps, 76 sekuens per varian)

- A0 = worktree `c690f81` (versi mulus yang dimaksud pemilik); A = versi sekarang sebelum §22 (`?zila=f1`); D = perbaikan (default baru).
- A0 identik dengan A di 76/76 sekuens. Versi "sekarang" dan "mulus" memang sama; bedanya dengan D hanya sprite utama.
- D identik dengan A untuk semua outfit selain `original` (metrik sama persis).
- Outfit `original` di D: rentang tinggi dan puncak kepala saat jalan **0 u** (A: 2–9 u). Jumlah pose 3–4 per arah (sama dengan outfit lemari lain); A punya 13 cel F1.
- File: `original-<arah>-<110|165>.webp`, `original-<arah>-110-anim.webp` (A0 | A | D berdampingan), `belok-<arah>.webp`, `outfit-right-110.webp`, `metrik.md/json`, `referensi-main-zila-jalan.webp` (sprite dari `main`), `android/a05-v2-*` (emulasi A05, 14/14; bukan tes ponsel fisik).

**Regresi:** test-bedroom 130/130 · A05 v2 14/14 · A05 f1 14/14 · f1-room 21/21 · f1-frames 15/15 · freeze intact.

**Preview:** cabang `preview-f1-r3-left-review`, `index.html` (default = perbaikan). Pembanding: `index.html?zila=f1`.

## 23. OWNER DECISION — FINAL: sprite D dikunci; Bedroom V2 1.0 (2026-12-08)

Pemilik menyetujui **sprite D** (aset karakter utama era Bromo/Bali, `bersama/zila-jalan`, lewat renderer ZV2) sebagai tampilan utama Zila. Ini keputusan desain final untuk Bedroom V2.

- **Kunci:** `docs/bedroom-v2/ZILA_LOCK.json` mencatat sha256 dari 63 file. Isinya delapan atlas + manifest ZV2, serta gambar OG sumbernya (`zila-jalan`, `zila-pantai`, foto lemari, sheet `walk-room`). Kunci juga mencatat `v2` sebagai mode bawaan.
- `python3 tools/zila-v2/zila_lock.py --check` gagal bila ada file yang berubah atau mode bawaan bukan `v2`. Pemeriksaan ini dijalankan otomatis oleh `test-bedroom.cjs`. `--write` hanya boleh dipakai atas keputusan pemilik.
- F1 tetap beku dan tersedia lewat `?zila=f1`. Tidak ada cel baru; brief 112 cel tetap dihentikan.

Laporan lengkap: `docs/bedroom-v2/BEDROOM_V2_1.0_LAPORAN.md`.

## 24. Audit sisa artefak potong/sambungan outfit saat jalan kiri/kanan (2026-12-08)

Permintaan pemilik (baseline `af79893`): beberapa outfit, terutama `black`, `maroon` dan `original` (Pink Kesayangan), terlihat terpotong, bersambung, atau ada serpihan saat jalan ke kiri/kanan. Hanya isu yang terkonfirmasi yang diperbaiki. Tidak ada desain ulang, tidak ada art baru, sprite D tidak diubah, F1 tetap beku.

**Cara mereproduksi:** renderer kamar asli, 1×, 60 fps, jalan kiri/kanan pada 110 dan 165 u/s (mulai, jalan stabil, lepas tombol, berhenti), ditambah audit sel atlas (`tools/zila-v2/atlas_seams.py`).

**Akar masalah.** Semuanya ada di tahap build atlas (`build_atlas.py`). Renderer, controller, pembulatan subpiksel, smoothing, dan pemotongan sheet sudah benar: rect sheet memotong figur ≤1 px, dan itu tidak terlihat.

| Outfit | Frame | Sumber | Gejala di layar | Penyebab |
|---|---|---|---|---|
| `original` kanan | langkah A (`walk0`) | `assets/bersama/zila-jalan-right-2.webp` | kepala melompat ~4 u ke depan-belakang setiap siklus; ada sisa piksel di tepi sel | Gambar sumber membawa potongan rambut figur tetangga di tepi kanan (x 300–310 dari 311 px). Bbox melebar, sehingga penempatan figur bergeser. |
| `maroon` (juga `brown`, `white`, `blue`) | idle kiri/kanan (dan bawah/atas) | `assets/kamar/lemari-aktivitas-<o>-<arah>.webp` | serpihan di bawah sepatu; kaki "melayang" 3–4 u saat berhenti; figur idle ~4% lebih kecil, jadi saat mulai/berhenti kaki meloncat | Foto lemari membawa ujung kepala figur berikutnya di bawah kaki, plus irisan tepi. Bbox ikut menghitung serpihan itu. |
| `black` (juga `maroon`, `cream`, `white`, `casual`) | idle ↔ langkah kiri/kanan | idle dari foto lemari, langkah dari sheet `walk-room-<o>` | kepala bergeser 2–3 u setiap kali mulai atau berhenti | Dua set gambar berbeda diregistrasi menurut kaki/bbox, bukan menurut kepala. |
| `casual` | langkah kiri/kanan | `sabang/zila-pantai` | rambut menyentuh tepi sel 224 px | Penempatan saja; lebar figur ≤209 px. |

**Perbaikan** (hanya build atlas; gambar sumber tidak diubah, sudah dicek dengan sha256 di `ZILA_LOCK.json`):

1. `main_figure()` menyimpan hanya region terbesar (8-connected) dari setiap gambar sumber. Serpihan figur tetangga dan tepinya (2 px) dihapus. Sumber yang sudah bersih tidak berubah sama sekali.
2. Untuk baris kiri/kanan, langkah digeser agar pusat ubun-ubun (`crown_x`, rata-rata tengah tengkorak 40 baris di bawah puncak) sama dengan frame idle. Akibatnya mulai/berhenti tidak lagi menggeser kepala, sementara kaki tetap di garis lantai.
3. Frame menjadi 256×272, pivot (128,264), dengan margin 2 px dari tepi sel, supaya figur yang sudah diregistrasi tidak pernah menyentuh atau terpotong tepi sel. Renderer membaca ukuran dari manifest, jadi tidak ada perubahan kode game.

**Hasil.** Diukur di renderer kamar asli, 1×, 60 fps. Fase berbasis jarak, sehingga 165 u/s memberi hasil yang sama dengan 110.

| Sekuens | lompatan kepala (u) | garis kaki (u) | serpihan (px) |
|---|---|---|---|
| original kanan | 4.0 → **0.1** | 0 → 0 | 0 → 0 |
| original kiri | 1.2 → **0.1** | 0 → 0 | 0 → 0 |
| black kanan | 2.8 → **0.3** | 0 → 0 | 0 → 0 |
| black kiri | 2.2 → **0.2** | 0 → 0 | 0 → 0 |
| maroon kanan | 1.8 → **0.2** | 4 → **0** | 8 → **0** |
| maroon kiri | 1.6 → **0.4** | 4 → **0** | 6 → **0** |

- **Atlas:** audit 32 baris × 6 frame menunjukkan offset kepala ≤0,5 px, kaki di 263 px pada semua frame, 0 serpihan, dan 0 piksel di tepi sel. Sebelumnya: original kanan −10,1 px; black ±6–10; maroon ±2–5; white 2,8–4,8; cream ≤3,5; casual 2,3–3,7. Rinciannya ada di `seam/atlas-sebelum.json` dan `seam/atlas-sesudah.json`.
- **Outfit lain:** tidak ada yang memburuk. Kaki bawah/atas `maroon`, `brown`, `white`, dan `blue` juga berhenti melompat (4 → 0 u).

**Bukti** (`docs/bedroom-v2/zila-utama/seam/`):
- `<outfit>-<kiri|kanan>-110.webp`: baris SEBELUM/SESUDAH frame demi frame di 1×, ditambah pembesaran ×3 untuk awal langkah dan berhenti;
- `<outfit>-<arah>-110-anim.webp`: animasi berdampingan;
- `metrik.md` dan `metrik.json`.

**Belum ditangani, tidak menghalangi:**
- Pada jalan **bawah/atas**, outfit lemari punya ayunan kepala 3–8 u. Ini sifat gambar 2-pose di sheet `walk-room`, sudah ada sejak awal, dan di luar permintaan (kiri/kanan). Mengubahnya berarti mengubah gerak, bukan membersihkan sambungan.
- Untuk outfit lemari, saat mulai/berhenti gambar berganti dari foto lemari ke sheet jalan (1 − IoU sekitar 0,23–0,31, tidak berubah). Ini dua gambar berbeda dari sumber yang disetujui. Kepala dan kaki kini tetap di tempat, tetapi lipatan baju bisa berbeda. Menyamakannya sepenuhnya butuh art baru.
- `casual` kiri: crop runtime mencatat 8 px "serpihan", sama sebelum dan sesudah. Atlasnya bersih (0), jadi itu objek kamar di dalam crop, bukan sprite.

**Regresi:** test-bedroom 131/131 · test-interactions 37/37 · zila-d-audit 40/40 · A05 v2 14/14 · A05 f1 14/14 · f1-room 21/21 · f1-frames 15/15 · f1-turns 12/12 · og-room-smoke dan og-album lolos · cek-karakter 10/10 · F1 freeze utuh · Zila lock utuh.
- Kunci ditulis ulang dengan catatan `history` §24; hanya hash atlas dan manifest yang berubah.
- Satu cek f1-frames sebelumnya mematok angka 224. Cek itu sekarang membaca ukuran seragam dari manifest; aturannya tetap sama.

**File yang diubah:**
- `tools/zila-v2/build_atlas.py`
- `assets/karakter/zila/v2-temp/*.webp` dan `manifest.json` (hasil build)
- `tools/zila-v2/zila_lock.py`, `docs/bedroom-v2/ZILA_LOCK.json`
- `tools/zila-v2/test-f1-frames.cjs`
- baru: `tools/zila-v2/atlas_seams.py`, `tools/bedroom-v2/seam-evidence.py`
- `tools/bedroom-v2/zila-abc-evidence.cjs` (varian dan metrik kepala/kaki/serpihan)

## 25. Bedroom V2 1.0 RC1: penerimaan akhir dan persiapan rilis (2026-12-08)

Pemilik menerima `74ac920` sebagai kandidat final. RC1 menambahkan tiga hal:
- kecepatan jalan v2 dibatasi ke kamar; peta lain kembali seperti `main`;
- atlas aman dari cache, dengan kunci isi `?v=` dan manifest yang selalu divalidasi ulang;
- identitas rilis, ditampilkan lewat `?versi=1`.

Tes baru `test-rc1.cjs` lolos 10/10 dan semua regresi lolos. Cabang integrasi `claude/bedroom-v2-1.0-integration` (preview `preview-bedroom-v2-1.0-rc1`) membawa 86 file ke `main` lewat Draft PR, tanpa merge. Rincian, checklist HP, dan audit selisih terhadap `main` ada di `RELEASE_RC1.md`.
