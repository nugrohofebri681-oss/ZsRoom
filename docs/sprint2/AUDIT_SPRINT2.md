# Audit Sprint 2: Bromo, Bali, D'Mentai

Audit ini dibaca langsung dari kode pada head integrasi #115. Ketiganya tidak saling bergantung, jadi bisa dikerjakan paralel. Tidak ada kode atau seni yang diubah oleh audit ini.

## 1. Bromo (`bromo.js`, `assets/bromo/`)

**Mesin.** Bromo adalah tujuan tambahan di game utama (`currentMap === 'bromo'`). Popupnya milik Bromo sendiri (`bOpen`/`bClose`, `#bWindow`); ZAdegan belum dipakai. `ZSeni.outfit()` belum mengenal Bromo (`PETA` di `inti/seni.js` hanya berisi `jogja` dan `sabang`).

**Outfit lokasi yang sebenarnya.** Bromo punya lemari sendiri (`B_SETS`), tidak memakai outfit kamar:

| Set | Nama di game | Isi |
|---|---|---|
| `maroon` (bawaan) | Maroon sebelum subuh | puffer maroon, scarf oatmeal |
| `cocoa` | Coklat hangat | fleece coklat, sweater ivory |
| `blue` | Biru langit pagi | **windbreaker biru, scarf putih** |

> **Jangan tertukar:** `blue` di Bromo adalah **jaket windbreaker**, bukan **piyama biru K2** (outfit kamar `blue`). Untuk Bromo, nama outfit di manifest harus memakai awalan, misalnya `bromo-blue`. Ini mencegah frame piyama ikut terpakai di Bromo, dan sebaliknya.

**Spot (`bStops`).**

| Spot | Isi saat ini | Status visual | Kebutuhan |
|---|---|---|---|
| `sunrise` | panggung CSS (gelap → terang 11 detik, gandeng tangan) | baik | **tetap**; foto sunrise `photo-<set>-1/2` dipertahankan |
| `coffee` | kedai Bu Rini, pilih Coklat hangat / **Teh manis** / Jahe hangat, cangkir CSS dengan uap `∿` | lemah (cangkir CSS) | **B1: adegan minum hangat** |
| `outfit` | lemari 3 set | baik | tetap |
| `bench` | ngobrol, gandeng, peluk (`bHug`) | baik (ilustrasi lama) | tetap |
| `camera` | foto 2 pose per set (6 ilustrasi utuh) | baik | **tetap** |
| `jeep` | naik jeep (`road.webp` + teks) | cukup | tetap |
| `sand` | mini-game titik membentuk hati di pasir (SVG) | cukup | **B3: lihat §1.1** |
| `exit` | menu travel | — | — |

**Kesimpulan B1.** Nama minuman di game adalah "Teh manis", bukan "teh hangat". Kontraknya: satu adegan per minuman, dimulai dari **Teh manis**. Minuman lain tetap memakai cangkir CSS lama sampai seninya ada, dengan fallback per adegan seperti T1.

### 1.1 Pasir dan kawah
- Pasir: mini-game menggambar hati sudah berjalan dan bermakna. Adegan frame **tidak wajib**. Usulan: satu adegan penutup "hati selesai", yang diputar setelah titik terakhir (2 + 4 frame). **Prioritas rendah.**
- Kawah: **tidak ada spot kawah** di Bromo. Menambah spot berarti menambah geometri peta, dan itu dilarang. Rekomendasi: **jangan dibuat** di Sprint 2. Kalau owner ingin, kawah bisa dijadikan kartu cerita di spot `sunrise`, tanpa spot baru.

## 2. Bali (`bali.html`, `motion.js`, `assets/bali/`)

**Mesin.** Bali adalah **halaman terpisah di dalam iframe** (`openTravel('bali')` → `bali.html`), dengan kanvasnya sendiri. Halaman ini tidak memuat `inti/`, sehingga ZAdegan, ZSeni, manifest dan Policy R belum tersedia di Bali.

Pekerjaan kode L0 karena itu adalah **jembatan**: memuat modul yang sudah ada (`inti/seni.js`, `inti/adegan.js`, `inti/popup.js`, `kamar/dialog.js`) di `bali.html` tanpa menulis ulang mesin. Satu-satunya alternatif adalah meminta parent membuka popup lewat `postMessage`. Rekomendasi: **memuat modul**, karena lebih sederhana dan bisa diuji di halaman yang sama.

**Outfit lokasi.** Outfit dipanggang per lokasi (`sanur-z-*`, `ubud-z-*`, `uluwatu-z-*`) dan tidak memakai lemari. Nama outfit di manifest: `bali-sanur`, `bali-ubud`, `bali-uluwatu`.

| Lokasi | Aktivitas di game | Isi saat ini | Status | Kebutuhan |
|---|---|---|---|---|
| Sanur | Terbangkan layangan | layangan CSS `◆` di atas `sanur.webp` + `spot-sanur-kite.webp` | lemah (CSS) | **L1 layangan** |
| Sanur | cerita "aside" (cari kerang) | `spot-sanur-aside.webp` | baik | tetap |
| Ubud | **Alirkan air ke sawah** (puzzle tiga pintu air) | puzzle + `spot-ubud-water.webp` | puzzle baik, tanpa aksi Zila | **L2 bermain air** |
| Ubud | aside (kelapa, satu topi) | `spot-ubud-aside.webp` | baik | tetap |
| Uluwatu | tunggu cahaya terakhir | `spot-uluwatu-aside.webp` digelapkan bertahap di kanvas | **baik** | **L3: tetap**, lihat catatan |

Catatan L3: ilustrasi duduk Uluwatu sudah utuh, sudah dipakai sebagai momen senja yang menggelap, dan sesuai cerita ("ga harus ngapa-ngapain"). Rekomendasi: **jangan digambar ulang.**

Catatan Sanur S02: geometri dan seni S02 tidak disentuh. L1 hanya berupa adegan popup.

## 3. D'Mentai (`index.html` ±1066–1140, `assets/dimsum/`)

| Bagian | Isi | Catatan |
|---|---|---|
| Latar | `latar-dmentai.webp` (1.27 MB, gaya chibi lama) | belum HD |
| NPC | `npc-memesan-belakang.webp` + `sprite-npc` bersama: Kak Dimas (dapur), Kak Rani (penyajian), Kak Lala dan Bang Ardi (duduk), pelanggan dari belakang | penggambaran ulang potongan latar untuk kedalaman |
| Objek | `pos`, `steam`, `table`, `exit`; 4 solid | — |
| Mini-game kasir | `dsMenu` 6 box, `dsOrders` pesanan tetap; alur `dsOpen` → isi keranjang → `dsCheck` (jumlah harus tepat) → `dsPay` (uang pas/kembalian) → `dsFinish` | **wajib dipertahankan**; Zila sebagai kasir |
| Alur pelanggan | **tidak ada** (Zila tidak bisa membeli atau makan) | ini inti renovasi |
| Uji | `test-mixue` memeriksa "D'mentai untouched" (kecepatan 165, renderer lama) | perlu tes `test-dmentai` sendiri |

**Rencana integrasi ZLok/ZToko (D0).** Memakai modul Mixue yang sudah matang, tanpa mesin baru:
1. `kota/dmentai.js` di atas `ZLok` (lokasi, collision, kamera, oklusi), dengan pola yang sama seperti `kota/mixue.js`.
2. `ZToko` untuk sisi pelanggan: katalog → keranjang → bayar virtual → antre → ambil → duduk → makan → buang.
3. Mini-game kasir **dipindah utuh** menjadi aksi staf ("Bantu jaga kasir"). Logika `dsCheck`/`dsPay` tidak diubah, dan tes kasir lama dipindah ke `test-dmentai`.
4. Konsumsi dimsum memakai `ZKonsumsi` dengan peran `gigit` atau `sumpit` dan kondisi kemasan per tahap (pola M1).

**Gerbang.** Bagian 1–4 bergantung pada persetujuan visual Mixue (G2), karena D'Mentai menyalin pola toko yang belum disetujui owner. Yang boleh dikerjakan sekarang (tanpa gerbang): audit ini, kontrak katalog, kontrak seni produk dan interior, serta tes karakterisasi kasir lama.
