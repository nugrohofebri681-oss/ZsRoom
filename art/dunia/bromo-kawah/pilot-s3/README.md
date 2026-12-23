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

## Putaran 2

Checkpoint `1eedb927d8613f8509959aa9b87d6696807e0553` · `approved:false`.

Pasir dilukis abu-arang hangat dengan riak angin, butiran mineral, jejak kaki dan tapak kuda. Aksen fajar dari kiri atas memberi kontras pada pegangan, tenda dan batu. Tangga, tiang dan tenda memakai tapak dan base R1.

| Sampel | Median RGB | Titik lokal |
|---|---|---|
| Pasir abu-arang | `#684B4A` | `(599,795)` |
| Batu pijakan | `#AF7870` | `(508,560)` |
| Kanopi fajar | `#FDB585` | `(925,450)` |

Keluaran lukis native `exec-152663d9-f1d7-46c2-8ce5-f90c752a1b5f.png` dengan SHA-256 `2b178960b218d067e0e282d4803e620cca3bec8e8cba815dd2ff0782b5e349ed`.
Master PNG R2 `042478899bbb488e2ffeb0ea995444ba1fca5842477192d99ea0f7cb4dcc1239`. R1 tersimpan di commit `43a9597de83ca191f347776bed46af6ee7cc66ce`.
Hash sumber Sprint 2 sekarang cocok dengan `masterLamaSha256` di kontrak checkpoint ini.

| Indikator | R1 | R2 |
|---|---:|---:|
| Tekstur lantai | 22.9 | 26.1 |
| Median mikrotekstur | 5.6 | 7.29 |
| Porsi area jalan polos | 46% | 3% |

Sampel pasir bawah (360, 695, 1110, 250) turun dari 90% ke 9% bidang polos. Indikator tekstur lantai seluruh sektor naik dari 22,9 ke 26,1.

Validator pilot, sidik geometri 29 peta, sprite lock 63 file dan pemeriksaan oklusi lulus.
Frame dibaca dari renderer pada skala asli 1 u = 1 px dengan kamera dan titik Zila yang sama pada kedua putaran.

- [Komparasi renderer R1/R2](review-r2/renderer-r1-vs-r2.jpg)
- [Crop detail 1:1](review-r2/detail-1x.png)
- [Frame gameplay asli R2](review-r2/renderer-r2-1x.png)
- [Hasil validator dan provenance](review-r2/renderer.json)
