# P-D · Pose duduk Pink original

Kandidat aset dunia utama untuk [Issue #120](https://github.com/nugrohofebri681-oss/ZsRoom/issues/120) dan #99. Dua pose baru menghadap belakang (up) dan depan (down) dari lembar ImageGen, dipilih dengan kemiringan kamera yang paling mendekati gambar dunia. Karakter berdiri V2 tetap menjadi referensi skala 95 unit, dengan 246 px / 95 unit. Tinggi gambar duduk lebih pendek sesuai pose. [Manifest](manifest.json) memuat canvas, pivot pinggul, titik tangan dan garis oklusi, semuanya dalam piksel sprite.

- [Panduan pivot dan garis oklusi](contact.png) · [Asli ImageGen](imagegen.png)
- [Meja belajar](desk-placement.png) · [Mixue kursi depan](mixue-front-placement.png) · [Mixue kursi belakang](mixue-back-placement.png)

Komposit memakai artwork map dan masker oklusi yang sudah tersedia. Ini bukti penempatan statis, dengan titik hip dunia usulan. Pada arah up, rambut dan badan menutup tangan sehingga titik tangan merupakan perkiraan untuk interaksi masa depan. Sandaran meja belajar menutup sebagian besar tubuh pada penempatan uji. Claude perlu menilai kembali tinggi duduk dan pemisahan sandaran saat menyambung ZDuduk. Pemeriksaan dimensi, alpha dan koordinat in-range lulus. Status art review, approved false.
