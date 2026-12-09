# Mixue A2 · Konsep lukis interior

Satu lukisan lingkungan **1536×1024, WebP opak sRGB**, berdasarkan A2 `dc4f8f0` dan Issue #94. Status `approved:false`, untuk penilaian pemilik.

[Lukisan ukuran penuh](konsep-A2.webp) · [Perbandingan dengan blockout](blockout-vs-konsep.png) · [Manifest dan SHA-256](konsep-A2-manifest.json)

## Produksi

Lukisan dibuat dengan imagegen bawaan menggunakan blockout A2 kosong sebagai panduan komposisi dan Bedroom V2 sebagai acuan sudut kamera, tekstur, garis plum-cokelat, dan cahaya hangat. Furnitur lukis diregistrasikan pada koordinat piksel A2, lalu digabung dengan dinding, lantai dan bayangan kontak menjadi satu gambar. Ruang dikosongkan dari penghuni. Snow King hadir sebagai patung keramik dengan mahkota dan tongkat es krim.

Konter kasir berlapis merah, sementara meja ambil memakai kayu madu dan top gading. Etalase kaca sempit memisahkan keduanya. Tiga papan menu bergambar berhenti sekitar y151, menyisakan ruang di atas mesin sehingga ilustrasi menu dan peralatan bisa dibaca bersamaan. Palet lantai dan dinding dibuat lebih tenang agar perabot dan aksen merah-pink tetap menonjol.

## Geometri A2

| Area | Pemeriksaan |
| --- | --- |
| Lantai, ambang dan jalur | Lantai tetap terlihat kosong di jalur utama. Ambang berada pada x690–846. Bukaan, bidang jalan dan titik interaksi memakai A2 asli. |
| Kasir dan meja ambil | Garis dasar masing-masing y386 dan y400. Irisan gambar selebar 569 u pada jendela kamera kasir dan meja ambil memperlihatkan kedua area interaksi. |
| Empat meja dan delapan kursi | Garis dasar mengikuti A2. Setiap meja memiliki satu kursi depan dan satu kursi belakang. |
| Tali antre | Sumbu x616 dan garis dasar y628 dipertahankan. Alas tiang meluas 2 px per sisi, menjadi x610–622. Di sisa koridor menuju etalase x730 hanya terlihat lantai. |
| Patung dan empat tanaman | Garis dasar dan jatah bidang lukis mengikuti A2, dengan siluet berlawanan warna terhadap lantai. |
| Detail dinding | Bingkai dan ambang memakai ketebalan lukis. Menu sengaja lebih pendek dari blok panduan. |

Tidak ada perpindahan anchor furnitur. Perbedaan visual yang disengaja ada pada lebar alas tiang, tinggi papan menu, dan ketebalan bingkai. Manifest mencatat seluruh 25 bidang registrasi.

## Pemeriksaan sebelum review

- WebP didekode ulang sebagai RGB opak 1536×1024.
- Dibandingkan secara visual pada skala penuh, potongan kamera portrait, dan overlay denah dari `tools/lokasi/review_konsep.py`. Pemeriksaan kontras dasar menandai mesin es krim dan rak gelas (bidang 2 dan 6), karena keduanya berada di belakang dan sebagian tertutup konter. Periksa tepi tersebut lagi saat merencanakan ekstraksi.
- Bentuk dan ketebalan garis kursi depan perlu dinilai bersama pose duduk di checkpoint selanjutnya.
- Potongan kamera di atas adalah pemeriksaan gambar. Uji runtime dan perangkat fisik belum dilakukan pada kiriman ini.

## Referensi

- [Brief resmi](../../../docs/lhokseumawe/CODEX_BRIEF_MIXUE_KONSEP.md) dan [rationale A2](../../../docs/lhokseumawe/P1_1B_MIXUE_A2.md)
- [Blockout](../../../docs/lhokseumawe/p1_1/kandidat-A2.jpg) · [Navigasi](../../../docs/lhokseumawe/p1_1/kandidat-A2-navigasi.jpg) · [Rancangan oklusi](../../../docs/lhokseumawe/p1_1/rancangan-oklusi-A2.jpg) · [Koordinat A2](../../../docs/lhokseumawe/p1_1/layout-kandidat.json)
- [Bedroom V2](../../../assets/kamar/latar-kamar.webp)
