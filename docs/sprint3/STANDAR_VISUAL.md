# Standar visual permanen ZsRoom — dunia, NPC, kendaraan (Sprint 3)

Status: **kontrak gaya, dikonfirmasi pemilik lewat pilot R2.** Berlaku untuk peta, NPC dan kendaraan. Batch 1 peta penuh dibuka (`KONTRAK_PRODUKSI_BATCH1.md`); batch berikutnya mengikuti `ROADMAP_HARMONISASI.md`.

Workflow Q (`docs/WORKFLOW_SENI.md`) dan Policy R tetap berlaku. Semua seni baru masuk lewat **Draft PR, `approved:false`**. Hanya owner yang mengubah `approved`.

## 1. Acuan

| Prioritas | Acuan | Dipakai untuk |
|---|---|---|
| 1 (golden) | Artwork kamar Bedroom V2: `assets/kamar/latar-kamar.webp`, `latar-kamar-bersih.webp`, dan frame gameplay `docs/sprint3/pilot/referensi-kamar-1u1px.jpg` | Kontur, bentuk, tekstur, shading, palet, kesatuan dengan karakter |
| 1 (golden) | 63 file sprite Zila yang terkunci (`docs/bedroom-v2/ZILA_LOCK.json`), misalnya `assets/bersama/zila-jalan-down-1.webp` | Proporsi chibi, kontur, cara memberi cel shading pada kain dan rambut |
| 1 (contoh dunia) | Pilot R2 yang dikonfirmasi pemilik: Kuta `c1r2` (#277, `93c6bbe`), Ubud `c1r1` (#276, `3fa3aeb`), Kawah `c1r2` (#278, `b6a64da`) | Bahasa gaya kamar yang diterapkan di luar ruangan: bangunan dan paving, tanah, air dan padi, pasir vulkanik dan cahaya. Ubud R2: gayanya, bukan halo di sekitar oklusinya. |
| 2 | Master Sprint 2 di `art/dunia/<zona>/` | **Hanya** komposisi, landmark, identitas destinasi, suasana lokal dan posisi objek. **Bukan** acuan gaya. |
| 3 | Geometri beku `docs/sprint3/GEOMETRI_BEKU.json` dan kontrak zona `docs/sprint2/kontrak/<zona>.json` | Tapak, base oklusi, walk, POI, exit. Tidak boleh berubah. |

Bedroom V2 dan sprite Zila **tidak direvisi**. Yang menyesuaikan adalah dunia.

## 2. Target

**Premium stylized HD 2D cozy RPG**, dilukis native pada 1 u = 1 px dengan karakter visual kamar Zila. Tiga hal yang bukan target:

- **Bukan fotorealisme** atau semi-realisme lukisan.
- **Bukan penurunan resolusi.** Kanvas dan ukuran sektor tetap; detail tetap native.
- **Bukan filter pixelation**, posterize, atau resample nearest-neighbour dari master lama. Seni harus *dilukis ulang* dalam gaya ini. `tools/dunia/tinjau_pilot.py` menolak blok nearest-neighbour dan upscale.

## 3. Aturan gaya (diukur dari kamar)

### 3.1 Kontur dan bentuk
- Setiap objek yang berdiri (bangunan, perabot, pot, pagar, tangga, batu besar, batang pohon, perahu, kendaraan, NPC) punya **kontur siluet 1–2 px**.
- Warna kontur adalah versi gelap dan jenuh dari warna objek itu sendiri, condong ke plum/cokelat hangat. Median kamar ≈ `#23080D`. Jangan hitam murni atau abu-abu netral.
- Garis dalam (lipatan, sambungan papan, tepi genteng) lebih tipis atau lebih terang daripada siluet.
- Bentuk disederhanakan menjadi beberapa massa besar yang terbaca. Detail dipilih, bukan dilukis semua: satu dua retakan sebagai aksen, bukan ratusan.
- Pola berulang (paving, papan, genteng, baris padi, anak tangga) digambar sebagai ritme yang rapi dengan variasi kecil, seperti papan lantai kamar.

### 3.2 Tekstur permukaan
- Tekstur di dalam bidang datar berupa bintik atau dither halus beramplitudo kecil, seperti karpet kamar.
- **Lantai yang dipijak Zila harus tenang.** Indikator `teksturLantai`: kamar 11–16, Sprint 2 20–43. Target pilot adalah mendekati kamar, kira-kira ≤ 20. Angka ini indikator, bukan gerbang.
- Tekstur paling kaya diletakkan pada objek dan area non-walk (tebing, hutan, latar jauh), bukan di jalur.
- Hindari noise fotografis, grit, retak mikro, film grain dan tekstur kuas lukisan.
- **Lapisan butiran halus wajib pada permukaan luas** (ditambahkan setelah tinjauan pilot dan keputusan pemilik "revisi ketiganya dulu"):
  - Bedroom V2 terasa kaya karena bintik karpet, serat kayu dan kilau kecil, bukan hanya karena kontur.
  - Lantai harus tenang dalam *bentuk* (sedikit objek dan garis di jalur), tetapi tidak kosong dalam *permukaan*.
  - Butiran dilukis: bintik, dither atau serat beramplitudo kecil dengan warna dari palet. Butiran ini bukan noise foto dan bukan filter.
  - Indikator `mikrotekstur` (per jendela 32 px di area jalan): kamar median ~7, dengan porsi bidang polos 0%. Bidang polos (< 3) di atas ~10% area jalan menandakan risiko kartun datar. Ini indikator, bukan gerbang.

### 3.3 Shading dan cahaya
- Shading cel-like: warna dasar, 1–2 nada bayangan, 1 highlight tegas.
- Gradasi lembut hanya untuk genangan cahaya (lampu, jendela, petak matahari), langit dan air jauh.
- Bayangan jatuh (cast shadow) berbentuk sederhana dan semi-transparan, hue bergeser ke hangat atau ungu. Bukan hitam, bukan bayangan daun bertekstur.
- Arah cahaya utama dan jam suasana per zona **mengikuti master Sprint 2**: senja Kuta, pagi Ubud, fajar dan kabut Kawah. Bedanya, cahaya diterjemahkan menjadi color grading bergaya. Hindari bloom kuat, lens flare, god rays volumetrik dan look HDR.

### 3.4 Palet
- Palet terbatas dan disiplin. Indikator `warna95` kamar ≈ 1.500; Sprint 2 sampai 6.000.
- Bayangan hangat dan highlight krem menjadi pengikat "cozy" antarzona.
- **Tidak semua zona pink.** Identitas lokal tetap:
  - Kawah: abu-ungu vulkanik dan oranye fajar;
  - Ubud: hijau padi, terakota dan batu berlumut;
  - Kuta: oranye senja dan biru laut;
  - Sabang: biru toska dan hijau tropis;
  - Jogja: batu candi, kayu jati dan batik.
- Lantai walkable bernilai menengah dan tidak terlalu terang, supaya Zila (kulit terang, baju pink, rambut cokelat gelap) selalu kontras.

### 3.5 Tingkat realisme dan kesatuan
- Material dibaca dari warna dan pola, bukan dari tekstur foto: kayu = papan bergaris dengan kontur, batu = blok dengan highlight tepi, air = bidang toska dengan pola riak bergaya dan kilau putih kecil.
- Zila, NPC, kendaraan, perabot dan lantai harus memakai bahasa gambar yang sama. Uji: di `banding-detail.png`, panel pilot harus terasa satu dunia dengan panel kamar.

### 3.6 Keterbacaan di kamera gameplay
- Pada frame 1 u = 1 px, Zila adalah elemen paling kontras dalam radius sekitar 300 u.
- Batas walkable dan non-walkable terlihat jelas sebagai kanstin, tepi rumput, pagar atau tepi tangga, dan tepat di garis geometri beku.
- POI dan exit terbaca dari bentuk, misalnya pintu, papan atau gerbang, bukan hanya dari label.
- Di A05 landscape (k 0,40; `a05-lanskap.png`) dan potret (k 0,76; `a05-potret.png`), objek tetap dikenali dan tekstur tidak berubah menjadi noise.

## 4. Pembekuan geometri

- Tidak ada yang berubah pada: ukuran dunia, perspektif kamera, walk, lajur, solid, tapak prop, pivot/anchor, POI, exit, entry, jalur NPC, keramaian, kendaraan, base oklusi.
- Sidik geometri per peta ada di `docs/sprint3/GEOMETRI_BEKU.json`. `node tools/dunia/beku-geometri.cjs --cek` harus lolos di setiap integrasi Sprint 3.
- Seni harus jatuh di geometri yang sama:
  - pintu tetap di POI;
  - bangunan berdiri di tapaknya;
  - tangga tetap di koridor walk;
  - tepi air dan pagar tetap di batas walk.
- Bentuk objek boleh distilisasi, tetapi kaki atau dasar objek tetap di base yang sama dan siluetnya tetap di tapak oklusi (bbox tumpang tindih ≥ 50%, luas 0,6–1,6×).
- Landmark dan suasana lokal dipertahankan, termasuk aturan akses publik dan ruang sakral dari kontrak zona.

## 5. Oklusi

- Piksel oklusi selalu diambil dari lukisan **baru**. Tapak dan base tetap yang lama.
- Jalur bawaan: `python3 tools/dunia/oklusi_ulang.py art/dunia/<zona> --latar-baru <latar baru> --keluar <dir>`. Ini membangun ulang setiap oklusi dari piksel baru dengan mask Sprint 2.
- Bila siluet baru berbeda, Codex boleh memotong mask sendiri. Mask itu diperiksa dengan `--cek`, yang menguji:
  - id sama dengan set lama;
  - dasar objek tidak bergeser lebih dari 16 px;
  - luas mask 0,6–1,6× mask lama;
  - bbox tumpang tindih ≥ 50%;
  - piksel sama dengan latar baru;
  - base sama dengan seni.json beku.

## 6. NPC dan kendaraan (berlaku saat batch dibuka, bukan sekarang)

- **NPC:**
  - proporsi chibi setara Zila (kepala besar, tinggi 95 u, pivot dan frame mengikuti `docs/sprint2/KONTRAK_NPC.md`);
  - kontur hangat 1–2 px;
  - cel shading 2–3 nada;
  - mata dan ekspresi sederhana seperti Zila.
  - Identitas regional tetap: perempuan Aceh/Lhokseumawe berhijab, kamen dan udeng Bali, pakaian Tengger, batik Jogja.
- **Harmonisasi NPC** (BK-1) belum dimulai. Tidak ada penggambaran ulang massal sebelum pilot peta disetujui.
- **Kendaraan** (`docs/sprint2/KONTRAK_KENDARAAN.md`): ukuran dan lajur tetap. Gaya mengikuti §3: kontur, blok warna, highlight krom kecil, bayangan sederhana.

## 7. Proses

1. **Pilot:** satu sektor native per zona untuk Kuta, Ubud dan Kawah, dikirim lewat Draft PR.
2. **Tinjau teknis:** `python3 tools/dunia/tinjau_pilot.py <zona>`. Pilot dipasang ke salinan sementara (`tmp-uji-pilot-*`, bukan `assets/`) dan dilihat di game dengan Zila. Gerbang teknisnya: ukuran, native, bukan pixelation, oklusi.
3. **Review visual Claude:** daftar periksa §3 di frame gameplay, desktop dan A05.
4. **Keputusan owner** atas gaya. Bila disetujui, gaya dikunci di dokumen ini.
5. **Batch** sesudah persetujuan: peta penuh per wave, lalu NPC dan kendaraan. Master Sprint 2 disimpan sebagai versi sebelumnya (`art/dunia/<zona>/` dan `arsip/master-seni/`). Seni baru ditaruh di jalur baru, tidak menimpa master lama sebelum owner menyetujui.
