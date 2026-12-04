# S4 · Meja teh

Close-up meja walnut bulat, pot ungu, lilin pink, buku resep, teko mawar dan cangkir. Base dikirim 1600 × 1280 (aspek 1,25), sesuai framing master 1402 × 1122 yang diresample ringan untuk ukuran kontrak. [Base](base.webp) · [Perbandingan OG](review/og-vs-new.png) · [Hotspot](review/hotspots.png)

[Teh terisi dengan uap tipis](review/poured.png) · [Lilin padam dan asap tipis](review/candleoff.png) · [HP base](review/portrait-base.png) · [HP dua state gabungan](review/portrait-poured-fixture.png) · [Desktop](review/desktop-base.png) · [Landscape](review/landscape-base.png)

Dua state berupa PNG RGBA yang cocok dengan base. Revisi lilin dan cangkir berada di area berbeda dan bisa ditumpuk. [Manifest](manifest.json) · [Validasi](review/technical.json) · [Bukti browser](review/browser.json)

Branch saat ini hanya merender hotspot `candle`, `book`, dan `plant`. Area `cup` dan `teapot` sudah ditentukan di manifest, tetapi perlu definisi aksi di Claude. Aksi tuang sekarang mengisi placeholder CSS, jadi fixture menampilkan layer `poured` secara eksplisit. Integrasikan dengan state isi cangkir yang sudah ada, padamkan state setelah minum, dan pertahankan cooldown lama. Setelah art dipilih, lepaskan mug serta cahaya lilin CSS buatan agar tidak menutup lukisan.
