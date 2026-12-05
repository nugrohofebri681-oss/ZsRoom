# S7 ZILA-PC: integrasi uji gameplay terkendali

Status: **uji integrasi** (disetujui pemilik untuk masuk uji gameplay terkendali, PR #78). Art
masih `approved:false` di manifest Codex. Rilis belum disetujui. Belum masuk `main`.

## Yang dipasang

| Bagian | File |
|---|---|
| Art runtime (salinan persis `art/submissions/bedroom-v2-s7/assets/`, 14 file, 1,5 MB) | `assets/kamar/zila-pc/` |
| Master dan sumber, disimpan untuk rollback | `art/submissions/bedroom-v2-s7/source/`, `.../assets/` |
| Skin | `kamar/zilapc.js`, `kamar/zilapc.css`, dimuat terakhir di `index.html` |
| Uji | `tools/s7/test-zila-pc.cjs` → `docs/bedroom-v2/s7/bukti/` |

## Fungsi lama tetap utuh

Ke-13 tombol aplikasi lama di `index.html` tidak ditulis ulang. Elemen yang sama, dengan `onclick`
yang sama, dipindah ke jendela aplikasi menurut kategori. Penampil surat (`#zviewer`, iframe) juga
tidak diubah.

| Ikon S7 | Isi | Sumber fungsi |
|---|---|---|
| Surat | 9 surat (LETTERS, Special Delivery, Aku Ada di Sini, Random Note, Pace, Surat Pagi, Kangen, Dear Zila, Good Morning) | `openZApp(...)` → `surat/*.html` |
| Game | SAYANG OS dan GAME CENTER | `openZApp('SAYANG OS')` |
| Galeri | Foto Kita, langsung terbuka | `ZAlbum.open('pc')` |
| Catatan | DO_NOT_OPEN.txt | toast lama |
| Fokus | Menutup PC, lalu membuka "Fokus bentar" di meja | `ZDesk.focus()`, aktivitas meja yang sudah ada |
| **Musik** | Pemutar musik baru (`kamar/zmusic.js`), lihat bagian *Aplikasi Musik* | — |

Catatan untuk pemilik: dari enam fungsi yang disebut (Letters, Games, Gallery, Notes, Music, Focus),
**Musik** belum ada sebelum S7; sekarang ada pemutar fase 1. **Fokus** sebelumnya hanya ada di menu meja, bukan di ZILA-PC.
Catatan hanya berisi file lelucon DO_NOT_OPEN.txt. Pemutar musik butuh lagu atau aset audio, jadi
perlu keputusan sendiri. Claude tidak membuat lagu tiruan.

## Desain

- **Wallpaper** adalah wallpaper komputer: pemandangan tropis versi siang atau malam, mengikuti
  `ZR.partOfDay()`. Wallpaper ini **tidak** menggantikan pemandangan jendela kamar. Art kamar asli
  tidak disentuh.
- **Layar boot** tampil 0,9 s setiap PC dinyalakan. Bisa diketuk untuk melewati. Tidak tampil bila
  "kurangi gerak" aktif.
- **Ikon:**
  - desktop: 2 kolom di kiri, dan jendela di kanan sehingga tidak menutupi ikon;
  - ponsel portrait: 3 kolom;
  - ponsel landscape: 6 kolom.

  Label ada di DOM, di atas pil gelap, supaya terbaca di bagian wallpaper mana pun.
- **Jendela aplikasi:**
  - bingkai 9-slice S7 (sudut 32 px);
  - tombol kecilkan dan tutup memakai sprite S7, dengan target 44 px;
  - "kecilkan" menaruh chip di bilah status; chip itu membuka jendela lagi;
  - Esc menutup jendela.
- **Tombol tutup laptop:** fungsinya sama. Ikon ✕ diganti sprite S7 dengan teks "Tutup". Di ponsel
  hanya ikonnya yang tampil, ukuran 44 px.
- **Kursor S7** hanya dipakai bila ada mouse (`pointer: fine`).

## Aplikasi Musik (fase 1)

Pemutar untuk file audio **milik pemain sendiri**, diimpor dari perangkatnya. Tidak ada lagu yang
dibundel, diunduh, atau diunggah: perpustakaan mulai kosong. Tidak perlu art Codex baru; pemutar
memakai ikon Musik S7, bingkai jendela S7, dan ikon garis sederhana.

| Fitur | Perilaku |
|---|---|
| Impor | Tombol "Tambah lagu" (input file, bisa banyak). Format yang bisa diputar browser ini (`canPlayType`): MP3, WAV, OGG umumnya; M4A/AAC/FLAC/Opus kalau browser mendukung. File yang tidak didukung, rusak, atau sudah ada ditolak dengan pesan |
| Daftar putar | Nama + durasi. Ketuk baris untuk memutar, ✕ untuk menghapus. Lagu aktif ditandai |
| Kontrol | Putar/jeda, sebelumnya (atau ulang dari awal kalau sudah > 3 dtk), berikutnya, seek, volume, bisukan. Lagu selesai lanjut ke berikutnya; berhenti di akhir daftar |
| Info | Judul, "n dari N · diputar/dijeda", waktu berjalan dan durasi |
| Kosong | "Belum ada lagu." + penjelasan + tombol Tambah lagu. Kontrol putar disembunyikan |
| Mulai putar | **Hanya** dari aksi pengguna. Membuka PC atau memuat ulang halaman tidak pernah membunyikan apa pun |
| Kecilkan | Musik tetap berbunyi. Bilah status menampilkan tombol ▶/❚❚ dan judul; ketuk judul untuk membuka jendela lagi |
| Buka aplikasi lain | Musik tetap berbunyi, dengan kontrol di bilah status yang sama |
| Tutup jendela Musik / tutup PC / Esc | Musik berhenti, sumber audio dilepas, object URL dicabut. Tidak ada suara yang berbunyi tanpa kontrol di layar |
| Penyimpanan | IndexedDB `zsroom-musik`, **hanya di browser ini**. Halaman menuliskannya. "Hapus semua" mengosongkan daftar dan penyimpanan (dengan konfirmasi). Kalau IndexedDB diblokir/tidak ada/penuh, pemutar tetap jalan dan menyebut daftar hilang saat halaman ditutup. Volume diingat di `localStorage` |
| Sumber daya | Satu elemen `<audio>`; satu object URL aktif; dicabut saat ganti lagu, berhenti, hapus, dan `pagehide` |
| Sentuhan | Tombol ≥ 44 px (putar 58 px), baris 48 px, slider 32 px tinggi |

## Toast target di atas PC (diperbaiki)

Sebelumnya, toast "Buka laptop · 1/3" dari `room.js` tampil di atas bilah atas PC dan menutupi
tombol Tutup di ponsel. Sekarang, selama ZILA-PC (skin S7) terbuka:

- toast kamar disembunyikan (`body.zpc-on #zrToast { visibility: hidden }`);
- isinya tampil 2,6 dtk di bilah status PC (kiri bawah), lalu kembali ke "♡ little archive";
- jendela aplikasi kini berada di antara bilah atas dan bilah status, jadi tidak menutupi pesan
  itu atau kontrol musik.

Begitu PC ditutup, toast kamar kembali seperti biasa. Mode `?pc=og` tidak diubah.

## Rollback

Ada dua cara:

- `?pc=og`: ZILA-PC lama tampil apa adanya. `kamar/zilapc.js` tidak melakukan apa pun. Ini diuji.
- Hapus baris `zilapc.css`, `zmusic.js`, dan `zilapc.js` di `index.html`.

## Uji (`node tools/s7/test-zila-pc.cjs`): 93/93 ✅

Diuji di desktop 1280×800, ponsel 390×844, ponsel kecil 360×640, dan landscape 844×390. Semuanya
emulasi.

Fungsi:

- 6 ikon tampil dan art 128 px termuat;
- 13 tombol asli tetap ada;
- 9 surat terbuka di penampil asli;
- Game, Catatan (toast), Galeri (album, PC tetap terbuka), dan Fokus (sheet meja) berjalan;
- Musik membuka pemutar (detail di uji Musik);
- kecilkan, chip, buka lagi, dan tutup berjalan;
- boot tampil lalu hilang;
- wallpaper siang dan malam sesuai waktu;
- rollback `?pc=og` berjalan;
- tidak ada error JavaScript.

Keterbacaan dan sentuhan:

- ikon tidak terpotong;
- target ikon ≥ 44 px, gambar ikon ≥ 48 px, label ≥ 12 px;
- tombol tutup laptop dan tombol jendela ≥ 44 px;
- baris surat ≥ 44 px, dengan judul ≥ 13 px dan sub ≥ 12 px;
- jendela tetap di dalam layar laptop;
- tidak ada scroll horizontal.

## Uji Musik dan toast (`node tools/s7/test-zila-musik.cjs`): 134/134 ✅

File audio uji adalah **nada sinus yang dibuat saat uji** (WAV 8 kHz). Tidak ada musik di repo.
Empat viewport emulasi, ditambah kasus IndexedDB diblokir dan rollback. Cek per viewport:

- ikon Musik tanpa tanda "segera"; keadaan kosong; penjelasan penyimpanan;
- impor 3 WAV (nama + durasi), tanpa putar otomatis; file teks, MP3 rusak, dan file ganda ditolak;
- putar, jeda, berikutnya, sebelumnya, seek 50%, lanjut otomatis di akhir lagu, ketuk baris;
- volume 30% (diingat), bisukan / nyalakan;
- target sentuh, jendela di dalam layar, tidak menutupi bilah status, tanpa luapan;
- kecilkan → tetap berbunyi, kontrol di bilah status (putar/jeda, buka lagi);
- buka aplikasi lain → tetap berbunyi;
- tutup jendela Musik → berhenti, sumber dilepas, object URL dicabut;
- tutup PC → berhenti;
- muat ulang → 3 lagu kembali dari IndexedDB, tanpa putar otomatis, dan bisa diputar;
- hapus satu lagu; Hapus semua mengosongkan IndexedDB;
- toast "Buka laptop · n/3" tidak menutupi kontrol PC dan tampil di bilah status, lalu pulih;
  toast kamar kembali normal setelah PC ditutup;
- tanpa error JavaScript.

Bukti: `bukti/*-musik-{1-kosong,2-memutar,3-dikecilkan,4-daftar,5-toast}.jpg`.

Regresi: `tests/og-room-smoke.cjs` ✅, `tests/og-album.cjs` ✅, `tools/bedroom-v2/test-bedroom.cjs`
130/130 ✅.

## Catatan terbuka

- **Uji di HP fisik belum dilakukan.** Rencana dan daftar cek: `../UJI_HP_FISIK.md`. Dijalankan setelah ada build terintegrasi.
- **Feature freeze (keputusan pemilik 2026-12-05):** pemutar Musik fase 1 diterima; tidak ada fitur baru di S7.
- Detail kecil ikon (bunga di buku, segel surat) melebur di ukuran ponsel. Siluet tetap terbaca.
  Catatan ini juga ada di laporan Codex.
- Pemutaran musik diuji di Chromium headless saja. Safari iOS dan Firefox belum diuji: dukungan
  format (mis. OGG di Safari lama) bisa berbeda, dan file yang tidak didukung akan ditolak dengan
  pesan.
- Musik berhenti saat PC ditutup. Ini disengaja (tidak ada kontrol musik di kamar). Kalau pemilik
  ingin musik tetap berbunyi di kamar, perlu kontrol kecil di HUD kamar: keputusan pemilik.
- Ketebalan bingkai dan kontras malam: keputusan visual pemilik, sesuai laporan Codex.
