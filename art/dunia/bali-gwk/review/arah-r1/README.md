# GWK · Street Theatre

Potongan arah visual untuk [Issue #173](https://github.com/nugrohofebri681-oss/ZsRoom/issues/173) di kontrak v2. Status approved:false. Lukisan utuh ImageGen 1536 × 1024 dipertahankan sebagai PNG lossless. Titik asal dunia (970, 1840) pada skala 1 u = 1 px. Ukuran dunia menurut kontrak 3400 × 3200 u.

- [Master lukisan utuh](latar.png)
- [Zila Original pada skala 1 u = 1 px](zila-1x.jpg)
- [Komposit kamera desktop dan ukuran layar A05](camera-review.jpg)
- [Overlay geometri kontrak](overlay-kontrak.jpg)
- [Studi siluet monumen dan podium](studi-monumen.png)
- [Metadata](seni.json) dan [checksum](SHA256SUMS)

## Temuan visual dan geometri

Paving krem, ukiran panggung, terakota, dan tebing kapur berpadu dalam cahaya siang. Periksa rute di kedua sisi panggung dan ambang loket terhadap overlay. Suvenir barat hanya terlihat di tepi potongan. Studi siluet monumen berupa usulan tersendiri untuk Plaza Wisnu. Skala monumental 1500 u harus dibuktikan pada komposit lokasi tersebut.

Overlay menandai jalur hijau, footprint objek oranye, pintu merah muda, POI biru, exit ungu, dan rute NPC kuning. Kamera adalah komposit statis dari potongan seni dan framing v2. Sprite dirender lewat ZV2.debugDraw dengan atlas Original, tinggi alpha terukur 95 px. Tangkapan A05 fisik dan uji lintasan dengan seni terintegrasi mengikuti master map.

Validator potong_zona.py --cek memeriksa ukuran dunia penuh. Validasi tersebut dan ekstraksi oklusi per piksel menunggu persetujuan sampel dan master utuh. Sprite lock 63 file lulus. Geometri dan engine pada commit basis tetap utuh.

[Sumber foto gelombang pertama](https://github.com/nugrohofebri681-oss/ZsRoom/blob/d93718fdbf583252218e9bfb9b86215246a91847/docs/sprint2/regional-wave1/SUMBER.md) · [Kontrak dan denah](https://github.com/nugrohofebri681-oss/ZsRoom/blob/d93718fdbf583252218e9bfb9b86215246a91847/docs/sprint2/KONTRAK_ZONA_WAVE1.md) · [Acuan renderer Bedroom V2 dan Mixue](https://github.com/nugrohofebri681-oss/ZsRoom/pull/172)
