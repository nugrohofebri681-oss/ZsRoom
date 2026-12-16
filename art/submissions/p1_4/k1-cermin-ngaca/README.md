# K1 · Bercermin

Kandidat untuk [Issue #110](https://github.com/nugrohofebri681-oss/ZsRoom/issues/110). Zila merapikan rambut lewat cermin dengan pose iseng, memiringkan bahu ketika menilai, lalu tersenyum puas. Ilustrasi Pink original, satu frame RGBA utuh, mengikuti Workflow Q dan acuan Policy R.

[Normal](normal.mp4) · [Pelan 3×](slow.mp4) · [Contact sheet](contact.png) · [Onion skin resmi](review-cermin-ngaca-original.jpg) · [Master PNG](masters.zip) · [Sumber asli](imagegen.png)

[Desktop](desktop-action.png) · [Android portrait](android-portrait-action.png) · [Android landscape](android-landscape-action.png) · [Idle akhir](android-portrait-ending.png)

| Klip | Cel | Total ms | Cue ubah ms |
|---|---:|---:|---:|
| idle | 2 | 1770 | — |
| ngaca | 7 | 2310 | — |

Frame ImageGen dipisah pada grid, diposisikan dengan rasio yang sama, lalu diekspor tanpa layer runtime. Resolusi tiap cel sumber lebih kecil dari kanvas master. Timing, cue serta koordinat ekspor ada pada [audit](timing-audit.json). Idle state yang memakai satu gambar bisa menyebut cel yang sama dua kali untuk validator.

Pengujian memakai fixture pada renderer ZAdegan asli di Chromium desktop dan emulasi layar A05 portrait/landscape. Bukti aksi adalah pose yang ditahan pada shell untuk screenshot. Callback state dalam fixture hanya menguji timing dan transisi idle. Tautan ke objek kamar, save/load, dialog final dan perubahan state produksi masuk wiring Claude setelah review. Bagian belakang atau tepi cermin menjaga satu karakter dalam frame dan menghindari refleksi ganda yang salah. [Laporan browser](browser.json) · [Validator](validator.txt) · [Lock sprite](zila-lock.txt)

Manifest mempertahankan status review. Approval milik pemilik.
