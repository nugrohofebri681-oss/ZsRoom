# P1.4 — Inventory Universal & Sistem Interaksi: audit, arsitektur, roadmap

Status: **Draft**, branch `claude/p1_4-inventory` (dari `claude/mixue-integrasi` / PR #104). Tidak untuk merge ke `main`.
Semua art baru masih **art sementara**. `approved:false` tidak diubah. D'Mentai belum disentuh.

Dokumen ini menjawab poin P (deliverable) 1, 2, 3, 5, 6, 11 dan 13. Kontrak untuk Codex ada di
[`CODEX_KONTRAK_P1_4.md`](CODEX_KONTRAK_P1_4.md). Hasil uji ada di [`HASIL_UJI_P1_4.md`](HASIL_UJI_P1_4.md).

---

## 1. Audit arsitektur (sebelum P1.4)

### 1.1 Penyimpanan / save
| Kunci localStorage | Pemilik | Isi |
|---|---|---|
| `zsroom-kamar-v1` | `room.js` (`ZR.state`) | mood, energi, target harian, jurnal, lampu |
| `zila-lemari-v1` | `kamar/lemari.js` | outfit aktif |
| `zila-makeup-v1` | `kamar/makeup.js` | look makeup (`done`, warna) |
| `zila-album-v1` | `kamar/album.js` | foto album (sudah punya pola migrasi idempoten) |
| `zila-dimsum-v1`, `zila-jogja-v1`, `zila-sabang-v1`, `zila-febri-together-v1`, `zila-dialogue-edition` | index.html | progres lokasi lain |

Temuan:
- **Tidak ada save pusat.** Tiap fitur punya kuncinya sendiri dan tidak ada nomor versi (kecuali album).
- **State Mixue P1.3 hanya di memori.** Ini mencakup isi baki, isi meja, produk yang sedang dimakan, dan pesanan.
  - Saat keluar toko, `leave()` mengosongkan baki dan meja (`T.meja.reset()`).
  - Pintu menolak keluar sambil membawa produk ("enakan dimakan di sini").
  - Akibatnya, pada save lama tidak ada produk yang tersimpan. Migrasi tidak bisa kehilangan apa pun, tetapi juga tidak ada yang bisa dipindahkan (§5).

### 1.2 Peta dan perpindahan
- `currentMap` bernilai `room`, `mixue`, `dimsum`, `jogja` atau `sabang`.
- Perpindahan lewat `openTravelMenu` → `chooseTravel` → `runMotorTransition`.
- Lokasi Lhokseumawe memakai kit `kota/zlok.js` (`ZLok.define`: actors, occ, spots, enter/leave, busy).
- Kamar punya render sendiri (`room.js` membungkus `render`; `drawPlayer` dibungkus oleh lemari, ZV2, F1).
- Tidak ada daftar aktor untuk kamar.

### 1.3 Popup yang ada
| Sistem | File | Catatan |
|---|---|---|
| `ZUI.sheet` / `ZUI.moment` | `kamar/ui.js` | Kartu aktivitas. `onClose` dipanggil saat `vEnd`. |
| `ZScene` | `kamar/zscene.js` | Popup bergambar dengan hotspot, layer dan manifest art Codex. Statis: gambar dan kelas CSS, tanpa timeline. |
| Lemari / cermin / kucing | `kamar/lemari.js` | Panel `#lBubble`. Kucing: 2 frame (`lemari-aktivitas-cat-0/1`). |
| Makeup | `kamar/makeup.js` | 12 alat, titik wajah per outfit, look disimpan. |
| Konsumsi Mixue (P1.3) | `kota/toko/konsumsi.js` | Modal kanvas, khusus toko, tingkat isi berupa *white-wash*. |
| Dialog RPG | `kamar/zdialog.js` | Bar bawah. **Tidak diubah.** |

Semua popup memakai kunci global `vBegin` / `vEnd` / `vBusy`. Listener di `index.html:1796` menelan Esc/E/Spasi/panah saat `V.busy`. Popup baru mengikuti pola yang sama.

### 1.4 Audio
Hanya ada WebAudio ad hoc: `lMeow` (kucing) dan suara *together* di Sabang. Tidak ada modul, tidak ada pengatur volume.

### 1.5 Duduk
- `ZV2.SEATS` (`desk`, `bed`) memakai frame berdiri yang dipotong (`clip`) ditambah poligon oklusi dari art kamar.
- Hanya berfungsi saat `currentMap === 'room'`.
- Di Mixue (P1.3), Zila hanya digeser ke titik kursi sambil tetap berdiri. Menurut pemilik, ini **belum layak final** (#99).

### 1.6 Modul P1.3 yang dipakai ulang
- Tetap dipakai: `ZToko.Aset` (art per produk/ukuran/peran), `ZToko.Katalog` (katalog/keranjang/bayar/antrean) dan `ZToko.Bawa` (genggaman tangan terukur per cel).
- Diadaptasi: `ZToko.Meja` dan `ZToko.Konsumsi` (lihat §2.4).

---

## 2. Arsitektur P1.4

Folder baru **`inti/`** berisi modul bersama yang tidak terikat ke satu toko atau peta. Modul-modulnya terpisah sesuai poin B:

| Modul | Global | Tanggung jawab |
|---|---|---|
| `inti/item.js` | `ZItem` | Registry: kategori (konfigurasi), tipe item, keluarga tipe lazy (`mixue.<id>`), nama/deskripsi per state, tahap konsumsi, gambar (ikon/detail/dunia), bbox. |
| `inti/tas.js` | `ZTas` | Inventory global: instance + state, stack hanya bila state identik, lokasi item, simpan/muat berversi, migrasi, cek integritas. |
| `inti/tempat.js` | `ZTempat` | Permukaan penempatan per peta: slot, batas, jenis (`meja`/`rias`/`rak`), jangkauan, gambar di dunia (y-sort). |
| `inti/aksi.js` | `ZAksi` | *Context resolver* (peta, permukaan terdekat, objek terdekat, duduk) + *interaction controller* (minum/makan/letakkan/ambil/simpan/buang + verba tambahan). |
| `inti/popup.js` | `ZPopup` | Mesin popup animasi: panggung kanvas, timeline dengan cue, partikel, kunci input, batal aman. |
| `inti/konsumsi.js` | `ZKonsumsi` | Adegan makan/minum per alat (sedotan/jilat/sendok/gigit) di atas `ZPopup`. |
| `inti/dekat.js` | `ZDekat` | Zila jarak dekat untuk popup (outfit aktif) + pemuat art popup dari Codex (`assets/popup/manifest.json`). |
| `inti/suara.js` | `ZSuara` | SFX modular (sintesis sementara / file rekaman), volume + bisu tersimpan, batas suara. |
| `inti/tas-ui.js` + `inti/inti.css` | `ZTasUI` | Layar inventory. |
| `inti/data/item-dasar.js` | — | Item dasar PoC + item awal. |
| `inti/kamar.js` | `ZKamarInti` | Integrasi kamar: 3 permukaan, gambar item di kamar, verba PoC (buka kado, lipstik, camilan Oyen, cium bunga). |

Urutan muat di `index.html`:
1. `inti/item` → `tas` → `suara` → `tempat` → `dekat` → `popup` → `konsumsi` → `aksi` → `data/item-dasar`, dimuat **sebelum** `kota/zlok.js`.
2. Lalu modul toko dan Mixue.
3. Terakhir `inti/kamar.js` dan `inti/tas-ui.js`.

### 2.1 Kontrak item (tipe)
```js
ZItem.daftar('bunga.buket-mawar', {
  name, desc, cat: 'bunga',            // kategori dari ZItem.KATEGORI (14 kategori, bisa ditambah)
  art: { src, h } | { draw(g, inst, x, y, size, role, {level}), bbox(inst) },
  stack: true,                         // gabung bila semua state sama
  cerita: false,                       // barang cerita: tidak ada aksi "buang"
  konsumsi: { tool, steps, empty: 'cup'|'habis', act: 'drink'|'eat' },
  tempat: ['meja', 'rias', 'rak'],     // jenis permukaan yang boleh
  aksi: ['cium', 'buka', 'pakai', 'berikan'],   // verba tambahan (didaftarkan modul lewat ZAksi.tambah)
  price, data,                         // data = milik modul pemilik (mis. produk katalog)
})
```
Kategori: makanan, minuman, makeup, skincare, hadiah, bunga, pribadi, buku & alat tulis, belanjaan, koleksi, foto & kenangan, barang cerita, alat, kemasan kosong.

**Tidak ada** berat, daya tahan, bar lapar atau kapasitas tas (sesuai poin A, butuh persetujuan pemilik).

### 2.2 Instance (yang dimiliki Zila)
```js
{ uid, type, qty, size, toppings, level, cond, at, src, own, price, meta, t }
```
- `at` adalah satu-satunya sumber lokasi:
  - `tas`: di tas;
  - `tangan`: dibawa terlihat secara kontekstual, mis. baki Mixue;
  - `pakai`: sedang di popup;
  - `tempat {map, s, o}`: di permukaan.
- Karena hanya ada satu lokasi, item **tidak bisa berada di dua tempat** dan tidak bisa hilang diam-diam.
- `level` 0..1 untuk konsumsi.
- `cond` untuk kondisi bebas, mis. `terbungkus` → `dibuka`, `segar` → `layu`.
- Produk dengan state berbeda tidak digabung, mis. 100% vs 40%, M vs L, beda topping, beda kondisi, beda asal tes.
- `ambilSatu()` memisahkan satu unit dari stack, `simpan()` menggabungkannya kembali.

### 2.3 Penyimpanan
- Kunci: `zsroom-tas-v1 = { v: 1, n, seeded, items }`.
- Dimuat saat pertama dipakai, setelah semua skrip mendaftarkan tipenya.
- Ditulis dengan *debounce* 250 ms dan langsung saat `pagehide`.
- Item `tangan`/`pakai` saat halaman ditutup akan berada di **tas** pada muat berikutnya.
- Rantai migrasi `MIGRASI[k] → k+1`:
  - v0 berarti belum ada inventory (semua save sebelum P1.4);
  - v1 berisi item awal satu kali (`seeded`).
- JSON rusak disimpan ke `zsroom-tas-v1-rusak-<waktu>`. Versi lebih baru disimpan ke `-baru-<waktu>`. **Tidak pernah ditimpa diam-diam.**
- `ZTas.cek()` melaporkan uid ganda, tipe tak dikenal, qty atau level di luar batas.
- Kunci save lain (lemari, makeup, kamar, album) **tidak disentuh**.

### 2.4 Mixue di atas inventory global (tanpa inventory per toko)
- Tipe item `mixue.<id>` didaftarkan oleh `kota/mixue-toko.js` lewat `ZItem.jenis`, mencakup 40 produk dan varian L.
  - Ikon/detail memakai art katalog 512 px.
  - Dunia memakai art meja 64 px.
  - `bbox` diambil dari tabel aset.
- **Pesanan yang belum diambil** (`st.pending`) belum menjadi milik Zila. Saat diambil di konter, pesanan menjadi instance `tangan` dengan `src: { map:'mixue', ticket }`.
- `st.tray` adalah *view* dari `ZTas.pegang()`. Baki dan genggaman P1.3 (`ZToko.Bawa`) tetap dipakai sebagai **visual kontekstual**.
- `ZToko.Meja` kini adaptor tipis ke `ZTempat`, dengan meja `mixue:meja2` / `mixue:meja4`. Produk di meja tetap ada saat keluar toko atau memuat ulang.
- `ZToko.Konsumsi` kini adaptor ke `ZKonsumsi` (popup universal) dengan API P1.3 yang sama (`open/step/put/close/busy/isOpen/item`).
- Pintu dengan produk di tangan → **"Dibawa pulang aja deh, masuk tas dulu."** Produk masuk tas, lalu menu perjalanan terbuka.
- Pintu dengan kemasan kosong → tetap diminta buang dulu, seperti P1.3.
- `leave()` tidak lagi menghapus apa pun. Item `tangan`/`pakai`/`lepas` masuk ke tas, dan yang di meja tetap di meja.

---

## 3. Desain UI inventory (poin A)
- **Tombol tas**: 46×46, cream + ikon tas rose, lencana jumlah.
  - Ditempatkan di samping tombol *Aktivitas* yang sudah dikenal pemain, baik di desktop, potret A05 maupun lanskap A05.
  - Disembunyikan saat dialog, panel lain, atau transisi motor aktif.
  - Pintasan keyboard: `I`.
- **Panel** tengah dengan tema cream ZsRoom (token sama dengan `cream.css` / `zscene.css`):
  - **chip kategori** (hanya kategori yang dimiliki, ditambah *Semua*);
  - **grid** art asli dengan qty `×n`, cincin sisa isi, dan label *dibawa*;
  - **detail**: art besar, nama sesuai state ("Gelas kosong …"), chip kategori/ukuran/topping/sisa/kondisi/lokasi/"barang cerita", deskripsi, asal (*Dari Mixue · A-07*);
  - **aksi kontekstual** dari `ZAksi`;
  - **"Di dekat Zila"**: isi permukaan terdekat untuk *Ambil kembali*;
  - *empty state*.
- *Buang* minta konfirmasi dua kali. Barang cerita tidak bisa dibuang.
- Potret: grid di atas, detail di bawah (maks 46 dvh). Lanskap pendek: dua kolom.
- Target sentuh minimal 36 px (aksi 46 px).

---

## 4. Standar popup interaksi (poin C)
Mesin: `ZPopup.buka({ id, ukuran, kicker, title, expr, adegan:{w,h,gambar}, aksi, line, tag, onClose })`.
- **Posisi**: tengah, terpisah dari bar dialog RPG di bawah. Ukuran: `kecil` (≤420 px), `besar` (≤640), `sinema` (≤960). Lanskap pendek: panggung di kiri, aksi di kanan.
- **Panggung**: kanvas yang digambar tiap frame, *hanya selama popup terbuka*. DPR ≤ 2.
  - Layer: latar → Zila jarak dekat (`ZDekat`) → item → alat (sendok, dll.) → partikel halus (hati, kilau, tetes, remah; maks 40).
- **Timeline**: `api.main({ ms, cues:[{at, sfx, line, expr, fn}] })`.
  - **State item hanya berubah di satu cue** (mis. saat menelan).
  - Batal sebelum cue berarti tidak ada perubahan. Batal sesudah cue berarti tepat satu langkah tercatat (sudah diuji).
- **Kunci**: `vBegin/vEnd`. Zila tidak bergerak dan kamera diam (peta tidak digambar ulang dengan posisi baru). Tombol dinonaktifkan selama timeline. Esc/✕ = batal aman, item kembali ke tas atau ke permukaan.
- **Sesudah popup**: tidak ada teleport, ganti outfit, item hilang, atau UI ganda. Loop render berhenti (diuji 30× buka/tutup).
- **Durasi**: satu langkah 1,5–2,6 s. `prefers-reduced-motion` memendekkan ke 35%.
- **Art final** (dari Codex) per adegan dan per outfit lewat `assets/popup/manifest.json`. Selama kosong, stand-in diberi label "ART SEMENTARA".

---

## 5. Save/load: kasus migrasi (poin L)
| Kasus pada save lama | Hasil P1.4 |
|---|---|
| Tidak ada inventory sama sekali | v0 → v1: inventory dibuat dengan item awal, save lain utuh (uji A3). |
| Produk di tangan / di baki / di meja / belum diambil / setengah dimakan / kemasan kosong pada save lama | Tidak mungkin ada: P1.3 tidak menyimpan state toko (§1.1), jadi tidak ada data yang hilang. Sejak P1.4, semua kasus ini disimpan sebagai instance. |
| Produk di tangan atau di popup saat halaman ditutup (P1.4) | Pada muat berikutnya ada di tas, tidak ganda (uji B2, F2). |
| Produk di meja (Mixue atau kamar) | Tetap di meja yang sama dengan uid dan level yang sama (uji E1). |
| Pesanan dibayar tapi belum diambil | Belum milik Zila dan tidak disimpan. Pintu menahan keluar sebelum diambil (perilaku P1.3). |
| Setengah dimakan | `level` disimpan per instance, mis. 40% Brown Sugar L (uji B2). |
| Kemasan kosong | Instance `level 0`, kategori *Kemasan kosong*. Bisa disimpan, ditaruh atau dibuang. Cone yang habis tidak meninggalkan apa pun. |
| JSON rusak / versi lebih baru | Disimpan ke samping, tidak ditimpa diam-diam (uji A4). |

---

## 6. Roadmap
| Paket | Isi | Status |
|---|---|---|
| **P1.4A** | registry, instance, store berversi + migrasi, penempatan, UI inventory | **selesai (PoC)** di branch ini |
| **P1.4B** | context resolver, controller, ZSuara, Mixue diadaptasi | **selesai (PoC)** |
| **P1.4C** | mesin popup + adegan konsumsi + 4 adegan PoC, stand-in | **mesin selesai**, art menunggu Codex |
| **P1.4D** | konsumsi Mixue: art state (penuh → kosong) per produk, animasi per kategori | menunggu art Codex, batch setelah sampel disetujui |
| **P1.4E** | duduk universal (#99): anchor/arah/ukuran/oklusi per kursi + pose duduk | butuh pose Codex; anchor bisa dikerjakan setelah sampel pose |
| **P1.4F** | audit kamar: meja rias, komputer, kasur, kucing, lemari, kenangan | usulan di §7, belum diimplementasi (sesuai instruksi) |
| **P1.4G** | review visual, produksi art lanjutan | setelah pemilik melihat PoC |
| **P1.5** | finalisasi Mixue + audit global | — |

Perubahan urutan: **B dikerjakan bersamaan dengan A**, karena inventory tanpa resolver aksi dan tanpa adaptasi Mixue tidak bisa dibuktikan lintas peta. **C (mesin)** dikerjakan sebelum art D, karena kontrak art Codex bergantung pada format adegan dan manifest popup.

Regresi lama (poin N) ada di branch terpisah dan tidak dicampur dengan pekerjaan ini. Lihat `HASIL_UJI_P1_4.md`.

## 7. Usulan aktivitas kamar (P1.4F, belum diimplementasi)
Semua aktivitas di bawah memakai `ZPopup` + `ZDekat` dan permukaan `ZTempat`.
- **Meja rias**: memilih item makeup dari tas (lipstik/bedak/skincare sudah jadi item). Popup per alat memakai titik wajah per outfit yang sudah ada di `makeup.js`, lalu cermin.
- **Komputer/meja**:
  - menyalakan laptop (ZILA-PC sudah ada);
  - mengetik (SFX `ketik`);
  - membaca/menulis di buku catatan (item `buku.catatan`);
  - belajar dengan timer fokus yang sudah ada.
- **Kasur**: rebahan → tidur → bangun (ZBed sudah ada), merapikan selimut (layer ZScene `blanket` sudah ada).
- **Oyen**: elus, kasih makan (PoC), main (item mainan kucing), respons (dengkur/meong/ekor). Butuh 6–8 frame Oyen dari Codex.
- **Lemari**: tidak diubah. Aksesori (jepit pita dari kado) bisa menjadi item *pakai* setelah pose rambut tersedia.
- **Kenangan**: membuka kado (PoC), melihat foto polaroid (`lihat`), menaruh buket di meja (PoC), rak koleksi.
- **Usulan tambahan**:
  - menyiram tanaman di meja teh;
  - menyalakan atau meniup lilin (layer ZScene `candle` sudah ada);
  - menaruh gelas kosong di meja lalu dibuang saat keluar kamar (perlu tempat sampah di kamar: aset kecil).

## 8. Aset yang masih dibutuhkan (poin P.11)
Lihat `CODEX_KONTRAK_P1_4.md` §5 untuk daftar lengkap. Ringkasnya, untuk batch PoC dengan **satu outfit, Pink kesayangan (`original`)**:
1. close-up minum sedotan;
2. close-up es krim cone;
3. close-up sundae + sendok;
4. close-up buka kado;
5. close-up lipstik;
6. Oyen makan camilan;
7. art state 4 tahap untuk 3 produk sampel (Brown Sugar Pearl L, King Cone, Oreo Sundae);
8. ikon art final 9 item dasar;
9. pose duduk sampel (1 kursi Mixue, 1 kursi meja belajar).

## 9. Risiko & ketergantungan (poin P.13)
- **Art popup per outfit**: 8 outfit × N adegan berpotensi menjadi banyak aset.
  - Mitigasi: adegan dibuat sebagai **layer tubuh/kepala + tangan + item** (`CODEX_KONTRAK_P1_4.md` §3.3). Badan per outfit, sedangkan tangan dan item dipakai bersama. Batch pertama hanya satu outfit.
  - Selama art belum ada, stand-in memakai sprite Zila sendiri tanpa perubahan, sehingga identitasnya aman, tetapi kualitasnya belum premium.
- **Stand-in tanpa tangan**: item tampak "melayang" di depan tubuh. Tanda ART SEMENTARA ditampilkan. Ini tidak layak final dan menjadi alasan utama permintaan art.
- **Tingkat isi white-wash** (P1.3) masih dipakai untuk produk tanpa art state. Sesuai poin D, ini **bukan solusi final**. Loader sudah siap untuk art state per tahap.
- **Listener kunci lama** (`index.html:1796`) menelan E/Spasi saat panel terbuka. Pintasan keyboard popup memakai fokus tombol (Spasi/Enter). E tidak menekan aksi utama di popup.
- **Item di meja Mixue tetap ada** setelah keluar. Saat ini pintu menahan keluar bila masih ada pesanan di meja (P1.3), jadi kasus ini jarang terjadi. Perilaku "meja dibersihkan staf" bisa diputuskan pemilik.
- **Kapasitas**: tidak ada batas tas (cozy). Batas baki P1.3 (6 item per pesanan, 6 per meja, 4 per permukaan kamar) tetap ada.
- **PR induk** #104 masih Draft. Branch ini berbasis #104, jadi bila #104 berubah, rebase diperlukan.
