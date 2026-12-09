# CODEX ART BRIEF — SAMPEL POSE DUDUK / MAKAN / MINUM, PINK KESAYANGAN (12 frame)

Untuk: **Codex**. Dari: Claude (integrasi).

Status: **DIKIRIM (P1.2).** Pemilik memutuskan brief ini dikirim sekarang, bersama tahap katalog dan
pemesanan Mixue (P1.2), sebelum interior R2 disetujui. Tetap hanya sampel 12 frame Pink. Tidak ada
produksi 96 frame sebelum sampel Pink diuji dan disetujui.

## 1. Isi sampel

Outfit: **Pink kesayangan** (kunci outfit `original`). Karakter: **sprite D** yang sudah disetujui.

| Arah | Pose | Frame |
|---|---|---|
| Hadap kamera (duduk di kursi belakang meja) | duduk diam | 2 |
| | makan (sendok ke mulut) | 2 |
| | minum (gelas/sedotan) | 2 |
| Membelakangi kamera (duduk di kursi depan meja) | duduk diam | 2 |
| | makan | 2 |
| | minum | 2 |

Total **12 frame**.

### 1b. Produk dipegang: lapisan terpisah (penting, P1.2)

Katalog Mixue berisi puluhan produk: cone, sundae dalam cup dengan sendok, minuman dalam gelas
tinggi dengan sedotan. Game menggambar produk yang dibeli dari aset katalognya sendiri. Karena itu:

- **Gambar tangan tanpa benda.** Tangan dalam posisi menggenggam wajar (gelas/cone), dan untuk
  "makan" tangan kanan memegang sendok kecil saja **tanpa** cup. Jangan menggambar gelas, cone,
  atau cup di frame.
- Tiap frame mencantumkan **titik tangan** di manifest (`hand`: koordinat sel tempat pusat
  genggaman). Game menaruh produk di titik itu, di depan atau di belakang tangan sesuai `handLayer`.
- Untuk cone, game memakai frame `eat` tanpa sendok. Karena itu sendok di frame `eat` boleh
  disediakan sebagai sel terpisah opsional (`spoon`), bukan digambar menyatu.

## 2. Aturan

| Hal | Aturan |
|---|---|
| Identitas | Wajah, mata, rambut, jepit rambut, dan proporsi **sama persis** dengan sprite D (`assets/karakter/zila/v2-temp/original.webp`). Jangan menggambar interpretasi baru |
| Ukuran sel | 256×272 px per frame, pivot **(128, 264)**, skala tinggi figur sama dengan sprite berjalan (95 u di game). Kepala tidak boleh berpindah piksel antar frame kecuali gerak yang disengaja |
| Badan | Gambar dari kepala sampai pinggul/paha. Bagian bawah akan tertutup meja (hadap kamera) atau sandaran kursi (membelakangi). Tetap gambar pinggul yang wajar, jangan dipotong lurus |
| Tangan & benda | Tangan, gelas, dan mangkuk berada di **tinggi daun meja** (36 u di atas lantai). Benda dipegang wajar, tidak menembus meja |
| Gerak | Makan/minum: frame 1 = benda di meja/di depan dada, frame 2 = ke mulut. Natural, tidak patah |
| Transisi | Berdiri → duduk → aktivitas → berdiri harus mulus: posisi kepala frame "duduk diam" konsisten dengan kepala sprite berdiri yang turun ±18 u |
| Atlas | **Aset terpisah**. Atlas berjalan tidak boleh disentuh |
| Bersih | Tidak ada potongan atlas lain, piksel nyasar, atau sisa outline di sel |

## 3. Kiriman

```text
art/submissions/zila-duduk/original-duduk.webp     (atlas 6×2 sel, baris 1 hadap kamera, baris 2 membelakangi)
art/submissions/zila-duduk/manifest.json
```

```json
{ "outfit": "original", "frame": [256, 272], "pivot": [128, 264], "units": 95,
  "rows": { "down": ["idle1", "idle2", "eat1", "eat2", "drink1", "drink2"],
            "up":   ["idle1", "idle2", "eat1", "eat2", "drink1", "drink2"] },
  "hand": { "down": { "idle1": [x, y], "...": [x, y] }, "up": { "...": [x, y] } },
  "handLayer": { "down": "front", "up": "behind" },
  "source": "codex", "approved": false }
```

## 4. Gerbang mutu (Claude, sebelum ke pemilik)

1. Lembar kontak 12 frame.
2. Animasi 1× di game, duduk di meja dan kursi asli dari lukisan yang disetujui.
3. Cek dengan tiga bentuk produk dari katalog (cone, sundae, gelas tinggi) di titik `hand`.
   Cek juga: tembus meja/kursi, oklusi sandaran, konsistensi kepala (selisih posisi kepala per frame),
   lompatan pivot saat berdiri ↔ duduk.
4. Atlas berjalan dan kunci Zila (`zila_lock.py --check`) tetap utuh.
