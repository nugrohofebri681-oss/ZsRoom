# Sistem UI Kamar (ZUI) — prototipe premium

Branch `claude/og-room-ui`, bertumpuk di atas PR #54. Tidak memakai art dari #56.
Kode: `kamar/ui.js`, `kamar/ui.css`, `kamar/aktivitas.js`; `room.js` disambungkan ke
komponen ini.

## Tiga ukuran, satu bahasa visual

| Ukuran | Kapan | Bentuk | API |
|---|---|---|---|
| **micro** | reaksi kecil (jendela, lampu, teh, energi rendah) | bubble kertas di atas Zila: crest kecil + 1–2 klausa; hilang sendiri ±2,7 detik | `ZR.sayLine(teks, ms, ekspresi)` |
| **activity** | meja, kasur, rak buku. Lemari, cermin, kucing, dan makeup memakai kulit yang sama | sheet: header (portrait + kicker + judul + tutup), pratinjau dari art kamar, kalimat Zila, 2–4 kata kerja ≥ 44 px. Di HP portrait jadi bottom sheet | `ZUI.sheet({...})` |
| **moment** | jurnal, tugas selesai, 3/3 rencana | kartu kertas dengan portrait, stempel, daftar; tutup dengan ketuk di mana saja / E / Esc | `ZUI.moment({...})` |

Token warna diambil dari kamar:

- dinding plum;
- kain rose;
- emas lampu;
- kertas putih untuk ucapan.

Teks memakai sans rounded sistem agar terbaca di HP. Label kecil memakai monospace sebagai
penghubung ke gaya piksel kamar.

## Meja belajar (pengganti pose duduk)

Zila tetap berdiri di dekat meja. Tidak ada sprite duduk dan tidak ada teleport. Sheet
berisi:

- **Buka laptop:** membuka ZILA-PC lama tanpa perubahan. Rencana "Buka laptop" tetap
  tercatat.
- **Tulis jurnal:** pilih rasa (5 pilihan), lalu satu kalimat (3 per rasa, semuanya fiksi
  baru). Disimpan per hari di `zsroom-kamar-v1` (14 hari terakhir), lalu kartu jurnal
  muncul.
- **Lihat foto:** membuka album "Foto Kita" (`kamar/album.js`). Ini album yang sama dengan
  aplikasi FOTO KITA di ZILA-PC; isinya hanya foto yang benar-benar diambil di map. Lihat
  `docs/og-room/ALBUM.md`.
- **Fokus bentar:** 3 bagian dengan progress bar dan ekspresi "fokus". Selesai 3/3 →
  mood +5, energi −4, kartu hadiah dengan laptop menyala.

Pratinjaunya adalah potongan `latar-kamar-bersih.webp` dengan cahaya lampu (dan cahaya
layar saat fokus). Tidak ada gambar baru.

## Kasur

- **Rebahan bentar:** energi +12, dengan cooldown.
- **Main HP / Tidur / Telpon Febri:** menjalankan alur tidur lama (art aktivitas lama masih
  pink → tergantung art baru).
- Zila tidak lagi diganti sprite rebahan.

## Portrait

`ZUI.portrait({who, expr, size})`:

- Kalau `ZUI.PORTRAITS[who][expr]` berisi URL gambar yang disetujui, gambar itu dipakai.
- Kalau tidak, crest monogram (Z/F + jepit bunga untuk Zila) dengan cincin warna per
  ekspresi.

Ekspresi: `netral, senang, malu, fokus, capek, sedih, kaget`. HUD memilih ekspresi dari
mood/energi; aktivitas bisa menimpanya sebentar (`ZR.holdExpr`).

Permintaan aset portrait (setelah Art Bible disetujui; lihat `CHARACTER_ART_BIBLE.md` v2 §13):

| File | Ukuran | Catatan |
|---|---|---|
| `assets/potret/zila-{ekspresi}.webp` × 7 | 512×512 master, ekspor 192×192 | bust 3/4, latar transparan, mata di 42% tinggi |
| `assets/potret/febri-{ekspresi}.webp` × 7 | sama | setelah Febri kanonik disetujui |

## Aksesibilitas & HP

- Semua kata kerja adalah `<button>` ≥ 44 px dengan label teks.
- Fokus terkunci di dalam sheet (Tab/Shift+Tab). Esc menutup.
- Aktivitas mengunci gerak (`vBegin`/`vEnd`). Menutup selalu membebaskan Zila.
- `prefers-reduced-motion`: animasi masuk/kilau/progress dimatikan.
- Portrait 390×844: bottom sheet dengan safe-area. Landscape 800×360: layout dipadatkan
  (portrait kecil, deskripsi tombol disembunyikan).

## Perbaikan gerak tanpa aset

- Outfit lemari: frame jalan sekarang berganti 8 fps berbasis waktu, sama dengan pink.
  Sebelumnya berganti tiap 10 unit jarak, yaitu ±23 kali per detik saat lari.
- Tap-to-walk: `P.frame` sekarang ikut maju. Sebelumnya sprite pink membeku saat berjalan
  lewat ketukan.

## Tes

```bash
node tests/og-room-smoke.cjs
```

Tes berjalan di 1280×720, 800×360, dan 390×844. Yang dicek:

- lemari → pakai maroon → jalan (irama 8 fps) → meja (sheet, tanpa teleport) → jurnal
  tersimpan → foto → fokus 3/3 + kartu → tutup → jalan lagi;
- laptop buka/tutup tanpa teleport;
- kasur + alur tidur lama;
- header portrait di panel kucing;
- makeup tetap jalan;
- tanpa error konsol / HTTP ≥ 400.
