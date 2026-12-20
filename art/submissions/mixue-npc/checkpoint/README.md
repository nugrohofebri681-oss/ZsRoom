# Mixue NPC · Pemeriksaan latar dan permintaan kontrak

Review art-only dari Issue #183. approved:false. Master Mixue R2 yang aktif sudah tanpa figur kasir. Aset bernama kasir pada atlas oklusi adalah potongan gambar furnitur. [Area konter lossless](area-konters-bersih.png) berasal dari latar aktif 1536 × 1024. Rekonstruksi area pada latar asli menghasilkan 0 piksel berbeda. Simpan area bersih sebagai referensi penempatan staf. Background utama, oklusi, produk dan gameplay tetap utuh.

| Rupa atau peran | Cakupan sebelum integrasi |
|---|---|
| Kasir | Idle, jalan empat arah bila bergerak, menerima pesanan, menyerahkan pesanan |
| Peracik | Idle, jalan empat arah, meracik, mengambil, membawa, menyerahkan produk |
| Kebersihan | Idle, jalan empat arah, membersihkan meja, membawa dan membuang sampah |
| Pelanggan | Gunakan rupa regional yang lolos review. Idle, jalan empat arah, memesan, membawa, duduk, makan dan minum, membuang sampah |

Pembuatan sprite menunggu spesifikasi Mixue: anchor kaki dan hadap dari balik dua konter, area berjalan staf, arah pose di kursi, timing dan cue pegangan atau state barang. Pakai katalog/atlas produk yang sudah ada sesuai kontrak, tanpa sprite pelanggan unik per SKU. Jika varian lama lain memiliki figur baked, Claude perlu menunjuk file dan area yang hendak diganti.

[Usulan koordinasi kontrak](https://github.com/nugrohofebri681-oss/ZsRoom/issues/183#issuecomment-7699535444)
