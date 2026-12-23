# Sprint 3 · Kuta · c1r2.png

Status review · `approved:false` · #272 · baseline `e54f3ae7acc889d4e252481c2d73f3edf2a7cd18`

Master RGB PNG lossless 1536 × 1024, repaint ImageGen native pada 1 u = 1 px. Origin dunia (732, 976).
Kontur cokelat-plum pada kafe, toko selancar, kursi dan pot. Paving memakai ritme batu yang seragam dengan variasi warna kecil agar marka parkir tetap terbaca. Lampu toko dan senja memberi aksen hangat.

## Palet dari master

| Material | Median RGB | Titik sampel lokal |
|---|---|---|
| Genteng terakota | `#CB4F46` | `(310,134)` |
| Paving senja | `#CF6D62` | `(360,578)` |
| Bayangan paving | `#B25F62` | `(1021,760)` |
| Atap alang-alang | `#FDA75A` | `(984,143)` |
| Papan selancar | `#A44A32` | `(954,297)` |

## Pengujian

- `tinjau_pilot.py` lulus. Energi setelah resample 2× 0.414, tetangga identik 1.3%.
- `beku-geometri.cjs --cek` mempertahankan semua 29 sidik peta. Sprite lock 63 file lulus.
- `oklusi_ulang.py --cek` lulus untuk `kafe-pantai` (1367), `toko-papan-selancar` (1365), `warung` (1368). Alpha Sprint 2 dipakai saat pengujian dan RGB diambil dari master komposit uji.
- Indikator tekstur lantai Bedroom V2 12.7, Sprint 2 19.2, pilot 11.7. Ini tolok ukur visual. Pilihan gaya menunggu review.
- Komposit diambil dari back-buffer renderer game dengan sprite asli pada 1 u = 1 px. Bukti A05 berasal dari framing emulasi. Sambungan ke sektor tetangga masih memakai gaya Sprint 2.

## Sumber

- Referensi gaya `docs/sprint3/pilot/referensi-kamar-1u1px.jpg`.
- Acuan komposisi `art/dunia/bali-kuta/sektor/c1r2.png`, diverifikasi identik piksel terhadap crop `latar.png` pada baseline.
- SHA-256 PNG acuan aktual `7697e4600bd64985407daf7b256bbab3fec3c206f98b3e33a7c1d7a3480d6d40`. Nilai ini berbeda dari `masterLamaSha256` pada kontrak. Berkas dan kontraknya dipertahankan.
- Keluaran generasi `exec-8232ca0d-9217-4686-994d-2d8194fa3f46.png`, SHA-256 sumber `fb87d9e83d83a9e84856324fdcdb3e8e36546710c6fe32372279c174b51611c7`. Master ekspor mempertahankan seluruh piksel RGB sumber pada resolusi asli.

## Putaran 2

Checkpoint `1eedb927d8613f8509959aa9b87d6696807e0553` · `approved:false`.

Paving dilukis ulang dengan butiran mineral kecil dan selingan batu lebih kecil. Palet senja mauve-merah dipertahankan. Seluruh frontage, bangunan, furnitur, lampu, tanaman dan batas trotoar diambil persis dari R1. Marka parkir tetap terbaca.

| Sampel | Median RGB | Titik lokal |
|---|---|---|
| Paving mauve | `#C46464` | `(715,750)` |
| Bayangan paving | `#BD5F63` | `(510,565)` |
| Aksen paving | `#CB6765` | `(615,841)` |

Keluaran lukis native `exec-91976f32-fc30-4de5-b5cb-c97ac88a40e6.png` dengan SHA-256 `0685cb48e77aca270d05ffa74fe98aaf4ee79e1e127aedf19fff195920576bc9`.
Master PNG R2 `a580ff7b67b651e0c5c742afa59a0f100d202fc29e5198aa489cdd5172f8f9da`. R1 tersimpan di commit `5501b1671aef273695bc24a0bbf4616c59b79cfd`.
Hash sumber Sprint 2 sekarang cocok dengan `masterLamaSha256` di kontrak checkpoint ini.

| Indikator | R1 | R2 |
|---|---:|---:|
| Tekstur lantai | 11.7 | 12.2 |
| Median mikrotekstur | 6.34 | 6.24 |
| Porsi area jalan polos | 0% | 0% |

Pada paving yang dicat (baris 477–1023), median mikrotekstur bergerak dari 4,82 ke 5,03.

Validator pilot, sidik geometri 29 peta, sprite lock 63 file dan pemeriksaan oklusi lulus.
Frame dibaca dari renderer pada skala asli 1 u = 1 px dengan kamera dan titik Zila yang sama pada kedua putaran.

- [Komparasi renderer R1/R2](review-r2/renderer-r1-vs-r2.jpg)
- [Crop detail 1:1](review-r2/detail-1x.png)
- [Frame gameplay asli R2](review-r2/renderer-r2-1x.png)
- [Hasil validator dan provenance](review-r2/renderer.json)
