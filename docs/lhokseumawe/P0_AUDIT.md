# Lhokseumawe District V1 — P0: audit, rancangan, rencana

Cabang: `claude/lhokseumawe-district-v1` (dari Bedroom V2 1.0 RC1, `38368b3`).
Baseline Bedroom V2 RC1 tetap bisa dites terpisah di cabang `claude/bedroom-v2-1.0-integration` / `preview-bedroom-v2-1.0-rc1`.

Dokumen ini menjawab tujuh butir permintaan pertama: audit Mixue dan D'Mentai, daftar kekurangan, shared interaction system, konsep renovasi Mixue, daftar aset baru, rencana bertahap, dan Draft PR + preview.

Bukti tangkapan layar:
- kondisi lama ada di `docs/lhokseumawe/bukti/p0/`;
- hasil P1 ada di `docs/lhokseumawe/bukti/` (dibuat oleh `tools/lokasi/test-mixue.cjs`).

---

## 1. Audit kondisi sekarang

Pemeriksaan dilakukan dengan membaca kode `index.html` (Mixue ±baris 638–1058, D'mentai ±1060–1135, travel ±1139) dan menjalankan game di Chromium dengan tiga ukuran layar:
- desktop 1536×900;
- Android portrait 412×915;
- Android landscape 915×412.

Tidak ada error JavaScript.

### 1.1 Mixue (`currentMap === 'mixue'`)

| Bagian | Kondisi |
|---|---|
| Latar | Satu gambar `assets/mixue/latar-mixue.webp` (1536×1024), pixel-art chibi, lebih datar dan lebih "kecil" dibanding kamar HD. Ada empat elemen yang **dipanggang ke latar** dan tidak bergerak: staf kasir, pengunjung perempuan di meja kiri, pengunjung laki-laki di kanan bawah, dan patung Snow King. |
| Karakter | Zila digambar dengan sprite **klasik chibi lama**, bukan sprite D. Ini karena `kamar/zila-v2.js` hanya aktif bila `currentMap === 'room'`. Skala dan gaya Zila jadi berbeda dari kamar. |
| Tabrakan | `mixueSolids` kasar: kotak besar untuk konter, meja, tali antrian, dan dinding. Akibatnya Zila tertahan jauh dari meja, dan pengunjung yang dipanggang ke latar tidak punya tabrakan. |
| Kedalaman | Tidak ada. Zila selalu tergambar di atas meja, kursi, dan pengunjung, walaupun ia berdiri di belakang mereka. |
| Interaksi | Hanya empat titik: `counter`, `exit`, `table2`, `mascot`. Titik terdekat dihitung dengan radius 110 px **tanpa memperhitungkan arah hadap**. Tidak ada sorotan objek dan tidak ada label kata kerja. |
| Alur | Kasir menampilkan dialog, lalu menu DOM `#mixueMenu`. Item yang dipilih **langsung ada di tangan**, tanpa antri, tanpa nomor, tanpa diambil. Sesudah itu: meja → foto selfie (pertama kali) → panel makan V-system → selesai. Pengunjung tidak bisa diajak bicara. |
| Dialog | `drawDialog` digambar di canvas. Gayanya lain dari ZDialog di kamar, dan tidak ada nama pembicara, kecuali awalan "Karyawan Mixue:" di dalam teks. |
| UI | HUD desktop lama `#mixueHudLeft/#mixueHudRight` dan lencana `#mapBadge` memakai gaya yang berbeda dari panel kamar. |
| Portrait | **Tidak ada kamera.** Seluruh peta mengecil menjadi letterbox, Zila tampak sangat kecil, dan muncul petunjuk "putar landscape" (`bukti/p0/mixue-port.jpg`). |
| Masuk / keluar | Masuk lewat menu perjalanan dengan transisi motor, lalu muncul di pintu. Keluar juga lewat menu perjalanan dengan motor. Bagian ini sudah wajar dan dipertahankan. |

### 1.2 D'Mentai (`currentMap === 'dimsum'`)

| Bagian | Kondisi |
|---|---|
| Latar | `assets/dimsum/latar-dmentai.webp`, pixel-art chibi dengan gaya seperti Mixue. |
| Peran Zila | Zila bekerja sebagai **kasir**. Mini-game modal POS `#dsModal` berjalan dengan urutan pesanan → bayar → kembalian → bungkus (V-system `pack`). Progres disimpan di `zila-dimsum-v1`. Ini fitur yang sudah bekerja dan **akan dipertahankan**. |
| NPC | Ada NPC yang digambar terpisah dari `assets/bersama/sprite-npc.webp`: Kak Dimas, Kak Rani, satu pelanggan dari belakang, serta Kak Lala dan Bang Ardi yang duduk. Aktor sudah diurutkan menurut y, dan oklusi dibuat dengan menggambar ulang potongan latar. **D'Mentai lebih maju dari Mixue** dalam hal kedalaman. |
| Karakter | Sprite klasik chibi lama, bukan sprite D. |
| UI | Ada panel samping tetap `#dsPanel`. **Bug:** di landscape 800×360 panel itu menimpa tombol A dan RUN (`bukti/p0/dimsum-land.jpg`). |
| Masuk / keluar | Masuk lewat menu perjalanan. Tombol keluar `exit` **langsung teleport** ke kamar tanpa transisi. |
| Portrait | Sama seperti Mixue: tidak ada kamera dan petanya mengecil. |

### 1.3 Pembanding: Bedroom V2 (standar mutu)

Bedroom V2 sudah punya semua hal berikut:
- latar HD hangat;
- sprite D dengan 8 outfit;
- titik interaksi tunggal di depan Zila, disorot dengan sudut-sudut merah muda;
- label "nama · kata kerja";
- tombol A yang menampilkan kata kerja;
- ZDialog di bawah dengan nama pembicara;
- ZUI sheet di tengah dengan potret dan pilihan;
- kunci gerak selama panel terbuka;
- portrait dengan kamera yang mengikuti Zila dan deck kontrol di bawah;
- ketuk-untuk-jalan.

Semua kemampuan ini ada di `room.js`, `kamar/ui.js`, `kamar/zdialog.js`, dan `kamar/zila-v2.js`, tetapi terikat ke `currentMap === 'room'`.

---

## 2. Daftar kekurangan

### Artwork
1. Latar Mixue dan D'Mentai bergaya chibi datar, berbeda dengan kamar HD. Ruangannya terasa kecil dan kosong di bagian tengah.
2. NPC Mixue dipanggang ke latar, jadi tidak bisa bergerak, bereaksi, atau dipakai untuk oklusi.
3. Tidak ada **lapisan depan** (topeng oklusi) yang dikirim bersama latar. Oklusi harus dipotong manual dari latar (lihat §4.3).
4. Tidak ada eksterior toko. Kedua lokasi hanya interior, dan keluar-masuk lewat menu motor.
5. Tidak ada pose Zila **duduk di kursi toko** atau **makan / minum di meja**. Panel makan V-system memakai gambar aksi lama (`V_ACTIONS`, gaya klasik).
6. Foto selfie Mixue memakai `CHAR.down[0]`, gambar klasik lama.

### Interaksi
1. Titik interaksi tidak memperhitungkan arah hadap, tidak disorot, dan tidak punya label kata kerja.
2. Dialog canvas lama tidak menampilkan nama pembicara atau potret, dan gayanya beda dari kamar.
3. Menu Mixue dan modal POS D'Mentai adalah popup buatan sendiri yang tidak seragam dengan ZUI sheet.
4. Pengunjung Mixue tidak bisa diajak bicara.
5. Keluar dari D'Mentai berupa teleport tanpa transisi.

### Gameplay
1. Pesanan Mixue langsung ada di tangan: tidak ada antrian, tunggu, atau ambil.
2. D'Mentai hanya punya peran kasir. Alur **pelanggan** yang diminta (pesan dimsum, ambil, makan) belum ada.
3. Portrait tidak bisa dimainkan dengan nyaman karena tidak ada kamera.
4. Kecepatan jalan di toko 165 u/s, berbeda dengan kontrak kamar (110 / Shift 165).

---

## 3. Shared interaction system (dibangun di P1)

Tujuannya agar setiap lokasi distrik berperilaku seperti Bedroom V2, **tanpa menyalin `room.js`** dan tanpa mengubah perilaku kamar.

```
kota/zlok.js   kit lokasi bersama (ZLok)        kota/zlok.css   gaya, mengikuti room.css
kota/mixue.js  data + alur Mixue (ZMixue)        kota/<lokasi>.js  lokasi berikutnya
                    │ memakai
   kamar/zdialog.js (ZDialog)   kamar/ui.js (ZUI.sheet / portrait)   kamar/zila-v2.js (sprite D)
```

### 3.1 Bentuk satu lokasi

Satu lokasi adalah data plus beberapa fungsi:

```js
ZLok.define({
  id, name, bg,                          // id peta, nama, latar
  area:{l,t,r,b},                        // bingkai kamera
  walk:{l,t,r,b}, openings:[rect],       // lantai; ambang pintu
  solids:[rect],                         // jejak furnitur (uji kotak kaki seperti kamar)
  occ:[{base, rects}],                   // potongan latar yang menutupi aktor di belakangnya
  spots:[{id, name, verb, x,y,w,h, when(), act()}],   // objek / NPC
  actors(), overlay(), tick(dt), status(), steps(), enter(), leave(), nav
})
```

### 3.2 Yang diberikan kit ke setiap lokasi

| Kebutuhan | Cara di ZLok |
|---|---|
| Sprite D, outfit, kontrak jalan | `zWalkV2()` (baru, di `kamar/zila-mode.js`) bernilai benar untuk kamar dan lokasi ZLok. Akibatnya `zila-v2.js` / `zila-f1.js` menggambar Zila, dan kecepatan menjadi 110 / Shift 165. |
| Interaksi berdasarkan jarak terdekat | Probe yang sama dengan kamar (titik 52 px di depan dada Zila, margin 25). |
| Sorotan, label, tombol A | Sudut merah muda pada objek, cue `#zrCue` berisi "nama · kata kerja", dan tombol A menampilkan kata kerja. |
| Dialog RPG di bawah, nama, potret | Baris `"Nama: teks"` diteruskan ke `ZDialog.say` dengan nama pembicara (potret Zila untuk baris Zila). Kode lama yang mengisi `dialog` tetap berfungsi. |
| Popup tengah dan pilihan | `ZLok.sheet` (ZUI.sheet). Di portrait tampil sebagai bottom sheet selebar layar. |
| Kunci gerak | Selama ada dialog, sheet, panel V, atau perjalanan, `update` tidak menggerakkan Zila. Kontrol kembali begitu semuanya tertutup. |
| Tabrakan dan oklusi | Uji kotak kaki seperti kamar. Aktor diurutkan menurut y, lalu potongan latar digambar ulang di atas aktor yang berdiri di belakang garis dasarnya. |
| Portrait / landscape | Portrait memakai kamera yang mengikuti Zila dan deck kontrol di bawah (gaya sama dengan kamar). Landscape / desktop menampilkan lokasi utuh dengan sayap HUD (profil + "di sini"). |
| Ketuk-untuk-jalan | `window.zrToWorld` dipetakan ke kamera lokasi, dan target ketuk (`nav`) diisi dari `spots`. |
| Masuk / keluar | Pintu memanggil menu perjalanan dengan transisi motor. Di P3, pintu akan memanggil hub, dan pemain kembali ke posisi pintu. |
| Pembanding | `?lok=lama` mematikan kit, sehingga Mixue lama berjalan persis seperti sebelumnya. |

### 3.3 Perubahan pada berkas yang sudah ada

Perubahannya kecil dan tidak mengubah kamar:
- `kamar/zdialog.js`: getter `config` (hanya-baca), supaya kit bisa menggabungkan pengaturan kamar.
- `kamar/zila-mode.js`: fungsi `zWalkV2()`.
- `kamar/zila-v2.js` dan `kamar/zila-f1.js`: kondisi `currentMap === 'room'` diganti `zWalkV2()`. Di kamar hasilnya identik.
- `room.js`:
  - kecepatan memakai `zWalkV2()`;
  - `ZR.layout()` ditambahkan supaya lapisan kamar tahu ia tidak aktif saat lokasi mengganti `render`.
- `index.html`: boost Shift memakai `zWalkV2()`, plus satu `<link>` dan dua `<script>`.

Sprite Zila, outfit, atlas, dan engine animasi **tidak disentuh**. Pemeriksaan `zila_lock.py --check` tetap utuh.

---

## 4. Konsep renovasi Mixue

### 4.1 P1 (sudah dibangun, memakai art yang ada)

Alur toko kini berjalan seperti kunjungan sungguhan:

1. **Kasir (Kak Dani):** sapaan di kotak dialog → sheet menu (3 item, gambar item asli) → pesanan masuk dengan **nomor antrian A-01**.
2. **Tunggu:** pesanan dibuat ±6,5 detik. Selama itu meja ambil berlabel "Cek", dan mengambil terlalu cepat ditolak dengan sopan. Lalu kasir **memanggil nomor** (bark), dan di meja ambil muncul cup beserta nomornya.
3. **Ambil:** Zila membawa pesanannya; item tergambar di tangannya.
4. **Meja (2 meja kosong kanan):**
   - dengan pesanan, kata kerjanya "Duduk": selfie pertama kali (fitur lama), lalu panel makan / minum (fitur lama);
   - tanpa pesanan, kata kerjanya "Lihat" dan Zila memberi jawaban yang masuk akal.
5. **Pengunjung:** Kak Rara (meja kiri) dan Bang Fadil (kanan bawah) punya dialog masing-masing. **Snow King** bisa difoto.
6. **Pintu:** "Keluar" membuka menu perjalanan. Kalau pesanan belum diambil atau masih dibawa, Zila menolak pergi dulu.
7. **HUD "di sini"** berisi 5 langkah: pesan, ambil, makan / minum, ngobrol, foto Snow King.

Kecepatan 110 / Shift 165, sprite D, oklusi meja / tali / tanaman / pengunjung / patung, kamera portrait, dan bottom sheet semuanya sudah aktif.

**Fakta vs desain game.**
- Nama staf dan pengunjung adalah tokoh game.
- Menu (Twin Topping Milk Tea, O-Choco Lucky Sundae, Es Krim Original) berasal dari game lama.
- **Harga sengaja tidak ditampilkan** karena belum terverifikasi.
- Denah toko adalah interpretasi game, bukan denah gerai Mixue tertentu di Lhokseumawe.

### 4.2 P1 art (perlu Codex, menunggu persetujuan)

Interior Mixue baru bergaya HD Bedroom V2:
- lebih luas, kira-kira 1,4× area lantai;
- antrian dan konter di belakang, meja ambil terpisah;
- 3–4 meja, termasuk bangku jendela;
- pintu kaca dengan bel.

Dikirim berlapis: latar, topeng lapisan depan (PNG alfa per objek dengan garis dasar), dan NPC terpisah.

Eksteriornya adalah fasad toko dengan pintu, untuk hub P3.

### 4.3 Catatan teknis oklusi

Untuk art lama, oklusi dipotong dari latar berupa kotak (`occ`). Cara ini cukup untuk meja dan tanaman, tetapi kasar di tepi. Art baru sebaiknya dikirim dengan **topeng alfa per objek** agar tepinya rapi.

---

## 5. Daftar aset baru (untuk Codex; belum diproduksi)

> Sesuai permintaan: aset tidak diproduksi sekaligus. Setiap paket ditinjau dulu sebelum lanjut. **Kebutuhan pose karakter baru dilaporkan di sini sebelum produksi, dan tidak diganti bentuk sementara.**

| # | Aset | Untuk | Catatan |
|---|---|---|---|
| A1 | Interior Mixue HD (latar + topeng lapisan depan per objek + garis dasar) | P1-art | Skala Zila 95 u, sudut oblik seperti kamar |
| A2 | Interior D'Mentai HD (area pelanggan + konter kasir yang tetap dipakai mini-game) | P2 | Pertahankan posisi POS / uap agar mini-game kasir tetap jalan |
| A3 | NPC terpisah: staf × 2 per toko, pengunjung × 4 (idle 2 frame + duduk); jalan 4 arah untuk hub | P1–P4 | Menggantikan NPC yang dipanggang ke latar |
| A4 | **Pose Zila: duduk di kursi toko** (4 arah atau minimal menghadap kiri / kanan), **makan / minum** di meja, semua outfit | P1–P4 | Pose baru, **perlu persetujuan sebelum produksi**. Sampai ada, dipakai panel makan lama. Tidak ada placeholder di sprite. |
| A5 | Pose Zila **membawa keranjang** belanja (minimarket) | P4 | Pose baru, perlu persetujuan |
| A6 | Ikon item dan menu per toko: dimsum mentai, ayam geprek + level pedas, burger, donat + minuman, barang minimarket | P2–P4 | Nama menu yang belum terverifikasi diberi label "desain game" |
| A7 | Fasad eksterior × 6 (Mixue, D'Mentai, Om Win, H&L, Harvies, minimarket) | P3–P4 | Logo merek nyata **tidak** dipakai sebelum ada keputusan pemilik (lihat §7) |
| A8 | Tile jalan hub dan properti: aspal, trotoar, parkir motor, lampu jalan, pohon, kendaraan diam / jalan | P3 | Dipecah per area agar ringan di A05 |
| A9 | Interior Om Win, H&L, Harvies, minimarket (Indomaret) | P4 | Satu per satu |

Pilihan minimarket: **Indomaret**. Alasannya, register riset World 01 (`docs/research/batuphat-source-register.md`, cabang `world01-p6.1`) mencatat Indomaret di Batuphat Timur. Catatan itu berstatus **SEARCH-ONLY, keyakinan rendah**, jadi posisinya di game tetap fiksi.

---

## 6. Rencana bertahap

| Fase | Isi | Selesai bila |
|---|---|---|
| **P0** | Audit, rancangan, dan dokumen ini | ✅ |
| **P1** | Kit `ZLok` + Mixue di atasnya (art lama), tes, Draft PR, preview | ✅ kode. Menunggu tinjauan pemilik dan tes HP fisik. Art baru (A1) menyusul setelah disetujui. |
| P2 | D'Mentai di ZLok: alur pelanggan (pesan → tunggu → ambil → makan) **ditambah** mini-game kasir yang sudah ada (pilihan "kerja shift" dari staf). Perbaikan landscape `#dsPanel`, keluar dengan transisi. | Tes seperti `test-mixue` dan tes kasir lama tetap hijau |
| P3 | Hub jalan (1–2 area): fasad, pintu masuk / keluar ke posisi pintu, NPC, kendaraan, lampu, pohon. Transisi pudar antar-area. Uji performa A05. | FPS A05 ≥ target RC1 |
| P4 | Lokasi baru satu per satu: Om Win → H&L → Harvies → Indomaret, masing-masing dengan interaksi unik (§5 permintaan) | Satu Draft PR / preview per lokasi |
| P5 | Integrasi, regresi penuh, migrasi kamar ke kit (opsional), laporan | Semua suite hijau |

### Interaksi unik per lokasi baru (rancangan P4)

- **Om Win:** pilih menu, lalu **level pedas** (sheet bertingkat); makan dengan reaksi Zila sesuai level (dialog dan ekspresi potret); interaksi meja.
- **H&L:** pilih burger → pesan → duduk → **nomor dipanggil** → ambil; suasana kafe (musik, pengunjung kerja di laptop).
- **Harvies:** etalase donat bisa digulir (sheet berisi gambar), lalu pilih minuman, bayar, dan duduk.
- **Indomaret:** jelajah rak (setiap rak punya isi), buka kulkas, ambil barang ke **keranjang** (inventori kecil), lalu bayar di kasir dengan struk.

---

## 7. Riset dan batas fakta

- Alamat, denah interior, harga, dan detail merek **tidak dikarang sebagai fakta**.
- Toko di game adalah **desain interpretatif** dan dilabeli demikian.
- Untuk Om Win, H&L, dan Harvies belum ada referensi yang diverifikasi di sesi ini. Riset foto atau referensi dilakukan di awal P4 per lokasi. Kalau tidak ditemukan, desain diberi label "desain game".
- Pemakaian logo dan nama merek nyata pada fasad menunggu keputusan pemilik.

---

## 8. Tes P1

```bash
node tools/lokasi/test-mixue.cjs
```

Hasilnya 38/38, mencakup:
- perjalanan kamar ↔ Mixue;
- kecepatan 110 / 165 dan sprite D;
- tabrakan dan oklusi;
- target, cue, dan tombol A;
- dialog dengan nama dan kunci gerak;
- sheet menu dan kunci gerak;
- antrian → panggil → ambil → selfie → makan → selesai;
- meja kosong, pengunjung, Snow King, 5 langkah;
- pintu → menu perjalanan → kamar;
- portrait (kamera, deck, ketuk-untuk-jalan, bottom sheet);
- landscape (tombol tidak tertimpa);
- `?lok=lama`;
- D'Mentai tidak berubah;
- tanpa error JS di semua mode.

Regresi Bedroom V2 RC1 dicatat di deskripsi Draft PR.

**Tidak ada klaim tes HP fisik.** Semua hasil di atas berasal dari emulasi Chromium.
