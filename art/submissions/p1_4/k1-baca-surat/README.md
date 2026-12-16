# K1 · Baca surat

Kandidat untuk [Issue #110](https://github.com/nugrohofebri681-oss/ZsRoom/issues/110). Zila ingin tahu, membuka amplop, membaca lalu tersipu atau tersenyum. Idle akhir mempertahankan surat terbuka. Ilustrasi Pink original, satu frame RGBA utuh, mengikuti Workflow Q dan acuan Policy R.

[Normal](normal.mp4) · [Pelan 3×](slow.mp4) · [Contact sheet](contact.png) · [Onion skin resmi](review-baca-surat-original.jpg) · [Master PNG](masters.zip) · [Sumber asli](imagegen.png)

[Desktop](desktop-action.png) · [Android portrait](android-portrait-action.png) · [Android landscape](android-landscape-action.png) · [Idle akhir](android-portrait-ending.png)

| Klip | Cel | Total ms | Cue ubah ms |
|---|---:|---:|---:|
| idle | 2 | 1770 | — |
| idle@dibuka | 2 | 1800 | — |
| buka | 6 | 2300 | 1170 |
| baca | 7 | 2650 | 1300 |

Frame ImageGen dipisah pada grid, diposisikan dengan rasio yang sama, lalu diekspor tanpa layer runtime. Resolusi tiap cel sumber lebih kecil dari kanvas master. Timing, cue serta koordinat ekspor ada pada [audit](timing-audit.json). Idle state yang memakai satu gambar bisa menyebut cel yang sama dua kali untuk validator.

Pengujian memakai fixture pada renderer ZAdegan asli di Chromium desktop dan emulasi layar A05 portrait/landscape. Bukti aksi adalah pose yang ditahan pada shell untuk screenshot. Callback state dalam fixture hanya menguji timing dan transisi idle. Tautan ke objek kamar, save/load, dialog final dan perubahan state produksi masuk wiring Claude setelah review. Aksi dasar generik dapat dipilih Claude menurut isi. Belum ada varian ilustrasi terpisah untuk tiap isi surat. [Laporan browser](browser.json) · [Validator](validator.txt) · [Lock sprite](zila-lock.txt)

Manifest mempertahankan status review. Approval milik pemilik.

## Polish kontinuitas

Cel `buka-05` tidak memperlihatkan amplop setelah Zila mengeluarkan surat. Amplop kemudian muncul kembali di atas meja. Playback kini berpindah dari pose yang masih memegang amplop ke pose yang memperlihatkannya sudah diletakkan. Cel lama diarsipkan bersama master lossless dan gambar aktif dipertahankan byte-identik. Durasi total, cue perubahan state, dan gambar frame kunci tetap sama. Seluruh klip baca dan idle akhir mempertahankan surat dalam kondisi terbuka.

[Perbandingan animasi 1×](polish/perbandingan-1x.mp4) · [Onion skin masalah R1](polish/r1-amplop.jpg). Pada video, R1 di kiri dan polish di kanan.
