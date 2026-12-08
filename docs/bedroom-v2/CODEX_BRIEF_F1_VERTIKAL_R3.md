# Codex: F1 bawah/atas, putaran R3 (perbaikan kecil sebelum pembekuan)

Tanggal: 2026-12-06. Dasar: DOWN R2 `46acb98`, UP R2 `a0206b9`. Status: `approved:false`.

R2 memperbaiki hampir semuanya. Kaki atas di walk 2/5/8/11 sekarang punya kulit, lutut, dan kaus kaki. Di gerak
1× kamar asli tidak ada lagi kaki tongkat yang berkedip. start-down-1 sudah utuh. Kaki belakang bawah tidak lagi
terangkat seperti berbaris. Cel K4 menurunkan kaki ayun secara bertahap, dan lengan ikut mereda. Yang tersisa
hanya perbaikan kecil berikut.

## Aturan

- Hanya cel yang disebut di bawah yang diubah.
- Kanvas, pivot, proporsi, dan posisi semua tapak tetap seperti R2 (toleransi 0,5 px), **kecuali** pergeseran
  1 px yang diminta di bagian B.
- Kiri dan kanan tidak disentuh.

## A. Sambungan persegi yang masih ada (bawah)

| Cel | Masalah | Yang diharapkan |
|---|---|---|
| walk-down-11 | Gigitan transparan persegi di kiri bawah sepatu depan (lantai terlihat menembus), dan takik gelap persegi di tepi kanan sepatu belakang (sekitar x 107, y 224) | Sepatu utuh dengan kontur bulat |
| stop-down-L-a | Gigitan transparan persegi di kiri bawah sepatu depan, dan takik gelap persegi di sisi dalam lutut kaki tumpu | Sepatu dan lutut utuh. stop-down-R-a sudah benar dan bisa dijadikan acuan |
| stop-down-L-b | Sama dengan stop-down-L-a | Sama |

## B. Waktu berhenti bawah 0,363 s, batas 0,350 s: geser sol belakang 1 px

Penyebab pastinya sudah diukur (F1_R3_REVIEW.md §17 B). Pada jalur berhenti dengan tumpu belakang, entri stop
boleh jatuh di walk cel 4 hanya bila sol belakang stop-X-0 berada dalam toleransi pop 2,0 u. Di semua arah lain
syarat ini terpenuhi.

| Arah | Sol belakang stop-0 | Pop di cel 4 | Hasil |
|---|---|---|---|
| Atas | −30 px | 1,57 u | Masuk di cel 4 |
| Kiri | −31 px | 1,95 u | Masuk di cel 4 |
| **Bawah** | **−32 px (baris 232)** | **2,34 u** | Meleset, jadi masuk di cel 5 dan berjalan 2,3 u lebih jauh |

Waktu tambahan K4 (2 × 37,5 ms) memang sama untuk semua arah. Selisih bawah datang dari 2 px ini.

**Permintaan:** di **stop-down-L-0, stop-down-L-a, stop-down-L-b, stop-down-R-0, stop-down-R-a, dan
stop-down-R-b**, pindahkan **sepatu dan betis bawah kaki belakang 1 px ke depan**, yaitu ke bawah layar: sol
dari baris 232 ke baris 233. Sepatu depan, badan, dan kepala tidak bergerak.

Uji Claude dengan pergeseran kasar 1 px pada salinan sementara (bukan art) memberi hasil berikut, semuanya lolos:

| Ukuran | Hasil | Batas |
|---|---|---|
| Waktu lepas → idle | 0,334 s | 0,350 s |
| Jarak berhenti | 14,91 u | 15 u |
| Tarikan K4 | 6,57 u | 9 u |
| Pop | 1,96 u | 2 u |

Pergeseran **2 px** memang menyamakan bawah dengan atas, tetapi membuat jarak berhenti 15,31 u, jadi gagal.
**Tepat 1 px.** Gambar ulang betisnya dengan bersih: tanpa garis tarik, tanpa celah di bawah rok.

## C. Atas (disarankan, ikut putaran yang sama)

| Cel | Masalah | Yang diharapkan |
|---|---|---|
| walk-up-3 | Kaki kanan masih tabung merah muda polos: tepi lurus, tanpa garis kaus kaki dan lutut. Sepatunya buram | Anatomi dan kaus kaki bergaris seperti walk-up-2/4 R2. Sepatu tajam |

## Gerbang

```
python3 tools/zila-v2/check_frames.py art/submissions/bedroom-v2-f1-<d> --k4
python3 tools/zila-v2/motion_audit.py art/submissions/bedroom-v2-f1-<d>/base --cycle 60 --k4 --gate 110 --dirs <d> --manifest art/submissions/bedroom-v2-f1-<d>/manifest.json
python3 tools/zila-v2/f1_freeze.py --check
```

Bawah harus melaporkan waktu lepas → idle ≤ 0,350 s dan jarak berhenti ≤ 15 u.
