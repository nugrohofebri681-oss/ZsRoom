# ARTWORK AUDIT — Zila's Room

Data lengkap per aset (49 entri: lokasi, fungsi, resolusi/format, kualitas, masalah, konsistensi, rekomendasi, prioritas, spesifikasi, klasifikasi, skor): **[`ASSET_INVENTORY.json`](ASSET_INVENTORY.json)** (digenerate oleh `tools/asset_inventory.py`).

## 1. Rubrik skor (0–100, konsisten untuk semua kategori)

| Komponen | 25 poin |
|---|---|
| Teknis | resolusi cukup untuk HD, alpha bersih, tanpa artefak irisan, format efisien |
| Craft | kualitas render, detail, bentuk organik, material |
| Konsistensi | gaya, perspektif 3/4, palet, arah cahaya sesuai kamar original |
| Kesiapan game | anchor, ukuran seragam, layer terpisah, frame animasi lengkap |

Aset yang belum ada = 0 (kategori CREATE).

## 2. Skor per kategori

| Kategori | Skor | Klasifikasi dominan | Catatan |
|---|---:|---|---|
| Bedroom artwork / interior | **80** | KEEP/POLISH | Aset terbaik; masalah: 1 layer datar, hanya malam, mikro-detail AI |
| Furniture (bed, vanity, wardrobe, desk…) | 78 | POLISH | Detail bagus; terpanggang di BG → perlu ekstraksi layer untuk occlusion & highlight |
| Floor & wall textures | 80 | KEEP | Belum ada versi tileable untuk ruangan baru |
| Doors & windows | 74 | POLISH | Pintu tanpa animasi; jendela hanya malam |
| Interactive objects | 76 | POLISH | Sama seperti furniture |
| House interiors lain / exterior / roads / vegetation / trees | 0 | CREATE | Belum ada di original |
| Main character sprites (Zila walk) | **52** | REMASTER | Lubang alpha, irisan salah, ukuran tidak seragam, ~95 px (diperbaiki teknis; tetap butuh redraw HD) |
| Character animation frames (poses) | 60 | REMASTER | Bubble "..." terpanggang, skala beda dari walk |
| Character portraits | 85 (Zila) / 62 (Oyen) | KEEP / POLISH | Potret Zila = referensi identitas |
| Character expressions | 0 | CREATE | Hanya 1 ekspresi |
| Clothing & accessories | 0 | CREATE | Hanya piyama |
| Secondary characters (Febri) | 0 | CREATE | Tidak ada di commit original |
| NPC sprites | 35 | CREATE/POLISH | Oyen & staf Mixue terpanggang; pelanggan dimsum tidak ada |
| Food & drinks | 80 (Mixue) / 0 (dimsum) | KEEP / CREATE | |
| UI icons | 70 | POLISH | Diambil dari mockup, kecil |
| Dialogue boxes | 40 → diganti | REPLACE (selesai) | Canvas rect polos → DOM bergaya sama |
| HUD | 55 → diganti | REPLACE (selesai) | Mockup palsu → HUD nyata |
| Lighting & shadows | 50 | CREATE | Cahaya terpanggang; runtime grading ditambahkan |
| Visual effects | 40 | CREATE | Partikel glyph prosedural sementara |
| **Rata-rata tertimbang (aset yang ada)** | **≈ 68** | | |

## 3. Temuan kritis (P0) — status

| # | Temuan | Tindakan |
|---|---|---|
| A1 | BG adalah mockup UI: HUD palsu ikut terlukis | ✅ Dipotong ke area kamar (1150×878, origin 184,6); panel diganti HUD nyata |
| A2 | Hantu karakter yang dihapus + bayangan di tengah karpet | ✅ Inpaint nada rendah + transfer tekstur karpet (feather 10 px) |
| A3 | Mata/rambut Zila transparan (chroma-key) | ✅ Isi lubang tertutup dengan warna tetangga tergelap |
| A4 | Serpihan frame tetangga, `down[3]` salah | ✅ Filter komponen + siklus baru |
| A5 | Ukuran frame tidak seragam | ✅ Skala seragam 104/95, anchor bawah-tengah |
| A6 | Pose kucing: garis bingkai + panel putih | ✅ Clear terarah (`POSE_CLEAR`) |
| A7 | Oyen oranye (pose) vs Oyen tuxedo (lukisan) → dua kucing saat pose | 🟡 Runtime: lukisan Oyen ditutup tekstur karpet saat pose. **Butuh keputusan pemilik: Oyen oranye atau tuxedo?** |

Semua perbaikan di atas bersifat teknis (crop, alpha, alignment, cleanup) — **tidak ada artwork yang diganti atau digambar ulang**. Penggantian massal menunggu tinjauan pemilik sesuai instruksi.

## 4. Konsistensi art direction

* Gaya dominan: *pixel-painted* 3/4 top-down, grid piksel ~1,5 px pada 1536 px, outline gelap lembut, cahaya hangat dari lampu kiri-atas & jendela.
* Sprite Zila (walk) lebih kasar & lebih kecil dari detail kamar → ketimpangan paling terlihat.
* Item Mixue lebih halus (anti-aliased) dibanding kamar — dapat diterima sebagai ikon UI.
* Mixue & Dimsum konsisten dengan kamar (palet pink/merah, perspektif sama).

## 5. Bukti visual

`docs/screenshots/before_*.jpg` vs `after_*.jpg`.
