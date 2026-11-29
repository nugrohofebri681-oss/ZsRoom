# GAMEPLAY IMPROVEMENTS — Remaster v9.0

Semua sistem di bawah ini **berfungsi dan diuji** (lihat TEST_REPORT.md). Tidak ada placeholder fungsional.

## Inti
| Fitur | Implementasi | File |
|---|---|---|
| Gerak halus 4 arah | akselerasi/deselerasi eksponensial, sliding collision per-sumbu, lari (Shift/RUN/B gamepad), lelah → lebih lambat | `src/game/player.js` |
| Animasi 4 arah | atlas bersih, skala seragam, anchor kaki, napas idle, langkah sinkron kecepatan + SFX langkah | `player.js`, `tools/build_assets.py` |
| Kontrol mobile responsif | joystick analog (kecepatan sesuai dorongan), A, RUN toggle, mode kidal, ukuran joystick | `src/core/input.js` |
| Tap/klik untuk jalan | **A\* grid 12 px + string-pulling**, penanda tujuan; klik perabot → jalan ke titik akses → menghadap → interaksi | `src/core/path.js`, `src/game/world.js` |
| Kamera | follow dengan dead-zone, clamp ke batas, zoom scroll/pinch/±/keyboard, tinggi karakter min. 54 px (66 px portrait), padding hotbar | `src/core/camera.js` |
| Collision | angka original dipertahankan + perbaikan bug pintu & Oyen; overlay debug **F3** | `scenes/bedroom.js` |
| Gamepad | stik/D-pad, A, B, Start, Select | `input.js` |

## Dunia & cerita
| Fitur | Detail |
|---|---|
| Pintu interaktif | Jalan ke pintu atau tekan A → "Pintu keluar kamar. Mau ke mana?" → Mixue / Toko Dimsum / Lihat peta / *"Belum dulu. Kita bikin kamar ini hidup dulu."* (baris original jadi opsi tetap di kamar) |
| Transisi indoor/outdoor | fade + overlay motor "sayangg, lagi otw nii hehe" (milik pemilik, v9), waktu maju 15 menit, autosave |
| Mixue (restorasi v9) | kasir → menu (harga, makan di sini / bungkus) → bawa pesanan → meja: "pap dulu dongg" → selfie → makan → "kekenyangan" setelah 3 menu; maskot Snow King foto |
| Toko Dimsum (restorasi v9) | Zila jaga kasir: masuk lewat jalur staf, pilih item & jumlah sesuai pesanan, hitung kembalian; upah Rp5.000; occlusion meja |
| Registri dunia | Semua lokasi target (Rumah Zila 5 ruangan, perumahan, Indomaret, Warung, Warkop, Batuphat, Unimal, Mall, Sabang, Yogyakarta) terdaftar di `ZR.data.WORLD` dan tampil di Peta; menambah lokasi = 1 file scene + 1 entri |
| Environmental storytelling | baris kontekstual jendela per waktu, meja lampu malam, dialog meja yang dulu tak terjangkau |

## Sistem hidup (cozy sim)
| Fitur | Detail |
|---|---|
| Waktu | 1 detik nyata = 1 menit game (opsi 0,5×/1×/2×), mulai 06:30 Hari 1 seperti HUD mockup; jeda saat dialog/menu |
| Pencahayaan | grading dawn/day/golden/dusk/night + 14 sumber cahaya kamar (lampu, lilin flicker, lampu peri, neon, cahaya jendela) |
| Status | Hati / Energi / Mood (nilai awal 100/80/75 dari mockup), XP & level (Lv.1 0/50), uang |
| Kebutuhan | energi turun pelan & saat lari; mood melayang ke 60; jam 03:00 Zila ketiduran (penalti) |
| Tidur | alur original dipertahankan (ga bisa tidur → scroll/paksa → telpon Febri) + tombol baru **"💤 Udah telponan... tidur yuk"**: malam → hari baru 06:30, siang → tidur siang 2 jam; ringkasan hari |
| NPC Oyen | rutinitas: lapar (pagi), main (siang), manja (sore), ngantuk (malam, Zzz); elus / kasih makan (1×/hari) / main |
| Mini aktivitas | bola benang Oyen (timing 3 ronde), dempul mode, kasir dimsum (hitung), order & pap Mixue, siram tanaman, pilih outfit, foto mode |
| Quest framework | data-driven, berbasis event: *Selamat pagi, Zila!* → *Jajan sore*, *Kasir dimsum*, *Sebelum tidur...*, *Kekenyangan*; hadiah XP/stat/uang/item |
| Tugas harian | 4 tugas acak-deterministik per hari dari 9; bonus semua selesai |
| Inventory/hotbar | 1 HP (telpon Febri, album pap), 2 Jurnal, 3–9 konsumsi, 0 Kamera (simpan PNG), headphone (musik) |
| Save/Load | autosave tiap 60 s, jam 07/12/18, pindah scene, tidur, tab disembunyikan; Lanjutkan/Mulai Baru; migrasi progres dimsum v9 |
| Menu | Jeda (Esc/P/☰), Jurnal (Quest/Harian/Peta/Tas/Kontrol), Pengaturan, layar judul + tautan ke versi original |
| Audio | musik lo-fi prosedural 3 lagu (pagi/sore/malam otomatis), 17 SFX (meow, purr, kasir, shutter...), volume master/musik/SFX |
| Ekspresi | badge emote di potret (💗 / 😭 / 💤) sesuai mood/energi sampai art ekspresi tersedia |
| Aksesibilitas | teks besar, kurangi animasi, kecepatan teks, navigasi pilihan dengan panah/angka, Esc selalu menutup, aria-live |
| Optimasi | lazy scene loading + release, aplikasi laptop lazy, auto-quality (DPR & efek turun bila fps < 38), render bagian terlihat saja, minimap throttled |

## Sengaja TIDAK diubah
* Dialog original, alur tidur/telpon, isi 3 aplikasi personal, pose interaksi, lukisan kamar.
* Engine tidak dimigrasi ke Phaser: vanilla Canvas lebih ringan untuk Celeron/Android dan tanpa build step.
