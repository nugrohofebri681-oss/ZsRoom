# ASSET PRODUCTION ROADMAP

Konvensi umum (berlaku untuk semua baris kecuali dinyatakan lain):
* **Art style / palet / cahaya**: sesuai `PREMIUM_ART_DIRECTION.md` (3/4 top-down, hand-painted, palet master, cahaya kunci kiri-atas).
* **Ekspor**: PNG-32 alpha (sprite/props) atau WebP q92 (latar opaque), master @2× + turunan @1×. Masukkan ke `assets/img/...` dan daftarkan di `tools/asset_inventory.py`.
* **Penamaan**: `ZR_<kategori>_<nama>_v###@2x.png` (mis. `ZR_char_zila_walk_v001@2x.png`).
* **Prompt**: lihat ID yang sama di `ASSET_GENERATION_PROMPTS.md`.
* **Gate**: tidak ada penggantian aset original sebelum disetujui pemilik (instruksi §8).

## P0 — Critical visual issues
| ID | Aset | Status |
|---|---|---|
| P0-1 | HUD palsu di BG | ✅ selesai (crop + HUD nyata) |
| P0-2 | Hantu karakter di karpet | ✅ selesai (inpaint) |
| P0-3 | Lubang alpha / irisan / ukuran sprite Zila | ✅ selesai teknis |
| P0-4 | Artefak pose kucing | ✅ selesai |
| P0-5 | Warna Oyen tidak konsisten | ⏳ **keputusan pemilik**, lalu R-ZILA-03 / R-OYEN-01 |

## P1 — Core characters & environments
| ID | Aset | Dimensi (@1× / @2×) | Perspektif | Anchor | Collision | Animasi | Layer | Kriteria penerimaan |
|---|---|---|---|---|---|---|---|---|
| R-ZILA-01 | Zila walk/idle/run sheet | sel 96×112 / 192×224; 4 arah | 3/4 (depan/samping/belakang) | bawah-tengah (kaki) | 34×22 di kaki | walk 8, idle 4, run 6 per arah | 1 sheet + JSON | identitas = potret; tinggi tubuh 104/208 px; frame seragam; tidak ada lubang alpha |
| R-ZILA-02 | 8 pose interaksi (desk, vanity, bed, bookshelf, mirror, wardrobe, table, cat) | sesuai rect original × 2 (mis. vanity 286×233 → 572×466) | 3/4 | kiri-atas rect | n/a | 2–4 frame loop | tanpa bubble (bubble = UI) | menempel tepat di furnitur lukisan; skala = R-ZILA-01 |
| R-ZILA-03 | Pose Zila + Oyen (warna sesuai keputusan) | 150×175 / 300×350 | 3/4 | kiri-atas rect | n/a | 3 frame (elus) | alpha | warna Oyen identik di semua aset |
| R-ZILA-04 | Ekspresi potret ×7 | 256×256 / 512×512 | bust ¾ depan | n/a | n/a | — | alpha | netral, senang, ketawa, 😭 sedih, ngantuk, kaget, malu; identik dengan potret original |
| R-FEB-01 | Febri sprite + potret | sama R-ZILA-01/04 | | | | walk/idle | | gaya sama; **impor dari build Jogja/Sabang milik pemilik setelah review** |
| R-BED-01 | Kamar Zila — layer terpisah + varian siang | 2300×1756 (@2× area kamar) | 3/4 | origin 184,6 | dari `scenes/bedroom.js` | lilin/lampu peri sebagai sprite kecil | floor, wall, props, objek ber-anchor, foreground, light, shadow | overlay 1:1 di atas lukisan original (diff visual < 3 %); varian day & night |

## P2 — Furniture & interactive objects
| ID | Aset | Dimensi @1× | Anchor (titik kontak) | Footprint collision | Animasi/state | Kriteria |
|---|---|---|---|---|---|---|
| R-FURN-BED | Kasur | 236×330 | (352,505) | 223×315 | selimut rapi/berantakan | sama piksel dengan lukisan saat state default |
| R-FURN-VANITY | Meja rias + kursi | 286×233 | (802,423) | 259×151 + 92×80 | bohlam on/off | |
| R-FURN-WARDROBE | Lemari | 280×237 | (1131,382) | 255×218 | pintu terbuka | |
| R-FURN-MIRROR | Cermin berdiri | 150×192 | (1245,480) | 104×184 | kilau | |
| R-FURN-DESK | Meja belajar + laptop + kursi | 230×194 | (438,712) | 206×158 | layar laptop menyala | |
| R-FURN-SHELF | Rak buku | 148×230 | (276,683) | 112×230 | **buku terisi bertahap** (quest "rak kosong") | |
| R-FURN-DOOR | Pintu kamar | 111×145 | (753,854) | — | buka 4 frame | |
| R-FURN-WINDOW | Jendela | 415×190 | — | — | langit day/golden/night 3 varian | city skyline sama |
| R-FURN-PLANTS | Tanaman ×6 | 76×90 | dasar pot | 60×20 | goyang 3 frame, layu/segar | |
| R-TILE-01 | Set tile lantai/dinding | 48×48 tileable | — | — | — | untuk ruang tamu/dapur/kamar mandi |

## P3 — NPC & environmental details
| ID | Aset | Spesifikasi | Kriteria |
|---|---|---|---|
| R-OYEN-01 | Oyen sheet | sel 64×56 @1×; idle 4, walk 6×4 arah, sleep 4, eat 4, play 6; anchor bawah-tengah | dapat berjalan sesuai rutinitas di `scenes/bedroom.js` |
| R-OYEN-02 | Potret Oyen | 256×256 | |
| R-NPC-01 | Staf Mixue sprite + potret | sel 96×112; idle 4 | lukisan Mixue tanpa NPC terpanggang (versi bersih) |
| R-NPC-02 | Pelanggan dimsum ×5 (Kak Naya, Bang Rafi, Febri, Bu Rini, Dek Salsa) | sel 96×112; idle 4, walk 6×4; potret 256 | menggantikan kartu nama di `scenes/dimsum.js` |
| R-ITEM-01 | Ikon siomay/hakau/bakpao | 96×96 | menggantikan emoji |
| R-MIX-01 / R-DIM-01 | Layer counter-front alpha + versi tanpa NPC | 1536×1024 | occlusion tepat |

## P4 — World expansion (arsitektur siap: `ZR.data.WORLD` + `ZR.scenes.<id>`)
| Lokasi | Kebutuhan art minimum | Ukuran scene |
|---|---|---|
| Ruang tamu, Dapur, Kamar mandi | 1 latar layered + 8–12 props interaktif | 1536×1024 |
| Halaman rumah | latar outdoor + pagar, tanaman, motor Zila | 2048×1536 |
| Lingkungan perumahan | tile jalan, rumah tetangga ×4, pohon ×3, lampu jalan | peta 4096×3072 (kamera follow) |
| Batuphat, Indomaret, Warung, Warkop, Mixue/Dimsum eksterior | fasad bangunan + interior | 1536×1024 masing-masing |
| Universitas Malikussaleh, Mall | interior kunci + eksterior | 2048×1536 |
| Sabang, Yogyakarta | 2–3 spot ikonik per kota (lihat build Bali/Jogja/Sabang pemilik di `main` untuk referensi setelah review) | 2048×1536 |

## P5 — Premium polish & effects
| ID | Aset | Spesifikasi |
|---|---|---|
| R-FX-01 | Light map & shadow map per ruangan | layer additive + multiply @1× |
| R-FX-02 | Sheet VFX | 32×32 ×8 frame: hati, kilau, Zzz, uap, debu, cipratan air |
| R-UI-02 | Ikon hotbar ulang | 96×96 transparan |
| R-UI-03 | Ikon app/favicon | 512, 192, 32 |
| R-UI-04 | Bingkai dialog painted (opsional) | 9-slice 96×96 |

## Urutan kerja yang disarankan
1. Pemilik meninjau `ARTWORK_AUDIT.md` + memutuskan warna Oyen.
2. R-ZILA-01 & R-ZILA-04 (dampak visual terbesar).
3. R-BED-01 (layer) → membuka occlusion & highlight objek.
4. R-OYEN-01, R-NPC-02 → NPC bergerak.
5. P4 per lokasi.
