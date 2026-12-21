# Wave 3 · Ubud (#239)

Master 2800 × 2000 dan enam sektor native. Sawah subak, pura dari seberang, tiga pintu air, pasar seni, kafe dan akses parkir mengikuti aktivitas Ubud. Referensi visual legacy dipakai untuk komposisi. Puzzle legacy tetap tersedia di bali.html. POI pintu air dalam zona Wave 3 saat ini membuka dialog. Handoff integrasi ialah menghubungkan POI itu ke puzzle legacy.

- Lukisan hulu, tepi timur, jalan pasar dan apron memakai sumber PNG lossless yang berbeda. Jembatan, furnitur kafe dan pohon menerima repaint terarah. Oklusi diambil dari piksel master.
- Validator artwork dan sprite lock 63 file lulus. Renderer desktop dan A05 emulasi potret/lanskap memuat artwork, 6 POI dan 3 exit. Pada fixture, Zila berjalan dengan keyboard dari y=853 ke y≈738 melintasi jembatan.
- Jembatan dan pematang ada lebih ke timur dari persegi blockout. `geometri-usulan.json` menyimpan usulan koridor, titik kedatangan dan area lihat dari jalan. Perlu penelusuran ulang Claude sebelum penerapan. Sutradara visual perlu meninjau area plaza pasar yang sengaja diberi ruang gerak.
- `approved:false`. Mayoritas bukti gambar akhir Ubud memakai fixture geometri melalui browser. Tidak ada perubahan engine, sprite, atau rute dalam branch artwork ini.

Refs #239
