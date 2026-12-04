# Review F1 Motion R2 (PR #72, commit `b14ccd4`)

**Status: R2 belum disetujui dan tidak dipasang ke atlas.** Game tetap memakai renderer
sekarang (atlas OG sementara). Validator yang lulus bukan bukti gerak yang alami.

| Bahan | Lokasi |
|---|---|
| Pratinjau yang bisa dimainkan | `tools/zila-v2/f1-preview.html`. Renderer sekarang tetap ada sebagai pembanding dan cadangan |
| Alat ukur gerak | `tools/zila-v2/motion_audit.py`. Bisa dipakai sebagai gerbang dengan `--gate 110` |
| Validator lama + mode baru | `tools/zila-v2/check_frames.py --motion` |
| Pembuat bukti | `tools/zila-v2/f1_review_build.py` |
| Tes pratinjau | `tools/zila-v2/test-f1-preview.cjs` (22/22 lolos, Chromium headless) |
| Bukti | `docs/bedroom-v2/f1-review/` |

**Tidak diuji di HP fisik.** Semua tes memakai viewport emulasi.

## 1. Kesimpulan singkat

| | Sekarang (OG sementara) | R1 (`cca3293`) | R2 (`b14ccd4`) |
|---|---|---|---|
| Gambar kaki dan badan | Langkah OG lama, 4 cel | **Paling alami.** Lengan berayun, badan condong, profil samping benar | Kaki tempelan. Badan atas idle beku: tanpa ayunan lengan, badan menghadap kamera saat jalan ke samping |
| Kaki tumpu di lantai | Meluncur 21–180 u | Meluncur 10–50 u | **Tepat di batas cel (0,02 u)** |
| Panjang langkah | Rata (kiri), tidak terukur (atas) | Rata di samping (≈30 u) | **Pincang di samping:** 13,4 / 26,6 u (kiri), 11,5 / 28,5 u (kanan) |
| Identitas kepala vs idle | Cukup | Berubah (IoU 0,81–0,93), terlihat "lompat" saat mulai jalan | Sama persis (disalin dari idle) |
| Gerbang usulan (110 u/s) | 20 gagal | 18 gagal | 9 gagal |

**Putusan.** Kedua revisi belum bisa dipakai, tapi kekurangannya saling melengkapi:

- R1 punya **gambar** yang benar, tapi tidak punya disiplin kontak.
- R2 punya **disiplin kontak** yang benar, tapi gambarnya dirakit dari potongan.

Revisi berikutnya (R3) harus berupa **cel yang dilukis utuh seperti R1, mengikuti rencana kontak
seperti R2**, dengan kontrak di §5.

## 2. Pivot root, posisi kaki lokal, dan kontak dunia

Model Codex di `MOTION_R2.md` **benar dan saya setujui**. Ada tiga besaran yang harus dipisah:

1. **Root pivot** (112, 264). Titik registrasi badan di kanvas. Root ini tetap di setiap cel,
   karena renderer menaruh root di `P.x, P.y`. Root tidak boleh digeser untuk "menengahkan"
   kaki.
2. **Posisi kaki lokal.** Letak sepatu tumpu relatif terhadap root di cel tertentu. Nilainya
   memang **harus berubah** di sepanjang langkah: kaki tumpu bergerak ke belakang sejauh satu
   interval cel setiap cel.
3. **Kontak dunia** = posisi root di dunia + posisi kaki lokal. Selama satu fase tumpu, angka
   ini harus **konstan**. Kalau konstan, kaki terlihat menapak. Kalau berubah, kaki meluncur.

Validator lama mengambil titik tengah piksel di 10 baris terbawah dan memintanya berada di x = 112
± 4. Itu mencampur (1) dan (2):

- Untuk **idle**, aturan ini benar, karena kedua kaki berdiri seimbang di bawah root.
- Untuk **jalan**, aturan ini salah. Kalau dipaksa lulus, badan harus digeser dan registrasi
  rusak. Kalau tidak dipaksa, aturan ini tidak mendeteksi kaki yang meluncur.

Buktinya: R1 lulus 26/40 dan R2 lulus 21/40, padahal R2 jauh lebih baik dalam kontak.

## 3. Validator: yang dipertahankan dan penggantinya

`check_frames.py --motion` **mempertahankan** semua cek struktur yang berguna:

- ukuran 224×272;
- RGBA dengan sudut transparan;
- margin 4 px;
- baris kepala 18 ± 3 (+6 untuk helai rambut);
- jumlah frame;
- untuk idle: baris telapak 264 ± 1 dan pusat kaki 112 ± 4;
- keselarasan antar-outfit.

Untuk cel jalan, hanya dua aturan yang diganti:

- telapak **tidak boleh di bawah** garis lantai (tidak lagi harus tepat di 264);
- pusat-kaki diganti gerbang gerak.

Hasil R2: kontrak resmi 19/40 gagal (sama dengan laporan Codex), mode `--motion` 0/40 gagal.
Kontrak resmi tetap berlaku sampai pemilik menyetujui §5.

`motion_audit.py` mengukur langsung dari raster, tanpa percaya metadata. Hasil deteksinya cocok
dengan `contact-audit.json` Codex untuk R2 (selisih < 0,3 u):

- **Kaki tumpu per cel.**
  - Tampak samping: sepatu yang menyentuh baris lantai. Saat dua sepatu menyentuh lantai, yang
    diikuti adalah sepatu yang posisinya cocok dengan cel sebelumnya.
  - Depan/belakang: sepatu yang bergerak melawan arah jalan sejauh satu interval cel.
- **Drift di batas cel.** Mengukur art saja.
- **Drift kontinu.** Diambil tiap 0,25 u sambil renderer menahan cel, persis seperti
  `kamar/zila-v2.js`. Ini art ditambah renderer.
- **Panjang langkah dunia.** Langkah yang tidak rata = pincang.
- **Bob kepala.** Juga IoU kepala terhadap idle (identitas) dan IoU torso terhadap idle (ayunan
  lengan). Keduanya memakai kompensasi bob ±6 px.
- **Transisi.** Lompatan kaki saat mulai, berhenti di tiap fase, balik arah, dan belok.

**Gerbang usulan** (`--gate <kecepatan>`):

| Cek | Ambang | Alasan |
|---|---|---|
| Drift di batas cel | ≤ 1 u | Kaki menapak (tanggung jawab art) |
| Interval cel (siklus/N) | ≤ 5 u | Geser saat cel ditahan (cel + renderer) |
| Rasio langkah kiri/kanan | ≤ 1,15 | Tidak pincang |
| IoU kepala vs idle | ≥ 0,93 | Identitas sama, tidak "lompat" saat mulai jalan |
| IoU torso vs idle (minimum) | ≤ 0,97 | Harus ada ayunan lengan / gerak badan |
| Bob kepala | 2–7 px kanvas | Ada napas langkah, tanpa memantul |
| Cadence pada kecepatan jalan | 2,6–3,8 langkah/detik | Terbaca sebagai jalan, bukan lari kecil |
| Balik arah | Selalu ada cel lawan arah dengan kaki tumpu ≤ 2 u dari titik tumpu | Langkah kiri dan kanan saling bercermin |

## 4. Hasil ukur

### 4.1 Kaki tumpu, langkah, dan badan

Satuan u = unit dunia (Zila setinggi 95 u). 1 px kanvas = 0,386 u.

| Versi | Arah | Interval cel | Drift batas cel | Drift kontinu | Langkah | Bob | IoU kepala | IoU torso min |
|---|---|---:|---:|---:|---|---:|---:|---:|
| OG | bawah | 15 | 14,2 | 29,0 | 30 / 30 | 0 | 0,93 | 0,86 |
| OG | kiri | 15 | 6,1 | 20,9 | 30,4 / 29,6 | 0 | 0,94 | 0,85 |
| OG | kanan | 15 | 20,8 | 51,6 | tidak terukur | 0 | 0,85 | 0,79 |
| OG | atas | 15 | 20,4 | 180 | tidak terukur | 0 | 0,86 | 0,81 |
| R1 | bawah | 7,5 | 2,5 | 9,7 | 7,1 / 14,6 | 8 | 0,86 | 0,87 |
| R1 | kiri | 7,5 | 8,9 | 25,1 | 30,8 / 29,2 | 5 | 0,81 | 0,66 |
| R1 | kanan | 7,5 | 3,1 | 11,0 | 30 / 30 | 3 | 0,89 | 0,80 |
| R1 | atas | 7,5 | 11,8 | 50,3 | 8,7 / 51,3 | 8 | 0,93 | 0,74 |
| R2 | bawah | 5 | **0,02** | 4,75 | 20 / 20 | 2 | 1,00 | **0,997** |
| R2 | kiri | 5 | **0,02** | 4,75 | **26,6 / 13,4** | 2 | 1,00 | **0,990** |
| R2 | kanan | 5 | **0,02** | 4,75 | **11,5 / 28,5** | 2 | 1,00 | **0,987** |
| R2 | atas | 5 | **0,02** | 4,75 | 20 / 20 | 2 | 1,00 | **0,998** |

Catatan:

- Angka depan/belakang R1 dan atas OG kurang andal. Kaki di sana hampir tidak berpindah
  kedalaman (berjalan di tempat), sehingga deteksi kaki tumpu tidak stabil. Kesimpulannya tetap:
  kaki meluncur.
- **Drift kontinu R2 = 4,75 u** berasal dari renderer yang menahan tiap cel selama 5 u. Angka ini
  bukan kesalahan art. Ini batas dari jumlah cel.

![Geser kaki tumpu, kiri](f1-review/geser-kaki.png)

### 4.2 Kecepatan, siklus, dan cadence (dievaluasi bersama)

Ketiga angka ini saling terikat:

- cadence (langkah/detik) = kecepatan / (siklus / 2);
- geser saat cel ditahan = siklus / N.

Kalau satu angka diubah tanpa yang lain, kaki meluncur lagi. Contohnya: memutar R2 dengan siklus
60 u kontrak sekarang membuat kaki meluncur 2,5 u per cel.

| Kecepatan | R2 (40 u, 8 cel) langkah/s · ms/cel | R1 / OG (60 u) langkah/s | Usulan (60 u, 12 cel) langkah/s · ms/cel |
|---:|---|---|---|
| 72 | 3,6 · 69 | 2,4 | 2,4 · 69 |
| 90 | 4,5 · 56 | 3,0 | 3,0 · 56 |
| **110** | 5,5 · 45 | 3,67 | **3,67 · 45** |
| 165 (game sekarang) | **8,25** · 30 | 5,5 | 5,5 · 30 |

**Bisakah langkah 20 u R2 terlihat alami di 165 u/s? Tidak.** 8 langkah per detik terbaca
sebagai lari kecil panik. Hal ini juga terlihat di replay 165 u/s milik Codex.

Untuk jalan yang wajar (2,6–3,8 langkah/s) di 165 u/s, langkahnya harus 43–63 u, yaitu 0,45–0,66
tinggi badan. Itu lebih panjang dari kaki Zila, yang kira-kira 30 u dari pinggul ke telapak.
Jadi:

- **165 u/s adalah kecepatan lari, bukan jalan**, untuk proporsi Zila.
- Langkah yang masih wajar untuk kaki 30 u adalah ±30 u (siklus 60 u, sama dengan kontrak
  sekarang). Pada 110 u/s itu menghasilkan 3,67 langkah/s.

### 4.3 Mulai, berhenti, balik arah, dan belok

Diuji dengan simulasi (`motion_audit.py`) dan di pratinjau. Tombol uji: Mulai/berhenti, Balik
arah, Belok, Kotak; tiap uji di 72/90/110/165 u/s dengan dua aturan renderer.

| Kejadian | Aturan game sekarang | Aturan usulan | Sisa masalah ada di art |
|---|---|---|---|
| Mulai jalan | Fase dari jarak lama. Cel pertama bisa di tengah langkah. Lompat sampai 15 u (R2) | Mulai di cel yang kaki tumpunya paling dekat dengan kaki idle | R2 kiri: kaki idle tidak cocok dengan cel mana pun (≥ 6,6 u) |
| Berhenti | Langsung ke idle dari fase mana pun. Lompat 2–15 u | Selesaikan langkah sampai cel "istirahat" kalau jaraknya ≤ ½ langkah. Rata-rata lompat turun | Berhenti di tengah langkah tetap lompat 8–13 u. **Butuh cel settle** |
| Balik arah kiri↔kanan | Indeks fase dipakai ulang. Rata-rata lompat **12 u** (maks 21) | Pindah ke cel lawan arah yang kaki tumpunya terdekat. Rata-rata **1,3 u** | R2: sampai 6,2 u, karena langkah kiri/kanan tidak bercermin |
| Belok 90° | Lompat sampai 20 u | Lompat sampai 15 u | Tampak samping dan depan tidak punya titik tumpu yang sama. Bisa diterima karena seluruh gambar ikut berganti arah. Lebih baik dengan cel belok (F2) |

**Renderer `kamar/zila-v2.js` harus diubah saat F1 dipasang.** Aturan usulan di pratinjau sudah
menjadi rujukan:

- mulai di cel istirahat;
- berhenti dengan menyelesaikan langkah, maksimal ½ langkah, lalu cel settle;
- balik arah atau belok mencocokkan kaki tumpu.

Perubahan itu belum dipasang ke game, karena art F1 belum disetujui.

### 4.4 Pemeriksaan visual

Bukti: `f1-review/kaki-zoom.webp`, `banding-*.webp`, dan filmstrip Codex.

**R2:**

- **Badan atas beku.** Torso idle identik di semua cel (IoU ≥ 0,987): tanpa ayunan lengan,
  tanpa condong. Di tampak samping badan tetap menghadap ¾ ke kamera, sementara kaki melangkah
  profil. Hasilnya seperti boneka yang meluncur di atas kaki.
- **Kaki tempelan.**
  - Di samping, ada batas potong lurus pada kaki belakang di sekitar lutut dan betis. Kaki
    belakang tampak pucat dan terpisah dari rok.
  - Di depan/belakang, kaus kaki memendek dan kaki melayang terpisah dari rok. Codex sendiri
    mencatat masalah ini.
- **Langkah pincang** di kiri dan kanan (§4.1): satu kaki mendarat 7,8 u di depan root, kaki
  lain 14,3 u.
- Bob 2 px. Cukup, tapi tanpa gerak badan, bob saja tidak menghidupkan langkah.

**R1:**

- Gerak paling alami: lengan berayun berlawanan dengan kaki, badan condong, dan langkah samping
  rata sekitar 30 u.
- Kepala digambar ulang berbeda dari idle (IoU 0,81 di kiri), sehingga ada "lompatan" siluet saat
  mulai dan berhenti.
- Bob 8 px di depan/belakang terlalu besar.
- Kaki tumpu tidak mengikuti rencana kontak, jadi kaki meluncur sampai 25 u.

**Sekarang (OG):**

- 4 cel per 60 u, jadi tiap cel ditahan 15 u: kaki meluncur 21–180 u.
- Tanpa bob.

## 5. Kontrak gerak jalan v2 (**disetujui pemilik 2026-12-04**)

Pemilik menyetujui usulan di bawah dengan dua catatan:

- **165 u/s (Shift) adalah mode cepat sementara**, bukan animasi lari final.
- **Renderer OG tetap menjadi cadangan** sampai R3 lolos penerimaan teknis dan visual.

Teks resmi: `CODEX_BRIEF_ZILA_V2_FOUNDATION.md` §4a.

Pesanan aktif: R3 arah kiri saja, termasuk transisinya (`CODEX_BRIEF_F1_R3.md`). Arah lain
menyusul setelah arah kiri disetujui.

| Parameter | Usulan | Sekarang |
|---|---|---|
| Root pivot, kanvas, skala | Tetap: (112, 264), 224×272, figur 246 px = 95 u | Sama |
| Kecepatan jalan | **110 u/s** | 165 u/s |
| Shift | **165 u/s** (× 1,5), memakai siklus jalan yang sama sampai ada siklus lari | × 1,55 → 256 u/s |
| Panjang langkah / siklus | **30 u / 60 u** | Siklus 60 u (R2 mengusulkan 40) |
| Cel per siklus | **12** (6 per langkah) | 8 |
| Interval cel | 5 u (45 ms di 110 u/s) | 7,5 u |
| Urutan cel | Kontak, turun, lewat, naik, tinggi, turun-kontak; × 2 bercermin. Cel 0 = kontak kaki kiri | 8 cel |
| Kaki tumpu | Satu sepatu tumpu per cel, ditandai di manifest (`support: "L"/"R"`, `contact: [x, y]` dalam px kanvas). Selama satu fase, sepatu ini mundur tepat 5 u per cel (±1 u) | Tidak ada |
| Simetri | Langkah kiri dan kanan sama (rasio ≤ 1,15). Rentang kaki tumpu kiri dan kanan saling bercermin | — |
| Badan | Kepala dan rambut identik dengan idle (IoU ≥ 0,93 setelah bob). Lengan berayun berlawanan dengan kaki. Bob kepala 2–7 px | — |
| Transisi | Per arah: 2 cel **settle** dari tiap kaki tumpu ke idle, dan 2 cel **mulai** dari idle. Durasi 120–180 ms, tanpa memindahkan root | Hanya bukti R2 di folder review |
| Renderer | Mulai di cel istirahat; berhenti menyelesaikan ≤ ½ langkah lalu settle; balik arah/belok mencocokkan kaki tumpu | Fase dari jarak, langsung ke idle |
| Gerbang lolos | `check_frames.py --motion` 0 gagal **dan** `motion_audit.py --gate 110` 0 gagal **dan** review visual pemilik | — |

**Keputusan pemilik (2026-12-04):**

1. Jalan 110 u/s, Shift 165 u/s: **disetujui**. Sudah dipasang di game dengan renderer OG.
2. 12 cel per arah, langkah simetris, validasi kontak berbasis gerak, transisi mulai/berhenti:
   **disetujui**.

## 6. Permintaan revisi untuk Codex: F1 Motion R3

R2 **tidak bisa** dibuat alami dengan menggeser atau menskalakan. Yang harus diubah ada di
gambarnya:

1. **Lukis cel utuh**, bukan kaki tempelan.
   - Badan, rok, lengan, dan kaki digambar dalam satu pose per cel.
   - Tanpa batas potong lurus atau kaki belakang yang pucat seperti di
     `f1-review/kaki-zoom.webp`.
   - Pakai R1 sebagai acuan gerak (ayunan lengan, condong, profil).
2. **Kepala dan rambut tetap dari idle F1** (seperti R2). Boleh naik turun 2–7 px mengikuti bob.
   Jangan menggambar ulang wajah per cel, karena itu masalah utama R1.
3. **Badan atas ikut bergerak.**
   - Lengan berayun berlawanan dengan kaki.
   - Bahu dan pinggul sedikit memutar.
   - Di tampak samping, badan menghadap arah jalan (profil), sama dengan turnaround samping F1,
     bukan ¾ depan.
4. **Rencana kontak tetap disiplin seperti R2.** Langkah 30 u, siklus 60 u, 12 cel. Sepatu tumpu
   mundur tepat 5 u (13 px kanvas) per cel. Tulis `support` dan `contact` per cel di manifest.
5. **Langkah simetris.**
   - Kedua kaki mendarat di jarak yang sama di depan root (±15 u).
   - Kanan = cermin gerak kiri. Gambarnya tetap dilukis sendiri, karena jepit rambut dan belahan
     rambut tidak simetris.
6. **Depan/belakang.**
   - Kaki tidak memendek.
   - Pijakan jauh dan dekat dibedakan dengan posisi vertikal dan sedikit skala, bukan dengan
     memotong kaus kaki.
   - Telapak tetap tersambung ke kaki dan rok.
7. **Transisi.** Untuk tiap arah: settle dari kaki kiri (2 cel), settle dari kaki kanan (2 cel),
   dan mulai dari idle (2 cel). Root tidak bergerak di cel transisi.
8. **Bukti.**
   - Jalankan `python3 tools/zila-v2/motion_audit.py <dir> --cycle 60 --gate 110` dan
     `python3 tools/zila-v2/check_frames.py <dir> --motion`.
   - Sertakan replay 110 u/s, 165 u/s, dan berhenti di tiap fase.
   - Uji juga di `tools/zila-v2/f1-preview.html`: taruh sheet baru sebagai
     `docs/bedroom-v2/f1-review/sheet-r3.webp`.

Satu arah (kiri) boleh dikirim lebih dulu untuk review gerak, sebelum keempat arah dibuat.

## 7. Cara memeriksa

```bash
python3 tools/zila-v2/f1_review_build.py
```

```bash
python3 tools/zila-v2/motion_audit.py <cel-dir> --cycle 60 --gate 110
```

```bash
node tools/zila-v2/test-f1-preview.cjs
```

Pratinjau: buka `tools/zila-v2/f1-preview.html`.

- Pilih karakter **F1 R2**, centang **banding dengan Renderer sekarang**.
- Pilih kecepatan, lalu jalan dengan panah/WASD atau d-pad.
- Tombol **Game sekarang / Usulan** mengganti aturan renderer.
- Titik kuning = tempat kaki mendarat; lingkaran biru = kaki yang sedang digambar.
- Halaman tetap jalan dengan renderer sekarang kalau sheet R2 gagal dimuat.

Animasi berdampingan (OG / R1 / R2, jarak sama, cel ditahan seperti di game):

| Arah | 72 u/s | 110 u/s | 165 u/s |
|---|---|---|---|
| Kiri | [animasi](f1-review/banding-left-72.webp) | [animasi](f1-review/banding-left-110.webp) | [animasi](f1-review/banding-left-165.webp) |
| Bawah | [animasi](f1-review/banding-down-72.webp) | [animasi](f1-review/banding-down-110.webp) | [animasi](f1-review/banding-down-165.webp) |
