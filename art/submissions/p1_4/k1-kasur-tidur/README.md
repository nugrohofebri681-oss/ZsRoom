# K1 · Tidur dan bangun

Kandidat untuk [Issue #110](https://github.com/nugrohofebri681-oss/ZsRoom/issues/110). Zila tampak lelah, menguap, lalu terlelap. Saat bangun ia menggeliat dan beranjak duduk kembali. Ilustrasi Pink original, satu frame RGBA utuh, mengikuti Workflow Q dan acuan Policy R.

[Normal](normal.mp4) · [Pelan 3×](slow.mp4) · [Contact sheet](contact.png) · [Onion skin resmi](review-kasur-tidur-original.jpg) · [Master PNG](masters.zip) · [Sumber asli](imagegen.png)

[Desktop](desktop-action.png) · [Android portrait](android-portrait-action.png) · [Android landscape](android-landscape-action.png) · [Idle akhir](android-portrait-ending.png)

| Klip | Cel | Total ms | Cue ubah ms |
|---|---:|---:|---:|
| idle | 2 | 1770 | — |
| idle@tidur | 2 | 1770 | — |
| tidur | 7 | 2600 | 1900 |
| bangun | 7 | 2390 | 1920 |

Frame ImageGen dipisah pada grid, diposisikan dengan rasio yang sama, lalu diekspor tanpa layer runtime. Resolusi tiap cel sumber lebih kecil dari kanvas master. Timing, cue serta koordinat ekspor ada pada [audit](timing-audit.json). Idle state yang memakai satu gambar bisa menyebut cel yang sama dua kali untuk validator.

Pengujian memakai fixture pada renderer ZAdegan asli di Chromium desktop dan emulasi layar A05 portrait/landscape. Bukti aksi adalah pose yang ditahan pada shell untuk screenshot. Callback state dalam fixture hanya menguji timing dan transisi idle. Tautan ke objek kamar, save/load, dialog final dan perubahan state produksi masuk wiring Claude setelah review. Periksa sambungan dari idle tidur ke bangun serta siluet selimut. [Laporan browser](browser.json) · [Validator](validator.txt) · [Lock sprite](zila-lock.txt)

Manifest mempertahankan status review. Approval milik pemilik.
