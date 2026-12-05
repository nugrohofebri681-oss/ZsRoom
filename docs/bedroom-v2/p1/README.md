# P1: potret dialog — integrasi

**Status: P1 DIBEKUKAN (2026-12-05). Ketujuh ekspresi terpasang.** Pemilik memilih **versi B (R2)**
sebagai potret netral (2026-12-04). Dari PR #83 pemilik menyetujui **senang, malu, capek, kaget**.
Dari PR #85 pemilik menyetujui **fokus R2** dan **sedih R2** (2026-12-05). Tidak ada revisi kosmetik
lagi. Uji di HP fisik **belum dilakukan**.

- Art runtime: `assets/karakter/zila/portrait/netral-192.webp`, salinan byte-sama dari
  `art/submissions/p1-portrait/zila/r2/netral-192.webp` (sha256 `4d23361a…`). Master dan versi A
  tetap di `art/submissions/`.
- Ekspresi: `senang/malu/capek/kaget-192.webp` (salinan byte-sama dari
  `art/submissions/p1-portrait/zila/expressions-v1/`) dan `fokus/sedih-192.webp` (dari `expressions-v2/`,
  PR #85). Perbandingan 64 px ketujuh ekspresi: `../p1-review/ekspresi-final-64px-x3.png`.
- Brief art: `../CODEX_BRIEF_P1_PORTRAIT.md`.

## Sistem potret (`kamar/ui.js`)

`ZUI.PORTRAIT_SET` adalah satu-satunya daftar art yang disetujui:

```js
zila: { dir: 'assets/karakter/zila/portrait/', exprs: ['netral', 'senang', 'malu', 'fokus', 'capek', 'sedih', 'kaget'] }
```

`ZUI.PORTRAITS[who][expr]` dibangun dari daftar itu. URL di-resolve dari lokasi `kamar/ui.js`,
jadi halaman alat di subfolder juga benar.

| Keadaan | Yang tampil |
|---|---|
| Ekspresi punya art | Art ekspresi itu |
| Ekspresi belum punya art (tidak ada lagi untuk Zila) | Art `netral`, ditandai `data-fallback="netral"`. `ZDialog.expr` tetap ekspresi baris itu |
| Orang tanpa art (Febri) | Crest monogram, `data-temp="1"` |
| Art gagal dimuat | Crest monogram, `data-temp="1"`, bingkai sama. URL rusak tidak dicoba ulang |

- **Cache.** `ZUI.preload` menyimpan satu `Image` per URL. Begitu pembicara muncul, semua
  ekspresinya dimuat sekali. Di uji, tiap ekspresi yang disetujui diambil **1 kali** untuk
  seluruh sesi.
- **Menambah ekspresi** dari Codex: salin `{expr}-192.webp` yang disetujui ke folder itu, lalu
  tambahkan namanya ke `exprs`. Tidak ada kode lain yang berubah.
- **Kotak dialog RPG tetap di bawah. Popup interaksi di tengah tidak diubah.**
- Crest bulat (kepala lembar aktivitas, avatar HUD) memakai art yang sama. Hiasan jepit crest
  disembunyikan kalau ada art, karena art sudah punya jepit sendiri.
- Pratinjau: `tools/p1/dialog-preview.html` (art), `?crest` (tanpa art), `?potret=<folder>/`
  (kiriman untuk review).

![Dialog di tiga layar](p1-dialog-tiga-layar.webp)

## Audit sebelum P1

| | Sebelum | Sesudah |
|---|---|---|
| Potret di ZDialog | Crest 20 px di dalam tag nama | Bingkai kiri 96 px (desktop) / 64 px (HP); bark 56 / 44 px |
| Data baris | String saja | String atau `{ speaker, expr, text }`. Default `netral` |
| Ekspresi | Mengikuti mood, tidak per baris | Per baris dari data. Bark tetap mengikuti mood kalau tidak diberi `expr` |
| Ganti ekspresi | Elemen diganti (lompat) | Cross-fade 180 ms di bingkai yang sama. Tanpa animasi kalau `prefers-reduced-motion` |
| Pembicara | Teks bebas | Registri `ZDialog.SPEAKERS` (zila, febri) + `ZDialog.speaker()` untuk NPC baru |
| Art potret | `ZUI.PORTRAITS` kosong | Sama. Begitu URL diisi, kotak dialog, HUD, dan sheet langsung memakai art |

- **Popup tengah tetap terpisah.** ZScene dan ZUI.sheet tidak memakai ZDialog.
- **Posisi bawah dan aturan menghindari joystick / tombol A tidak berubah.**

## Tes

| Tes | Hasil |
|---|---|
| `node tools/p1/test-p1-dialog.cjs` | **87/87 lolos** (29 cek × desktop, landscape, portrait), termasuk pergantian ketujuh ekspresi per baris dengan art asli (bukti `*-8-ekspresi-*.webp`). Regresi: `tests/og-room-smoke.cjs` ✅ (asersi HUD diperbarui: crest memakai art potret yang disetujui), `tests/og-album.cjs` ✅, `tools/bedroom-v2/test-bedroom.cjs` 130/130 ✅. Hasil: `bukti/results.json` |
| `node tools/bedroom-v2/test-bedroom.cjs` | 130/130 lolos |
| `node tests/og-room-smoke.cjs`, `node tests/og-album.cjs` | lolos |
| `python3 tools/p1/check_portrait.py <folder>` | Validator untuk kiriman Codex. Diuji dengan data sintetis di luar repo |

Cek yang dijalankan:

- **Layout.** Potret kiri, nama di atas, teks kanan, tanpa tumpang tindih.
- **Posisi kotak.** Di bawah, di dalam layar, tidak menutupi joystick atau tombol A.
- **Ukuran responsif.** Potret 96 / 64 px; teks ≥ 14 px.
- **Mesin tik.** Kecepatan ±46 karakter/detik; ▼ muncul setelah baris selesai.
- **Percakapan demo 9 baris.** Ekspresi dan pembicara cocok di setiap baris. Ketuk pertama
  menyelesaikan baris, ketuk kedua lanjut, dan kotak tertutup di akhir.
- **Bingkai stabil.** Bingkai tidak bergeser (0 px) saat ganti ekspresi atau pembicara.
- **Cross-fade.** Ganti ekspresi memakai cross-fade; ganti pembicara langsung.
- **Febri.** Memakai crest, tanpa wajah karangan.
- **Default.** Baris tanpa `expr` dan ekspresi yang tidak dikenal menjadi `netral`.
- **Jalur art.** Diuji dengan kartu "UJI" yang dibuat saat tes dan tidak disimpan. Gambar
  mengisi bingkai, tanpa label.
- **Di game sungguhan.** Baris kucing memakai `netral, senang, senang`. Bark dari
  `ZR.sayLine(..., expr)` memakai ekspresi yang diminta. Baris objek tetap terbaca sebagai
  teks di jalur lama.

Cek baru untuk potret B (mode art, tanpa `?crest`):

- **Registri.** `ZUI.PORTRAITS.zila.netral` = runtime R2; hanya `netral` terdaftar.
- **Bingkai.** Art 192 px tampil di 96 / 64 px, rata bawah, tanpa label, tanpa `data-temp`.
- **Per baris.** Di percakapan 9 baris, ekspresi tiap baris benar. Ekspresi yang belum ada
  memakai art netral (`data-fallback`); Febri memakai crest. Bingkai tidak bergeser.
- **Enam ekspresi.** Didaftarkan seperti kiriman Codex nanti, memakai kartu uji yang dibuat saat
  tes (bukan art). Tiap baris memakai gambarnya sendiri; cross-fade 2 lapis lalu 1.
- **Gagal muat.** Crest, `data-temp`, bingkai sama, tidak dicoba ulang.
- **Cache.** Satu request untuk `netral-192.webp`.
- **Di game.** Dialog dan kepala lembar aktivitas memakai potret B (`bukti/*-6-*`, `desktop-7-*`).

**Belum diuji di HP fisik.** Ukuran HP diuji lewat emulasi Chromium.

## Langkah berikut

1. ~~Codex membuat potret `netral`.~~ Selesai; B dipilih dan terpasang.
2. Codex membuat enam ekspresi lain (`senang, malu, fokus, capek, sedih, kaget`) dengan framing
   B (garis mata, dagu, dan alpha yang sama).
3. Pemilik meninjau di `tools/p1/dialog-preview.html?potret=<folder>/`.
4. Claude menyalin yang disetujui ke `assets/karakter/zila/portrait/`, menambah namanya ke
   `ZUI.PORTRAIT_SET.zila.exprs`, lalu menjalankan ulang tes.
