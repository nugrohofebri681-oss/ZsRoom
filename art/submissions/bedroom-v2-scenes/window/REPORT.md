# S2 · Jendela

Empat pemandangan kota pada kanvas 1600 × 914, dengan kusen walnut, tirai pink, tanaman ungu dan pajangan kucing di posisi yang konsisten. Saat ditutup, gorden jatuh dari rel asli dan seluruh isi ambang tetap terlihat. [Perbandingan OG](review/og-vs-new.png) · [Hotspot](review/hotspots.png)

| Waktu | Base |
| --- | --- |
| Pagi | [WebP](base-pagi.webp) |
| Siang | [WebP](base-siang.webp) |
| Sore | [WebP](base-sore.webp) |
| Malam | [WebP](base-malam.webp) |

[Layer `closed`](closed.png) · [Komposit](review/closed.png) · [Popup HP terbuka](review/portrait-base.png) · [Popup HP tertutup](review/portrait-closed.png) · [Desktop](review/desktop-base.png) · [Landscape](review/landscape-base.png)

Keempat base dan layer lulus pemeriksaan ukuran dan registrasi. Hotspot aktual di Chromium ≥36 CSS px dan tidak berpotongan pada tiga viewport. [Manifest](manifest.json) · [Validasi](review/technical.json) · [Bukti browser](review/browser.json)

Claude dapat menggabungkan entri `window` dan mengganti lapisan CSS tirai sementara ketika art disetujui. State `closed` sudah bertukar melalui aksi tirai. Pantulan dan lampu kamar sama pada empat waktu sesuai komposisi. Tutupan baru juga memulihkan tepi ambang yang terlihat setelah gorden dilepas dari pengikat.
