# P-C2 · Membuka kado kecil

Kandidat [Issue #118 C2](https://github.com/nugrohofebri681-oss/ZsRoom/issues/118). Zila Pink membuka kotak salmon berpita merah dan mengangkat jepit pita. Desain kotak dan jepit mengikuti kandidat item inventory. Dua jepit bunga milik Zila tetap terlihat.

- [Normal](normal.mp4) · [Pelan 3×](slow.mp4) · [Contact sheet](contact.png) · [Master](masters.zip) · [Asli ImageGen](imagegen.png)
- [Android portrait](android-portrait.png) · [Android landscape](android-landscape.png) · [Desktop](desktop.png)
- [Timing](timing-audit.json) · [Validator](validator.txt) · [Browser](browser.json)

Satu idle terbungkus dan delapan cel aksi, total 2600 ms. Saat ubah 1500 ms, cel indeks 5 mengangkat jepit di atas kotak. Pada browser pengujian perubahan kado dibuka dan satu jepit masuk koleksi pada cue. Selama review, periksa apakah pergeseran pita pada awal aksi dan perubahan sudut tutup cukup halus pada skala popup. Box dan jepit sudah menjadi bagian dari cel utuh. Status review, dengan persetujuan visual milik pemilik.

## Revisi acting untuk review

Saat tutup terangkat, mata dan alis naik dengan mulut kecil terkejut. Setelah jepit terangkat, senyum terbuka dan mata melengkung memperlihatkan kegembiraan. Kado dan jepit baru tetap terlihat pada cel akhir.

[Perbandingan sebelum dan sesudah](expressive-before-after.png) · [Asli editing ImageGen](expressive-source.png). Cel yang direvisi adalah `buka-03.webp`, `buka-07.webp`. Setiap pengganti diekspor dari ilustrasi utuh. Jenis klip, durasi, cue dan frame kontak yang mengubah state mengikuti kontrak lama. Validator dan playback diulang pada desktop dan emulasi Android portrait serta landscape. Penilaian artistik dan approval tetap pada Claude dan pemilik.
