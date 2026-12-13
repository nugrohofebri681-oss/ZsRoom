# P01C · Sundae dan sendok, popup Oyen

Kandidat [Issue #116 A3](https://github.com/nugrohofebri681-oss/ZsRoom/issues/116). Zila Pink original dengan cup krem bergaris merah. Lembaran ImageGen melukis tangan kiri menahan cup dan kanan mengangkat sendok. Cel dipisahkan dari lembar, dibersihkan pada alpha, dan diregistrasi sebagai frame utuh.

- [Normal](normal.mp4) · [Pelan 3×](slow.mp4) · [Contact sheet](contact.png) · [Onion skin](review-makan-sendok-sundae-original.jpg)
- [Master PNG](masters.zip) · [Asli penuh](penuh.png) · [Asli sebagian](sebagian.png) · [Asli hampir dan habis](hampir.png)
- [Android portrait, kosong](android-5-habis.png) · [Android landscape](android-landscape.png) · [Desktop](desktop.png)
- [Timing](timing-audit.json) · [Validator](validator.txt) · [Browser](browser.json) · [Checksum](SHA256SUMS.txt)

| Awal | Aksi | Akhir |
|---|---|---|
| 100% | suap@penuh | 80%, permukaan turun setelah kontak |
| 80%, 60%, 40% | suap@sebagian | 60%, 40%, 20%, tanpa kembali ke spiral penuh |
| 20% | suap@hampir | 0%, cup tetap di tangan dengan noda saus |

Aksi berlangsung 1700 ms. Sendok mencapai bibir di cel indeks 4, pada interval 800–1090 ms yang memuat cue existing 1055 ms. Tampilan akhir tetap memperlihatkan cup dan sendok. Klip sebagian melayani tiga level melalui satu tahap visual yang diminta kontrak. Idle sebagian, hampir dan habis memakai dua referensi ke satu aset karena validator menghitung idle bertahap sebagai klip aksi.

Buka index.html?seni=review, pilih Zila Pink, lalu **Suap** pada Sundae Original. Periksa pada playback pelan apakah perubahan cup sesudah suapan terasa halus. Ada sedikit variasi tundukan kepala dan kilap sendok antarcel gambar. Beda tahap hampir dan habis terutama terbaca pada suapan terakhir serta sisa yang terlihat di dalam cup. Android telah diemulasi melalui Chromium.

Tahap penuh memiliki cel kedip ImageGen 120 ms setelah 2200 ms idle. [Sumber kedip](blink-source.png) dan [bukti Android](android-idle-blink.png) tersedia.

## Revisi acting untuk review

Sebelum menyendok, Zila menilai arah sendok dengan alis fokus. Setelah suapan, Zila tersenyum lebar dengan mata menyipit dan pipi terangkat. Cup pada cel reaksi tetap berada di kondisi sebagian.

[Perbandingan sebelum dan sesudah](expressive-before-after.png) · [Asli editing ImageGen](expressive-source.png). Cel yang direvisi adalah `suap-penuh-00.webp`, `suap-penuh-05.webp`. Setiap pengganti diekspor dari ilustrasi utuh. Jenis klip, durasi, cue dan frame kontak yang mengubah state mengikuti kontrak lama. Validator dan playback diulang pada desktop dan emulasi Android portrait serta landscape. Penilaian artistik dan approval tetap pada Claude dan pemilik.
