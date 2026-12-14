# Sprint 2 · Referensi visual regional gelombang pertama

Pengantar produksi seni untuk [Issue #170](https://github.com/nugrohofebri681-oss/ZsRoom/issues/170), pada integrasi `3de8e75`. Target atlas **28 zona** terbagi Bali 9, Jogja dan sekitarnya 7, Sabang 7, Bromo 5. Malioboro–Beringharjo dihitung sebagai satu klaster dengan interior pasar. Cemoro Lawang merupakan zona terpisah. Status referensi, approved:false.

## Progress gelombang pertama

| Zona | Bahan yang tersedia | Kontrak yang ditunggu |
|---|---|---|
| GWK Ungasan | Foto monumen dan koridor kapur terinspeksi. Empat studi komponen terpisah untuk review material/siluet. | Denah dan batas plaza publik, lebar koridor, skala patung dalam kamera, posisi titik pandang, jalur pertunjukan dan jadwal dagang. |
| Malioboro–Beringharjo | Foto fasad pasar, Teras Malioboro, dan acuan jalan. Fasad luar dan interior punya kebutuhan layering berbeda. | Penempatan pintu transisi pasar, sisi jalan, pintu keluar, batas kawasan dan rute NPC; ukuran lorong interior. |
| Iboih | Acuan shoreline dan perahu dengan dokumentasi Pantai Iboih serta pembanding Rubiah. Adegan T1 Sabang menjadi calon aset reuse kedai/pantai. | Batas pasir yang bisa dilalui, staging keberangkatan, rute air, pintu masuk kedai serta pemetaan ID T1 yang tetap punya CI fallback. |
| Penanjakan | Riset pandangan kaldera, awan lembah, pasir dan peran gazebo/kedai; paket teh manis B1 berjalan di fixture ZAdegan. | Denah jalur tanjak aman, tepi pandang, kedai, titik foto/sunrise, area turun dari kendaraan, serta jembatan outfit. |
| Cemoro Lawang | Rujukan konteks desa sebagai pangkal perjalanan Bromo. Persiapan material permukiman dan simpul jeep. | Foto primer fasad homestay/warung dan lorong terpilih; footprint serta titik transport yang menjaga hubungan dengan Penanjakan dan zona Bromo lainnya. |

Untuk setiap baris, bacaan ini memberi referensi artistik dan kebutuhan kontrak. Peta produksi membutuhkan blockout berjalan dengan pintu keluar dan rute NPC yang bisa diuji. Daftar konektivitas, koordinat, navigasi, dan integrasi tetap mengikuti atlas Claude.

## GWK sebagai flagship

[Lihat empat studi komponen](gwk-studi-komponen.jpg). Ada tebing kapur bertingkat, tembok penahan dengan tanaman, monumen untuk pandangan jauh, dan rumpun vegetasi. Semuanya dibuat dari ilustrasi asli dengan konteks foto Ungasan, terpisah dan berlatar transparan pada master. Papan memuat komposisi untuk review, termasuk ukuran kecil. Tepi hasil ekstraksi dicek pada latar terang dan gelap.

- **Rute yang perlu terbaca.** Kedatangan publik, masuk koridor kapur, keluar ke plaza dan titik foto, kemudian jalur balik atau simpul souvenir. Arah akses pertunjukan publik perlu dikonfirmasi dalam kontrak.
- **Bahasa bentuk.** Tebing kapur punya bekas potongan vertikal, material pucat, dan vegetasi terpusat di celah. Plinth dan permukaan plaza harus terbaca terpisah. Kontras hijau tua dan patina kehijauan cukup sebagai aksen.
- **Layer calon.** Tanah dan paving menerus sampai di balik dinding. Tebing/dinding sisi belakang, bayangan dan vegetasi rendah, lalu puncak dinding/kanopi depan untuk lewat di belakang. Monumen bisa dipisah menjadi podium jauh dan siluet tinggi sesuai framing, tanpa menyamarkan batas berjalan.
- **Temuan studi visual.** Proporsi patung pada studi masih terlalu kompak. Perbaiki bentang sayap, figur Wisnu dan hubungan podium berdasarkan tampak depan serta sudut samping. Dimensi, pivot, ukuran runtimenya, keputusan detail patung dan layer collision menunggu kontrak. Keempat studi tetap berada di berkas review, di luar direktori runtime.

## Arahan visual zona lain

**Malioboro–Beringharjo.** Cocokkan fasad depan pasar dengan foto papan nama, warna hijau, kisi vertikal dan pintu utama. Bangun modul trotoar, lampu jalan, toko deret dan kios yang dikurasi. Interior perlu jalur yang jelas di sela deret los, transisi ambang pintu, dan tudung kios terpisah untuk oklusi. Sisakan sisi jalan yang mudah dibaca saat kamera menyusuri pasar. Pertahankan aktivitas Jogja lama, termasuk bakpia, sesuai gerbang integrasinya. Tata letak direka ulang dalam skala RPG, dengan landmark dan jarak yang dikompresi.

**Iboih.** Pertahankan perbedaan pasir dangkal, air bening toska, batu dan kanopi rindang. Bedakan titik duduk/kedai dari jalur perahu. Render tepi air di atas darat yang menerus di belakang tiang dan bangku. Oklusi yang penting ialah tiang dan atap kedai, vegetasi, serta pinggir dermaga jika ditetapkan. Rubiah memberi pembanding warna air di kawasan yang sama. Keberangkatan snorkeling menggunakan titik aman di darat sampai mekanik, lokasi peluncuran, dan batas perairan disetujui.

**Penanjakan.** Jadikan pandangan kaldera hasil berjalan dari kedatangan ke titik pandang. Layer lereng dekat, pagar pandang/anak tangga, kabut lembah dan punggung gunung membantu skala tanpa memindahkan collision. Gunakan material lantai anti-silau dan batas tepi yang terbaca saat palet berubah dari subuh biru ke cahaya hangat. Kedai Bu Rini dan foto Bromo yang lama menjadi acuan aktivitas pendukung. Area pandang berada di jalur publik yang aman, dengan pagar terbaca jelas dari kamera.

**Cemoro Lawang.** Rujukan awal menempatkan desa sebagai pangkal perjalanan menuju kaldera. Prioritaskan simpul jeep, jalur desa, warung dan homestay sebagai kelompok kecil yang bisa ditambah. Fasad dan jalur menunggu foto primer serta blok ruang Claude. Pisahkan atap/pagar depan agar NPC dan Zila bisa berjalan di baliknya.

## Kriteria sebelum ekspor produksi

1. Claude mengunci route/exit ID, ukuran kanvas, anchor, skala sprite, viewport uji, area tabrakan dan zona layer di setiap blockout.
2. Tinjau posisi landmark pada jalur perjalanan, tiga POI yang tepat di zona utama, rute NPC, spawn saat masuk kembali, serta minimnya celah semu pada collision. Ukur di desktop dan A05 portrait/landscape.
3. Pisahkan lantai, badan bangunan/tebing, bagian depan untuk oklusi, props interaktif, dan view jarak jauh. Validasi peta antara akses masuk dan pintu keluar. Momen foto dan ZAdegan tetap terikat ke lokasi, dialog dan outfit yang tepat.
4. Uji ukuran WebP, lazy load per zona dan pelepasan cache saat pindah. Ikuti profil perangkat yang akan dikunci Claude. Validasi per-pixel tepi alpha, kenaikan layer dan oklusi dari dua sisi jelajah.
5. Draft PR per zona yang berisi screenshot lintasan, master lossless, checksum dan catatan review. Gunakan Policy R untuk momen aksi, dengan #168 sebagai acuan perubahan ekspresi.

K2 tetap mengikuti review pilot. Pakaian Bromo memiliki ID lokasi sendiri dan jalur regional berjalan sesuai kontraknya. D’Mentai tetap mengikuti gerbang visual Mixue. [Sumber yang diperiksa](SUMBER.md)

## Artefak dan pemeriksaan

- Master studi GWK mencakup atlas asli dan empat komponen PNG transparan. Keempat komponen memiliki alpha terpisah dan hanya dipakai untuk review material dan siluet. [Master GWK](https://github.com/nugrohofebri681-oss/ZsRoom/tree/155c648e7bd405df74624e7abdae1bf359e3c7f4/sprint2/gwk-study)
- Pilot B1 mencakup tujuh frame WebP q95. Tiga cue teguk, fitting popup dan pemuatan frame diuji pada desktop serta dua orientasi A05 emulasi. Jalur teknis kedai baru menunggu integrasi Claude. [Draft PR #171](https://github.com/nugrohofebri681-oss/ZsRoom/pull/171)
- Sprite lock 63 file utuh. Regresi T1 pada cabang pilot lulus 15/15. Checkout arsip terpisah memverifikasi 331 checksum SHA-256. Status tahap ini adalah referensi/eksplorasi GWK dan pilot B1 untuk review. Kesiapan map dan performa fisik A05 menunggu blockout serta integrasi.

## Pembanding dari renderer permainan

Zila memakai sprite Original di Bedroom V2 dan Mixue R2. Kedua adegan direkam dari integrasi `3de8e75` pada desktop 1280 × 800 serta emulasi Galaxy A05 di portrait 360 × 800 dan landscape 800 × 360. Ukuran tujuan gambar sprite di kanvas sekitar 99 × 105 px pada enam tangkapan. Ukuran cetak di layar mengikuti framing dan skala CSS. Angka tersebut menjadi acuan pembanding sampai skala regional ditetapkan. [Desktop](benchmark-desktop.jpg) · [Emulasi A05](benchmark-a05.jpg) · [Data tangkapan](benchmark-renderer.json)

Bedroom V2 memberi acuan cahaya hangat, tepi material yang lembut, dan detail yang terkumpul di sekitar furnitur. Mixue R2 memperlihatkan ruang publik yang terbaca melalui kontras antara jalur terbuka dan kumpulan objek. Pada portrait, sebagian konteks ruang keluar dari viewport. Jalur menuju plaza GWK dan petunjuk arah di koridor kapur perlu diuji pada posisi kamera yang berbeda setelah blockout tersedia.
