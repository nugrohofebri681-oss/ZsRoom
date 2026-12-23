# Sprint 3 · Kawah Bromo · c1r2.png

Status review · `approved:false` · #274 · baseline `e54f3ae7acc889d4e252481c2d73f3edf2a7cd18`

Master RGB PNG lossless 1536 × 1024, repaint ImageGen native pada 1 u = 1 px. Origin dunia (864, 1376).
Bidang pasir abu-ungu diberi transisi kecil. Paving, treads dan batu besar dibaca lewat nilai warna; cahaya fajar di kanopi dan pegangan tangga memberi aksen persik. Versi yang dipilih lebih sejuk daripada lukisan alternatif pertama.

## Palet dari master

| Material | Median RGB | Titik sampel lokal |
|---|---|---|
| Pasir abu-ungu | `#534A68` | `(930,826)` |
| Bayangan abu | `#534969` | `(1223,374)` |
| Jalur abu | `#766269` | `(692,600)` |
| Kanopi fajar | `#D69695` | `(959,455)` |
| Anak tangga | `#A08198` | `(484,237)` |

## Pengujian

- `tinjau_pilot.py` lulus. Energi setelah resample 2× 0.496, tetangga identik 9.1%.
- `beku-geometri.cjs --cek` mempertahankan semua 29 sidik peta. Sprite lock 63 file lulus.
- `oklusi_ulang.py --cek` lulus untuk `warung-tenda` (2029). Alpha Sprint 2 dipakai saat pengujian dan RGB diambil dari master komposit uji.
- Indikator tekstur lantai Bedroom V2 12.7, Sprint 2 20.1, pilot 22.9. Ini tolok ukur visual. Pilihan gaya menunggu review.
- Komposit diambil dari back-buffer renderer game dengan sprite asli pada 1 u = 1 px. Bukti A05 berasal dari framing emulasi. Sambungan ke sektor tetangga masih memakai gaya Sprint 2.

## Sumber

- Referensi gaya `docs/sprint3/pilot/referensi-kamar-1u1px.jpg`.
- Acuan komposisi `art/dunia/bromo-kawah/sektor/c1r2.png`, diverifikasi identik piksel terhadap crop `latar.png` pada baseline.
- SHA-256 PNG acuan aktual `c8b20336979e789486c0e38230af2e0eedb0c43f15174ef8965075700182114f`. Nilai ini berbeda dari `masterLamaSha256` pada kontrak. Berkas dan kontraknya dipertahankan.
- Keluaran generasi `exec-301f50b9-ee42-4c45-9e92-4e46f1ee5a55.png`, SHA-256 sumber `0eaf2d35e898525067de98e6171256f8e69ed62504aa16b94b331e4e5bb6a255`. Master ekspor mempertahankan seluruh piksel RGB sumber pada resolusi asli.
