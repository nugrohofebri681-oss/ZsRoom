# GWK · Pengecatan detail dan aksesibilitas Wave 1

Koreksi untuk PR #188 dan basis 2c94ec1. Status approved:false. Master penuh disusun dari sektor yang dilukis ulang pada 1536 × 1024 dan overlap tepi. Semua mask menyalin piksel master terbaru. Geometri usulan dan bukti renderer hanya review. Engine, data gameplay, NPC, dan atlas Zila berada pada baseline.

Bordes paving sekitar 170 u dari ujung tapak bawah ke ornamen tertinggi panggung, diukur pada crop 1:1. Tangga dan panggung punya apron bersama. Penampang tangga utama memiliki lebar lewat sekitar 180 u. Jalur sisi timur panggung punya ruang untuk memutari panggung. Tapak tangga tengah berlanjut ke paving Lotus. Wisnu berdiri utuh di punggung Garuda. Papan Kuta, Uluwatu, dan Pandawa berada di area exit. Kios timur memiliki mask baru.

Flood fill renderer sebelum 9 POI terputus. Fixture geometri usulan 0 POI terputus. Daftar dan koordinat ada di hasil-browser.json.
Tiga konfigurasi browser review tanpa error halaman atau permintaan aset.

[Crop 1:1 1](review/1x-1.png) · [Crop 1:1 2](review/1x-2.png) · [Crop 1:1 3](review/1x-3.png) · [Acuan Bedroom V2 dan Mixue R2](review/acuan-ketajaman.png)
[Overlay geometri basis](review/overlay.jpg) · [Peta geometri usulan](review/geometri-usulan.json) · [Validator](review/validasi.txt) · [Asal sektor](review/provenance.json) · [Checksum](SHA256SUMS)

[renderer-a05-lanskap-bordes](review/renderer-a05-lanskap-bordes.jpg) · [renderer-a05-potret-bordes](review/renderer-a05-potret-bordes.jpg) · [renderer-desktop-bordes](review/renderer-desktop-bordes.jpg) · [renderer-desktop-jalan-bordes](review/renderer-desktop-jalan-bordes.jpg) · [renderer-desktop-kios](review/renderer-desktop-kios.jpg) · [renderer-desktop-lotus](review/renderer-desktop-lotus.jpg) · [renderer-desktop-wisnu](review/renderer-desktop-wisnu.jpg)

## Indikator detail luminans

- Crop 1 · 8.22 → 16.88
- Crop 2 · 8.012 → 44.114
- Crop 3 · 6.444 → 27.853

Pembanding crop Bedroom V2 19.899 · Mixue R2 22.14. Indikator detail mendampingi inspeksi visual layar dan crop 1:1. Nilai bukan metrik lapang dari review awal. Tangkapan A05 berasal dari emulasi desktop, bukan perangkat fisik. Koordinat overlay dan jalur usulan tetap memerlukan pemeriksaan integrasi Claude.
