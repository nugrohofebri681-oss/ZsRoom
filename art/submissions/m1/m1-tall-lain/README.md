# m1-tall-lain · Sprint 1 Wave 3

Paket review 14 entri dan 126 PNG kondisi. Paket mengikuti matriks M1 dari [Issue #101](https://github.com/nugrohofebri681-oss/ZsRoom/issues/101). Setiap entri memiliki tiga kondisi baru untuk catalog, held, dan table. Aset penuh, kemasan lama yang sudah valid, harga dan popup konsumsi bersama tetap menjadi referensi.

Gelas teh susu, kopi hitam, dan Ice Cream Tea memakai kemasan masing-masing. Untuk dua teh es krim, puncak es krim di luar kubah dikeluarkan dari alpha pada ketiga kondisi. Perspektif, posisi sedotan dan batas aset dijaga. Kemasan gelas L memakai geometri, cap, dan gambar penuh L sendiri.

Aset digambar menggunakan ImageGen dengan referensi kemasan khusus per produk. Registrasi memakai alpha dan bounds aset penuh pada ketiga peran. Bagian atas tutup merah cetak menggunakan piksel katalog asli. Isi dan pantulan pada gelas bening diilustrasikan ulang. Kemasan mengikuti referensi ZsRoom, dengan detail label dan residu yang tetap perlu review visual. Cocokkan galeri 512, 64 dan 28 px pada layar yang akan dipakai pemain.

- [Arsip master PNG lossless dan keluaran ImageGen](https://github.com/nugrohofebri681-oss/ZsRoom/tree/e78a69db1592b3cfb113a01ef70e7e42b058cb3b/m1/m1-tall-lain)
- Ukuran, pivot dan bbox ada di manifest dan measurements.json. Batas dan anchor semua ekspor sama dengan aset penuh. Hasil perbandingan alpha dan pengecualian puncak es krim ada di measurements.json.
- Screenshot tas dan meja memakai renderer Mixue dengan registry builder pada desktop dan emulasi A05 portrait/landscape. Rincian tiap perangkat ada di browser.json.
- Status review, approved:false. Bobot pemuatan dan keterbacaan pada A05 fisik belum diuji.
