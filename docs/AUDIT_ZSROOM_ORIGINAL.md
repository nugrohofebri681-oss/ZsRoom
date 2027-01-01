# Audit ZsRoom Original + Room-First Rework

**Tanggal:** 3 Desember 2026
**Branch:** `claude/og-room-rework`, dibuat dari `main` @ f9785bf
**Status:** audit dan implementasi lapisan 1 untuk kamar.
- `main`, GitHub Pages, dan semua preview lama tidak disentuh.
- Jalur reboot / kota besar / P6.x dibekukan.
- Engine tetap sama: vanilla JS + Canvas 2D.

---

## Ringkasan eksekutif

ZsRoom original punya **identitas yang kuat**:
- art pixel kamar yang hangat dan konsisten (plum, pink, emas lampu);
- dialog Zila yang personal dan lucu;
- fitur-fitur kecil yang penuh rasa: makeup per titik wajah, lemari dan ngaca, telepon dari kasur, dan perjalanan ke Mixue, D'mentai, Jogja, Sabang, Bromo, Bali.

Masalah utamanya ada pada **fondasi presentasi**:
- seluruh HUD (status, jam, quest, hotbar, musik, minimap) **dilukis mati ke dalam gambar latar kamar**, sehingga terlihat seperti UI tetapi tidak berfungsi;
- di HP portrait, game hanya berupa strip tipis;
- kontrol sentuh menutupi HUD palsu;
- dialog berupa kotak kanvas yang menutupi area main;
- banyak objek kamar hanya memberi satu kalimat lalu selesai.

Secara teknis, `index.html` yang monolitik (±294 KB) bertumpuk monkey-patch. Ini masih bisa dirawat asal pekerjaan baru masuk sebagai **modul terpisah**, bukan tambalan di file itu lagi.

Rework kamar di branch ini memperbaiki semua masalah di atas untuk kamar, tanpa mengubah peta lain dan tanpa pindah engine.

| | Sebelum | Sesudah |
|---|---|---|
| Desktop | ![](og-room/sebelum-desktop.webp) | ![](og-room/sesudah-desktop.webp) |
| HP landscape | ![](og-room/sebelum-landscape.webp) | ![](og-room/sesudah-landscape.webp) |
| HP portrait | ![](og-room/sebelum-portrait.webp) | ![](og-room/sesudah-portrait-alur.webp) |

---

## PHASE 1 — Audit

### A. Konsistensi visual

**Yang sudah bagus**
- Art kamar pixel 1536×1024 kuat: palet plum/pink/emas, pencahayaan lampu tidur dan lilin, detail lemari dan meja rias. **Ini patokan gaya global.**
- HUD DOM di Mixue (`.mhudPanel`: plum gelap `#17101d`, garis pink `#8c526f`, monospace) sudah satu bahasa dengan art kamar.
- Sprite Zila klasik (66×95) konsisten di kamar.

**Yang lemah**

| # | Masalah | Dampak |
|---|---|---|
| V1 | **HUD palsu dilukis ke latar kamar:** HP 100/80/75, jam "06:30 AM Mon Day 1", "No active quest", hotbar 1–0, pemutar "morning lo-fi", minimap, NOTES "Talk to the cat", CONTROLS. | Terlihat interaktif tetapi mati. Angkanya tidak pernah berubah. Ini merusak kepercayaan pemain pada UI. |
| V2 | **Noda blur di tengah karpet,** bekas karakter yang dihapus (segitiga gelap di x≈720–830, y≈440–600). | Titik paling terlihat di kamar justru yang paling kotor. |
| V3 | Prompt interaksi berupa kotak abu-abu bertuliskan "A". | Generik dan tidak satu gaya dengan art. |
| V4 | Dialog berupa kotak kanvas 806×132 di bawah layar, teks 24 px. | Menutupi area main dan pintu. Di HP teksnya kecil. |
| V5 | Gaya tombol campur: "Aktivitas ✦" teal (`#203e4a`, system-ui), panel lain plum/monospace. | Tidak konsisten. |
| V6 | Smoothing `high` dipaksa untuk pixel art. | Sprite sedikit blur saat diperbesar. Ini pilihan sadar di kode lama, jadi dibiarkan; lihat catatan di Phase 4. |
| V7 | Desktop 16:9: `#shell` selebar 100vw dengan rasio 3:2. | Atas-bawah **semua peta** terpotong ±66 px pada jendela 1280×720. |

### B. Gameplay dan kualitas interaksi

**Bagus**
- Lemari (8 outfit, tersimpan), ngaca, makeup per titik wajah dengan warna, alur "ga bisa tidur → telepon", laptop ZILA-PC, kucing (elus / main / meong).
- Klik/ketuk untuk berjalan (`navigation.js`).

**Lemah**

| # | Masalah |
|---|---|
| G1 | Lima objek hanya memberi satu kalimat (*flavour*): nightstand, jendela, meja kecil, rak buku ("masih kosong"), pintu (sebelum ada travel). Tidak ada sebab-akibat. |
| G2 | Tidak ada tujuan harian, mood, atau progres. Bermain di kamar terasa "selesai" setelah 2 menit. |
| G3 | **Bug target:** `nearest()` mengambil objek *pertama* di daftar yang terjangkau, bukan yang terdekat. Akibatnya, berdiri di depan rak buku memicu kasur, dan zona meja (`P.x 330–585, y 500–760`) menang atas rak buku, sehingga rak buku hampir tidak bisa dipakai. |
| G4 | Jalur interaksi tersebar di ±10 override `interact` dengan urutan prioritas implisit: vanity → lemari/cermin/kucing → pintu → zona meja → objek. |
| G5 | Tidak ada umpan balik saat sesuatu berhasil: tidak ada toast, suara, atau perubahan status. |

### C. Dialog dan presentasi

**Bagus**
- Suara Zila hidup: "omayygaddd", "😭", "hehe", logat Aceh/Medan ("kali", "yaa").
- Panel `lBubble` dan sleep menu sudah punya gaya.

**Lemah**
- **Tidak ada pembeda tingkat interaksi.** Hal kecil (lihat jendela) dan hal besar (makeup) sama-sama memakai kotak dialog kanvas yang memblokir gerak.
- Dialog kanvas tidak terhubung dengan posisi Zila, jadi tidak jelas siapa yang bicara.
- Momen spesial, misalnya selesai dandan, tidak mendapat perlakuan visual khusus.

### D. Mobile UX

| # | Masalah |
|---|---|
| M1 | **Portrait:** kanvas 3:2 di-*contain* menjadi strip ±260 px pada layar 844 px. Sisanya kosong, plus pesan "putar HP". |
| M2 | **Landscape:** joystick (150 px), RUN, A (76 px), dan "Aktivitas" bertumpuk di atas panel HUD palsu dan hotbar. `#mobileHint` menimpa hotbar. |
| M3 | Joystick terlalu besar untuk HP kecil. Tombol A hanya bertuliskan "A", tanpa konteks. |
| M4 | Teks dialog 24 px logis setara ±9 px di layar HP landscape. |

### E. Struktur teknis

| # | Temuan | Risiko |
|---|---|---|
| T1 | `index.html` 294 KB / 2016 baris: puluhan blok `<style>` dan `<script>` yang ditempel berurutan. | Sulit dibaca, konflik merge. |
| T2 | `render`, `interact`, `update`, `blocked`, `nearest`, dan `drawPlayer` di-override berantai ±10 kali (baris 696, 871, 888, 1074–1171, 1342–1359, 1607–1624, 1711–1721, 1786–1789, 1976, 2007; `navigation.js`; `bromo.js`). | Urutan muat = urutan prioritas. Satu kesalahan memutus semua peta. |
| T3 | State global lewat `window._makeupDialogue`, `_sleepDialogue`, `_showCallAfterDialogue`, dan sejenisnya. | Mudah bocor antar-alur. |
| T4 | Blok CSS duplikat (mis. baris 1187 dan 1370 identik). | — |
| T5 | Tidak ada tes otomatis untuk game original. | Regresi hanya ketahuan manual. |
| T6 | Positif: tidak ada error konsol saat boot. Service worker network-first. Aset WebP. | — |

### Masalah mendesak (urutan)
1. HUD palsu di latar kamar (V1). **Sudah diperbaiki di branch ini.**
2. Portrait HP tidak bisa dimainkan dengan nyaman (M1). **Sudah.**
3. Bug target rak buku / kasur / meja (G3). **Sudah, untuk kamar.**
4. Noda karpet (V2). **Sudah.**
5. Desktop terpotong di semua peta (V7). **Sudah:** satu baris CSS, tidak mengubah peta lain selain ukurannya kini pas.

### Quick wins berikutnya (masing-masing < ½ hari)
- Samakan gaya tombol "Aktivitas ✦" dan panel `vMenu` dengan palet kamar di **semua** peta (sekarang baru di kamar).
- Pakai bubble DOM yang sama untuk dialog Mixue dan D'mentai.
- Hapus blok CSS duplikat (T4).
- Tambah tes asap Playwright: boot, ganti peta, tidak ada error (skrip uji di PR ini bisa dijadikan dasar).

### Roadmap (fondasi dulu, ekspansi belakangan)

| Tahap | Isi | Syarat lanjut |
|---|---|---|
| **R1 (PR ini)** | Kamar: latar bersih, HUD hidup, interaksi hybrid, shell portrait. | Review CD di HP sungguhan. |
| R2 | Kamar lapisan 2: suara kecil (klik, meong, lampu), animasi Zila per aksi (minum, baca), kucing berjalan, siang/malam di jendela (butuh art). | R1 disetujui. |
| R3 | Sistem UI bersama, `ui.js`: bubble / panel / moment / toast dipakai Mixue dan D'mentai. Portrait shell untuk peta lain. | R2. |
| R4 | Pecah `index.html` per peta (`maps/mixue.js`, …) tanpa mengubah perilaku, dengan tes asap per peta. | Tes asap ada. |
| R5 | Baru setelah itu: konten baru (peta, cerita). | — |

---

## Saran interaksi popup (aturan hybrid)

| Tingkat | Kapan | Bentuk | Memblokir gerak? | Contoh di kamar |
|---|---|---|---|---|
| **Kecil** | Reaksi singkat, tanpa pilihan | Bubble putih di atas kepala Zila, hilang sendiri ±2,7 detik | Tidak | Jendela, lampu tidur, minum teh, baca komik |
| **Dialog** | Kalimat berurutan yang perlu dibaca | Bubble yang sama + "▸ ketuk" (portrait: di deck bawah) | Ya, sampai selesai | Kasur ("ga bisa tidur"), duduk di laptop |
| **Penting** | Ada pilihan, atau masuk mode aktivitas | **Panel aksi** di tengah (portrait: *bottom sheet*): judul, ikon, teks, maksimal 4 tombol, Tutup × / Esc | Ya | Rak buku; lemari, makeup, sleep menu, laptop (panel lama) |
| **Spesial** | Pencapaian atau momen emosional | **Moment card**: kartu putih, kilau ✦, latar radial; ketuk di mana saja untuk tutup | Ya, singkat | "Hari yang manis ♡" (3/3 rencana), Jurnal Zila |

**Aturan:**
- maksimal 4 pilihan per panel;
- satu kata kerja per tombol;
- tombol utama berwarna pink;
- jangan menumpuk dua panel;
- bubble kecil tidak boleh muncul saat panel terbuka;
- setiap interaksi harus memberi umpan balik (bubble, toast, atau perubahan status).

---

## Rekomendasi engine (tegas)

**Tetap di engine sekarang (vanilla JS + Canvas 2D). Jangan pindah ke Godot sekarang.**

Alasannya:
1. Masalah ZsRoom saat ini adalah **presentasi dan struktur**, bukan batas engine. Semua perbaikan di PR ini (kamera portrait, HUD hidup, panel) selesai di engine yang ada dalam hitungan jam.
2. Seluruh konten (8 peta, puluhan alur dialog, makeup, telepon, foto) akan hilang atau harus ditulis ulang. Itu berbulan-bulan tanpa nilai baru bagi pemain.
3. Distribusi sekarang ideal: satu link GitHub Pages, langsung jalan di HP, PWA. Export web Godot lebih berat (WASM puluhan MB) dan lebih lambat di HP kelas menengah.
4. Kontributor (Codex, ChatGPT, Claude) paling efektif di JS/HTML.

**Kapan perpindahan baru layak dipertimbangkan.** Pertimbangkan bila minimal **dua** hal ini terjadi:
- butuh dunia besar yang di-*scroll* dengan ratusan objek, fisika, atau tilemap editor visual;
- performa Canvas 2D terbukti kurang setelah optimasi (diukur, bukan diduga);
- target rilis bergeser ke aplikasi native (Play Store) dengan fitur yang sulit di web;
- tim punya orang yang nyaman di Godot dan konten R1–R4 sudah stabil, jadi ada yang layak dipindahkan.

Sebelum itu, langkah yang benar adalah **memodulkan kode di engine sekarang** (R3–R4).

---

## PHASE 2 — Room map rework (yang diimplementasikan)

**File baru:**
- `room.js`: modul, ±597 baris, terbaca dan terkomentari;
- `room.css`;
- `assets/kamar/latar-kamar-bersih.webp`;
- `tools/clean-room-bg.py`.

**Perubahan kecil pada file lama:**
- `index.html`: +1 `<link>` dan +1 `<script>`;
- `navigation.js`: 1 baris agar ketuk-untuk-jalan tahu posisi kamera.

`room.js` hanya aktif saat `currentMap==='room'`. Body diberi kelas `zr-room`, sehingga semua peta lain tetap seperti dulu (sudah diuji: Mixue, D'mentai, Jogja, Sabang, Bromo; tidak ada error).

### Yang berubah di kamar
1. **Latar bersih.**
   - HUD palsu dihapus dari gambar, menjadi bingkai gelap.
   - Dinding kiri yang tertutup panel NOTES direkonstruksi.
   - Noda karpet ditambal dengan tekstur karpet dari baris yang sama.
   - Ukuran 1536×1024 dan semua koordinat tabrakan tidak berubah.
   - File asli tetap ada. Skripnya bisa dijalankan ulang: `python3 tools/clean-room-bg.py`.
2. **HUD hidup**, bergaya Mixue HUD, menempati kolom yang dulu berisi HUD palsu:
   - Zila + mood (kata dan bar) + energi;
   - kontrol (desktop saja);
   - **jam asli perangkat** + hari/tanggal + Pagi/Siang/Sore/Malam;
   - **"Hari ini" berisi 3 rencana kecil** yang berganti setiap hari;
   - **minimap hidup**: titik Zila + titik emas berkedip untuk rencana yang belum selesai.
3. **Mood dan energi.**
   - Interaksi menaikkan mood, dengan *cooldown* 60 detik agar tidak bisa di-*farm*.
   - Berjalan dan berlari menguras energi.
   - Minum teh dan rebahan memulihkan energi.
   - Energi rendah membuat Zila mengeluh dan mengajak rebahan.
   - Tersimpan di `localStorage` (`zsroom-kamar-v1`), dengan reset harian.
4. **Isyarat kedekatan.** Pengganti kotak "A":
   - sudut pink berdenyut di sekeliling objek;
   - label "Rak buku · lihat [E]";
   - di HP, tombol A berubah menjadi kata kerja (Elus, Ngaca, Laptop, Lihat…);
   - bintang emas kecil di objek yang menjadi rencana hari ini.
5. **Target terdekat.** Objek terdekat dipilih, dan yang lebih kecil menang jika seri (G3). Isyarat dan aksi selalu sama.
6. **Interaksi hybrid.**
   - Jendela: bubble, kalimat sesuai waktu.
   - Lampu tidur: *nyala/mati* mengubah cahaya kamar (hangat atau biru bulan).
   - Meja teh: energi +10, dengan *cooldown*.
   - **Rak buku:** panel dengan pilihan Baca komik / Tulis jurnal / Rapihin rak.
   - **Jurnal:** moment card berisi mood, energi, dan daftar rencana.
   - **3/3 rencana:** moment "Hari yang manis ♡" (mood +10).
   - Fitur lama (lemari, cermin, kucing, makeup, kasur, laptop, pintu/travel) tetap memakai alur lamanya, ditambah pencatatan rencana dan mood.
7. **Dialog di bubble** di atas kepala Zila (desktop/landscape), bisa diklik untuk lanjut.
8. **Toast** "♡ Minum teh hangat · 3/3" saat rencana selesai.

## PHASE 3 — Shell portrait HP

Aktif otomatis di HP portrait saat di kamar, tanpa pesan "putar HP".

```
┌───────────────────────┐
│ ♥▬▬▬ ⚡▬▬▬     05:10 │  top bar: mood, energi, jam, "Hari ini 1/3" (ketuk → jurnal)
│                       │
│   KAMERA KAMAR        │  ±72% tinggi layar; kamera mengikuti Zila.
│   (zoom ±0,7×,        │  Tinggi kamar penuh terlihat; sprite ±66 px, bukan ±24 px.
│    Zila ±66 px)       │
│        [bubble]       │
├───────────────────────┤
│ KAMAR ZILA            │  deck info: rencana / objek terdekat /
│ Rencana kecil: …      │  dialog (teks 13 px, ketuk untuk lanjut)
│              ✦Aktivitas│
│ (◯)   Rak buku  RUN (A)│  joystick 92 px, RUN 48, A 70 berlabel kata kerja
└───────────────────────┘  ±28% (min. 200 px)
```

- Panel aksi muncul sebagai *bottom sheet* selebar layar.
- Ketuk lantai untuk berjalan tetap bekerja, karena koordinat dikonversi lewat kamera.
- Landscape HP:
  - HUD ringkas di talang kiri/kanan;
  - joystick 94 px dan A 66 px di pojok bawah;
  - tidak ada lagi tumpukan dengan HUD palsu.

---

## PHASE 4 — Catatan profesionalisasi

**Area yang perlu diperbaiki berikutnya**
1. Sistem UI bersama (bubble/panel/moment/toast) untuk Mixue, D'mentai, Jogja, Sabang, plus shell portrait untuk peta-peta itu.
2. Satu sumber kebenaran untuk interaksi tiap peta: tabel `id → handler`, seperti `MINE`/`ROUTE` di `room.js`, menggantikan rantai override.
3. Tes asap otomatis di CI: boot, ganti semua peta, tidak ada error, screenshot.

**Aset yang perlu digambar ulang** (gaya kamar; tidak di-*approve* di sini)
- Latar kamar **tanpa HUD sejak awal**, dengan bingkai yang rapi. Hasil pembersihan sekarang bagus, tetapi sudut kiri-bawah masih rekonstruksi.
- Varian jendela pagi/siang/sore, karena art sekarang selalu malam.
- Sprite aksi Zila: minum teh, baca komik, menulis jurnal, menyalakan lampu.
- Kucing (Oyen) beberapa frame: duduk, jalan, tidur. Sekarang statis di latar.
- Ikon UI pixel (hati, petir, bulan, buku) untuk menggantikan emoji.

**Sistem interaksi yang perlu di-upgrade**
- Suara pendek (Web Audio, gratis) untuk klik, toast, lampu, meong. Sudah ada contoh `lMeow()`.
- Rencana harian yang terhubung dengan peta lain, mis. "Beli boba di Mixue".
- Jurnal mingguan: ringkasan mood dan kegiatan.

**Agar game terasa lebih hidup**
- Objek bereaksi: lampu, gorden, kucing yang pindah tempat.
- Zila punya *idle* (melihat sekitar, menguap saat energi rendah).
- Kalimat Zila tergantung mood, jam, dan outfit.

**Agar ekspansi tetap konsisten**
- Setiap peta baru harus memakai palet dan komponen UI yang sama.
- Setiap objek baru diberi tingkat interaksi (kecil/penting/spesial) sejak desain.
- Dilarang melukis UI ke dalam latar.
- Kerjakan R1–R4 dulu sebelum menambah peta.

---

## Cara meninjau
- Preview: lihat tautan di deskripsi PR (branch statis, tidak menimpa Pages).
- Uji lokal:
  ```bash
  python3 -m http.server 8137
  ```
  Lalu buka `http://localhost:8137/`. Untuk mengulang hari: hapus `localStorage` kunci `zsroom-kamar-v1`.
- Jalan pintas debug (konsol): `ZR.state()`, `ZR.moment()`.
