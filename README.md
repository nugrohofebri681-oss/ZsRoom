# Zila's Room — Remaster (ZsRoom v9)

Remaster premium dari **Zila's Room v8.1** (commit original `1d9399f`, branch `backup/original-v8.1`). Kamar, karakter, dialog, dan suasana original dipertahankan; sistem game dibangun ulang supaya benar-benar hidup: kamera, tap-to-move, waktu & cahaya, Oyen yang punya rutinitas, quest, save, audio, kontrol mobile, plus Mixue & Toko Dimsum dari build pemilik.

![after](docs/screenshots/after_desktop_morning.jpg)

## Main
Game ini statis (HTML/CSS/JS, tanpa build). Jalankan lewat server lokal apa saja:

```bash
node tests/server.mjs 8080
```

Lalu buka `http://localhost:8080/`. Membuka `index.html` langsung (klik ganda, `file://`) juga berjalan — hanya fitur simpan foto yang butuh server. Bisa juga di-host di GitHub Pages / hosting statis mana pun (upload isi folder ini).
Versi original tetap bisa dimainkan di `original/index.html` (tautan di layar judul).

**Kontrol:** WASD/panah · Shift lari · E/Spasi interaksi · klik/tap lantai untuk jalan · klik perabot untuk berinteraksi · 1–0 hotbar · J jurnal · M peta · Esc menu · scroll/pinch zoom · F3 debug collision. Di HP: joystick, tombol A, RUN. Gamepad didukung.

## Pengembangan
```bash
npm i -D playwright      # sekali, untuk tes
npm test                 # 27 tes E2E (desktop + Android + original)
npm run screenshots      # docs/screenshots
node tests/perf.mjs      # perbandingan performa original vs remaster
npm run assets           # bangun ulang aset dari original/index.html + build v9 (butuh python3, pillow, numpy, opencv-python-headless)
```

Struktur: `src/core` (engine), `src/game` (state, waktu, quest, player, fx, scenes, world), `src/ui` (dialog, HUD, menu, aktivitas), `assets/`, `tools/` (pipeline aset), `tests/`, `docs/`.

Menambah lokasi: buat `src/game/scenes/<id>.js` (lihat `mixue.js`), daftarkan `<script>` di `index.html`, ubah status di `ZR.data.WORLD` menjadi `playable`.

## Dokumen
[Audit sumber](docs/ORIGINAL_SOURCE_AUDIT.md) · [Audit gameplay](docs/GAMEPLAY_AUDIT.md) · [Peningkatan](docs/GAMEPLAY_IMPROVEMENTS.md) · [Audit art](docs/ARTWORK_AUDIT.md) · [Inventaris aset](docs/ASSET_INVENTORY.json) · [Art direction](docs/PREMIUM_ART_DIRECTION.md) · [Roadmap aset](docs/ASSET_PRODUCTION_ROADMAP.md) · [Prompt](docs/ASSET_GENERATION_PROMPTS.md) · [OpenGame](docs/OPENGAME_INTEGRATION_REPORT.md) · [Tes](docs/TEST_REPORT.md) · [Changelog](docs/REMASTER_CHANGELOG.md)
