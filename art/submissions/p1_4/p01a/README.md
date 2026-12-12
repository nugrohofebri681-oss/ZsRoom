# P01A · Zila Pink minum lewat sedotan

Kandidat visual untuk [Issue #107](https://github.com/nugrohofebri681-oss/ZsRoom/issues/107), di atas cabang Claude `claude/p1_4-inventory` pada `12fa9addc7411b11cef90b0d9da8bf93846db3a2`. Status scene `review`, dengan `approved: false`.

## Tinjau artwork

- [Playback normal](normal.webp) dan [pelan 3×](slow.webp) juga tersedia sebagai [MP4 normal](normal.mp4) dan [MP4 pelan](slow.mp4) menggunakan komposit gelas L dan durasi aksi 2.100 ms. Ada jeda idle sebelum dan sesudah aksi agar pose awal dan akhir dapat diperiksa.
- [Contact sheet seluruh cel](contact.png), [onion skin dan anchor](review-konsumsi-sedotan-original.jpg), serta [pembesaran titik kontak](geometry.png). Marker cyan memperlihatkan perkiraan ujung sedotan L, magenta perkiraan mulut, dan kuning pusat genggam anatomi.
- Popup asli di Mixue R2 pada [desktop](desktop.png), [Android portrait L](android-portrait.png), [Android portrait M](android-m.png), dan [Android portrait idle](android-idle.png). Android memakai emulasi Chromium 360 × 800 CSS px, DPR 2, touch. Pengujian perangkat fisik masih terbuka.
- [Paket master RGBA berlayer](source/registered-masters.zip) berisi body dan foreground fingers sebagai PNG terpisah untuk masing-masing cel. [Audit](art-audit.json), [hasil validator resmi](validator.txt), [hasil browser](browser.json), [Zila lock](zila-lock.txt), dan [SHA-256](SHA256SUMS.txt).

## Delapan beat di dalam tiga fase engine

| Waktu atau fase | Cel | Beat storyboard |
|---|---:|---|
| Idle | 1 | Pegangan santai, mulut netral |
| Angkat 0–525 ms | 6 | Melirik gelas dan menyiapkan genggaman, kemudian menaikkan gelas dengan tekukan siku |
| Minum 525–1510 ms | 8 | Kontak sedotan, kelopak turun, sesapan, mata terbuka kembali |
| Turun 1510–2100 ms | 6 | Lepas sedotan, turunkan gelas, kembali ke gambar idle |

Frame player membagi cel merata di setiap fase. Nilai FPS 12 digunakan untuk idle sesuai manifest. Cue engine yang sudah ada mengubah level pada 1302 ms, hasil dari 0,62 × 2100. Preview grafis menggunakan isi penuh agar kontak mudah diperiksa. Screenshot popup menggunakan item dan state renderer sebenarnya.

## Sumber dan proses

Spesifikasi identitas berasal dari atlas Zila Pink V2 `assets/karakter/zila/v2-temp/original.webp` dan potret netral Version B dari PR #77. Interior Mixue R2 dengan palet hangat menjadi referensi suasana. Built-in ImageGen menghasilkan [studi idle](source/hero.png), [studi pose](source/anchors.png), serta lembar [angkat](source/raise.png), [sesap](source/sip.png), dan [turun](source/lower.png) dengan pose tangan kosong. Prompt mengunci kulit, mata cokelat, panjang rambut, dua jepit bunga pink, kerah putih, pita dan pakaian Pink serta arah kamera. Sumber generator disimpan dalam PNG asli. Master pada kanvas 1440 × 1080 disusun dari cel lukis yang diregistrasi. Bagian atas kepala menggunakan referensi yang sama, sementara area ekspresi dan lengan diganti menggunakan bagian lukis pada lembar pose. Kanvas master lebih besar daripada satu sel sumber; detail asli mengikuti resolusi asli sel tersebut.

Urutan layer di runtime adalah badan, gelas katalog, lalu jari depan. `tangan` di manifest adalah posisi bawah-tengah bbox gelas karena itulah interpretasi renderer sekarang. Pusat genggam dan ujung sedotan yang diperkirakan dicatat terpisah di [data registrasi](registration.json). Gelas Brown Sugar Pearl L dan M dipanggil langsung dari katalog PR #103. Wajah, torso, scale item tile dan timing engine tetap terkunci di seluruh fase.

## Tinjauan yang masih diperlukan

- **Ukuran L.** Sampel dikalibrasi untuk Brown Sugar Pearl Milk Tea L. Cek ekspresi di area kelopak saat berpindah dari menatap ke mata tertutup, perubahan kontur jari dan bobot tangan pada cel angkat awal. Rambut, bahu, dan framing sengaja stabil untuk review identitas. Naturalitas gerakan perlu penilaian visual Claude dan pemilik.
- **Ukuran M dan produk lain.** Gelas M mempertahankan bentuk lebih pendek dari aset katalog pada skala yang sama. [Perbandingan M](size-m.png) menunjukkan ujung sedotan berada di bawah bibir saat sesapan, sekitar 35 px lebih rendah daripada L pada master 1440 × 1080. Anchor tunggal yang berlaku sekarang tidak bisa mengunci genggaman dan kontak bibir untuk tiap bentuk gelas. M masih merupakan bukti substitusi produk. Perlu keputusan Claude untuk anchor genggam dan titik sedotan per produk dan ukuran, atau variasi pose tangan khusus bila koreksi titik akan merusak genggaman.
- **Popup Android.** Judul produk terlihat pucat pada header di Mixue portrait. Ini terlihat pada kedua ukuran. Catatan untuk Claude saat meninjau UI.
- **Kondisi isi.** Bukti browser menunjukkan langkah konsumsi dari 100% ke 80%. Visual isi mengikuti state dari renderer saat ini. Artwork kondisi konsumsi baru masuk P06.
- **Scope.** Paket ini hanya untuk review P01A Pink. P01B/P01C dan outfit lain menunggu review.

Cara meninjau lewat renderer adalah membuka game dengan `?seni=review`, pilih Pink original, pesan Brown Sugar Pearl Milk Tea ukuran L, lalu gunakan aksi Minum. Ulangi dengan M untuk melihat perbedaan kontak sedotan. Mode normal tetap menjalankan bentuk ringkas selama scene berstatus review.
