# K1 · Tidur dan bangun

Kandidat untuk [Issue #110](https://github.com/nugrohofebri681-oss/ZsRoom/issues/110). Zila tampak lelah, menguap, lalu terlelap. Saat bangun ia menggeliat dan beranjak duduk kembali. Ilustrasi Pink original, satu frame RGBA utuh, mengikuti Workflow Q dan acuan Policy R.

[Normal](normal.mp4) · [Pelan 3×](slow.mp4) · [Contact sheet](contact.png) · [Onion skin resmi](review-kasur-tidur-original.jpg) · [Master PNG](masters.zip) · [Sumber asli](imagegen.png)

[Desktop](desktop-action.png) · [Android portrait](android-portrait-action.png) · [Android landscape](android-landscape-action.png) · [Idle akhir](android-portrait-ending.png)

| Klip | Cel | Total ms | Cue ubah ms |
|---|---:|---:|---:|
| idle | 2 | 1770 | — |
| idle@tidur | 2 | 1770 | — |
| tidur | 6 | 2600 | 1900 |
| bangun | 8 | 2390 | 1920 |

Frame ImageGen dipisah pada grid, diposisikan dengan rasio yang sama, lalu diekspor tanpa layer runtime. Resolusi tiap cel sumber lebih kecil dari kanvas master. Timing, cue serta koordinat ekspor ada pada [audit](timing-audit.json). Idle state yang memakai satu gambar bisa menyebut cel yang sama dua kali untuk validator.

Pengujian memakai fixture pada renderer ZAdegan asli di Chromium desktop dan emulasi layar A05 portrait/landscape. Bukti aksi adalah pose yang ditahan pada shell untuk screenshot. Callback state dalam fixture hanya menguji timing dan transisi idle. Tautan ke objek kamar, save/load, dialog final dan perubahan state produksi masuk wiring Claude setelah review. Periksa sambungan dari idle tidur ke bangun serta siluet selimut. [Laporan browser](browser.json) · [Validator](validator.txt) · [Lock sprite](zila-lock.txt)

Manifest mempertahankan status review. Approval milik pemilik.

## Polish kontinuitas

Cel lama `tidur-04` menurunkan tepi selimut setelah Zila menariknya ke atas, lalu selimut naik lagi saat ia terlelap. Playback melompati cel itu, dengan durasi didistribusikan ke dua pose sebelumnya. Master dan WebP cel lama disimpan di [arsip polish](polish/). Pose menguap, merebahkan tubuh, menggeliat, dan ekspresi malas bangun dipertahankan.

Cel baru `bangun-04b` memperlihatkan Zila menarik selimut turun dari lutut sebelum duduk di tepi kasur. Cel utuh dibuat dengan ImageGen, menggunakan `bangun-04` dan `bangun-05` sebagai acuan. Geometri gambar diregistrasi secara seragam pada kasur dan nakas. Sumber mentah dan master cel baru tersedia di folder [polish](polish/). Periksa sedikit perbedaan lipatan, pantulan lampu, dan kilap rambut pada cel baru saat review di game. Timing total, cue perubahan state, dan gambar frame kunci tetap sama.

[Bandingkan 1×](polish/perbandingan-1x.mp4) · [Bandingkan pelan 3×](polish/perbandingan-3x.mp4) · [Cel sisipan](polish/bangun-bridge.jpg). Pada video, R1 di kiri dan polish di kanan.
