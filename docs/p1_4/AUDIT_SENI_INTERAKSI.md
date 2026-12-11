# Audit seni semua interaksi ZsRoom (poin Q)

Tanggal: 2026-12-11. Basis: branch `claude/mixue-integrasi`, PR #105 dan paket `claude/q-aktivitas-lama`.
Diperiksa dari kode (`index.html`, `kamar/*`, `kota/*`, `inti/*`) dan dengan melihat aset di `assets/`.

**Vonis:**
- ✅ **layak**: seni dibuat untuk aktivitas itu, gerak natural atau gambar diam yang wajar.
- ⚠️ **seni cocok, presentasi bermasalah**: misalnya transform pada gambar diam, hanya 1 outfit, atau hanya 2 frame.
- ❌ **dipaksakan atau placeholder**: aset bukan untuk aktivitas itu, atau stand-in dipakai sebagai visual final.

## 1. Tabel interaksi

### Kamar Zila (`room`)

| Interaksi | Visual saat ini | Vonis | Tindakan sekarang (engine) | Batch Codex |
|---|---|---|---|---|
| Lemari: ganti outfit | `lemari-aktivitas-<outfit>-<arah>` dibuat per outfit | ✅ | – | – |
| Cermin | foto outfit (belakang) + pantulan, kilau ✧ | ✅ | – | (K1 opsional: pose bercermin) |
| Tidur / main HP di kasur | `lemari-aktivitas-sleep/scroll-0/1`: 2 frame, **hanya pink** | ⚠️ | tetap, sudah ada di main | K1: varian per outfit dan lebih banyak frame |
| Elus Oyen | `lemari-aktivitas-cat-0/1`: 2 frame, hanya pink | ⚠️ | tetap | K1 |
| Meja rias (12 alat makeup) | ikon alat `makeup-*.webp` dan alur langkah | ✅ (UI alat) | – | K1: close-up wajah per alat (opsional) |
| Meja belajar / laptop / jurnal / album | UI ZILA-PC, foto | ✅ (UI) | – | – |
| Aktivitas "Fokus tugas" | pose duduk `aksi-zila-seated` dan jam | ✅ | – | – |
| Aktivitas "Regangkan badan" | pose `aksi-zila-stretch` **digoyang CSS (rotate)** | ⚠️ | **jadi gambar diam** (paket lama) | K1: animasi frame |
| Aktivitas "Rapikan meja" | **sprite jalan berdiri + emoji 📚 terbang** | ❌ | **sprite dan emoji disembunyikan; kartu teks/progres tetap** | K1: pose dan animasi merapikan buku |
| Aktivitas "Tarik napas" | sprite jalan berdiri + lingkaran pemandu | ❌ (sprite) | sprite disembunyikan; lingkaran (UI) tetap | K1: pose duduk bernapas |
| Aktivitas "Makeup pelan-pelan" (menu) | sprite jalan + ✧ | ❌ | sprite dan simbol disembunyikan | K1 (digabung dengan close-up meja rias) |
| Gestur di peta (melambai, membungkus) | pose pink diam, hanya bila outfit `original` | ✅ (sudah dijaga) | – | K2: per outfit |
| **Tas → minum/makan** | stand-in close-up (frame idle V2 + item digeser) | ❌ | **pemain: bentuk ringkas**; stand-in hanya `?seni=sementara` | **P** (#107) |
| **Tas → buka kado** | stand-in | ❌ | ringkas | **P** |
| **Tas → pakai lipstik** | stand-in | ❌ | ringkas | **P** |
| **Tas → camilan Oyen** | frame lama "mengelus", **bukan memberi makan** | ❌ | ringkas | **P** |
| **Tas → cium bunga** | stand-in | ❌ | ringkas | **P** |
| Barang di meja (letakkan) | ikon item kecil di permukaan | ⚠️ (ikon stand-in vektor) | tetap: benda kecil di dunia, bukan animasi karakter | P: art `meja` 9 item |

### Mixue (Lhokseumawe)

| Interaksi | Visual saat ini | Vonis | Tindakan sekarang (engine) | Batch Codex |
|---|---|---|---|---|
| Katalog / pesan / bayar / ambil | art produk P1.2 dan UI | ✅ (UI; art produk menunggu #101) | – | #101 |
| Membawa baki | baki dan item di tangan, anchor per cel | ✅ | – | – |
| **Duduk dan makan di meja** | popup stand-in P1.3; Zila "berdiri di kursi" | ❌ | **pemain: bentuk ringkas** (satu suapan, baris di sheet meja) | **P** (popup) + **#99** (duduk) |
| Tahap isi produk (sebagian/setengah/hampir) | level-canvas katalog (masking) | ❌ sebagai final | dipakai sebagai ikon level di tas (UI); bukan final | **M1** (#101): state art 46 produk |
| Selfie Mixue lama (`startMixueSelfie`) | sprite + ponsel CSS yang digoyang | ❌ | jalur lama, **tidak aktif** saat toko P1.3 aktif | – |

### D'mentai (`dimsum`)

| Interaksi | Visual saat ini | Vonis | Tindakan | Batch |
|---|---|---|---|---|
| Bungkus pesanan | pose `aksi-zila-pack` + kotak CSS | ⚠️ | kotak CSS disembunyikan, pose diam tetap | **diblokir**: D'mentai belum boleh dimulai |
| Cek kukusan | sprite jalan + emoji 🥟 | ❌ | sprite dan emoji disembunyikan | diblokir |

### Jogja, Sabang, Bromo, Bali/Sanur

| Interaksi | Visual saat ini | Vonis | Tindakan | Batch |
|---|---|---|---|---|
| Foto berpose (rangkul, peluk, cium, lucu) | ilustrasi foto per lokasi | ✅ | – | – |
| **Peluk dulu** (Jogja, Sabang) | **dua sprite jalan digeser dan dimiringkan CSS** | ❌ | **memakai ilustrasi `foto-peluk` lokasi itu, diam, fade-in** | T1 (opsional: animasi peluk) |
| Jajan di spot (Jogja, Sabang) | ilustrasi `spot-snack`, Zila disembunyikan | ✅ | – | – |
| Minum/makan dari menu (Sabang) | pose pantai `aksi-pantai-*` digoyang CSS | ⚠️ | jadi gambar diam | T1 |
| Duduk berdua | pose duduk dan crop duduk Febri (rect tetap) | ✅ | – | T1: per outfit |
| Bromo / Bali cutscene dan foto | ilustrasi per lokasi | ✅ | – | – |

## 2. Yang sudah diterapkan
1. **Gerbang seni universal** (`inti/seni.js`, PR #105):
   - Popup P1.4 hanya tampil dengan frame Codex yang **lolos review**, untuk outfit yang sedang dipakai.
   - Selain itu dipakai bentuk ringkas.
   - Stand-in hanya di `?seni=sementara`.
   - Pemutar frame sudah siap untuk format kontrak:
     - fase dan timing;
     - layer item di anchor tangan;
     - layer jari di atas item;
     - pilihan outfit tanpa substitusi.
   - Diuji: `test-inventory` Q1–Q6.
2. **Paket aktivitas lama** (`claude/q-aktivitas-lama`, PR terpisah):
   - goyang CSS pada pose dimatikan;
   - sprite jalan dan emoji stand-in disembunyikan;
   - peluk memakai ilustrasi peluk lokasi;
   - tanpa seni baru, tanpa mengubah alur.
   - Diuji: `test-aktivitas-lama` 4/4.
3. **Alat review**: `tools/inti/review_seni.py` (gerbang teknis dan contact sheet onion skin) dan `SENI=review node tools/inti/demo-p1_4.cjs` (rekaman di game).

## 3. Batch produksi Codex

| Batch | Isi | Dependensi | Issue |
|---|---|---|---|
| **P** (PoC, outfit `original`) | Popup:<br>• `konsumsi-sedotan`/`jilat`/`sendok`<br>• `buka-kado`<br>• `makeup-lipstik`<br>• `kucing-camilan` (memberi makan, bukan mengelus)<br>• `bunga-cium`<br>State art 3 produk; ikon dan art `meja` 9 item dasar; 2 sampel duduk | – (mulai sekarang) | #107 |
| **Duduk** | Pose duduk per arah kursi: pivot pinggul, titik tangan, garis oklusi | sampel di P | #99 |
| **K2** (outfit lain) | Adegan P untuk 7 outfit lain:<br>• layer `badan` dan `lengan` per outfit<br>• `jari` dan item dipakai bersama | P lolos + gaya disetujui pemilik | baru |
| **M1** (Mixue) | State art 46 produk: cone, sundae, gelas, cup buram (§2.1 kontrak) | P lolos (format state terbukti di 3 produk) | #101 (lanjutan) |
| **K1** (kamar lama) | • Rapikan meja, regangkan badan, tarik napas, fokus: animasi frame<br>• Tidur, main HP, elus Oyen: per outfit dan ≥ 6 frame<br>• Makeup menu dan meja rias: close-up | P lolos | baru |
| **T1** (perjalanan) | Minum/makan di Jogja dan Sabang (outfit lokasi), animasi peluk (opsional), duduk berdua per outfit | P lolos | baru |
| D'mentai | bungkus, kukusan | **diblokir** sampai pemilik membuka D'mentai | – |

Urutan kerja Claude sambil menunggu: ZDuduk (setelah sampel duduk), lalu memasang tiap kiriman lewat manifest. Integrasi dilakukan hanya setelah gerbang teknis dan review visual lolos.
