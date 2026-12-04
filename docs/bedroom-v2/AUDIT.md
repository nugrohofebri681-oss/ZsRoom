# Audit Kamar OG — Bedroom V2

Branch `claude/og-bedroom-v2`. Cakupan: kamar asli Zila saja. Sanur S02 dan map lain tidak
disentuh. Art kamar asli (`assets/kamar/latar-kamar*.webp`) tidak diganti. Semua sprite lama
tetap ada untuk rollback.

Label yang dipakai:

- **[TERBUKTI]** sudah diukur atau direproduksi, dengan bukti.
- **[DUGAAN]** masuk akal, tapi belum dibuktikan.

## 1. Peta implementasi

| Bagian | File | Catatan |
|---|---|---|
| Loop game, `P`, `drawPlayer`, `interact`, `update`, `solids`, `interactables` | `index.html` | `P.speed` 165 u/s, lari ×1,55. Kaki = kotak 34×22 u |
| Kamera, HUD, cue, interaksi kamar (`MINE`, `ROUTE`) | `room.js` | Portrait: kamera mengikuti Zila |
| Lemari, cermin, kucing, outfit (`L.outfit`, save `zila-lemari-v1`) | `kamar/lemari.js` | Punya override `drawPlayer` lama (bob 1,3 px) |
| Animasi jalan outfit lemari (`room-<outfit>`) | `motion.js`, `navigation.js` | Override `Motion.draw` |
| Sheet aktivitas meja/kasur (ZDesk, ZBed) | `kamar/aktivitas.js` | |
| Popup umum (ZUI sheet / momen) | `kamar/ui.js`, `kamar/ui.css` | |
| Album foto | `kamar/album.js` | |
| **Baru:** renderer Zila V2 | `kamar/zila-v2.js` | Satu renderer untuk semua outfit |
| **Baru:** kotak dialog bawah | `kamar/zdialog.js`, `kamar/zdialog.css` | Dipakai ulang map lain |
| **Baru:** tema modal krem | `kamar/cream.css` | Hapus file = rollback |

Urutan script menentukan rantai wrapper:
`dialog.js → zdialog.js → ui.js → lemari.js → makeup.js → … → motion.js → navigation.js → room.js → aktivitas.js → album.js → zila-v2.js`.

## 2. Bug utama: jalan Zila terasa aneh setelah ganti outfit

Reproduksi: pilih outfit lemari mana pun (maroon, coklat, hitam, putih, biru, krem), lalu
jalan ke 4 arah. Bukti:

- `audit/jalan-sebelum.webp`: 8 sampel per outfit × arah, dengan garis lantai hijau;
- `audit/sprite-inventaris.webp`: semua gambar sumber berdampingan.

| # | Temuan | Status | Bukti / ukuran |
|---|---|---|---|
| 1 | Outfit lemari mencampur dua gambar yang berbeda: pose diam dari `lemari-aktivitas-<c>-<dir>` dan langkah dari `walk-room-<c>`. Rasio kepala:badan berbeda 7–14% di antara keduanya, jadi bentuk tubuh "melompat" di setiap siklus | [TERBUKTI] | Tinggi hasil head-match: sheet langkah ±263–281 px, pink asli ±247–253 px (`manifest.json`, `headMatchHeight`) |
| 2 | Dua gaya bayangan bergantian (bayangan pose diam ≠ bayangan langkah) | [TERBUKTI] | `jalan-sebelum.webp` |
| 3 | Bob 1,3 px hanya diterapkan di frame diam, tidak di frame langkah | [TERBUKTI] | `lemari.js` override `drawPlayer` |
| 4 | Frame berganti berdasarkan waktu (`P.frame += dt*8`), sedangkan kecepatan lari 1,55×. Akibatnya kaki meluncur | [TERBUKTI] | Langkah tetap 8 fps pada 165 dan 256 u/s |
| 5 | Pink asli memakai 3 frame. Outfit lemari memakai 2 pose langkah. Jumlah frame dan iramanya berbeda antar-outfit | [TERBUKTI] | `jalan-sebelum-static.json`: 0 = pink/santai, 1–2 = outfit lemari |
| 6 | Sliver piksel di tepi frame kiri/kanan maroon/coklat/hitam | [TERBUKTI] | Diperbaiki dengan `largest_block` di `build_atlas.py` |
| 7 | Pose duduk/rebahan hanya ada untuk pink. `drawPlayer` memeriksa nama pose yang tidak pernah diset `setPose` | [TERBUKTI] | `index.html` `drawPlayer`/`setPose` |
| 8 | Proporsi sheet langkah lemari tidak cocok dengan Art Bible v2 (kepala lebih kecil) | [TERBUKTI] | Tidak bisa diperbaiki dengan skala. Butuh art baru dari Codex |
| 9 | Frame jalan sementara gagal validator: tengah telapak bergeser (down 105,8/116,3, up 120,5, left 100,4) dan right-0 menyentuh tepi kanvas | [TERBUKTI] | `tools/zila-v2/check_frames.py` pada atlas `v2-temp/original` |

### Yang sudah diperbaiki di kode (sementara, tanpa art baru)

`kamar/zila-v2.js` menggantikan semua jalur gambar Zila di kamar:

- **Satu atlas per outfit, ukuran sama untuk semua.** Frame 224×272, pivot (112,264), tinggi 246 px, 95 u.
- **Satu bayangan** untuk semua outfit.
- **Fase jalan dari jarak tempuh** (15 u per fase), sehingga kaki tidak meluncur saat jalan maupun lari.
- **Duduk di meja dan rebahan di kasur untuk semua outfit.** Kursi dan selimut dipotong dari art kamar bersih sebagai occluder, jadi tidak ada art baru.

Bukti setelahnya: `audit/jalan-sesudah.webp` dan `zila-v2-atlas.webp`.

**Batas yang jujur.** Atlas di `assets/karakter/zila/v2-temp/` adalah **placeholder teknis**:
art OG yang dinormalkan, **bukan art final**. Outfit lemari tetap memakai dua gambar
yang berbeda proporsi (diam ≠ langkah). Gejalanya berkurang, tapi tidak bisa hilang
tanpa art baru. Ini pekerjaan Codex. Lihat `CODEX_BRIEF_ZILA_V2_FOUNDATION.md`.

## 3. Inventaris interaksi kamar

> Diperbarui: jendela, rak buku, kasur, meja teh, dan dinding foto (baru) sekarang menjadi adegan Level C. Lihat `INTERAKSI.md`. Tabel di bawah ini adalah kondisi **sebelum** pembaruan itu.

| Objek | Sekarang | Mode tampilan (UI_RULES) | Status |
|---|---|---|---|
| Lemari | Popup lemari, pilih 8 outfit, tersimpan | B panel | Jalan. Preview outfit masih memakai art lama |
| Cermin | Popup lemari mode cermin | B panel | Jalan |
| Meja rias | Scene makeup 12 alat | C scene | Jalan. Art alat masih campur (lihat `AUDIT_LEMARI_MAKEUP.md`) |
| Meja / laptop | Zila duduk → sheet (laptop, jurnal, foto, fokus) → ZILA-PC | B panel + C scene | Jalan. Berdiri lagi otomatis saat semua panel ditutup |
| Kasur | Zila rebahan → sheet (rebahan, HP, tidur, telpon) | B panel | Jalan. **Kurang:** scene tidur/bangun bergambar |
| Lampu tidur | Toggle, tersimpan di `zsroom-kamar-v1` | A bark | Jalan |
| Jendela | Satu kalimat sesuai waktu | A dialog | **Kurang:** scene "melihat keluar" (C) butuh ilustrasi |
| Rak buku | Sheet → baca komik (bark), jurnal, rapihin | B panel | **Kurang:** halaman baca bergambar (C) |
| Meja teh | Minum, cooldown 90 detik | A bark | Jalan |
| Kucing / kasur kucing | Popup lemari mode kucing | B panel | **Kurang:** scene main dengan kucing (C) |
| Pintu | Keluar kamar | — | Jalan (di luar cakupan) |

Tidak ada tombol yang diam saja: setiap aksi di sheet memanggil fungsi yang sudah
diperiksa. Setiap panel punya tombol tutup, dan Esc juga menutup.

## 4. Save

| Kunci | Isi | Status |
|---|---|---|
| `zila-lemari-v1` | `L.outfit` dan data lemari | Tidak diubah. Renderer V2 hanya membacanya |
| `zsroom-kamar-v1` | Lampu, mood, energi, tujuan harian | Tidak diubah |
| Album | Kunci album yang sudah ada | Tidak diubah |

Tidak ada migrasi baru. Save lama tetap terbaca.

## 5. Dugaan yang belum dibuktikan

- [DUGAAN] Ada titik di belakang lemari/rak tempat Zila bisa tergambar di depan furnitur
  karena `solids` lebih kecil dari sprite. Pemeriksaan sampling sudah direncanakan di
  tes Checkpoint E.
- [DUGAAN] Dengan 8 atlas WebP (575–765 KB masing-masing, total ±5 MB), memori perangkat kelas
  bawah bisa terbebani. Saat ini atlas dimuat satu per satu, outfit aktif lebih dulu.
