# REMASTER CHANGELOG

## v9.1.0 — interaction vignettes
* Pose interaksi tidak lagi ditumpuk di atas lukisan: Zila tetap di dunia menghadap objek, close-up tampil di jendela pop-up 16:10 di atas dialog (`src/ui/vignette.js`).
* 28 slot vignette (kamar, Oyen, Mixue, Dimsum, telpon); pose v8.1 jadi art sementara; brief Codex di `docs/CODEX_ART_BRIEF_VIGNETTES.md`.
* Foto mode menampilkan pratinjau; tombol telpon jadi tautan nyata (kompatibel artifact/web view).

## v9.0.0-remaster — 2026-11-29  (branch `remaster/zila-room-hd`, base `1d9399f`)

### Preservasi
* Branch `backup/original-v8.1` → `1d9399f`; original byte-identik di `original/index.html`, dapat dimainkan dari layar judul.

### Aset (perbaikan teknis, identitas tidak berubah)
* Ekstraksi 25 gambar + 3 aplikasi dari base64 inline → file terpisah; WebP untuk latar.
* Kamar dipotong dari mockup HUD (1150×878, origin 184,6); hantu karakter di karpet dihapus.
* Sprite Zila: isi lubang alpha (mata/rambut), hapus serpihan irisan, perbaiki frame `down`, atlas 1 file + skala seragam.
* Pose kucing: hapus garis bingkai & panel tetangga.
* Potret Zila, Oyen, staf Mixue, album art & 5 ikon hotbar diambil dari art original.
* Restorasi art Mixue, Dimsum, & ikon menu Mixue dari build pemilik `fec5924`.
* Pipeline reproducible `tools/build_assets.py` + `tools/sprite_fix.py`.

### Engine
* Modular vanilla JS (21 file, tanpa dependensi, tanpa build): event bus, asset loader, audio, input, kamera, A\*, state/save, waktu, quest, player, FX, dialog, HUD, menu, aktivitas, scene, world, main loop.
* Canvas full-viewport + DPR, render bagian terlihat saja, auto-quality, berhenti saat tab tersembunyi.

### Perbaikan bug original
* Kontrol mobile mati → joystick analog + A + RUN.
* Bisa berjalan keluar peta lewat pintu → dibatasi + memicu pintu.
* Region laptop menimpa interaksi lain; dialog meja tak terjangkau → targeting terpadu.
* Teks dialog meluber → DOM dengan wrap.
* Slow-motion < 30 fps (clamp dt 0,033) → 0,05.
* Tombol "lengket" setelah alt-tab → reset input saat blur.
* Oyen bisa ditembus → solid.
* Ukuran sprite berdenyut, mata transparan.

### Gameplay baru
* Tap/klik untuk jalan + klik objek untuk interaksi; zoom kamera; gamepad.
* Pintu → Mixue / Toko Dimsum / peta (transisi "otw" pemilik); registri 16 lokasi untuk ekspansi.
* Waktu & pencahayaan siang-malam; status Hati/Energi/Mood, XP/level, uang.
* Tidur mengakhiri hari (setelah alur original "telpon Febri"); ketiduran jam 03:00.
* NPC Oyen dengan rutinitas + elus/makan/main (mini-game).
* Quest (5) & tugas harian (9 jenis), hotbar & tas, item konsumsi, album pap, foto mode PNG.
* Save/load otomatis & manual; layar judul; jeda; jurnal; pengaturan (audio, grafis, teks, waktu, kontrol, aksesibilitas).
* Musik lo-fi prosedural 3 lagu + 17 SFX.

### QA
* `tests/e2e.mjs` 27 cek (desktop, Android landscape/portrait, 1366×768, original), `tests/perf.mjs`, `tests/screenshots.mjs`.

### Dokumentasi
* `docs/`: ORIGINAL_SOURCE_AUDIT, GAMEPLAY_AUDIT, GAMEPLAY_IMPROVEMENTS, ARTWORK_AUDIT, ASSET_INVENTORY.json, PREMIUM_ART_DIRECTION, ASSET_PRODUCTION_ROADMAP, ASSET_GENERATION_PROMPTS, OPENGAME_INTEGRATION_REPORT, TEST_REPORT, REMASTER_CHANGELOG, screenshots/.
