# Audit interaksi semua peta untuk ZAdegan (P1.4 R2)

Tanggal: 2026-12-12. Basis: #115 (`claude/p1_4-adegan-oyen`), dengan paket Q #109 diperhitungkan. Melengkapi `AUDIT_SENI_INTERAKSI.md`.

Prinsip pemilik:
- aktivitas **baru** langsung memakai ZAdegan;
- popup lama yang bagus **dipertahankan**;
- migrasi dilakukan bertahap bila art dan uji sudah siap;
- popup Oyen tidak diganti demi keseragaman kode.

Status kolom "Keputusan":
- **tetap**: sudah bagus, tidak dimigrasi;
- **migrasi**: dipindah ke ZAdegan setelah art Codex lolos review;
- **baru**: aktivitas baru, langsung ZAdegan.

## 1. Peta yang ada di game

### Kamar Zila (`room`)
| Aktivitas | Sekarang | Keputusan | Kebutuhan art (frame utuh) | Batch |
|---|---|---|---|---|
| Elus / ajak main Oyen | popup Oyen, 2 frame Pink | **tetap** (acuan) | per outfit: 2 frame idle + 3–4 frame elus | K2 |
| Kasih camilan Oyen (tas) | ringkas | migrasi | idle 2 · kasih 6–8 (Oyen menunggu, menerima, mengunyah, senang) | **P-C** |
| Pakai lipstik (tas / meja rias) | ringkas; alur meja rias 12 alat tetap | migrasi | idle 2 · oles 6–8 (angkat, oles dua kali, lihat cermin kecil) | **P-B** |
| Buka kado (tas) | ringkas | migrasi | tahap: tertutup → pita lepas → tutup terbuka → isi (jepit) diangkat; 8–10 frame | **P-C** |
| Cium buket bunga (tas) | ringkas | migrasi | idle 2 · cium 5–6; varian layu nanti | **P-C** |
| Minum / makan dari tas | ZAdegan (sampel minum) | migrasi per kategori | lihat §2 | **P-A** |
| Tidur / main HP (menu tidur) | 2 frame Pink + progres | **tetap** | per outfit | K2 |
| Ganti baju, cermin | ilustrasi per outfit | **tetap** | – | – |
| Regangkan badan | pose diam (#109) | migrasi | 4–6 frame regang | K1 |
| Rapikan meja | kartu teks (#109) | migrasi | 6–8 frame merapikan buku | K1 |
| Tarik napas | lingkaran UI (#109) | migrasi | 2–3 frame napas (bahu naik-turun), lingkaran tetap | K1 |
| Fokus tugas | pose duduk + jam | **tetap** | (opsional K1: 2 frame menulis) | K1 |
| ZILA-PC, album, jurnal | UI | **tetap** | – | – |
| Usulan baru: baca surat dari laci | – | baru | idle 2 · buka amplop 4 · baca 2 | K1 |
| Usulan baru: siram tanaman jendela | – | baru | 4–6 frame | K1 |

### Mixue (Lhokseumawe)
| Aktivitas | Sekarang | Keputusan | Kebutuhan art | Batch |
|---|---|---|---|---|
| Katalog, bayar, ambil, baki | UI + art produk | **tetap** | – | – |
| Minum di meja / dari tas | ZAdegan (sampel BSP) | migrasi | gelas netral, satu paket untuk M/L | **P-A** |
| Makan cone / sundae | ringkas | migrasi | tahap visual | **P-A** |
| Duduk di kursi | Zila berdiri di kursi | migrasi (dunia) | pose duduk universal | **P-D** |
| Sapa Snow King | gestur lambaian | **tetap** | – | – |
| Usulan baru: foto bareng Snow King | – | baru | 1–2 ilustrasi diam + 2 frame pose | M2 |

### D'mentai (`dimsum`) — **ditunda pemilik**, tidak diaudit lebih lanjut

### Jogja, Sabang
| Aktivitas | Sekarang | Keputusan | Kebutuhan art | Batch |
|---|---|---|---|---|
| Foto berpose (rangkul, peluk, cium, lucu) | ilustrasi per lokasi | **tetap** | – | – |
| Peluk dulu | ilustrasi `foto-peluk` diam (#109) | migrasi | 4–6 frame peluk per lokasi (Zila + Febri satu gambar) | T1 |
| Duduk berdua | pose + crop Febri | **tetap** | per outfit nanti | T1 |
| Jajan di spot | ilustrasi `spot-snack` | **tetap** | – | – |
| Minum/makan dari menu (Sabang) | pose pantai diam (#109) | migrasi | pakai paket P-A bila outfit cocok; kalau tidak, varian pantai | T1 |
| Gandengan, ngobrol | UI + sprite | **tetap** | – | – |
| Usulan baru: Jogja beli bakpia / Sabang main air | – | baru | 6 frame masing-masing | T1 |

### Bromo
| Aktivitas | Sekarang | Keputusan | Kebutuhan art | Batch |
|---|---|---|---|---|
| Cutscene jalan, foto sunrise, bangku, minum hangat, pasir | ilustrasi per spot | **tetap** | – | – |
| Usulan baru: minum teh hangat (pegang gelas, uap) | – | baru | 4–6 frame, outfit Bromo | T2 |

### Bali (Sanur, Ubud, Uluwatu — `bali.html`)
| Aktivitas | Sekarang | Keputusan | Kebutuhan art | Batch |
|---|---|---|---|---|
| Spot, layangan Sanur, air Ubud, foto | ilustrasi per spot | **tetap** | – | – |
| Usulan baru: main layangan (tarik benang) | – | baru | 6 frame | T2 |

## 2. Konsumsi (semua peta)
| Kategori | Paket art | Dipakai untuk | Tahap visual |
|---|---|---|---|
| Minum sedotan | `minum-sedotan-gelas` (netral) | semua `tall` dan `shake`, M dan L | tidak ada (kemasan opak → indikator sisa) |
| Jilat es krim | `makan-jilat-cone` | `cone` | penuh · sebagian · hampir · habis (cone ikut termakan) |
| Sendok | `makan-sendok-sundae` | `sundae` | penuh · sebagian · hampir · habis (cup kosong) |
| Gigit | `makan-gigit` | camilan, roti (Indomaret nanti) | opsional |

- Sampai paket netral lolos, sampel R2 hanya dipakai untuk Brown Sugar Pearl (M dan L).
- Produk lain memakai bentuk ringkas.
- Setelah paket netral lolos, semua produk pindah lewat satu baris konfigurasi (`inti/data/adegan.js`).

## 3. Peta yang belum ada (rencana)

Belum ada di kode. Saat peta dibuat, aktivitasnya langsung memakai ZAdegan dan paket art yang sudah ada.

| Peta | Aktivitas yang memakai paket yang sudah ada | Aktivitas baru yang diusulkan |
|---|---|---|
| Rumah | minum, makan (P-A), kasih camilan Oyen (P-C) | masak sederhana (aduk panci 6 f), cuci piring (4 f), nonton TV di sofa (2 f idle) |
| Indomaret | gigit camilan (P-A gigit), minum botol (paket baru `minum-botol`) | pilih barang di rak (4 f), bayar di kasir (UI) |
| Mall | minum (P-A), makeup coba tester (P-B) | coba baju di kamar pas (ilustrasi per outfit), foto booth (2–3 ilustrasi) |
| Kampus | duduk universal (P-D), menulis (K1 fokus) | baca buku di perpustakaan (2 f idle + balik halaman 3 f), presentasi (4 f) |
