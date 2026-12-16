# Audit gameplay Batch P (sudut pandang pemain)

Status per integrasi #122 cone revisi, #124 pose duduk, #126 ikon, #132 potret. Seluruh art berstatus `review` dan `approved:false`. Pemain hanya melihat art yang disetujui pemilik; `?seni=review` menampilkan semuanya untuk ditinjau. Tanpa art, aktivitas tetap berjalan dalam **bentuk ringkas**: state berubah, ada satu baris, ada suara, tanpa gambar paksaan.

## 1. Alur per aktivitas

| Aktivitas | Diperoleh | Masuk tas | Dipakai (alur normal) | Popup (art) | Ekspresi & dialog | Perubahan kondisi | Akhir | Ulang / batal |
|---|---|---|---|---|---|---|---|---|
| **Minum sedotan** (34 produk × ukuran) | Beli di Mixue (kasir) | Dibawa, lalu otomatis ke tas saat keluar map; bisa disimpan | Tas → Minum (di mana saja), atau meja Mixue → Minum | `minum-sedotan-gelas` (gelas netral) | antusias → menikmati → habis. Cup kedua memakai baris lain; yang setengah dibuka dengan baris "lanjut". | 100→80→60→40→20→0 %; ikon dan gelas di meja mengikuti level; kosong = gelas netral bersih | "Selesai": gelas kosong disimpan/ditaruh, bisa dibuang | Simpan dulu kapan saja (sisa % tetap); Tutup = taruh kembali |
| **Sundae** | Mixue | sama | Tas / meja → Makan | `makan-sendok-sundae`, idle per tahap | suap topping dulu → lembut → hampir habis | 5 suapan; ikon/meja tahap penuh-sebagian-hampir-kosong (art Codex P-E) | cup kosong (sampah) | sama |
| **Cone** | Mixue | sama | Tas / meja → Gigit | `makan-cone` (revisi Policy R: **digigit**, reaksi ngilu) | antusias → "Hap! ngilu" → netes → habis | 4 gigitan 75/50/25/0; ikon & meja dengan bekas gigitan (P-E) | cone habis termakan, tidak ada sampah | Simpan dulu; sisa tetap |
| **Buka kado** | Barang awal (1 kado) | Ya, barang cerita (tidak bisa dibuang) | Tas → Buka | `buka-kado`; setelah dibuka idle tetap **kado terbuka** (`idle@dibuka`) | penasaran → fokus → kaget → **sesuai isi** (jepit: girang; isi lain: reaksi sendiri, bentuk ringkas) | kado `terbungkus → dibuka` (ikon berubah), isi masuk tas **sekali** | "Simpan ke tas" | Tidak bisa dibuka dua kali; batal sebelum frame `ubah` = tidak berubah |
| **Lipstik** | Barang awal | Ya | Tas → Pakai (di kamar) | `makeup-lipstik` | penasaran → fokus → puas, kadang ragu ("ketebelan ga si?") | `dipakai` +1, tanda makeup bibir | Selesai | Bisa diulang tanpa batas; batal sebelum 1500 ms = tidak dihitung |
| **Camilan Oyen** | Barang awal (3), lalu **toples di kamar** (K1) | Ya | **Popup Oyen → "Kasih camilan (n)"** (baru), atau tas → Kasih ke Oyen bila dekat Oyen | `kucing-camilan` | iseng → gemas / ketawa / jahil bergiliran | −1 tepat di frame `ubah` 920 ms | "Udah dulu" / "Kasih lagi"; habis → baris kesal lucu | Batal sebelum frame = tidak berkurang |
| **Buket bunga** | Barang awal | Ya | Tas → Cium wanginya | `bunga-cium` (buket segar) | girang → menikmati, bergiliran; **layu** = baris sendiri, bentuk ringkas | ikon segar/layu (P-E) | Selesai | Bisa diulang |
| **Duduk** | — | — | Meja belajar kamar (E); meja Mixue (Duduk) | Pose Codex P-D (`assets/duduk/`), kursi depan menutupi seperti komposit Codex | — | — | Berdiri otomatis saat sheet/menu ditutup | Keluar map saat duduk = berdiri, tidak ada state tertinggal |

## 2. Pemeriksaan keamanan state (diuji di game, `?seni=review`)
- **Kado tidak kembali tertutup.** Kondisi `dibuka` tersimpan di ZTas. Gambar akhir popup memakai frame kado terbuka. Ikon tas berubah ke kado terbuka. Setelah reload tetap `dibuka`.
- **Makanan tidak kembali penuh.** Level per instance tersimpan (save/load R14). Stage art mengikuti level.
- **Tidak ada duplikasi.** Isi kado dibuat sekali (cek kondisi sebelum dan di frame `ubah`). Kado tidak bisa dibuka ulang. Item bertumpuk tetap satu slot.
- **Item tidak hilang.** Setiap jalur berakhir di tas, di permukaan, sedang dipakai, atau dihapus dengan sengaja (cone habis, camilan dimakan Oyen). Keluar Mixue menyapu barang yang dibawa/dipakai ke tas.
- **Batal di tengah animasi.** Ditutup sebelum frame `ubah` = tidak ada perubahan. Sesudahnya = perubahan sudah sah dan tidak diulang.
- **Pindah map.** Duduk, popup dan sheet dibersihkan saat `leave()`. ZDuduk hanya menggambar pose bila Zila masih di titik duduk dan di map yang sama.
- **Save/load.** Kado, jepit, sisa camilan, level minuman dan `dipakai` lipstik bertahan setelah reload.

## 3. Temuan yang belum diselesaikan (butuh keputusan atau art)
1. ~~Sumber camilan Oyen~~ **Selesai di K1:**
   - Toples camilan di kamar (`ZToples`), dibuka lewat tombol di popup Oyen.
   - Isinya diambil ke tas, paling banyak 3 di tas.
   - Toples terisi lagi sampai 6 sekali sehari. Nanti toko mengisinya lewat `ZToples.isi(n)`.
   - Gambar toples sudah diminta ke Codex (`BRIEF_BATCH_K1.md`).
2. ~~Buket layu~~ **Keputusan pemilik:** buket tetap segar dan tidak ada aturan layu. Konsep vas dan bunga kering ada di `BRIEF_BATCH_K1.md`, belum diimplementasikan.
3. **Popup buket layu / isi kado lain** memakai bentuk ringkas sampai Codex membuat art yang sesuai. Ini disengaja (Bible §15.6).
4. **Pose duduk di meja belajar.** Sandaran kursi menutupi sebagian besar badan (catatan Codex #124). Hasilnya wajar dari belakang. Pose `down` belum dipakai (belum ada kursi menghadap kamera).
5. ~~Ukuran potret~~ **Selesai di K1:** runtime memakai 256 px q95 (sekitar 24 KB per file), master lossless tidak diubah. Perbandingan ada di `POTRET_RUNTIME.md`.
