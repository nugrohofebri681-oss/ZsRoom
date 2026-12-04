# S3 · Rak buku dan baca

Rak walnut tiga tingkat pada kanvas 960 × 1600. Komik biru, novel ungu, boneka, kotak catatan, dan tanaman tetap pada bidang yang berbeda. [Perbandingan OG](review/og-vs-new.png) · [Hotspot](review/hotspots.png) · [Base](base.webp)

Empat halaman 3:4 dengan dua panel per halaman, tanpa balon teks. Kucing oranye menemukan payung dan akhirnya berbagi naungan dengan burung kecil. Panel pembuka menempatkan ia dekat jendela dan pintu sebelum meninggalkan ruangan. [Halaman 1](pages/komik-1.webp) · [Halaman 2](pages/komik-2.webp) · [Halaman 3](pages/komik-3.webp) · [Halaman 4](pages/komik-4.webp) · [Ornamen bab novel](pages/novel-hiasan.png)

[HP rak](review/portrait-base.png) · [HP buka komik](review/portrait-reading-fixture.png) · [Desktop](review/desktop-base.png) · [Landscape](review/landscape-base.png)

Seluruh hotspot rak terlihat di tiga viewport dan ≥36 CSS px. Rak tidak memiliki state PNG aktif menurut brief, sementara ornamen novel merupakan RGBA independen. [Manifest](manifest.json) · [Validasi](review/technical.json) · [Bukti browser](review/browser.json)

Pembaca yang ada masih merakit panel teks. Screenshot membaca menyisipkan halaman artwork ke spread lewat fixture. Claude dapat memetakan delapan ilustrasi ke dua panel per halaman dan mempertahankan narasi serta page turn. Pakai gambar halaman sebagai plate pada stage dan tempatkan teks kode di ruang kertas atau sebagai caption terpisah agar gambar tidak tertutup.
