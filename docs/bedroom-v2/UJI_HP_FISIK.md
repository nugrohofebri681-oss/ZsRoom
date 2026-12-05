# Rencana uji HP fisik: Bedroom V2 terintegrasi

Status: **disiapkan, belum dijalankan.** Belum ada uji di HP fisik. Semua hasil sebelumnya berasal
dari Chromium headless dengan emulasi ukuran HP.

## Kapan dijalankan

Setelah ada **satu build terintegrasi** yang menggabungkan, di satu branch preview:

- S7 ZILA-PC + Musik (PR #82, feature freeze);
- P1 potret dan ekspresi di ZDialog (PR #81);
- F1 empat arah, kalau sudah dipasang ke game (sekarang masih pratinjau terpisah, PR #80).

Claude akan menyiapkan branch preview gabungan itu dan memberi tautan. Sebelum build itu ada,
uji per PR boleh dilakukan di pratinjau masing-masing, tetapi hasilnya tidak menggantikan uji gabungan.

## Perangkat minimal

| # | Perangkat | Browser | Alasan |
|---|---|---|---|
| 1 | Android kelas menengah/bawah (RAM ≤ 4 GB) | Chrome | Kinerja dan memori |
| 2 | iPhone (iOS 16 ke atas) | Safari | Audio, format musik, safe area, gestur |
| 3 | Satu HP lain, layar ≥ 6,5" | Chrome/Samsung Internet | Landscape lebar |

Catat untuk tiap perangkat: model, versi OS, browser + versi, ukuran layar, orientasi.

## Daftar cek

Tandai ✅ / ❌ / — (tidak berlaku). Untuk ❌, sertakan screenshot atau rekaman layar.

### Umum
- [ ] Halaman terbuka tanpa error; muat < 5 detik di 4G
- [ ] Portrait dan landscape: tidak ada elemen terpotong, termasuk di notch/safe area
- [ ] Joystick dan tombol A responsif; tidak ada zoom tak sengaja saat ketuk dua kali
- [ ] Teks terbaca tanpa zoom
- [ ] Gerak terasa lancar (perkiraan ≥ 30 fps), HP tidak cepat panas dalam 10 menit

### S7: ZILA-PC
- [ ] Buka/tutup PC dari meja; semua ikon terbaca
- [ ] Tiap aplikasi terbuka dan tertutup; tombol tutup mudah dijangkau jempol
- [ ] Toast tujuan tidak menutupi bilah status atau jendela

### S7: Musik
- [ ] "Tambah lagu" membuka pemilih file HP; impor MP3 berhasil
- [ ] Format lain (M4A, OGG, WAV): dicatat mana yang diputar dan mana yang ditolak dengan pesan
- [ ] Tidak ada suara sebelum pengguna menekan putar, termasuk setelah muat ulang
- [ ] Putar, jeda, berikutnya, sebelumnya, seek, volume, bisukan
- [ ] Kecilkan jendela: musik tetap jalan, kontrol di bilah status bisa dipakai
- [ ] Tutup PC: musik berhenti
- [ ] Layar HP dikunci lalu dibuka: perilaku dicatat (berhenti atau lanjut, tanpa crash)
- [ ] Mode senyap iPhone: perilaku dicatat

### P1: potret dan ekspresi
- [ ] Potret 64 px tajam, tidak buram atau pecah
- [ ] Netral, senang, malu, capek, kaget terbaca berbeda dalam satu percakapan
- [ ] Ganti ekspresi per baris tanpa kedip kosong atau loncatan bingkai
- [ ] Fokus/sedih: tercatat masih memakai netral sampai revisi disetujui

### F1: jalan Zila (kalau sudah dipasang)
- [ ] Berhenti di berbagai titik langkah: tidak ada kaki meluncur atau lompat yang terlihat
- [ ] Jarak berhenti terasa pendek dan wajar
- [ ] Mulai, tekan lagi saat berhenti, balik arah: halus

## Cara melapor

Isi tabel per perangkat (model, OS, browser) dengan hasil tiap bagian, lalu kirim sebagai komentar
di PR build gabungan. Claude akan mengubah tiap ❌ menjadi tugas perbaikan, atau brief art kalau
masalahnya ada di aset.
