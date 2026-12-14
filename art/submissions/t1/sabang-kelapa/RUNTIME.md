# Runtime `sabang-kelapa` — dioptimalkan Claude (Wave 3)

- **Sumber:** webp lossless 960×960 kiriman #153. Total 6,13 MB, sekitar 767 KB per frame.
- **Runtime sekarang:** WebP lossy **q95**, `alpha_quality` 100, method 6, ukuran 960×960 tetap. Sekitar 240 KB per frame, total sekitar 1,9 MB.
- **Kualitas:** dikomposit di atas latar popup, PSNR terburuk **42 dB** pada 960 px dan **43 dB** pada 640 px (lebar popup di A05). Crop 3× wajah dan sedotan tidak menunjukkan perbedaan yang terlihat.
  - Sebagai pembanding, q85 memberi 39 dB dan sengaja tidak dipakai, supaya kualitas tidak turun berlebihan.
- **Master:** PNG lossless 1440 px tetap utuh di branch `arsip/master-seni` (`t1/sabang-kelapa/`), dan tidak diubah.
- **Checksum:** baris `assets/popup/sabang-kelapa/...` di `SHA256SUMS.txt` mencatat runtime lossless yang lama. Checksum runtime baru ada di `RUNTIME-Q95.sha256`.
