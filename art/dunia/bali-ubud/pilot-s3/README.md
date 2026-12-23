# Sprint 3 · Ubud · c1r1.png

Status review · `approved:false` · #273 · baseline `e54f3ae7acc889d4e252481c2d73f3edf2a7cd18`

Master RGB PNG lossless 1536 × 1024, repaint ImageGen native pada 1 u = 1 px. Origin dunia (1264, 488).
Teras padi memakai rumpun berulang, dinding saluran terdiri dari blok batu berlumut, dan air disederhanakan menjadi bidang hijau kebiruan dengan riak kecil. Cahaya pagi memberi aksen terakota. Pintu air dan jembatan dipertahankan dari tata letak beku.

## Palet dari master

| Material | Median RGB | Titik sampel lokal |
|---|---|---|
| Tanah terakota | `#D16E4E` | `(543,625)` |
| Bayangan tanah | `#DF7B56` | `(952,403)` |
| Air subak | `#3B5E5A` | `(642,218)` |
| Batu berlumut | `#935B58` | `(693,146)` |
| Padi | `#ADA438` | `(724,17)` |

## Pengujian

- `tinjau_pilot.py` lulus. Energi setelah resample 2× 0.501, tetangga identik 4.1%.
- `beku-geometri.cjs --cek` mempertahankan semua 29 sidik peta. Sprite lock 63 file lulus.
- `oklusi_ulang.py --cek` lulus untuk `kafe` (1230), `lapak-seni-3` (1210), `pintu-air-3` (810), `pohon-2` (1590), `pohon-3` (1090). Alpha `pohon-3` ditelusuri mengikuti tajuk dan batang baru. Base tetap 1090. Empat layer lain memakai alpha Sprint 2 persis, disalin dari piksel master komposit uji.
- Indikator tekstur lantai Bedroom V2 12.7, Sprint 2 33.5, pilot 27.2. Ini tolok ukur visual. Pilihan gaya menunggu review.
- Komposit diambil dari back-buffer renderer game dengan sprite asli pada 1 u = 1 px. Bukti A05 berasal dari framing emulasi. Sambungan ke sektor tetangga masih memakai gaya Sprint 2.

## Sumber

- Referensi gaya `docs/sprint3/pilot/referensi-kamar-1u1px.jpg`.
- Acuan komposisi `art/dunia/bali-ubud/sektor/c1r1.png`, diverifikasi identik piksel terhadap crop `latar.png` pada baseline.
- SHA-256 PNG acuan aktual `35005ac74a3c66cc40607db06ac3ad32ea3db0dee1a7dbd34fd27bb8ad6d371a`. Nilai ini berbeda dari `masterLamaSha256` pada kontrak. Berkas dan kontraknya dipertahankan.
- Keluaran generasi `exec-4337488e-ff8f-432c-be5e-20b42d03fed0.png`, SHA-256 sumber `9a63bcdc406a7451866cf2ba7ae79f4b1b6e233fe75b869b99ea02792d318f07`. Master ekspor mempertahankan seluruh piksel RGB sumber pada resolusi asli.

## Putaran 2

Checkpoint `1eedb927d8613f8509959aa9b87d6696807e0553` · `approved:false`.

Tanah plaza menjadi cokelat terakota dengan butiran ilustratif. Bayangan kanopi besar disingkirkan dan kerikil tersisa di sekitar tepi jalur dan bangunan. Rumpun padi divariasikan. Tembok, air, jembatan, pintu air dan piksel yang dilindungi mask oklusi tetap dari R1.

| Sampel | Median RGB | Titik lokal |
|---|---|---|
| Tanah plaza | `#A15D51` | `(760,421)` |
| Tanah teduh | `#9C584E` | `(1242,694)` |
| Padi | `#9A7B3D` | `(708,31)` |

Keluaran lukis native `exec-2c773451-deef-4291-a102-17fe9856019b.png` dengan SHA-256 `e08bd98d374a87b37e94ca2288826fb7fa912bef5ba2bb70bb3a8e092fdf2b37`.
Master PNG R2 `341127606a9c2d05c95b833466492ef3f21045dce5580f1f367635940cb48502`. R1 tersimpan di commit `9ed2c59001c8c447fca3c3801c763bce53efa43c`.
Hash sumber Sprint 2 sekarang cocok dengan `masterLamaSha256` di kontrak checkpoint ini.

| Indikator | R1 | R2 |
|---|---:|---:|
| Tekstur lantai | 27.2 | 27.2 |
| Median mikrotekstur | 3.62 | 7.26 |
| Porsi area jalan polos | 40% | 0% |

Sampel plaza terbuka (100, 342, 1300, 125) lebih tenang, dari 18,3 ke 10,6 pada indikator tekstur lantai. Indikator seluruh sektor masih 27,2.

Validator pilot, sidik geometri 29 peta, sprite lock 63 file dan pemeriksaan oklusi lulus.
Frame dibaca dari renderer pada skala asli 1 u = 1 px dengan kamera dan titik Zila yang sama pada kedua putaran.

- [Komparasi renderer R1/R2](review-r2/renderer-r1-vs-r2.jpg)
- [Crop detail 1:1](review-r2/detail-1x.png)
- [Frame gameplay asli R2](review-r2/renderer-r2-1x.png)
- [Hasil validator dan provenance](review-r2/renderer.json)
