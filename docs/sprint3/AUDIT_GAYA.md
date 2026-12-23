# Sprint 3 — Audit gaya: Bedroom V2 vs seni regional Sprint 2

Basis: checkpoint `3cfdf06` (penutupan Sprint 2). Semua seni tetap `approved:false`.

## Keputusan owner yang menjadi dasar

- Geometri, tata letak, collision, POI, exit, ukuran peta dan gameplay Sprint 2 **diterima dan dibekukan**.
- Masalahnya ada di gaya: seni regional terlalu semi-realistis dibanding sprite Zila dan kamar.
- **Golden reference** adalah artwork kamar Bedroom V2 (`assets/kamar/latar-kamar.webp`, `latar-kamar-bersih.webp`) dan 63 file sprite Zila yang terkunci (`docs/bedroom-v2/ZILA_LOCK.json`).
- Seni regional Sprint 2 **bukan** acuan gaya.

## Cara mengukur

Kamar dan zona memakai skala kamera yang sama: jendela landscape 1536×1024 u, 1 u = 1 px, Zila setinggi 95 u. Perbandingan di bawah selalu sejajar dalam satuan yang sama.

- `docs/sprint3/bukti/kamera-kamar-vs-zona.jpg`: frame gameplay asli (back-buffer 1 u = 1 px dari `tools/dunia/pilot-kamera.cjs`) untuk kamar, Kuta, Ubud dan Kawah.
- `docs/sprint3/pilot/<zona>/banding-detail.png`: potongan 2× nearest. Baris atas membandingkan Zila di lantai kamar dengan Zila di lantai zona; baris bawah membandingkan kasur dan lampu kamar dengan objek zona.
- `python3 tools/dunia/audit_gaya.py --semua`: indikator angka untuk 29 peta. Hasilnya ada di `docs/sprint3/bukti/audit-gaya.md` dan `.json`.

Angka-angka ini adalah **indikator**, bukan gerbang. Gaya diputuskan oleh mata owner.

Positif palsu yang diketahui:
- `garisGelap` ikut menghitung air gelap dan bayangan pekat, sehingga Tegallalang tampak 1,44× kamar padahal hampir tidak punya kontur;
- `datar` tinggi di interior Beringharjo karena dindingnya polos.

## Temuan per aspek

| Aspek | Bedroom V2 (acuan) | Seni regional Sprint 2 | Angka |
|---|---|---|---|
| **Outline dan penyederhanaan bentuk** | Setiap objek (kasur, meja, lemari, pot, karpet) punya kontur gelap 1–2 px berwarna plum-cokelat hangat (median ≈ `#23080D`, luma 17), tidak hitam murni. Bentuk disederhanakan menjadi beberapa massa besar dengan detail terpilih. | Kontur hampir tidak ada. Tepi objek dibentuk oleh perubahan cahaya, seperti lukisan. Garis gelap yang ada lebih terang (luma 36–45) dan sebenarnya bayangan. Detail kecil dilukis semua (retak, kerikil, serat kayu). | Garis gelap kamar 0,062. Zona median ≈ 0,013, yaitu **0,2×** (Kuta 0,28×, Ubud 0,38×, Kawah 0,10×, Lautan Pasir 0,01×). |
| **Tekstur permukaan** | Lantai kayu dan karpet bertekstur halus: bintik jarang dengan amplitudo kecil. Lantai tidak bersaing dengan karakter. | Paving, tanah dan pasir bertekstur foto-lukis yang ramai (batu satu per satu, kerikil, retakan), dengan kontras tinggi tepat di area yang dipijak Zila. | Tekstur lantai di area walk (std luma per jendela 64 u): kamar **11–16**, zona **20–43** (Kuta 19–20, Kawah 20–33, Ubud 34–38, GWK 43). |
| **Shading dan pencahayaan** | Cel-like: warna dasar, 1–2 nada bayangan, 1 highlight. Gradasi lembut hanya untuk genangan cahaya lampu. Bayangan berbentuk sederhana dan bergeser hue ke hangat. | Pencahayaan fotografis: matahari senja global, gradasi kontinu di semua permukaan, bayangan pohon bertekstur, bloom dan kilau. | Bidang datar (tetangga ber-luma sama): kamar 0,245, zona median ≈ 0,13 (**0,5×**). |
| **Tingkat realisme** | Stylized cozy RPG HD: proporsi sedikit dibesarkan, material dibaca dari warna dan pola, bukan dari tekstur. | Semi-realistis: material dibaca dari tekstur foto-lukis (batu vulkanik, serat bambu, air bergelombang). Paling jauh: Kawah, Lautan Pasir, Penanjakan, Merapi. | Warna untuk 95% piksel: kamar 1.477; zona sampai 6.164 (Tegallalang), 5.491 (Kota Sabang), 5.269 (Sanur). |
| **Kesatuan lingkungan, karakter dan objek** | Zila, Oyen, perabot dan lantai memakai bahasa yang sama: kontur gelap, blok warna, highlight kecil. Zila terasa "bagian dari kamar". | Zila (bergaris, bercel) tampak ditempel di atas lukisan. Objek pun tidak seragam satu sama lain: bangunan lebih stylized daripada tanah dan tebing. | Lihat `banding-detail.png` di setiap paket pilot. |
| **Keterbacaan pada kamera gameplay** | Zila elemen paling kontras di sekitarnya. Batas lantai dan perabot jelas. | Zila tenggelam di paving terang Kuta dan tanah vulkanik Kawah. Batas walkable kadang hanya terbaca dari perubahan tekstur. Di A05 landscape (k 0,40) tekstur ramai menjadi noise. | `kontrasL` zona mirip kamar, tetapi kontras itu tersebar di tekstur, bukan di siluet. |

## Kesimpulan

Masalahnya bukan resolusi. Detail Sprint 2 native dan tajam, jadi menurunkan resolusi atau memberi filter pixelation tidak akan menolong.

Yang perlu berubah adalah **bahasa gambar**:
- kontur gelap hangat di setiap objek;
- bentuk yang disederhanakan;
- shading bertingkat;
- tekstur lantai yang tenang;
- cahaya bergaya yang tetap membawa suasana lokal.

Semua ini dirumuskan di `docs/sprint3/STANDAR_VISUAL.md` dan diuji lebih dulu lewat tiga pilot (`docs/sprint3/KONTRAK_PILOT_GAYA.md`).

### Catatan tambahan dari audit oklusi
`tools/dunia/oklusi_ulang.py --cek` lolos di 23 zona dengan master. Dua mask pohon dipotong kurang pas:
- Ubud `pohon-3`: mask lebih kecil dari mahkota kelapa yang dilukis;
- Borobudur `pohon-1/2` (BK-6).

Pilot Ubud mencakup `pohon-3`, sehingga mask-nya boleh dipotong ulang mengikuti siluet baru, dengan base dan tapak tetap.
