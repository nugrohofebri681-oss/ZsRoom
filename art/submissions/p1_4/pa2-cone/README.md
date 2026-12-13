# P01B · Cone vanila, popup Oyen

Kandidat untuk [Issue #116 A2](https://github.com/nugrohofebri681-oss/ZsRoom/issues/116) pada branch ZAdegan. Pink original, bentuk cone representatif. Art berstatus `review`. Gerbang persetujuan milik pemilik.

## Galeri dan sumber

- [Playback normal](normal.mp4) · [Playback pelan 3×](slow.mp4) · [Contact sheet](contact.png)
- [Master PNG 1440×1080](masters.zip) · [Lembar sumber penuh](penuh.png) · [Sebagian](sebagian.png) · [Hampir habis dan gigitan terakhir](hampir.png)
- [Timing dan asal tiap cel](timing-audit.json) · [Validator](validator.txt) · [Uji browser](browser.json) · [SHA-256](SHA256SUMS.txt)

ImageGen melukis Zila dan cone bersamaan dalam masing-masing pose. Pengolahan mencakup pemisahan cel pada lembar, pembersihan bintik alpha, registrasi asli, dan ekspor satu WebP transparan untuk tiap cel. Skala memakai resampling seragam dari cel terpilih. Master PNG memakai kanvas yang lebih besar daripada piksel sumber per cel. Master dan ekspor tetap dapat dibandingkan dengan lembar asli.

## Urutan konsumsi

| Level awal | Klip | Hasil |
|---|---|---|
| 100% | `jilat@penuh` | Turun ke 75%, dome kecil dengan bekas jilatan |
| 75% | `jilat@sebagian` | Turun ke 50%, tetap di grup visual sebagian |
| 50% | `jilat@sebagian` | Turun ke 25%, idle langsung menampilkan potongan kecil |
| 25% | `jilat@hampir` | Potongan cone terakhir digigit, tangan kosong pada 0% |

Setiap aksi 1.800 ms. Kontak utama ada pada cel indeks 4, dalam interval 865–1185 ms dan mencakup cue ZAdegan 1115 ms. Pada klip sebagian, sisa terlihat stabil mengikuti pemetaan dua level ke tahap visual yang sama. Entri idle sebagian, hampir dan habis menunjuk dua kali ke satu cel agar validator yang saat ini menghitungnya sebagai klip aksi menerima idle statis. Hanya ada satu aset gambar per idle dan mode reduced motion tetap memakai key cel.

Untuk review langsung, buka `index.html?seni=review`, outfit Pink original, lalu gunakan **Jilat** pada King Cone sampai habis. Perlakuan isi dan ekspresi ditinjau dalam video dan shell asli. Ada variasi kecil garis poni, tundukan kepala, dan lebar manset antarcel terlukis. Perpindahan dari sebagian ke hampir habis terjadi saat idle baru mulai. Claude masih perlu menilai apakah perpindahan itu terlalu kentara.

Tahap penuh memiliki cel kedip ImageGen 120 ms setelah 2200 ms idle. [Sumber kedip](blink-source.png) dan [bukti Android](android-idle-blink.png) tersedia.

## Revisi acting untuk review

Antisipasi penuh memakai mata membesar, alis naik dan mulut terbuka sesaat. Setelah gigitan terakhir, senyum miring dan kedip sebelah memberi rasa jahil. Tangan tetap kosong pada reaksi akhir dan waffle digigit hanya pada tahap hampir.

[Perbandingan sebelum dan sesudah](expressive-before-after.png) · [Asli editing ImageGen](expressive-source.png). Cel yang direvisi adalah `jilat-penuh-00.webp`, `jilat-hampir-06.webp`. Setiap pengganti diekspor dari ilustrasi utuh. Jenis klip, durasi, cue dan frame kontak yang mengubah state mengikuti kontrak lama. Validator dan playback diulang pada desktop dan emulasi Android portrait serta landscape. Penilaian artistik dan approval tetap pada Claude dan pemilik.
