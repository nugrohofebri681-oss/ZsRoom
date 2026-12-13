# P-B · Zila memakai lipstik rose

Kandidat [Issue #117](https://github.com/nugrohofebri681-oss/ZsRoom/issues/117). Sembilan ilustrasi baru Pink original dengan cermin tangan. Permukaan cermin menghadap Zila. Kamera memperlihatkan sisi belakang cermin agar fokus gambar tetap pada aksi di bibir dan pose tangan.

- [Video normal](normal.mp4) · [Pelan 3×](slow.mp4) · [Contact sheet](contact.png) · [Master](masters.zip) · [Asli ImageGen](imagegen.png)
- [Android portrait](android-portrait.png) · [Android landscape](android-landscape.png) · [Desktop](desktop.png)
- [Timing](timing-audit.json) · [Validator](validator.txt) · [Browser](browser.json) · [Checksum](SHA256SUMS.txt)

Idle dua cel, termasuk kedip. Aksi tujuh cel, 2300 ms. Rangkaian membuka tabung, mengangkat lipstik, mengoles, mengatupkan bibir dan melihat hasil. Penanda ubah 1500 ms berada saat lipstik sudah diturunkan setelah oles, pada cel indeks 5. Uji browser memakai aksi Pakai pada lipstik di kamar dan memeriksa counter penggunaan bertambah satu di dekat cue. Warna bibir dibuat halus; perbedaan paling jelas pada master. Transisi membuka tutup terjadi selama perubahan dua pose, sehingga tutup perlu diperiksa pada playback pelan. Status review, dengan persetujuan pemilik tetap terbuka.

## Revisi acting untuk review

Saat mendekati bibir atas, Zila menatap hasil dengan alis tidak simetris dan bibir agak mengerucut. Pada akhir aksi, ia mengangkat dagu dan tersenyum puas saat memeriksa cermin.

[Perbandingan sebelum dan sesudah](expressive-before-after.png) · [Asli editing ImageGen](expressive-source.png). Cel yang direvisi adalah `oles-02.webp`, `oles-06.webp`. Setiap pengganti diekspor dari ilustrasi utuh. Jenis klip, durasi, cue dan frame kontak yang mengubah state mengikuti kontrak lama. Validator dan playback diulang pada desktop dan emulasi Android portrait serta landscape. Penilaian artistik dan approval tetap pada Claude dan pemilik.

Satu uji paralel sempat mengamati cue pada 1759 ms untuk target 1500 ms. Uji ulang terpisah, tanpa perubahan durasi atau toleransi, mengamati 1598 ms pada desktop, 1520 ms pada Android portrait, dan 1509 ms pada Android landscape. Bukti pada browser.json berasal dari uji ulang.
