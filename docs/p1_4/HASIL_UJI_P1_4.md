# P1.4 — Hasil uji, PoC dan status

Branch `claude/p1_4-inventory` (dari `claude/mixue-integrasi`, PR #104). Status: **Draft, belum di-approve, tidak di-merge.**
**Aturan Q (workflow seni wajib, `docs/WORKFLOW_SENI.md`).** Pemain hanya melihat popup animasi yang seninya dibuat Codex untuk aktivitas itu dan lolos review Claude. Sampai seni itu ada, setiap aksi berjalan dalam **bentuk ringkas**:
- state tetap berubah persis sama;
- satu baris muncul di bar dialog dan ada suara pelan;
- tidak ada gambar dipaksakan.

Close-up stand-in (frame idle V2 dan item yang digeser) **hanya untuk uji engine internal** (`?seni=sementara`), berlabel "ART SEMENTARA · uji internal". Video dan lembar kontak di bawah adalah bukti **engine**, bukan visual final.

## 1. Status per fase

| Fase | Status | Catatan |
|---|---|---|
| A. Inventory global | **Selesai, fondasi** | 14 kategori; state per instance; save `zsroom-tas-v1` dengan versi dan migrasi; barang cerita tidak bisa dibuang; letakkan di permukaan; UI krem hangat |
| B. Engine modular | **Selesai** | `inti/` berisi item, tas, aksi, tempat, konsumsi, popup, suara, dekat, tas-ui dan kamar. `kota/toko/meja.js` dan `konsumsi.js` dijadikan adaptor; Mixue memakai inventory global, tanpa inventory per toko |
| C. Popup animasi universal | **Engine selesai, seni sementara** | Timeline cue, kunci gerak, Esc atau ✕ batal dengan aman, SFX sinkron, adaptif (kecil, besar, sinema) |
| D. Konsumsi Mixue | **Logika selesai untuk 40 + 6 L** | Alat sedotan, jilat dan sendok dengan tahap penuh, sebagian, setengah, hampir dan kosong. Seni state final belum ada: masih level-canvas katalog P1.3, **bukan solusi final** |
| E. Duduk universal (#99) | **Kontrak saja** | Lihat §7 kontrak Codex. Belum diimplementasi, menunggu seni pose duduk |
| F. Kamar | **Usulan saja** | AUDIT §7 |
| N. Regresi lama | **Branch terpisah** | `claude/p1_4-regresi-uji`, lihat §5 |

## 2. Uji otomatis (Chromium Playwright, halaman game asli)

| Suite | Hasil |
|---|---|
| `tools/inti/test-inventory.cjs` (baru) | **33/33** (A–H engine dengan stand-in, Q1–Q6 yang dilihat pemain) |
| `tools/lokasi/test-mixue.cjs` | 38/38 |
| `tools/lokasi/test-mixue-r2.cjs` | 37/37 |
| `tools/lokasi/test-mixue-pesan.cjs` | 42/42 |
| `tools/lokasi/test-mixue-toko.cjs` | 28/28 |
| `tools/bedroom-v2/test-bedroom.cjs` | 131/131 |
| `tools/bedroom-v2/zila-d-audit.cjs` | 40/40 |
| `tools/zila-v2/test-android-a05.cjs` | 14/14 |
| `tools/bedroom-v2/test-interactions.cjs` | 36/37: gagal lama yang bergantung tanggal; sama seperti sebelum P1.4 |
| `tools/bedroom-v2/test-rc1.cjs` | 7/8: gagal lama, kecepatan di peta lain; sama seperti sebelum P1.4 |
| `zila_lock.py --check` | utuh, 63 file |

Isi test-inventory, per bagian:

- **A. Penyimpanan.**
  - Barang awal masuk sekali saja.
  - Instance 100% dan 40% tidak pernah digabung.
  - Save lama tanpa inventory dimigrasi.
  - JSON rusak disisihkan ke `-rusak-`, dan versi yang lebih baru disisihkan ke `-baru-`; tidak ada yang ditimpa.
  - Save outfit dan makeup tidak tersentuh.
- **B. Lintas peta.**
  - Pesanan diambil di Mixue → pintu → "bawa pulang" → masuk tas, dengan tiket A-07 dan ukuran tercatat → pulang ke kamar.
  - Diminum 3 dari 5 sedotan → "Simpan dulu", tersisa 40%.
  - Setelah reload, instance yang sama tetap 40%.
- **C. Konsumsi.**
  - Cone dijilat 4 kali lalu habis tanpa sisa.
  - Sundae 5 sendok, dan shake 5 sedotan; keduanya meninggalkan gelas kosong (kategori sampah).
  - Esc sebelum cue telan tidak mengubah apa pun. Esc sesudah cue menyimpan tepat satu langkah.
- **D. Kata kerja PoC.**
  - Kado: tidak bisa dibuang; dibuka → jepit pita.
  - Lipstik: tersimpan di store makeup yang sama dengan meja rias.
  - Camilan Oyen: hanya muncul di dekat Oyen, jumlahnya berkurang satu, ada suara meong.
  - Bunga: bisa dicium.
- **E. Penempatan.**
  - Polaroid, bunga dan gelas kosong diletakkan di meja teh.
  - Setelah ke Mixue, pulang, lalu reload: uid dan tempatnya sama, tidak ada yang hilang atau ganda.
  - Bisa diambil kembali.
- **F. Engine popup.**
  - Gerak terkunci saat popup terbuka.
  - 30 siklus buka/tutup: tidak ada DOM bocor, rAF berhenti setelah ditutup, vBusy kembali false.
  - Close-up mengikuti outfit (pink vs hitam).
  - Cue audio tercatat. Tidak ada error atau 404.
- **G. UI.**
  - Diuji di desktop serta emulasi A05 portrait (360×800) dan landscape (800×360).
  - Panel muat di layar, tanpa scroll horizontal.
  - Target sentuh minimal 36 px di tas dan minimal 40 px di popup; tombol tutup 44 px.

- **Q. Apa yang dilihat pemain** (tanpa `?seni=`).
  - Belum ada adegan yang lolos review, jadi minum dari tas berjalan ringkas: satu sedotan (100% → 80%), lalu baris "Segerr (sisa 80%)", suara sedotan, dan barang kembali ke tas. Popup tidak terbuka.
  - Kado, lipstik, camilan Oyen dan bunga mengubah state yang sama tanpa popup, dan stand-in tidak pernah digambar.
  - Meja Mixue memakai bentuk ringkas lewat adaptor P1.3.
  - Dengan manifest fixture berstatus `lolos`, pemutar memainkan frame berurutan idle → angkat → minum → turun. Item digambar di anchor tangan dan jari di atasnya, lalu level turun.
  - Adegan berstatus `review` hanya muncul di `?seni=review`.
  - Outfit tanpa frame mendapat bentuk ringkas, tidak pernah dipinjami outfit lain.

## 3. Performa

| Kondisi | FPS |
|---|---|
| Desktop, kamar dengan 10+ barang diletakkan | 60.3 |
| Desktop, popup terbuka | 60.3 (heap ±10 MB) |
| Emulasi A05 portrait, CPU ×4: kamar / popup | 60.3 / 60 |
| Emulasi A05 landscape, CPU ×4: kamar / popup | 60.7 / 55 |

**A05 di sini adalah emulasi Chromium** (viewport, sentuh, UA Android, CPU diperlambat ×4). **Belum diuji di HP fisik.**
Angka FPS tiap kali jalan sedikit berbeda (run sebelumnya: popup landscape 53).

## 4. Bukti visual

- Video PoC engine (desktop 1280×720, `?seni=sementara`): `docs/p1_4/video/p1_4-poc.mp4`.
  Dibuat ulang dengan `node tools/inti/demo-p1_4.cjs`.
- Lembar kontak: `docs/p1_4/bukti/kontak-p1_4.jpg`.
- Bukti per uji: `docs/p1_4/bukti/*.jpg`, `hasil-uji-inventory.json`. Untuk mode pemain: `q-pemain-minum.jpg` dan `q-pemutar-frame.jpg`.
- Audit seni semua interaksi semua peta: `docs/p1_4/AUDIT_SENI_INTERAKSI.md`. Workflow: `docs/WORKFLOW_SENI.md`.

## 5. Regresi lama (paket terpisah, tanpa seni)

- **test-interactions 36/37.** Momen meja "Hari yang manis" muncul bila 3 goal harian selesai, dan goal harian dipilih dari tanggal.
  - Pada tanggal tertentu, sesi uji tanpa sengaja menyelesaikan 3 goal, sehingga momen itu menutupi popup meja.
  - Perbaikan: tanggal uji dibuat tetap (`ZS_TEST_DATE`, default 2026-12-07). **Fitur momen tidak dihapus.**
- **test-rc1 7/8.** Uji ini meminta 165 u/s di semua peta non-V2.
  - Jogja, Sabang, Bromo dan Bali adalah tujuan cutscene: 0 u/s di sana sama seperti di `main`.
  - Dimsum memang 165/255.8 sejak dulu.
  - Audit dibandingkan dengan `main`. **Gerak Zila tidak diubah.**

## 6. Yang belum dan butuh persetujuan pemilik

- Seni popup final per outfit, dan seni state konsumsi untuk 46 produk: kontrak Codex.
- Pose duduk universal (#99).
- Uji di HP fisik.
- Aktivitas kamar baru: usulan di AUDIT §7.
- Kapasitas, berat dan lapar: **tidak ditambahkan**, sesuai arahan.
