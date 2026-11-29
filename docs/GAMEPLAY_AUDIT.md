# GAMEPLAY & TECHNICAL AUDIT — Zila's Room v8.1 (commit 1d9399f)

Status: ✅ diperbaiki di remaster · 🟡 dimitigasi / sebagian · ⏳ butuh art (lihat roadmap)

## 1. Temuan per area

| Area | Kondisi original | Masalah | Status |
|---|---|---|---|
| **Arsitektur** | 1 file 7,9 MB, semua aset base64 inline | Tidak modular, tidak bisa di-cache per aset, sulit diperluas | ✅ 21 modul JS + aset terpisah |
| **Engine** | Canvas 2D, kanvas tetap 1536×1024 diskalakan CSS | Teks & sprite blur di layar non-3:2; `object-fit` pada canvas tidak berpengaruh | ✅ Canvas full-viewport dengan DPR + kamera |
| **Rendering** | Gambar BG penuh tiap frame + 1 sprite | Murah, tapi tanpa depth/occlusion, tanpa cahaya | ✅ hanya area terlihat digambar; lighting & partikel; occlusion counter dimsum |
| **Transisi scene** | Tidak ada. Pintu: "Belum dulu." | — | ✅ Scene registry, pintu → pilihan tujuan → transisi "otw" (v9) |
| **Character controller** | Kecepatan konstan 165 px/s, Shift 1,55× | Tanpa akselerasi; `dt` di-clamp 0,033 → **game melambat (slow-motion) di bawah 30 fps** pada perangkat lemah | ✅ akselerasi halus, clamp 0,05 |
| **Collision** | 13 rect + batas ruangan | **Bug: di pintu tidak ada batas bawah → karakter bisa berjalan keluar peta tanpa akhir**; Oyen bisa ditembus | ✅ bukaan pintu dibatasi & memicu pintu; Oyen solid; fuzz test |
| **Animasi** | 4×4 frame | Frame 3 berisi serpihan frame tetangga; `down[3]` adalah frame samping; tinggi gambar tetap 104 px utk frame 91–95 px → **ukuran berdenyut**; mata transparan | ✅ dibersihkan, skala seragam, siklus 0-1-0-2 |
| **Kamera** | Tidak ada (seluruh kamar selalu tampil) | Di HP portrait kamar sangat kecil | ✅ follow + dead-zone + zoom (scroll/pinch/±) dengan batas |
| **Interaksi** | Titik 52 px di depan karakter | **Region laptop menimpa semua interaksi di x330–585/y500–760** → rak buku tidak bisa dipakai dari kanan, dialog meja ("Meja belajar...") tidak pernah tampil; tie wardrobe/mirror | ✅ satu sistem targeting + tie-break; dialog meja tampil sekali |
| **NPC** | Oyen statis, 3 baris dialog | Tanpa rutinitas/state | ✅ rutinitas waktu (lapar/main/manja/ngantuk), elus/makan/main |
| **Dialog** | `fillText` canvas tanpa wrap | Kalimat panjang **meluber keluar kotak**; tanpa nama/potret; tanpa pilihan | ✅ DOM dialog: wrap, potret, typewriter, pilihan |
| **Inventory** | Hotbar hanya lukisan | Tidak ada | ✅ hotbar nyata + tas |
| **Save** | Tidak ada | Semua hilang saat refresh | ✅ autosave + manual, versi save |
| **Audio** | Tidak ada | — | ✅ musik lo-fi prosedural + SFX, volume terpisah |
| **UI/UX** | HUD palsu dilukis | Menutupi ~35 % layar, tidak berfungsi | ✅ HUD nyata dengan gaya yang sama |
| **Kontrol mobile** | Markup `#joystickZone`, `#mobileActions` ada | **Tidak ada CSS maupun JS → di HP karakter tidak bisa digerakkan sama sekali** (diperbaiki pemilik di `ab4fb73`, tapi tidak di versi 8-pose) | ✅ joystick analog, A, RUN, tap-to-move, mode kidal |
| **Loading** | 7,7 MB harus diunduh & di-decode sebelum apa pun tampil | ~2,1 s di CPU throttle 4×; aplikasi 3,7 MB ikut di-decode | ✅ ~0,35 s; aplikasi lazy |
| **Performa** | Ringan (1 drawImage) | `requestAnimationFrame` tetap jalan saat tab tersembunyi | ✅ render dilewati saat hidden; auto-quality |
| **Memori** | Semua aset + 3 app tetap di memori | — | ✅ scene-based load/release |
| **Bugs lain** | — | Tombol tetap "tertekan" setelah alt-tab (tak ada `blur` handler) | ✅ input dibersihkan saat blur/hidden |
| **Aksesibilitas** | `user-scalable=no`, teks 9–11 px, overlay tanpa Esc/fokus | — | 🟡 teks besar, reduced-motion, fokus keyboard, Esc, aria-live; zoom browser masih dibatasi demi kontrol sentuh |
| **Browser** | API standar | `aspect-ratio` CSS butuh browser modern | ✅ diuji Chromium desktop + emulasi Android; tanpa API eksperimental |
| **Kualitas aset** | Lihat ARTWORK_AUDIT.md | Hantu karakter terhapus di karpet, HUD palsu | ✅ teknis; ⏳ art premium |

## 2. Bug dengan langkah reproduksi (original)

1. **Jalan keluar peta** — berdiri di depan pintu, tahan `S`: karakter terus turun melewati tepi gambar (y > 1024).
2. **Mobile mati** — buka di Android: joystick tidak tampil/tidak bereaksi; tidak ada cara bergerak.
3. **Rak buku dari kanan** — berdiri di kanan rak (x≈360, y≈610), tekan E: selalu membuka laptop.
4. **Teks meluber** — interaksi kasur kucing: baris "Hehe... yang ini masih tidur. Mendengkur aja dari tadi." keluar dari kotak di lebar 806 px.
5. **Slow-motion** — dengan CPU throttle 6×, kecepatan jalan turun karena `dt` maksimal 0,033.
6. **Ukuran berdenyut** — jalan ke atas: sprite membesar/mengecil tiap langkah.
7. **Mata transparan** — berdiri di atas karpet pink: warna karpet terlihat melalui mata Zila.

## 3. Kesimpulan

Fondasi naratif dan art kamar sangat kuat; kelemahan utama ada pada sistem (mobile, collision, dialog, kamera, tidak ada progres) dan teknis aset. Semua ditangani di remaster tanpa mengganti art yang bagus.
