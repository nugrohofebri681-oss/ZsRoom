# Cemoro Lawang · Jalan Desa dan Warung

Potongan arah visual untuk [Issue #176](https://github.com/nugrohofebri681-oss/ZsRoom/issues/176) di kontrak v2. Status approved:false. Lukisan utuh ImageGen 1536 × 1024 dipertahankan sebagai PNG lossless. Titik asal dunia (120, 470) pada skala 1 u = 1 px. Ukuran dunia menurut kontrak 2800 × 1800 u.

- [Master lukisan utuh](latar.png)
- [Zila Original pada skala 1 u = 1 px](zila-1x.jpg)
- [Komposit kamera desktop dan ukuran layar A05](camera-review.jpg)
- [Overlay geometri kontrak](overlay-kontrak.jpg)
- [Metadata](seni.json) dan [checksum](SHA256SUMS)

## Temuan visual dan geometri

Warung dan penginapan terang di bawah atap gelap dalam kabut tipis. Periksa kembali jejak dua jeep, bibir trotoar, dan ambang penginapan terhadap overlay. Pangkal jalur timur menuju kaldera berada di luar potongan. Fasad adalah interpretasi dari konteks desa Tengger.

Overlay menandai jalur hijau, footprint objek oranye, pintu merah muda, POI biru, exit ungu, dan rute NPC kuning. Kamera adalah komposit statis dari potongan seni dan framing v2. Sprite dirender lewat ZV2.debugDraw dengan atlas Original, tinggi alpha terukur 95 px. Tangkapan A05 fisik dan uji lintasan dengan seni terintegrasi mengikuti master map.

Validator potong_zona.py --cek memeriksa ukuran dunia penuh. Validasi tersebut dan ekstraksi oklusi per piksel menunggu persetujuan sampel dan master utuh. Sprite lock 63 file lulus. Geometri dan engine pada commit basis tetap utuh.

[Sumber foto gelombang pertama](https://github.com/nugrohofebri681-oss/ZsRoom/blob/d93718fdbf583252218e9bfb9b86215246a91847/docs/sprint2/regional-wave1/SUMBER.md) · [Kontrak dan denah](https://github.com/nugrohofebri681-oss/ZsRoom/blob/d93718fdbf583252218e9bfb9b86215246a91847/docs/sprint2/KONTRAK_ZONA_WAVE1.md) · [Acuan renderer Bedroom V2 dan Mixue](https://github.com/nugrohofebri681-oss/ZsRoom/pull/172)
