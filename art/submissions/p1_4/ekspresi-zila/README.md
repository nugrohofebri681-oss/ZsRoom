# Policy R · Potret UI Zila Pink

Kandidat aset untuk [Issue #131](https://github.com/nugrohofebri681-oss/ZsRoom/issues/131), beracu pada [Expression sheet #130](https://github.com/nugrohofebri681-oss/ZsRoom/pull/130). [Koordinasi dengan Claude](https://github.com/nugrohofebri681-oss/ZsRoom/issues/131#issuecomment-7667988211) mencakup daftar kunci, framing dan pemetaan setelah review.

[Galeri 15 ekspresi](sheet.png) · [Desktop](desktop.png) · [Android bagian atas](android.png) · [Android bagian bawah](android-bawah.png) · [Manifest](manifest.json) · [Validator](validator.txt) · [Hasil browser](browser.json) · [Checksum](SHA256SUMS.txt)

## Sumber dan framing

Enam master 512×512 lama dipertahankan byte-for-byte. Netral memakai Version B dari #77, senang/malu/capek/kaget dari #83 dan fokus R2 dari #85. Sembilan ekspresi tambahan dibuat dengan ImageGen menggunakan netral B sebagai rujukan utama. Lembar [gembira](sources/joy.png), [jahil dan penasaran](sources/play.png), serta [raut tenang](sources/quiet.png) tersimpan pada resolusi sumber.

Area ekspresi baru diregistrasi ke wajah kanonis dengan penanda rambut dan poni, kemudian digabung ke dalam versi bust yang sama. Piksel luar area edit, alpha, posisi kepala, garis rambut, dua jepit, outfit, dan framing tetap sama dengan master netral. Setiap putar ekspresi tetap berupa satu WebP utuh. Bukti registrasi dan informasi sumber tersedia per potret di manifest. Ukuran 512×512 RGBA mengikuti #131. Ekspor WebP lossless cocok dengan masing-masing PNG master hingga tingkat piksel.

## Rentang visual

- Antusias membuka mata dan mulut. Girang menampilkan mata melengkung dan pipi merona. Ketawa membuka mulut lebih lebar.
- Iseng berkedip sebelah dan menjulurkan lidah tipis. Jahil memakai smirk serta tatapan menyamping. Penasaran memakai mata terbuka dan mulut kecil bulat.
- Kesal memakai pipi menggembung serta manyun. Puas memperlihatkan kelopak rileks dan senyum tertahan. Ngantuk dibedakan dari capek lewat mulut menguap dan kelopak lebih berat.

## Review ZUI

Fixture mengisi mapping potret di memori, memuat 15 kunci di komponen ZUI asli dan memeriksa ukuran 52 px serta 26 px pada Chromium desktop dan Android emulasi. Pada 26 px, perbedaan alis dan rona pipi kurang jelas; raut dengan bentuk mulut atau kelopak besar lebih mudah dibaca. Screenshot galeri bukan perubahan tampilan produksi. Wiring ZUI dan persetujuan visual milik Claude serta pemilik. Manifest review memakai approved false.

Untuk mengulang dari root repository, jalankan node art/submissions/p1_4/ekspresi-zila/review-browser.cjs dengan Playwright tersedia. Setel ZSROOM_CHROMIUM apabila menggunakan executable Chromium sistem.
