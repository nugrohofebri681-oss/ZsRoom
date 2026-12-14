# Beringharjo · Lorong Pasar

Potongan arah visual untuk [Issue #174](https://github.com/nugrohofebri681-oss/ZsRoom/issues/174) di kontrak v2. Status approved:false. Lukisan utuh ImageGen 1536 × 1024 dipertahankan sebagai PNG lossless. Titik asal dunia (32, 176) pada skala 1 u = 1 px. Ukuran dunia menurut kontrak 1600 × 1200 u.

- [Master lukisan utuh](latar.png)
- [Zila Original pada skala 1 u = 1 px](zila-1x.jpg)
- [Komposit kamera desktop dan ukuran layar A05](camera-review.jpg)
- [Overlay geometri kontrak](overlay-kontrak.jpg)
- [Metadata](seni.json) dan [checksum](SHA256SUMS)

## Temuan visual dan geometri

Batik di barat, jamu, jajanan dan bakpia di timur. Lorong tengah dijaga terbuka. Cocokkan dasar enam los dengan persegi oranye dan tukar letak atau ukuran visual yang masih meleset sebelum master. Ambang selatan perlu pembuktian dengan jalur keluar.

Overlay menandai jalur hijau, footprint objek oranye, pintu merah muda, POI biru, exit ungu, dan rute NPC kuning. Kamera adalah komposit statis dari potongan seni dan framing v2. Sprite dirender lewat ZV2.debugDraw dengan atlas Original, tinggi alpha terukur 95 px. Tangkapan A05 fisik dan uji lintasan dengan seni terintegrasi mengikuti master map.

Validator potong_zona.py --cek memeriksa ukuran dunia penuh. Validasi tersebut dan ekstraksi oklusi per piksel menunggu persetujuan sampel dan master utuh. Sprite lock 63 file lulus. Geometri dan engine pada commit basis tetap utuh.

[Sumber foto gelombang pertama](https://github.com/nugrohofebri681-oss/ZsRoom/blob/d93718fdbf583252218e9bfb9b86215246a91847/docs/sprint2/regional-wave1/SUMBER.md) · [Kontrak dan denah](https://github.com/nugrohofebri681-oss/ZsRoom/blob/d93718fdbf583252218e9bfb9b86215246a91847/docs/sprint2/KONTRAK_ZONA_WAVE1.md) · [Acuan renderer Bedroom V2 dan Mixue](https://github.com/nugrohofebri681-oss/ZsRoom/pull/172)
