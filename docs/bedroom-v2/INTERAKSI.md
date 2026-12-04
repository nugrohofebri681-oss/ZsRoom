# Interaksi kamar: level A / B / C

Setiap objek penting di kamar asli diklasifikasikan ke salah satu level berikut:

- **A — dialog bawah** (`ZDialog`): obrolan, deskripsi pendek, komentar.
- **B — panel fungsional tengah**: lemari, menu, galeri.
- **C — adegan bergambar** (`ZScene`): close-up, hotspot yang bisa diketuk, aksi kecil
  beberapa langkah.

Acuan Level C adalah popup elus kucing yang sudah ada.

Art untuk adegan C dibuat oleh Codex. Brief-nya ada di `CODEX_BRIEF_AKTIVITAS.md`. Sampai
art itu ada, setiap adegan memakai potongan art kamar asli dengan label
**"ART SEMENTARA · crop kamar"**. Alur, hotspot, dan tesnya sudah berfungsi penuh, jadi art
baru tinggal dipasang tanpa mengubah kode.

| Objek | Level | Isi sekarang | Status art | Paket Codex |
|---|---|---|---|---|
| Kucing / kasur kucing | **C** | Elus, ajak main, dengerin meong, ngobrol | Art lama 2 frame | S8 (opsional, upgrade reaksi) |
| Meja rias | **C** | Makeup 12 alat, sebelum/sesudah, cermin | Campur (lihat `AUDIT_LEMARI_MAKEUP.md`) | S6 |
| Laptop (ZILA-PC) | **C** | Surat, game, galeri, catatan | Gaya layar lama | S7 |
| **Kasur** | **C** (baru) | Bantal, bantal hati, beruang, selimut, lampu (= lampu kamar asli). Tidur hanya bisa saat lampu mati, lalu masuk alur tidur lama (telpon Febri) | Sementara | **S1** |
| **Jendela** | **C** (baru) | Langit (bintang), tirai buka/tutup, siram tanaman, pajangan kucing | Sementara | **S2** |
| **Rak buku** | **C** (baru) | Komik dan novel → mode baca (halaman dibalik), boneka, tanaman, catatan → jurnal | Sementara. Halaman komik baru berupa panel teks | **S3** |
| **Meja teh** | **C** (baru) | Tuang → minum (cooldown 90 detik tetap), lilin, buku resep, tanaman | Sementara. Cangkir masih placeholder CSS berlabel | **S4** |
| **Dinding foto** | **C** (interactable baru) | 5 foto dengan cerita singkat, neon on/off | Sementara | **S5** |
| Meja belajar | B → C | Sheet laptop / jurnal / foto / fokus. Laptop membuka ZILA-PC | Crop kamar | S7 |
| Lemari | B | Pilih 8 outfit, tersimpan | Preview outfit lama | F3 (brief karakter) |
| Cermin | B | Pose ngaca, pantulan makeup | Art lama | S6 |
| Lampu tidur | A | Toggle dan celetukan. Juga bisa lewat adegan kasur | — | — |
| Pintu | A | Keluar kamar | — | — |

## Diusulkan, belum dibuat

| Objek | Level | Alasan |
|---|---|---|
| Kabinet samping kanan (bingkai foto + lilin) | C "kotak kenangan" | Benda pribadi yang lucu. Butuh art close-up laci |
| Rak dinding di atas kasur (buku, lilin) | A | Cukup komentar pendek |
| Sandal di samping kasur | A | Komentar pendek, terutama pagi hari |
| Poster dinding kiri | A | Komentar pendek |

## Aturan yang dijaga

- **Ketentuan semua adegan.** Ada tombol tutup bulat, Esc, dan ketuk di luar kartu untuk
  keluar. Selama adegan terbuka Zila tidak bergerak (`vBegin`/`vEnd`). Hotspot minimal
  36 px.
- **Hotspot.** Titik putih berdenyut menandai tempat yang bisa diketuk. Setelah dicoba,
  titiknya meredup.
- **Teks.** Teks adegan muncul di baris kertas di dalam kartu, bukan di dialog bawah.
  Semua kalimat ada di `ZILA_LINES.scene` (suara: `docs/ZILA_VOICE.md`).
- **Tata letak.**
  - Portrait: kartu menjadi sheet bawah selebar layar.
  - Landscape pendek: gambar di kiri, teks dan tombol di kanan.
- **Kasur.** Zila rebahan di kamar selama adegan terbuka dan bangun sendiri setelah
  ditutup.
