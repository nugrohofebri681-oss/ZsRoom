# TEST REPORT — Zila's Room Remaster v9.0

Tanggal: 2026-11-29 · Lingkungan: container Linux, Chromium headless (Playwright 1.63), rendering software (tanpa GPU).
Perintah: `npm test` (`node tests/e2e.mjs`), `node tests/perf.mjs`, `npm run screenshots`.
Hasil mentah terakhir: `tests/last-results.json`.

## 1. Hasil E2E — **27 / 27 lulus**

| # | Tes | Hasil | Catatan |
|---|---|---|---|
| 1 | Startup: judul + aset termuat | ✅ | `ZR.assets.missing` kosong |
| 2 | Game baru: intro, HUD | ✅ | state awal 06:30, 100/80/75 |
| 3 | Gerak keyboard + arah hadap | ✅ | Δx ≈ 76 px / 0,5 s |
| 4 | Lari lebih cepat dari jalan | ✅ | 59 vs 91 px / 0,4 s |
| 5 | Collision furnitur & dinding + fuzz 40 langkah acak | ✅ | 0 posisi ilegal |
| 6 | Pintu dibatasi (bug v8.1) | ✅ | membuka prompt pintu |
| 7 | Cermin: dialog original + pose + kembali | ✅ | |
| 8 | NPC Oyen: dialog + elus → quest | ✅ | |
| 9 | Mini-game bola benang | ✅ | |
| 10 | Dempul mode (overlay v8.1) + mood | ✅ | |
| 11 | ZILA-PC: aplikasi lazy di iframe | ✅ | quest "Selamat pagi" selesai |
| 12 | Klik-untuk-jalan (A\*) mengitari furnitur | ✅ | tiba < 30 px dari target |
| 13 | Klik objek → jalan → interaksi | ✅ | |
| 14 | **Regresi**: 12 interaktif original merespons; baris pertama 7 objek = teks original persis | ✅ | |
| 15 | Pintu → Mixue: order, bayar, pap, makan → pulang | ✅ | quest "Jajan sore" selesai |
| 16 | Kasir dimsum 1 pesanan benar | ✅ | upah masuk |
| 17 | Waktu malam + tidur → Hari 2 | ✅ | reset harian, quest malam |
| 18 | Simpan → reload → Lanjutkan | ✅ | hari, uang, XP, posisi pulih |
| 19 | Menu jeda / tab jurnal / pengaturan tersimpan | ✅ | |
| 20 | Hotbar tombol angka / pakai item | ✅ | energi 50 → 60 |
| 21 | Zoom tetap dalam batas | ✅ | |
| 22 | FPS desktop headless | ✅ | ≈ 61 fps |
| 23 | Tanpa error konsol / 404 | ✅ | |
| 24 | Android landscape (Pixel 7): joystick, tombol A, layout | ✅ | Zila ≈ 54 px |
| 25 | Android portrait (Pixel 7) | ✅ | Zila ≈ 66 px |
| 26 | Laptop 1366×768 | ✅ | HUD penuh |
| 27 | Build original v8.1 masih berjalan | ✅ | |

### Bug yang ditemukan oleh QA dan diperbaiki selama pengujian
* Fokus tertinggal di `<select>` setelah menutup Pengaturan → tombol angka hotbar diabaikan. **Diperbaiki** (blur saat modal ditutup).
* `Esc` diabaikan saat fokus pada kontrol form → menu tak bisa ditutup dengan keyboard. **Diperbaiki.**
* `setPointerCapture` melempar error pada pointer sintetis/beberapa browser. **Dibuat defensif.**
* Prioritas interaksi lemari vs cermin ambigu (juga di original). **Tie-break jarak pusat.**

## 2. Performa (tests/perf.mjs, 1366×768)

| Build | CPU | Diunduh sebelum siap | Siap (ms) | FPS (jalan) | JS heap |
|---|---|---:|---:|---:|---:|
| Original v8.1 | 1× | 7.724 KB | 653 | 61 | 5,7 MB |
| **Remaster** | 1× | ≈ 344 KB | **149** | 61 | 4,1 MB |
| Original v8.1 | 4× throttle | 7.724 KB | 2.187 | 61 | 5,5 MB |
| **Remaster** | 4× throttle | ≈ 244 KB | **320** | 32 → ±50* | 4,3 MB |

\* Pada 4× throttle + rendering software, mode "Tinggi" ≈ 32–37 fps; **auto-quality** turun ke mode Hemat setelah ±4 detik dan stabil ±48–51 fps (diukur terpisah). Original mencapai 61 fps karena hanya menggambar satu gambar statis tanpa lighting/HUD. Di perangkat nyata dengan GPU (termasuk Celeron HD Graphics) composite canvas dijalankan GPU; angka di container ini adalah batas bawah yang pesimistis.

Waktu siap **≈ 6,8× lebih cepat** (4× throttle) dan unduhan awal **≈ 22–30× lebih kecil**.

## 3. Cakupan kebutuhan QA

| Kebutuhan | Bukti |
|---|---|
| Game startup | tes 1–2 |
| Movement | 3–4, 24 |
| Collision | 5–6 |
| Interactions | 7–14 |
| Scene transitions | 15–16 |
| NPC behavior | 8–9 (rutinitas waktu diuji manual via jam: lapar/ngantuk) |
| Save/load | 18 |
| Touch controls | 24–25 (joystick & tombol A via PointerEvent) |
| Desktop controls | 3–4, 19–21 |
| Mobile viewport | 24–25 + screenshot |
| Performance | 22 + tabel §2 |
| Console errors | 23 + setiap tes mobile |
| Missing assets | 1 + pemantauan 404 |
| Regression fitur original | 14, 27 |

## 4. Keterbatasan pengujian (jujur)
* Tidak ada perangkat Android/Celeron fisik; diuji via emulasi viewport/touch Playwright dan CPU throttle.
* Hanya engine Chromium yang tersedia; Firefox/Safari tidak diuji (kode hanya memakai API standar; `CanvasRenderingContext2D.roundRect` memiliki fallback).
* Audio diverifikasi tidak error, bukan didengarkan (headless).
* Aplikasi pihak ketiga (HelloTalk/WhatsApp) hanya dibuka di tab baru, tidak diverifikasi.
* Lingkaran hari penuh (24 menit nyata) diuji dengan memajukan jam, bukan menunggu.

## 5. Screenshot
`docs/screenshots/` — `before_desktop_v81`, `before_mobile_landscape_v81` (perhatikan tombol RUN/A tanpa gaya & tanpa joystick), `after_desktop_morning|golden|night`, `after_oyen_pose`, `after_debug_collision`, `after_mixue`, `after_dimsum`, `after_journal_map`, `after_mobile_landscape|portrait`.
