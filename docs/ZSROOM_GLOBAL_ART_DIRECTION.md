# ZsRoom — Arah Art Global

> **Status:** draf untuk pemilik.
>
> Pemilik mengizinkan menggambar ulang semua art map: Kamar, Mixue, D'mentai, Jogja,
> Sabang, Bromo, Bali, bangunan, interior, furnitur, NPC, objek, dan elemen visual. Izin
> ini **bukan** perintah redraw massal. Dokumen ini menetapkan standar dan urutan. Satu
> map dikerjakan per tahap, **setelah sistem karakter (Art Bible v2) stabil**, dan setiap
> map punya review sendiri.
>
> **Tambahan pemilik (PR #59, 2026-12-03):** kamar adalah patokan **kamera dan
> perspektif** untuk semua map. Map yang disukai dipertahankan; hanya perspektif, skala,
> framing, atau aset yang tidak cocok yang dikoreksi. Bali adalah prioritas utama. Lihat
> §2.
>
> Bukti inspeksi (2026-12-03, branch ini):
>
> - `docs/art-direction/latar-semua-map.webp`: semua latar mentah;
> - `docs/art-direction/peta-sekarang.webp`: tampilan in-game desktop dengan HUD.

## 1. Patokan: gaya kamar

Kamar (`assets/kamar/latar-kamar-bersih.webp`) adalah acuan kualitas untuk semua map:

- **Piksel HD yang dilukis.** Kluster 2–3 px pada latar 1536×1024. Tidak ada grid kaku dan
  tidak ada blur.
- **Cahaya bercerita.** Lampu tidur, lampu tumblr, dan jendela malam. Setiap sumber cahaya
  punya pantulan hangat di lantai/dinding.
- **Palet terbatas dan hangat:**
  - plum dinding;
  - rose kain;
  - kayu cokelat;
  - emas lampu;
  - aksen hijau tanaman.
- **Kepadatan detail sedang.** Objek interaktif (meja, kasur, lemari, cermin) paling
  detail. Lantai tenang supaya karakter terbaca.
- **Bayangan kontak** di bawah setiap furnitur, 1 tingkat lebih gelap dari lantai, tanpa
  hitam.

Map lain tidak harus "pink seperti kamar". Yang dipindahkan adalah **cara melukis**:
kluster, cahaya, bayangan kontak, dan hirarki detail. Palet mengikuti lokasi (§3).

## 2. World Camera & Perspective Contract

Tambahan pemilik (komentar PR #59, 2026-12-03):

- **kamar adalah patokan kamera/proyeksi**, bukan hanya patokan gaya;
- map yang disukai **tidak** digambar ulang otomatis;
- **Bali** adalah outlier utama.

Semua angka di bagian ini diukur dari kode dan aset di branch ini. Tidak ada sudut pitch
atau titik hilang yang dikarang. Bukti:

- `docs/art-direction/skala-karakter-per-map.webp`: Zila pada tinggi kode di atas setiap
  latar, dinormalisasi ke 1536×1024, dengan pita jalan dari kode;
- `docs/art-direction/bali-usulan-{sanur,ubud,uluwatu}.webp`: usulan Bali;
- `docs/art-direction/peta-sekarang.webp` dan `latar-semua-map.webp`: tampilan sekarang.

### 2.1 Pengukuran (kondisi sekarang)

| Map | Mesin | Latar → kanvas | Tinggi Zila di kode | Zila / tinggi latar | Pita jalan (y kaki, ruang 1024) | Pita jalan / tinggi | Sumber angka |
|---|---|---|---|---|---|---|---|
| Kamar | `index.html` kanvas 1536×1024 | 1:1 | 95 | **9,3 %** | 199–846 | 63 % | `blocked()` baris 294 |
| Mixue | sama | 1:1 | 95 | 9,3 % | 494–945 | 44 % | `mixueBlocked()` |
| D'mentai | sama | 1:1 | 95 | 9,3 % | 351–907 | 54 % | `blocked` dimsum, baris 1076 |
| Jogja | sama | 1:1 | 95 (Febri 95) | 9,3 % | 367–995 | 61 % | `jBlocked()` |
| Sabang | sama | 1:1 | 95 (Febri 95) | 9,3 % | 470–995 | 51 % | `sBlocked()` |
| Bromo | sama | 1:1 | 95 (Febri **100**) | 9,3 % | 400–990 | 58 % | `bBlocked()`, `bDrawActor` |
| **Bali (3 lokasi)** | **`bali.html` terpisah**, kanvas 960×640 dalam halaman ber-header/footer | latar 1440×960 diperkecil ke 960×640 | **79** (Febri 83) dalam ruang 640 | **12,3 %** | 648–968 (405–605 dalam ruang 640) | **31 %** | `sprite()`, `onpointerdown` di `bali.html` |

**Ukuran tampil nyata** (diukur di browser, Playwright, layar penuh tanpa zoom):

| Layar | Kamar: kanvas → Zila | Bali: kanvas → Zila |
|---|---|---|
| 1280×720 | 1080×720 → **66,8 px** | 903×602 → **74,3 px** |
| 800×360 | 540×360 terlihat → **33,4 px** | 363×242 (header/footer memakan layar) → **29,9 px** |
| 390×844 | 390×608, seluruh kamar terlihat → **24,1 px** | 1057×705, panning mengikuti Zila → **87,0 px** |

**Kesimpulan terukur:**

1. **Skala.** Enam map memakai satu skala: 95 unit di latar 1024. Bali menggambar
   karakter **33 % lebih besar** terhadap latarnya (12,3 % vs 9,3 %).
2. **Bidang jalan.** Map lain memberi 44–63 % tinggi layar untuk bidang jalan. Bali hanya
   **31 %**, di sepertiga bawah. Dua pertiga atas adalah pemandangan.
3. **Tampilan HP.** Di HP portrait, Zila di Bali **3,6× lebih besar** daripada di kamar
   (87 vs 24 px), karena kamar ditampilkan utuh sedangkan Bali dipan. Di landscape, Bali
   paling kecil karena header dan footer halamannya. Pindah map terasa seperti pindah
   game.
4. **Febri tidak konsisten:** 95 (Jogja/Sabang), 100 (Bromo), 83/79 × 95 ≈ 100 relatif
   ke Zila (Bali). Keputusan pemilik: 99.

**Pengamatan visual** (dari gambar; bukan angka):

- Latar kamar, Mixue, dan D'mentai dilihat dari atas. Permukaan atas meja, kasur, dan
  karpet terlihat penuh, dan dinding belakang tampil sebagai pita di atas.
- Jogja, Sabang, dan Bromo memakai keluarga yang sama: bidang tanah yang dilihat dari
  atas, dengan pita "dinding belakang" berupa fasad toko (Jogja), laut (Sabang), atau
  kaldera (Bromo). Permukaan atas bangku, gerobak, dan jeep terlihat.
- Bali dilukis sebagai **lukisan pemandangan setinggi mata**:
  - horizon dan langit besar;
  - warung dan perahu terlihat dari depan;
  - tanah hanya sabuk sempit di bawah.

  Ini **perspektif yang ter-bake di gambar**. Zoom/crop kamera tidak bisa memutarnya.

### 2.2 Kontrak (berlaku untuk semua map, termasuk map baru)

| Aspek | Aturan | Status |
|---|---|---|
| **Keluarga proyeksi** | *Top-down 3/4 seperti kamar*: bidang jalan dilihat dari atas, permukaan atas objek terlihat, vertikal bangunan tetap vertikal (tidak miring ke titik hilang). Interior memakai dinding belakang; luar ruang memakai **pita latar belakang** (fasad, laut, gunung) sebagai pengganti dinding | [P] untuk direview pemilik |
| **Ruang dunia** | latar **1536×1024**, 1 unit = 1 px latar | dipakai 6 map sekarang |
| **Skala karakter** | Zila **95 u**, Febri **99 u** di semua map, tanpa faktor per map; satu konstanta `CHAR_UNITS` | [putus] |
| **Kalibrasi** | karakter ±9,3 % tinggi latar (95/1024) | turunan |
| **Pivot / jangkar** | telapak (Art Bible §3, pivot (112,264) di kanvas 224×272) duduk tepat di y kaki dunia; bayangan kaki dari kode di titik yang sama | [putus] |
| **Bidang jalan** | ≥ **45 %** tinggi latar (sekarang 44–63 % di 6 map); pita latar belakang ≤ **40 %** | [P], ukuran dari 6 map yang ada |
| **Skala kedalaman** | interior: tidak ada. Luar ruang: boleh maksimal ±5 % antara tepi atas dan bawah bidang jalan; default **0** (6 map sekarang tidak memakai) | [P] |
| **Urutan gambar (occlusion)** | latar → objek y-sort + NPC + karakter (berdasarkan y kaki) → lapisan depan → cahaya → UI. Objek tinggi (lampu jalan, pohon, tiang) punya **garis y-sort** di data | [putus] |
| **Vertikal arsitektur** | tegak lurus tepi layar; tidak ada miring perspektif kecuali benda memang miring | [P] |
| **Ukuran objek** | tabel §2.4 | [P] |
| **Penempatan objek** | objek interaktif di dalam/menempel bidang jalan dengan titik interaksi ≥ 40 u dari tepi pita | [P] |
| **Horizon** | hanya di pita latar belakang. Garis horizon tidak boleh jatuh di tengah bidang jalan | [P] |
| **Kamera responsif** | satu fungsi kamera untuk semua map (§2.3) | [P] |

### 2.3 Kamera responsif (satu aturan, semua map)

Target: **Zila tampil dengan tinggi yang sama** di semua map pada layar yang sama.

| Layar | Aturan | Zila tampil (target) |
|---|---|---|
| Desktop ≥ 1024 lebar | latar 1536×1024 *contain* | ±67 px di 1280×720 (sama dengan kamar sekarang) |
| Landscape HP (tinggi ≤ 500) | *contain* menurut tinggi; HUD menimpa, tidak mendorong kanvas | ±33 px di 800×360 |
| Portrait HP | zoom tetap **1,8×** dari *contain* lebar, kamera mengikuti Zila (lerp), dibatasi tepi latar | ±43 px di 390×844 |

- Angka 1,8× masih [P]. Uji: kamar dan Jogja di 390×844 harus bisa dimainkan tanpa
  objek interaktif keluar layar terlalu lama.
- Kamar sekarang menampilkan seluruh kamar di portrait (24 px). Itu kecil, tetapi
  mengubahnya **bukan** bagian sprint ini. Dicatat sebagai pekerjaan kamera berikutnya.
- Bali harus berpindah ke kanvas utama atau meniru aturan ini persis. Halaman berheader
  sendiri dengan kanvas 960×640 dihapus pada fase B Bali.

### 2.4 Ukuran objek [P]

Unit dunia sama dengan karakter.

| Objek | Tinggi | Cek |
|---|---|---|
| Pintu | 125–135 | ±1,35× Zila |
| Meja / kasir / counter | 45–55 | setinggi pinggang Zila (Bible §4: pinggang di 41 % dari bawah ≈ 39 u, + permukaan atas terlihat) |
| Kursi (dudukan) | 26–30 | |
| Bangku taman | 30–35 (sandaran 50) | |
| Lampu jalan | 220–260 | |
| Kios / warung | 140–170 (atap) | |
| Jeep | 110–125 | |
| Tanaman pot | 40–90 | |

**Cara cek:** tempel overlay lineup Zila/Febri (95/99 u) di 3 titik bidang jalan, seperti
`skala-karakter-per-map.webp`.

### 2.5 Matriks per map

Kategori: **pertahankan** / **kamera saja** / **koreksi aset terarah** / **bangun ulang
art**. Semua keputusan menunggu review pemilik dengan screenshot sebelum/sesudah. Tidak ada
yang diklaim setara sebelum direview.

| Map | Keputusan usulan | Alasan (terukur / terlihat) | Yang dikerjakan |
|---|---|---|---|
| **Kamar** | **pertahankan** (patokan) | definisi kontrak | kamera portrait HP (§2.3) nanti; lapisan depan kecil |
| **Jogja** | **pertahankan + kamera saja** | skala 9,3 %, bidang jalan 61 %, keluarga proyeksi sama | Febri 95→99; lapisan depan (tiang, pot depan); HUD ZUI |
| **Sabang** | **pertahankan + kamera saja** | skala sama, bidang jalan 51 % | Febri 95→99; lapisan depan (palem, dermaga); HUD ZUI |
| **Bromo** | **pertahankan + koreksi aset terarah** | skala sama, bidang jalan 58 % | Febri 100→99; pagar depan jadi lapisan depan; bust VN diganti portrait Bible §13 |
| **D'mentai** | **koreksi aset terarah** | proyeksi sama; cahaya datar, ruang makan kosong | cahaya, bayangan kontak, isi ruang makan; HUD ZUI. Gambar ulang hanya kalau pemilik minta |
| **Mixue** | **koreksi aset terarah → mungkin bangun ulang** | proyeksi sama; NPC ter-bake; bidang jalan 44 % (paling sempit di keluarga ini) | NPC dikeluarkan dari latar; cahaya; keputusan redraw setelah crop uji |
| **Bali Sanur / Ubud / Uluwatu** | **bangun ulang art terarah (remodel)** | skala 12,3 % (+33 %), bidang jalan 31 %, perspektif setinggi mata ter-bake, mesin/halaman terpisah | lihat §2.6 |

Catatan: ini menggantikan keputusan di §8 untuk Mixue dan D'mentai. Mixue dan D'mentai
tidak otomatis digambar ulang.

### 2.6 Usulan konversi kamera Bali (belum mengubah game)

Mockup per lokasi:

- `docs/art-direction/bali-usulan-sanur.webp`
- `docs/art-direction/bali-usulan-ubud.webp`
- `docs/art-direction/bali-usulan-uluwatu.webp`

Setiap mockup punya tiga panel.

| Panel | Isi | Hasil |
|---|---|---|
| **Sekarang** | latar asli, karakter 126 u | karakter terlalu besar; bidang jalan sempit |
| **A. Kamera saja** | latar asli, karakter dikecilkan ke 95/99 u | skala benar, tetapi karakter berjalan di sabuk tipis di bawah lukisan setinggi mata. Tidak terasa satu dunia dengan kamar. **Tidak direkomendasikan** sebagai solusi akhir; boleh sebagai langkah sementara |
| **B. Remodel** (blockout, bukan art) | sepertiga atas lukisan asli dipakai sebagai **pita vista** (≤ 45 %); di bawahnya bidang jalan 3/4 dilihat dari atas (± 50 %). Warung, lampu, bangku, dan pagar digambar dari atas dengan atap/permukaan terlihat; pagar/dermaga depan jadi lapisan depan | **direkomendasikan** |

**Yang dipertahankan di B:**

- ketiga lokasi dan urutannya;
- cerita (intro, aside, aktivitas layangan / air sawah / menunggu senja);
- titik aktivitas, rute antar-lokasi, dan buku cap;
- foto: ID album `bali-<loc>-<i>` dan kunci simpan `bali-foto-v2`, `zilas-world-bali-v1`
  tetap;
- ilustrasi spot (`spot-*.webp`) dan foto (`<loc>-<n>.webp`) tetap dipakai sampai fase C
  album;
- komposisi yang dikenali: matahari dan perahu Sanur, sawah dan lumbung Ubud, tebing dan
  pura Uluwatu tetap di pita vista.

**Tahapan** (setiap tahap menunggu persetujuan):

1. **Sekarang:** pemilik menilai kontrak ini dan mockup A/B.
2. **Bukti kecil:** satu area (usul: Sanur), di branch/preview terpisah.
   - Latar Sanur remodel 1536×1024 + lapisan depan.
   - Karakter 95/99 u.
   - Titik aktivitas dipindah ke koordinat baru; kunci simpan sama.
   - Screenshot 3 ukuran layar sebelum/sesudah.
   - **Bali produksi tidak disentuh.**
3. Setelah Sanur disetujui: Ubud lalu Uluwatu dengan resep yang sama.
4. Bali pindah ke kanvas/kamera bersama (§2.3). Halaman `bali.html` dipertahankan sebagai
   pembungkus sampai semua tes perjalanan lolos.

## 3. Palet & cahaya per lokasi

Diamati dari latar yang ada sekarang. Nilai tint karakter ada di Art Bible §7.

| Lokasi | Waktu / suasana | Cahaya utama | Palet dominan | Catatan art sekarang |
|---|---|---|---|---|
| **Kamar** | malam hangat | lampu tidur kuning kiri, lampu tumblr | plum, rose, kayu, emas | **acuan**; pertahankan |
| **Mixue** | siang dalam toko | lampu toko rata | putih, merah-pink brand, abu | datar, tanpa sumber cahaya; ada **NPC statis yang dilukis di latar** (kasir & 2 pelanggan) |
| **D'mentai** | siang dalam toko | putih terang | merah, oranye, kayu, krem | datar dan terang; dapur detail, ruang makan kosong |
| **Jogja** | senja | lampu jalan oranye + toko, langit ungu | ungu, oranye, kayu merah | kualitas tinggi, cahaya bagus; paling dekat dengan kamar |
| **Sabang** | siang terik | matahari tinggi | toska, pasir krem, hijau palem | bagus; bayangan palem di pasir menambah kedalaman |
| **Bromo** | fajar | matahari rendah + langit biru-ungu | ungu kabut, emas, cokelat tanah | bagus; jeep dan pagar memberi skala |
| **Bali Sanur** | matahari terbit/terbenam | matahari di laut | oranye, ungu, pasir | kualitas tinggi; latar 1440×960 (beda dari 1536×1024) |
| **Bali Ubud** | siang hijau | matahari tinggi | hijau sawah, biru gunung | bagus |
| **Bali Uluwatu** | sunset tebing | matahari di laut | oranye, ungu, batu abu | bagus |

## 4. Kualitas latar belakang & depan

- **Latar (background):** semua elemen statis yang **tidak menutupi karakter**.
  - Satu file per map: 1536×1024 webp q≥85.
  - Bali boleh tetap 1440×960 sampai dikerjakan ulang; standar baru 1536×1024.
- **Depan (foreground):** elemen yang bisa menutupi karakter (pagar depan Bromo, tanaman
  depan Sabang, tiang jalan Jogja).
  - Wajib di **lapisan terpisah** (`<map>-depan.webp`, transparan) dengan garis
    "y-sort" di metadata, supaya karakter bisa lewat di belakangnya.
  - Sekarang semuanya ter-bake di latar. Akibatnya karakter selalu di atas pagar.
- **Tidak ada karakter yang dilukis di latar.**
  - Pelanggan dan kasir Mixue harus jadi sprite NPC (Bible §14 dan Gerbang 5).
  - Kalau tidak, NPC itu tidak bisa bereaksi dan terlihat beku.
- **Area jalan tenang:** variasi tekstur lantai ≤ 2 tingkat warna di area yang dilalui
  karakter. Detail ramai (ubin dekoratif, rumput) di tepi.

## 5. Kecocokan karakter & lingkungan

1. Karakter dan latar memakai **kluster piksel yang sama**: 2–3 px pada ukuran ekspor
   masing-masing, setelah skala tampil. Sprite 256 px ditampilkan ±50 px; latar 1536 px
   ditampilkan ±1280 px. Detail karakter karena itu **lebih halus** daripada latar. Ini
   diterima, asal garis luar dan bayangan kontak membuatnya tetap menyatu.
2. **Bayangan kaki** dari kode (Bible §1). Opasitas per lokasi:
   - 0,18 di interior;
   - 0,26 di Sabang siang;
   - 0,14 di Bromo fajar.
3. **Tint karakter per lokasi** (Bible §7). Diatur di satu tabel kode per map, bukan di
   sprite.
4. **Uji:** screenshot karakter di 3 titik tiap map pada desktop dan HP. Reviewer menjawab
   "terlihat ditempel?" ya/tidak.

## 6. Layer, collision, dan skala karakter

- **Urutan gambar:** latar → objek y-sort (furnitur tinggi, NPC, karakter, berdasarkan y
  telapak) → depan → efek cahaya → UI.
- **Collision** didefinisikan di data (kotak/poligon di koordinat latar), berbasis kaki
  (kotak 24×10 unit di telapak). Tidak didefinisikan dari piksel gambar.
- Setiap redraw map **wajib memperbarui collision dan titik interaksi** dalam PR yang sama,
  plus satu tes jalan otomatis.
- **Ketidaksesuaian skala yang ditemukan di kode sekarang** (diperbaiki saat sprite baru
  masuk, bukan sekarang):
  - Bromo menggambar Febri **100** unit (`person==='z'?95:100` di `bromo.js` dan `navigation.js`);
  - Jogja/Sabang menggambar Febri **95** unit;
  - keputusan pemilik: **99**.

  Satu konstanta `CHAR_UNITS = { zila:95, febri:99 }` akan menggantikan keduanya.
- Pivot karakter di semua map = telapak (Bible §3). Tidak boleh ada map yang menggeser
  sprite secara manual.

## 7. Popup, HUD, dan ilustrasi aktivitas

**Masalah sekarang:** tiap map punya bahasa HUD sendiri.

| Map | HUD sekarang |
|---|---|
| Kamar | ZUI premium (PR #59): sheet, moment, bubble, crest |
| Mixue | panel samping piksel lama, banyak kotak kecil |
| D'mentai | satu panel oranye |
| Jogja / Sabang | kartu info toska |
| Bromo | visual novel dengan bust besar bergaya beda |

**Standar:**

- Semua popup aktivitas memakai komponen `ZUI.sheet` / `ZUI.moment` dengan token warna
  lokasi. Contoh: Jogja memakai aksen oranye senja, Sabang toska, Bromo emas fajar.
  Struktur, ukuran tombol (≥ 44 px), dan perilaku HP sama.
- Album "Foto Kita" (`kamar/album.js`) sudah memakai bahasa ini. Ia menjadi contoh untuk
  map lain.
- **Ilustrasi aktivitas:**
  - kanvas 1440×960 atau 1920×1080 (Bible §14);
  - karakter sesuai Bible;
  - latar dari map itu sendiri;
  - tidak ada teks di gambar.
- **Bust visual novel** (Bromo) diganti portrait Bible §13 setelah portrait disetujui.
  Sampai itu, tetap.

## 8. Daftar aset: pertahankan / perbaiki / gambar ulang

| Aset | Keputusan | Alasan |
|---|---|---|
| Latar kamar (`latar-kamar-bersih.webp`) | **pertahankan** | acuan gaya |
| Latar Jogja, Sabang, Bromo | **pertahankan**, lalu **perbaiki**: pisahkan lapisan depan; samakan ke 1536×1024 jika perlu | kualitas sudah tinggi |
| Latar Bali (3) | **remodel terarah** (§2.6); komposisi vista dipertahankan | perspektif setinggi mata, skala +33 %, bidang jalan 31 % |
| Latar Mixue | **koreksi terarah → mungkin gambar ulang** (lihat §2.5) | NPC ter-bake, cahaya datar |
| Latar D'mentai | **koreksi terarah** (lihat §2.5) | datar; ruang makan kosong; perlu cahaya dan bayangan kontak |
| Sprite Zila (pink, lemari 8 outfit) | **gambar ulang** lewat Gerbang 1–3 Art Bible | proporsi/wajah tidak konsisten |
| Sprite Febri | **gambar ulang** di Gerbang 4 | tinggi 95/100 tidak konsisten; belum ada referensi kanonik |
| NPC (`assets/bersama/sprite-npc.webp`, NPC Mixue) | **gambar ulang** di Gerbang 5 | harus mengikuti Bible |
| Foto booth Jogja/Sabang (`foto-<pose>.webp`) | **pertahankan** sampai Bible stabil, lalu **gambar ulang** (Album fase C) | karakter belum kanonik |
| Foto Bromo (6) & Bali (6) | sama seperti di atas | ID album stabil; cukup ganti file |
| Bust VN Bromo | **ganti** dengan portrait Bible §13 | gaya beda |
| HUD Mixue / D'mentai / Jogja / Sabang | **perbaiki** ke ZUI (kode, tanpa art baru) | konsistensi |
| Ikon, crest, thumbnail album | **pertahankan** | dibuat dari kode/aset yang ada |

## 9. Prioritas pengerjaan ulang

Satu map per tahap. Setiap tahap: brief → 1 sketsa layout + 1 crop detail 100% → review
pemilik → latar final + lapisan depan + collision + tes → review di game.

1. **Kontrak kamera (§2) + usulan Bali**: review pemilik. Tidak ada art yang diganti.
2. **Sistem karakter** (Art Bible Gerbang 1–2), berjalan paralel dengan langkah 3.
   - Map tidak digambar ulang sebelum Zila baru lolos di kamar, **kecuali** bukti kecil
     Bali Sanur yang memakai sprite sekarang pada skala 95/99.
3. **Bali** (prioritas kamera tertinggi):
   - bukti Sanur di preview terpisah;
   - lalu Ubud, Uluwatu;
   - lalu kanvas/kamera bersama (§2.6).
4. **Kamar**: kamera portrait HP (§2.3), lapisan depan, collision mengikuti pivot baru.
5. **Mixue**: NPC keluar dari latar, cahaya, HUD ZUI. Gambar ulang hanya kalau crop uji
   menunjukkan perlu dan pemilik setuju.
6. **D'mentai**: cahaya, bayangan, isi ruang makan, HUD ZUI.
7. **Jogja → Sabang → Bromo** (map yang disukai; **dipertahankan**):
   - Febri 99;
   - lapisan depan;
   - tint karakter;
   - HUD ZUI;
   - foto digambar ulang dengan karakter kanonik (Album fase C).

**Tidak boleh dilakukan:**

- redraw beberapa map sekaligus;
- mengganti latar tanpa collision baru;
- mengganti ID foto album (ID tetap, file boleh diganti).

## 10. Gerbang review per map

- [ ] Screenshot sebelum/sesudah di 1280×720, 390×844, 800×360.
- [ ] Lineup karakter di 3 titik: skala benar menurut §2.
- [ ] Jalan otomatis melewati semua jalur. Collision cocok dengan gambar.
- [ ] Karakter bisa lewat di belakang lapisan depan.
- [ ] HUD/popup memakai ZUI. Tidak ada teks terpotong di HP.
- [ ] Tidak ada error konsol atau aset 404.
- [ ] Pemilik: "map ini terasa satu dunia dengan kamar".
