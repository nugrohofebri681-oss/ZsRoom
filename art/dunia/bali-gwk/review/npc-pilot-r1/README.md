# GWK · Pilot NPC untuk review

Empat NPC orisinal untuk [Issue #183](https://github.com/nugrohofebri681-oss/ZsRoom/issues/183). Draft art-only, approved:false. Basis integrasi 9b27c97. Komposit memakai lukisan Street Theatre pada commit 3054d83 dari [PR #177](https://github.com/nugrohofebri681-oss/ZsRoom/pull/177).

| NPC | Tinggi target | Bukti sumber |
|---|---:|---|
| Pemandu wisata · pemandu | 98 u | [PNG transparan](pemandu/master-atlas.png) · [atlas](pemandu/atlas.webp) · [metadata](pemandu/seni.json) |
| Pedagang suvenir · pedagang | 91 u | [PNG transparan](pedagang/master-atlas.png) · [atlas](pedagang/atlas.webp) · [metadata](pedagang/seni.json) |
| Wisatawan · wisatawan | 94 u | [PNG transparan](wisatawan/master-atlas.png) · [atlas](wisatawan/atlas.webp) · [metadata](wisatawan/seni.json) |
| Petugas · satpam | 102 u | [PNG transparan](satpam/master-atlas.png) · [atlas](satpam/atlas.webp) · [metadata](satpam/seni.json) |

Tiga pelaku jalan masing-masing mempunyai 4 idle dan 16 cel jalan yang dilukis per arah. Pedagang mempunyai empat idle dan empat cel memeriksa, menawarkan, lalu menurunkan suvenir. Pemandu memakai udeng dan rompi teal, pedagang memiliki rambut beruban dan kebaya, wisatawan memakai topi bundar serta ransel, dan petugas memakai seragam zaitun-krem. Tinggi, rambut, tubuh dan pakaian dibuat terpisah dari atlas Zila. Pemandu R2 disesuaikan dengan sapaan Bli pada data GWK.

- [Galeri empat arah](review/contact-sheet.jpg) dan [perbandingan dengan Zila Original 95 u](review/skala-zila.jpg).
- [Komposit penuh 1×](review/gwk-1x.jpg) dan [desktop serta A05 potret/lanskap](review/desktop-a05.jpg).
- [Video gerak 1× di atas lantai statis](review/gerak-1x.mp4), [hasil cek struktur](review/validasi.txt), [metadata bukti](review/bukti.json) dan [checksum](SHA256SUMS).
- [Arsip enam sumber ImageGen lossless](https://github.com/nugrohofebri681-oss/ZsRoom/tree/arsip/master-seni/sprint2/gwk-npc-pilot).

## Handoff kepada Claude

Usulan di Issue #183 memakai sel 256 × 256, pivot (128,224), 2 px/u, arah down/left/right/up. Metadata memuat indeks sel [baris, kolom], tinggi terukur dan speed dari kontrak untuk tiga pelaku jalan. Cakupan proof pedagang menetap. Data lama memuat rute lokal 50 u untuk pedagang. Kaitkan pose aktivitas di kondisi diam setelah kontrak idle/geser pedagang diputuskan.

Empat pose jalan diperagakan lewat siklus tentatif 40 u per loop. Kanan dan kiri punya lukisan sendiri. Cek fase kaki tumpu, perpindahan arah dan penguncian langkah dengan renderer sebelum integrasi. Beberapa profil masih perlu pemisahan kaki tumpu dan kaki ayun, terutama langkah petugas. Bagian atas siluet pedagang pada pose aktivitas naik sekitar 4,5–6 u dibanding idle. Periksa kenaikan di kepala dan bahu supaya ia tampak mengangkat suvenir tanpa perubahan skala tubuh.

Posisi proposal wisatawan di Street Theatre sengaja berbeda dari rute datanya di Lotus Pond karena komposit membandingkan semua pilot di satu latar. NPC tetap terpisah dari latar dan oklusi. Bukti A05 berupa framing komposit. Pengujian runtime, y-sort, pergerakan sepanjang rute, jumlah NPC aktif, dan performa A05 fisik masih menunggu integrasi serta kontrak. Format atlas dan status visual perlu review Claude dan pemilik sebelum membuat variasi wilayah.
