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
| Jalan sesudah lepas | ≤ 15 u (¼ siklus) | ❌ 27,5 u (fase 3–5, 9–11) |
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
