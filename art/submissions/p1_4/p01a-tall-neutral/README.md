# P01A · Gelas tall netral di popup Oyen

Sampel visual Batch P pada base Claude `claude/p1_4-adegan-oyen` dari [PR #115](https://github.com/nugrohofebri681-oss/ZsRoom/pull/115). Status `review`, `approved: false`. [P01A R1](https://github.com/nugrohofebri681-oss/ZsRoom/pull/113) dan [R2](https://github.com/nugrohofebri681-oss/ZsRoom/pull/114) tersedia sebagai referensi.

## Galeri

- [Video normal](normal.mp4) · [Video 3× lebih pelan](slow.mp4) · [Contact sheet](contact.png) · [Onion skin](review-minum-sedotan-tall-m-original.jpg)
- [Acuan popup Oyen](oyen.png) · [Desktop](desktop-sip.png) · [Android portrait](a05-portrait-sip.png) · [Android landscape](a05-landscape-sip.png)
- [Master PNG 1440×1080](masters.zip) · [Sumber asli gelas ImageGen](neutral-cup-imagegen.png) · [Manifest ZAdegan](../../../../assets/popup/manifest.json)
- [Validator](validator.txt) · [Uji renderer](browser.json) · [Audit komposisi](visual-metrics.json) · [SHA-256](SHA256SUMS.txt)

## Arah visual dan timing

Gelas tall memakai kertas opak warna krem hangat, aksen merah dan sedotan merah. Siluet mengikuti keluarga kemasan tall Mixue. Desain popup bersifat representatif dan tidak memuat merek atau isi produk tertentu. Cup baru dilukis dengan ImageGen berdasarkan gelas katalog, lalu diregistrasi ke genggaman pada master lossless P01A. Pekatnya gelas membuat jenis dan level isi tidak perlu digambarkan. Cel kedip memakai pose idle yang sama dengan ekspresi kelopak dari master P01A. Tidak ada animasi kamera atau transform karakter.

| Klip | Cel | Timing |
|---|---:|---|
| Idle | 2 | Netral 2350 ms, kedip 105 ms, loop |
| Minum | 20 | Angkat 525 ms, kontak/sesap 985 ms, turun 590 ms. Total 2100 ms |

Sedotan mendekati mulut di `minum-05.webp`, lalu fase sesapan dimulai di `minum-06.webp`. Cue state 1300 ms berada di `minum-12.webp`, pada akhir sesapan. Genggaman ditinjau dengan produk akhir pada komposit, dan semua cel memuat Zila, jari, dan gelas dalam satu WebP RGBA 960×720. Gelas dan pointer terukur disimpan sebagai data audit, bukan instruksi layering untuk runtime.

## Pemetaan dan review

Satu set artwork baru memakai slot `minum-sedotan-tall-m` yang tersedia. Artwork tall-L pada #115 tetap sebagai pembanding. Keputusan apakah keluarga tall M dan L memakai set netral yang sama, serta apakah shake memerlukan bentuk lain, diajukan kepada Claude di [Issue #107](https://github.com/nugrohofebri681-oss/ZsRoom/issues/107#issuecomment-7646625882). Tidak ada logika pemetaan baru.

Buka `index.html?seni=review`, pilih outfit Pink original, dan gunakan aksi **Minum** pada minuman tall M. Preview menunjukkan shell #lBubble asli. Nama, ukuran, dan level mengikuti data item. Mode biasa memakai alur ringkas sampai persetujuan. Reduced motion memakai satu frame.

Yang masih perlu diputuskan adalah naturalitas angkat awal dan kontak bibir saat diputar pelan, apakah siluet gelas cukup representatif untuk semua tall, dan pengujian perangkat fisik. Produksi aktivitas lain menunggu review.

## Verifikasi ulang

```bash
d=art/submissions/p1_4/p01a-tall-neutral
python3 tools/inti/review_seni.py minum-sedotan-tall-m minum-sedotan-tall-l --out "$d"
python3 tools/zila-v2/zila_lock.py --check
sha256sum -c "$d/SHA256SUMS.txt"
node "$d/review-browser.cjs"
```

Browser membutuhkan Playwright dan Chromium. Atur `ZSROOM_CHROMIUM` bila menggunakan executable Chromium sistem. Jalankan skrip browser dari root repository.
