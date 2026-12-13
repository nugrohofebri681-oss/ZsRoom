# Batch K1: integrasi penuh dan review visual

Status: semua 11 adegan K1 (Codex PR #133–#143) dan toples camilan (#143) sudah masuk lewat gameplay biasa di kamar.
Semua adegan tetap `status: "review"` dan `approved: false`. Pemain biasa masih mendapat popup/sheet lama.
Untuk mencoba versi baru, buka game dengan `?seni=review`.

Kode utama ada di `inti/kamar-k1.js` dan dimuat setelah `inti/kamar.js`.
K1 tidak memakai engine baru. Isinya:

- ZAdegan, yaitu bingkai popup Oyen yang sama;
- data ADEGAN di `inti/data/adegan.js`;
- dialog di `ZILA_LINES.k1` (`kamar/dialog.js`), dengan wajah eksplisit;
- state kamar `ZR` (`zsroom-kamar-v1`);
- tas ZTas.

## Review visual (13 catatan kepala bergeser)

Semua frame sudah dilihat dalam contact sheet. Pasangan frame yang diberi catatan juga dibandingkan dalam ukuran besar.

| PR | Adegan | Catatan validator | Penilaian |
|---|---|---|---|
| #133 | kasur-tidur | 3: kepala turun saat menguap, rebah, dan bangun | Disengaja: menguap → merosot → berbaring, lalu menggeliat → duduk. Wajah dan ukuran kepala konsisten. |
| #134 | oyen-elus / oyen-main | 6: kepala condong saat mengangkat mainan | Disengaja: badan condong mengikuti mainan, dan Oyen tetap kucing tuxedo yang sama. |
| #135 | meja-belajar | 1 | Disengaja: tangan ke dahi, lalu dagu di tangan. |
| #136 | meja-rapikan | 1 | Disengaja: badan condong saat menyusun buku. |
| #142 | meja-ketik | 2 | Disengaja: mendekat ke layar, lalu mundur berpikir. |

- Tidak ada lompatan yang tidak wajar, perubahan ukuran kepala, perubahan identitas wajah, atau benda yang pindah tanpa sengaja.
- `review_seni` menemukan 0 kegagalan keras di 11 adegan.
- **Tidak ada frame yang perlu revisi Codex.**

Catatan kecil yang tidak menghalangi:
- **rias-skincare:** toples krim baru muncul di antara idle dan `oles-krim`. Ini bisa dirapikan kalau Codex kebetulan menyentuh adegan ini lagi.
- **kasur-tidur:** `bangun` berakhir dengan Zila duduk di tepi kasur, padahal idle awalnya di bawah selimut. Karena itu Claude memakai `idle@bangun`, yang mengulang frame terakhir `bangun`. Tidak ada artwork baru yang dibuat.

## Panduan lokasi dan akses (mode review)

| Aktivitas | Cara membuka | Adegan | Efek state (di cue) |
|---|---|---|---|
| Elus Oyen | Dekati Oyen atau kasur kucing → E | oyen-elus | Target harian "kucing" |
| Main dengan Oyen | Popup Oyen → **Ajak main** (adegan berganti di popup yang sama) | oyen-main | Tidak ada, hanya untuk senang-senang |
| Kasih camilan | Popup Oyen → **Kasih camilan** (adegan Batch P) | kasih-oyen | Camilan berkurang 1 |
| Ambil camilan | **Toples** di kiri kasur kucing → E, atau popup Oyen → **Ambil camilan di toples** | — | Stok toples → tas (maks. 3 di tas) |
| Tidur / bangun | Kasur → **Tidur** → Bobo → Bangunin / Biarin bobo | kasur-tidur | Target "kasur"; idle berubah ke tidur, lalu bangun |
| Main HP | Kasur → **Scroll** | kasur-hp | Tidak ada; setelah 3 video Zila mengantuk, setelah 4 muncul tombol "Bobo aja" |
| Belajar | Meja → **Fokus** (3 bagian per hari) | meja-belajar | `study` +1 per bagian, meja jadi berantakan, target "belajar" di bagian 3 |
| Rapikan meja | Meja → **Rapikan meja**, atau ditawarkan setelah belajar selesai | meja-rapikan | `meja = 'rapi'` |
| Baca surat | Meja → **Baca surat** | baca-surat | `surat.dibuka[id]` (3 surat fiksi, tanpa data pribadi) |
| Tulis jurnal | Meja → **Tulis jurnal** → pilih rasa → pilih kalimat | jurnal-tulis | `journal[hari]`, target "jurnal", lalu momen jurnal |
| Laptop | Meja → **Laptop** → Ngetik bentar / Buka ZILA-PC | meja-ketik | Target "meja" saat dibuka; ZILA-PC tetap tersedia |
| Cermin | Cermin → **Coba pose** → jawab "Cantik!" / "Biasa aja" | cermin-ngaca | Target "cermin"; "Pilih baju" ke lemari |
| Skincare | Meja rias, atau tas → pelembap/bedak → **Pakai** | rias-skincare | `meta.dipakai` +1 dan `M.done.skin/powder`; **Dandan lengkap** membuka makeup lama |

Pemain biasa, atau outfit selain Pink original, mendapat jalur lama untuk semuanya. Popup Oyen asli tetap menjadi fallback.

## Kehidupan kamar (Policy R)

Setiap aktivitas punya alur awal → proses → respons emosional → akhir yang wajar. Kalimat diambil bergiliran dari pool di `ZILA_LINES.k1`, jadi pengulangan tidak memberi kalimat yang sama.

Tidak semua aktivitas mengubah mood, energi, atau target harian:
- main Oyen, main HP, dan menjawab cermin hanya untuk senang-senang;
- laptop hanya menghitung target "meja", sama seperti ZILA-PC sebelumnya.

## Kontinuitas

Hal berikut diuji oleh `tools/inti/test-k1.cjs`:

- **Meja:** meja yang sudah rapi tetap tampil `idle@rapi` dengan tombol "Selesai" saja. Belajar lagi membuat meja berantakan lagi, karena itu bagian dari cerita.
- **Surat:** surat yang sudah dibuka tetap terbuka (`idle@dibuka`), juga setelah reload. Setelah semua surat dibuka, surat lama bisa dibaca ulang.
- **Skincare:** pelembap dan bedak hanya tercatat di cue.
- **Jurnal dan belajar:** tidak pernah bertambah dua kali dalam satu hari.
- **Tidur:** setelah bangun, idle menjadi `idle@bangun`.
- **Batal:** membatalkan sebelum cue (Esc atau tombol di tengah klip) tidak mengubah apa pun. Ini diuji untuk tidur, rapikan, surat, rias, jurnal, dan belajar.
- **Toples:** stok tidak berkurang dua kali, dan memberi makan Oyen memakai tepat satu camilan. Stok dan tas tetap sama setelah reload, tanpa tumpukan ganda.
- **Pindah map:** selama popup terbuka, pintu tidak bisa dipakai. Mixue tidak punya adegan K1, dan saat kembali ke kamar semua state masih utuh.

Audit tampilan di peta utama:
- Meja berantakan/rapi dan surat terbuka saat ini hanya terlihat di popup, karena belum ada aset furnitur untuk peta.
- Claude tidak menggambar overlay sendiri.
- Aset yang bisa diminta dari Codex nanti, jika pemilik setuju:
  - overlay meja rapi dan berantakan;
  - overlay kasur kusut atau rapi;
  - ikon surat untuk tas.

## Toples camilan (#143)

- Letaknya di (1100, 590), di kiri kasur kucing.
- Digambar dengan urutan y bersama Zila, dan punya bayangan kontak elips yang halus.
- Punya area solid kecil, jadi jalur ke kasur kucing tidak terhalang.
- Gambar mengikuti stok:

  | Stok | Gambar |
  |---|---|
  | 4–6 | penuh |
  | 1–3 | sedikit |
  | 0 | kosong |

- Isi ulang harian sementara (menjadi 6) tetap ada.
- Tidak ada rasa lapar dan tidak ada hukuman.

## Performa

ZAdegan memuat gambar secara lazy per adegan. Saat pindah adegan, cache gambar adegan lain dilepas (`lepas`), jadi cache hanya berisi satu paket adegan.

| Pengukuran | Desktop | A05 portrait (CPU 4×) | A05 landscape (CPU 4×) |
|---|---|---|---|
| Buka pertama sampai frame tampil | 13 ms | maks. 138 ms | maks. 104 ms |
| Frame terlambat saat klip | 0 dari 131 (terburuk 17 ms) | 0 dari 75 (terburuk 50 ms) | 0 dari 124 (terburuk 33 ms) |
| Buka/tutup 20× | rata-rata 62 ms, tidak ada popup yang tertinggal | — | — |
| Cache gambar | maks. 16 | — | — |
| Heap JS | 8,3 → 8,4 MB | — | — |

Di A05 portrait dan landscape, semua popup K1 dan tombolnya muat di layar.

Bukti ada di `docs/p1_4/k1/`:
- `hasil.json`;
- `desktop-room.jpg`, `toples.jpg`, `a05-portrait.jpg`, `a05-landscape.jpg`;
- `demo-kehidupan-kamar.mp4` (sekitar 2 menit).

## Keterbatasan

- Adegan K1 hanya tersedia untuk outfit Pink original. Outfit lain memakai jalur lama.
- Pemain biasa baru mendapat K1 setelah pemilik mengubah `approved: true`.
- State meja dan surat belum tampil di peta utama karena belum ada asetnya.
- Isi surat baru 3 (fiksi). Setelah semua terbuka, surat lama bisa dibaca ulang.
- Kasur membuka ZScene `bedScene`, jadi K1 dipasang di sana. Sheet `ZBed` lama juga diberi jalur K1 yang sama sebagai cadangan.
- Isi ulang toples masih harian dan sementara. Belum ada sistem belanja.

## Checklist kesiapan K2 (belum dimulai, menunggu review pemilik)

- [ ] Pemilik selesai meninjau visual Batch P dan K1 di link review.
- [ ] Pemilik memutuskan `approved: true` per adegan K1, jika diinginkan.
- [ ] Keputusan aset furnitur peta (meja rapi/berantakan, kasur, ikon surat) diminta ke Codex atau tidak.
- [ ] Daftar outfit K2 dan urutan produksinya disetujui. Tujuh outfit lain belum diproduksi.
- [ ] Kontrak frame K2 sama dengan K1: frame utuh, `ubah` di manifest, `idle@<tahap>` untuk state yang menetap.
- [ ] Regresi penuh tetap hijau sebagai titik awal.
