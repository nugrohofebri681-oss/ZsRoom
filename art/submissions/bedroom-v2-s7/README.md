# S7 · ZILA-PC

Kandidat artwork komputer kamar OG. Paket ini merujuk pada §S7 `CODEX_BRIEF_NEXT.md` serta backdrop kamar dan ilustrasi interaksi meja OG. Imagegen bawaan digunakan untuk wallpaper, ikon, bingkai, kontrol, cursor, dan boot. Master PNG generasi tetap disimpan di `source/`. Studi awal menggunakan jendela dari kamar sebagai bingkai. Pasangan pilihan beralih ke pemandangan penuh supaya ikon dapat ditempatkan di atas wallpaper. Malam dikondisikan pada master siang. Komposisi utama tetap sama, dengan pergeseran kecil pada tanaman dan detail awan.

## Bukti

- **Desktop, panel 600 px** · [Siang](review/desktop-day.png) · [Malam](review/desktop-night.png) · [Boot](review/desktop-boot.png)
- **Android portrait emulasi, panel 320 px** · [Siang](review/android-day.png) · [Malam](review/android-night.png) · [Boot](review/android-boot.png)
- [Fixture review](review/index.html) · [Manifest](manifest.json) · [Validator](review/validator.txt) · [Chromium](review/browser.json)

Fixture menempatkan seluruh UI baru di depan artwork kamar asli. Tampilan tersebut adalah proof komposisi terpisah dari pengendali laptop game. Tema, membuka ikon, serta tombol kecilkan/tutup diuji di Chromium lokal. Ikon memiliki label DOM terpisah dan resolusi sumber 128 px. Pada Android, siluet tetap terbaca, tetapi detail kecil seperti bunga pada buku dan segel surat melebur pada ukuran tampilan. Ketebalan bingkai dan kontras saat malam masih perlu keputusan visual pemilik. Pengujian HP fisik belum dilakukan.

## Handoff Claude

- Pakai pasangan wallpaper 1600×1000 dan boot 1600×1000 dari `assets/`. Masing-masing buram penuh dan punya rasio 16:10.
- Pakai ikon PNG alpha 128×128, tombol PNG alpha 64×64, dan cursor 32×32. Manifest mencatat koordinat hotspot dari kiri-atas dalam piksel.
- Untuk bingkai PNG, potong 32 px dari masing-masing sisi dan biarkan pusat transparan. Tempatkan isi, label aplikasi, hotspot aplikasi, dan logika desktop di lapisan runtime.
- Semua 14 aset lolos pemeriksaan dimensi, alpha dan SHA-256. Jalankan ulang dengan `python3 art/submissions/bedroom-v2-s7/review/validate.py`. Aset tetap kandidat review.
