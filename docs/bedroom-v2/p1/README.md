# P1: potret dialog — integrasi

**Status: kode siap. Potret `netral` dipesan ke Codex (keputusan pemilik 2026-12-04).** Uji di HP
fisik tetap terbuka dan tidak menghalangi produksi art.

- Slot potret di kotak dialog memakai **crest monogram sementara** (`data-temp="1"`) sampai
  Codex mengirim potret `netral` dan pemilik menyetujuinya.
- Brief art: `../CODEX_BRIEF_P1_PORTRAIT.md`.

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
| `node tools/p1/test-p1-dialog.cjs` | **57/57 lolos** (19 cek × desktop, landscape, portrait). Hasil: `bukti/results.json` |
| `node tools/bedroom-v2/test-bedroom.cjs` | 129/129 lolos |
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

**Belum diuji di HP fisik.**

## Langkah berikut

1. Codex membuat potret `netral` (brief §4).
2. Pemilik meninjau di `tools/p1/dialog-preview.html?potret=…`.
3. Setelah disetujui, Codex membuat enam ekspresi lain.
4. Claude menyalin file ke `assets/karakter/zila/portrait/`, mengisi `ZUI.PORTRAITS`, lalu
   menjalankan ulang tes.
