# Penutupan Mixue (Sprint 1)

**Status: selesai secara teknis, siap persetujuan visual owner.**

Semua seni Mixue masih `approved:false` dan tidak berubah. Dokumen ini tidak menyetujui seni.

Dua hal tidak menjadi syarat penutupan:
- ~~Revisi #160~~ **sudah masuk lewat #163** (builder resmi, 27 PNG kanonis, registry tidak berubah). Hasil visualnya: sedotan tunggal choco-cookies, sedotan tersambung di tutup kubah (choco, mango, taro, lemon-americano), dan residu coffee-smoothie berupa noda kopi. **M1 selesai secara teknis.**
- K2 (outfit). Kelengkapan pose outfit adalah dependency global yang terpisah.

## Matriks penutupan

| Area | Kriteria | Bukti (tes) | Status |
|---|---|---|---|
| Eksterior | masuk lewat kartu travel + pintu, keluar/masuk ulang | `test-mixue` (pintu/travel), `test-r2` (keluar/masuk ulang) | ✅ |
| Interior | geometri A2, kursi depan/belakang, jalur bebas | `test-r2` rute, `test-mixue` collision | ✅ |
| NPC & antrean | kasir, dialog staf, nomor antrean | `test-mixue` (kasir, dialog, order/antrean, baris NPC), `test-pesan` | ✅ (lihat usulan U3) |
| Katalog & pemesanan | 40 produk, detail/harga, keranjang | `test-pesan` | ✅ |
| Pembayaran | bayar virtual, struk, antrean | `test-pesan` | ✅ |
| Inventory | Mixue → tas → pulang, judul tas terbaca | `test-inventory` B1, G0 (kontras ≥ 4.5; diperbaiki dari 1.12) | ✅ |
| Makan & minum | konsumsi bertahap, alat konsumsi | `test-pesan`, `test-mixue-toko` | ✅ |
| Duduk di meja | duduk, letak di meja, ambil lagi | `test-mixue` (duduk/makan), `test-mixue-tutup` U2/U3 | ✅ |
| Kondisi produk | 46 varian, 137 sel, 411 tahap×peran, cone habis | `test-m1` S2/S6 (fixture terisolasi untuk aset hilang) | ✅ |
| Kemasan kosong | kemasan asli produk, bukan gelas netral; M/L tidak saling pinjam | `test-m1` S2/S8, `test-mixue-tutup` U3 | ✅ |
| Buang sampah | tombol Buang desktop/A05 | `test-pesan` | ✅ |
| Dialog Policy R | tanpa baris netral lama, staf berlabel, ekspresi Zila terpetakan | `test-mixue-tutup` U4 | ✅ |
| Audio | SFX buka/keluar/masuk | `test-mixue-tutup` U5 | ✅ (lihat usulan U1) |
| Collision & oklusi | 26 occluder per piksel | `test-r2`, `test-mixue` | ✅ |
| Kamera | area kamera, portrait/landscape | `test-r2`, `test-mixue` | ✅ |
| Performa A05 | ≥ 30 fps A05, ≥ 55 fps desktop | `test-mixue-toko`, `test-a05` | ✅ |
| Save/load & travel | reload saat membawa, isi meja bertahan, loop travel ×3 tanpa bocor DOM | `test-mixue-tutup` U1/U2/U6 | ✅ |

## Masalah nyata yang ditemukan dan diperbaiki
1. Kontras judul "Tas Zila" di luar kamar 1.12:1. Sekarang 11.2:1 lewat satu aturan warna di `inti/inti.css`, tanpa desain ulang.

## Usulan (bukan cacat, tidak masuk scope Sprint 1)
- U1 Ambience audio toko. SFX sudah ada; ambience adalah sistem baru.
- U2 Fasad jalan Mixue. Fasad milik peta kota, bukan toko.
- U3 Seni NPC dan antrean hidup. Produksi NPC dilarang sprint ini; tiga titik NPC tetap tidak aktif.
- U4 Pose duduk/makan per outfit. Ini bergantung pada K2.

## Yang perlu owner
- Persetujuan visual interior, produk dan kemasan. Lihat `docs/m1/COVERAGE.md` dan `docs/mixue/tutup/meja-kosong-kemasan-asli.jpg`.
