# Rekomendasi Sistem Karakter — Zila & Febri (ZsRoom Original)

Status: **rekomendasi untuk didiskusikan**, bukan otorisasi produksi. Tidak ada batch Codex
yang dibuka. Kandidat duduk #56 tidak dipakai, sesuai keputusan pemilik.
Pasangan dokumen: `docs/CHARACTER_ART_BIBLE.md` (v2, DRAF) dan
`docs/CODEX_CHARACTER_PRODUCTION_CONTRACT.md`.

> **Pembaruan 2026-12-03 (keputusan pemilik di PR #59 / Issue #58):** head-locked diterima
> untuk prototipe, dengan sheet penuh per outfit sebagai cadangan. Zila 95 unit, Febri
> 99 unit (+4,2%). Target awal 2,4 kepala. Kanvas baru 224×272 dengan pivot (112,264).
> Angka di §9 di bawah sudah dijawab; Art Bible v2 adalah acuan yang berlaku.

## 1. Ringkasan keputusan

**Rekomendasiku: gambar ulang Zila dan Febri dari nol**, dengan satu model dasar kanonik
per karakter dan *kepala terkunci* (head-locked). Kepala dan rambut digambar sekali per
arah. Badan dan baju per outfit digambar di atas pose dasar yang sama. Saat runtime,
kepala kanonik ditempel di atas badan.

Ini gabungan Opsi B dan C (§4). Alasannya singkat:

- **Sprite lama tidak bisa dibuat konsisten dengan retouch.** Setiap outfit dibuat sebagai
  gambar terpisah, sehingga volume rambut, ukuran kepala, dan wajah berbeda-beda. Retouch
  hanya menutupi gejalanya.
- **Pakaian berlapis penuh (paper-doll per frame) tidak cocok dengan cara Codex menggambar.**
  Model gambar AI tidak bisa menjamin lapisan pas tepat per piksel antar-frame. Rok, lengan,
  dan rambut panjang juga menutupi badan secara berbeda di tiap frame jalan.
- **Wajah adalah bagian yang paling mudah "berubah orang".** Kalau wajah dikunci, sisanya
  boleh sedikit bervariasi tanpa Zila terlihat seperti karakter lain. Ekspresi cukup dibuat
  di lapisan kepala, tidak dikali jumlah outfit.

Jaring pengaman (kalau prototipe gagal): **Opsi C murni**, yaitu satu spritesheet penuh per
outfit yang semuanya dibuat dari frame dasar yang sama. Pemeriksaan otomatis di §6 tetap
berlaku.

## 2. Kondisi sekarang (diukur dari kode dan aset di branch ini)

Bukti: `docs/og-room/ui/karakter-lineup.webp`.

| Jalur | Sumber | Frame jalan | Irama | Catatan |
|---|---|---|---|---|
| Pink (original) | `assets/bersama/zila-jalan-*` 252×330 | 3 per arah, urutan [1,0,2,0] | 8 fps berbasis waktu (`P.frame += dt*8`) | bob 0,6 |
| Outfit lemari (6) | berdiri `lemari-aktivitas-*` ±220×320 + atlas `walk-room-*` (`motion.json`) | 2 frame atlas **diselingi** sprite berdiri | **sebelum:** ganti tiap 10 unit jarak (±23 kali/detik saat lari). **Sekarang:** 8 fps, sama dengan pink | bayangan beda: `#22182730` vs alpha 0,18 |
| Casual | sprite pantai Sabang `zila-pantai-*` | 3 | 8 fps | wajah & proporsi beda |
| Klasik piksel | `zila-klasik-*` 66×95 | 4 | — | fallback saat loading; gaya beda total |
| Interaksi | `interaksi-desk/vanity/bed` 132–262 px | 1 | — | selalu pink. Di branch ini **tidak dipakai lagi** di kamar (diganti sheet aktivitas) |
| Febri | atlas `febri` 225×410 | 2 | jarak 10 unit | **digambar setinggi Zila (95)**, padahal seharusnya lebih tinggi |
| Bromo/Bali | atlas per lokasi, Zila + Febri | 2 | jarak | baju per lokasi |

Rantai override `drawPlayer`, dari yang terakhir dimuat dan paling dulu jalan:

1. `navigation.js`: atlas `Motion.draw` untuk outfit lemari.
2. `kamar/lemari.js`: sprite berdiri per outfit.
3. `index.html` V-layer: jalan hi-res pink/pantai.
4. Base `drawPlayer`: pose interaksi dan sprite klasik.

Setiap lapisan punya bayangan, bob, dan aturan skala sendiri. Ini sumber teknis "Zila
berubah" saat berjalan dan berganti baju, di luar perbedaan gambarnya.

Semua sprite dinormalisasi ke kotak tinggi 95 unit, jadi tinggi *total* sama, tetapi isinya
tidak:

- proporsi kepala:badan bergeser;
- rambut tiap outfit punya panjang dan volume berbeda;
- frame jalan atlas sedikit lebih kecil kepalanya daripada sprite berdiri, jadi kepala
  "berdenyut" di tiap langkah.

Ukuran tampil nyata (dihitung dari kamera `room.js`, belum diukur di perangkat fisik):

- desktop 1280×720: ±50 px CSS;
- HP portrait 390×844 (kamera mengikuti Zila): ±65 px CSS, atau ±200 px perangkat di DPR 3;
- HP landscape 800×360: ±40 px CSS.

Detail lukisan halus hampir tidak terbaca. Yang terbaca adalah **siluet, warna, ukuran
kepala, dan gerak**.

Gaya art kamar: tampilan piksel HD yang dilukis halus. Grid pikselnya tidak ketat;
klusternya 2–3 px dengan gradasi lembut (lihat `docs/og-room/ui/grid-kamar.webp`).
Karakter harus mengikuti gaya ini, bukan pixel art 1-bit ketat dan bukan ilustrasi AI
1100 px yang dikecilkan.

## 3. Kebutuhan

1. Wajah dan rambut Zila identik di semua outfit dan arah.
2. Proporsi tubuh tetap; Febri sedikit lebih tinggi.
3. Jalan 4 arah yang halus dan iramanya sama untuk semua outfit.
4. Ekspresi (minimal 5) tanpa mengalikan jumlah outfit.
5. Outfit baru murah dibuat di masa depan.
6. Ringan di Android murah: dunia nanti lebih ramai.
7. Cocok dengan kamar Original sebagai patokan.

## 4. Perbandingan opsi

Angka di bawah adalah **perkiraan perencanaan**, bukan hasil pengukuran. Hitungan aset
memakai: 4 arah × (1 idle + 4 jalan) = 20 frame per set; 8 outfit Zila; 5 ekspresi.

| Kriteria | A. Perbaiki sprite lama | B. Model dasar + lapisan baju penuh (paper-doll/rig) | C. Spritesheet per outfit + Art Bible ketat | **B+C: kepala terkunci (rekomendasi)** |
|---|---|---|---|---|
| Kualitas ilustrasi | Sedang; terikat gambar lama | Rig cutout terlihat "kertas" dan bentrok dengan kamar; paper-doll piksel bagus kalau digambar manual | Tinggi per gambar | Tinggi |
| Konsistensi wajah | Rendah; wajah tetap beda-beda | Sangat tinggi | Sedang; tergantung disiplin generator | **Sangat tinggi** (kepala satu sumber) |
| Proporsi tubuh | Rendah–sedang | Sangat tinggi | Sedang–tinggi (dicek otomatis) | Tinggi; badan dari pose dasar sama |
| Jalan 4 arah | Tetap 2 frame, perlu gambar baru juga | Tinggi (rig) / tinggi (paper-doll) | Tinggi kalau semua dari frame dasar | Tinggi |
| Ekspresi | Tidak ada | Murah (lapisan wajah) | Mahal: ekspresi × outfit | **Murah** (lapisan kepala) |
| Ganti outfit | Pop gaya tetap ada | Paling murah | 20 frame per outfit | 20 frame badan per outfit; kepala dipakai ulang |
| Cocok dengan Codex | Ya | **Rendah**: lapisan harus pas per piksel | Ya | Ya: badan dibuat dengan menggambar ulang frame dasar dan kepala di-mask |
| Jumlah aset Zila (8 outfit) | ±64 retouch + 64 frame jalan baru | dasar 20 + baju 8×20 lapisan + kepala | 160 | dasar 20 + kepala 4 arah × 5 ekspresi (+kedip) + badan 8×20 |
| Biaya runtime HP | Seperti sekarang | Rig: CPU per tulang tiap frame; paper-doll: 2–4 drawImage per karakter | 1 drawImage | 2–3 drawImage (rambut belakang, badan, kepala); bisa di-cache per outfit |
| Risiko utama | Tetap tidak konsisten | Registrasi lapisan gagal; rok/rambut menembus | Wajah tetap bisa drift antar-outfit | Sambungan leher/rambut terlihat → diatasi aturan kerah & rambut belakang terpisah |

Mengapa tidak rig tulang (Spine/DragonBones atau buatan sendiri)?

- Butuh runtime baru dan 4 rig (satu per arah).
- Tampilannya "cutout" dan tidak menyatu dengan kamar.
- Kebutuhan performa saat ini **tidak** membenarkan mesin animasi baru (sesuai batasan di
  issue).

Mengapa bukan Opsi A saja?

- Masalah intinya ada di sumber gambar: delapan outfit adalah delapan gambar Zila yang
  berbeda.
- Retouch tetap butuh frame jalan baru.
- Hasil akhirnya tetap tidak konsisten, padahal biayanya hampir sama dengan membuat ulang.

## 5. Cara kerja teknis (B+C)

```text
lapisan (urutan gambar)       sumber                         dipakai ulang?
1 bayangan                     kode (satu fungsi)              semua
2 rambut-belakang (arah, frame) kanonik per karakter          semua outfit
3 badan+baju (arah, frame)     per outfit                      —
4 kepala (arah, ekspresi)      kanonik per karakter, + bob y   semua outfit
```

- Satu modul `character.js` menggantikan empat override `drawPlayer`. Ia membaca manifest
  karakter (frame, pivot, irama, offset kepala per frame).
- Prototipe tidak perlu mengubah map lain; Bromo/Bali/Jogja tetap memakai jalur lama
  sampai karakter baru disetujui.
- Cache: saat outfit diganti, gabungkan lapisan 2–4 per frame ke satu atlas offscreen,
  sekali saja. Hasilnya **1 drawImage per karakter per frame**, sama seperti sekarang.
- Memori, perkiraan:
  - frame 256 px tinggi × ±180 px lebar × 4 byte ≈ 184 KB;
  - 20 frame ≈ 3,7 MB per outfit aktif;
  - hanya outfit yang dipakai yang dimuat.

## 6. Uji penerimaan otomatis (wajib untuk setiap batch)

Skrip ukur, akan dibuat bersama prototipe:

- **Kotak kepala:** tinggi kepala / tinggi total dalam ±2% dari kanonik di semua frame.
- **Garis mata:** posisi y sama ±2 px (pada 256 px) di semua outfit untuk arah yang sama.
- **Pivot:** titik tengah bawah di antara kaki; deviasi x ≤ 3 px antar-frame.
- **Kanvas:** sama untuk semua frame satu arah; alpha bersih (tidak ada piksel <10% di luar
  pulau utama, tidak ada sisa sheet).
- **Palet:** kulit, rambut, mata, dan jepit diambil dari palet kanonik (ΔE ≤ 4).
- **Siluet:** IoU siluet kepala+rambut antar-outfit ≥ 0,95 (hanya berlaku sebelum kepala
  ditempel).
- **Uji visual:** grid perbandingan otomatis seperti `karakter-lineup.webp` di setiap PR
  aset.

## 7. Urutan kerja (gerbang review)

1. **Gerbang 0 — sekarang.** Pemilik/CD menyetujui arah di dokumen ini dan draf Art Bible.
2. **Gerbang 1.** Codex membuat *hanya*:
   - turnaround netral Zila (4 arah, berdiri);
   - satu siklus jalan arah bawah (4 frame).
   
   Diuji di kamar pada ukuran nyata (desktop + HP).
3. **Gerbang 2.** Jalan 4 arah lengkap + kepala terpisah + 5 ekspresi + portrait 3 ukuran.
4. **Gerbang 3.** Adaptasi outfit, satu per satu, mulai pink lalu maroon.
5. **Gerbang 4.** Febri: turnaround, jalan, lalu dipakai di map luar.
6. **Gerbang 5.** NPC keluarga mengikuti Bible yang sama.

Tidak ada produksi massal sebelum Gerbang 1 disetujui.

## 8. Yang bisa dikerjakan sekarang tanpa aset vs yang tergantung art

| Sekarang (sudah di branch ini) | Tergantung art baru |
|---|---|
| Sheet aktivitas meja, kasur, rak buku; kartu momen; bubble; HUD — satu bahasa visual | Portrait asli Zila/Febri (ekspresi) |
| Duduk/rebahan diganti aktivitas, sehingga baju pink tidak muncul tiba-tiba | Ilustrasi aktivitas khusus per prop |
| Irama jalan outfit lemari disamakan ke 8 fps; tap-to-walk ikut beranimasi | Jalan 4 frame yang benar untuk semua outfit |
| Portrait crest sebagai placeholder yang sengaja seragam | Kepala kanonik & ekspresi |
| Uji otomatis alur lemari → jalan → meja → tutup → jalan | Febri lebih tinggi (butuh frame baru agar tidak sekadar di-stretch) |

## 9. Keputusan kreatif

Sudah dijawab pemilik (2026-12-03):

1. Gaya: piksel HD yang dilukis seperti kamar.
2. Pakaian: kepala terkunci + badan per outfit; sheet penuh per outfit sebagai cadangan.
3. Proporsi: target awal **2,4 kepala** (Zila). Belum final sampai lineup duo dan
   turnaround direview.
4. Tinggi: **Zila 95, Febri 99 unit (+4,2%)**. Kepala sama besar, bukan skala seragam.

Masih terbuka:

5. Kepala Febri: sama dengan Zila (2,5 kepala) atau tepat 2,4 kepala (kepala +4,2%)?
   Diputuskan dari dua lineup di Gerbang 1 (Art Bible §4).
6. Desain portrait: bust 3/4 piksel HD (Art Bible §13), atau crest sampai Gerbang 2?
7. Peran Febri di kamar: hanya lewat telepon/chat, atau muncul sebagai tamu?
8. Outfit kanonik Febri (jaket krem + kaus biru di atlas sekarang?).
