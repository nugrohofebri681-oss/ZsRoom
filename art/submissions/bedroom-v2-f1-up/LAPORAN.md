# F1 Atas · Paket review

Baseline Claude `2fc35ab`. **24 cel PNG RGBA 224×312** dengan pivot (112,264) dan skala figur 246 px = 95 u. Paket memuat 12 walk, 2 idle, 2 start, 4 settle, dan 4 stop. Siklus 60 u, 5 u per cel, 110 u/s. Shift 165 u/s diuji sebagai mode cepat. Anatomi L di separuh kiri layar. `approved:false`.

Artwork HD 2D dibuat dengan imagegen bawaan dari turnaround F1, dengan pose penuh dan sumber terpisah di `source/`. Kepala dan ekspresi mengikuti idle kanonik. Idle memakai gambar F1 dengan 40 px transparan tambahan di bawah. Cat pose dilokalisasi ke lengan, paha, dan sepatu agar kontak dapat diregistrasikan tanpa memindahkan pivot. Pada dua cel kontak, telapak belakang diregistrasikan dengan selisih satu piksel agar pencarian tumpuan pada pasangan cel membaca kaki anatomis yang benar. Langkah depan dan siklus mengikuti kontrak.

- [Contact sheet 24 cel](bukti/contact-sheet.png)
- [Animasi 1× pada 110 u/s](bukti/jalan-berhenti-110-1x.webp) · [Mode cepat 165 u/s](bukti/jalan-berhenti-165-1x.webp)
- [Validator struktur](bukti/structure.txt) · [Audit gerak](bukti/motion.txt) · [Data detail](bukti/motion.json)
- [Uji preview Chromium](bukti/browser.json) · [Checksum F1 horizontal](bukti/freeze.txt)

## Hasil

| Pemeriksaan | Hasil |
| --- | --- |
| Struktur resmi | 24/24 |
| Audit resmi `--r31 --gate 110` | Lulus |
| Pergeseran tumpuan di dunia / lateral | 0.37 u / 0.58 u |
| Panjang langkah dan telapak terbawah | 30.00 / 30.00 u. Baris 303. |
| Pergeseran mundur kaki ayun di siklus jalan | 0.00 u |
| Perkiraan angkatan kaki | L 3.0 px / R 3.0 px |
| Pop saat stop / jarak penuh / lepas → idle | 1.96 u / 14.54 u / 0.294 s |
| Renderer preview Claude | 24 pelepasan pada dua kecepatan dan 12 fase, dari mulai hingga idle. Canvas diambil dari atlas per arah, ukuran 224×312. |

Uji vertikal resmi mengukur kontak dan melaporkan estimasi angkatan, tetapi belum mengukur tarikan kaki ayun saat masuk stop seperti gerbang K4 samping. Cel K4 vertikal menunggu kalibrasi Claude. Review visual perlu memeriksa apakah perspektif paha dan betis pada langkah terpanjang serta gerak lengan saat berhenti terbaca natural di 1×. Uji perangkat fisik dan controller kamar masih menjadi bagian dari integrasi Claude.

Audit gabungan DOWN↔UP lulus. Pergeseran telapak saat berbalik mencapai 1,35 u dengan aturan pencocokan sol layar ([log](bukti/down-up-audit.txt)). Pada preview 1×, paha dan betis pada beberapa pose rentang terpanjang masih tampak lebih lurus daripada saat idle. Periksa foreshortening dan perpindahan bobot dari belakang saat review.

Preview resmi bisa dimuat dengan membangun sheet dari `python3 tools/zila-v2/f1_review_build.py --r31 art/submissions/bedroom-v2-f1-up/base --tag f1up`, lalu membuka `tools/zila-v2/f1-preview.html?rev=f1up` lewat server repo. Tekan panah atas.
