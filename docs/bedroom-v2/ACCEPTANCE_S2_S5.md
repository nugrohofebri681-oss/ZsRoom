# Checklist penerimaan S2–S5 (PR #74)

Branch `claude/og-bedroom-v2-scenes`. Art Codex PR #73.

**Status (2026-12-04):**

| Persetujuan | Status | Dicatat di |
|---|---|---|
| **Art** S2–S5 (jendela, rak buku, meja teh, dinding foto) | ✅ **Disetujui pemilik** sebagai arah visual Bedroom V2 | `assets/kamar/scene/manifest.json` → `approval.art` |
| **Rilis** (merge ke main) | ❌ Belum. PR tetap Draft | `approval.release`, dengan syarat yang tersisa |
| Uji HP fisik | ⏳ Terbuka. Tidak menghalangi produksi art | #12 di bawah |

**Keputusan dinding foto:** popup tetap memakai **lima polaroid rapi**. Kolase padat di art kamar
asli **tetap dipertahankan**.

Hasil tes otomatis diterima pemilik sebagai bukti teknis.

- Semua tes dijalankan di Chromium headless dengan viewport emulasi: desktop 1280×720, landscape
  800×360, portrait 390×844.
- **Belum diuji di HP fisik.**

Simbol: ✅ lolos · ⚠️ lolos, ada catatan / keputusan pemilik · ❌ gagal

## Hasil tes

| Tes | Hasil |
|---|---|
| `node tools/bedroom-v2/test-bedroom.cjs` | **130/130 lolos** (termasuk cek status persetujuan di manifest). Hasil lengkap: `bukti/test-results.json` |
| `node tests/og-room-smoke.cjs` | all checks passed |
| `node tests/og-album.cjs` | all checks passed |

## Checklist

| # | Cek | Status | Bukti / catatan |
|---|---|---|---|
| 1 | Art kamar asli tidak berubah | ✅ | `assets/kamar/latar-kamar*.webp` tidak ada di diff. Dinding foto di kamar tetap lukisan asli |
| 2 | Save tetap kompatibel | ✅ | Diff tidak menyentuh kode save atau `localStorage`. Lampu memakai `ZR.state().lamp` yang sudah ada, dan cooldown teh tetap di memori seperti sebelumnya. Smoke test simpan outfit/jurnal dan cek simpan-muat ulang lemari lolos |
| 3 | Konsistensi visual kamar ↔ popup | ✅ (disetujui) | `s2-s5-konsistensi.webp`. Rinciannya di bawah tabel |
| 4 | Layout portrait dan kontrol terbaca | ✅ | Kartu menjadi sheet bawah, tombol 2 kolom ≥ 44 px, teks 13–15 px. Hotspot ≥ 36 px dan tidak bertumpuk. Lolos hit test di 3 viewport |
| 5 | Ukuran ilustrasi komik | ✅ (diperbaiki) | Sebelumnya gambar kecil di desktop. Lebar gambar per halaman sekarang: **desktop 320 px**, **portrait 285 px**, **landscape 167 px**. Rinciannya di bawah tabel |
| 6 | Teh: tuang, minum, cooldown | ✅ | Klik cangkir tanpa tuang ditolak. Teko → lapisan lukis `poured`. Minum → cangkir kosong. Minum lagi dalam 90 detik ditolak dan cangkir tetap penuh. Lilin padam memakai lapisan lukis |
| 7 | Jendela: varian waktu dan tirai | ✅ | 4 base (pagi/siang/sore/malam) termuat sesuai jam. Tirai lukis `closed` lewat tirai kiri, tirai kanan, dan tombol. Langit, tanaman, dan pajangan tetap |
| 8 | Dinding foto: 5 foto dan neon | ✅ | 5 foto, masing-masing punya baris sendiri. Neon mati memakai lapisan lukis, tanpa filter gelap seluruh panel. Dinding foto bisa dibuka dari kamar |
| 9 | Pemuatan aset dan memori di HP | ✅ (diperbaiki) | Rinciannya di §Memori |
| 10 | Dialog di bawah, adegan di popup | ✅ | Teks adegan ada di kartu. ZDialog tidak dipakai di dalam adegan |
| 11 | F1 tidak dipasang, Sanur tidak disentuh | ✅ | Diff hanya `kamar/`, `assets/kamar/scene/`, `tools/bedroom-v2/`, `docs/bedroom-v2/`, `art/submissions/bedroom-v2-scenes/` |
| 12 | Uji di HP fisik | ⏳ terbuka | Perlu pemilik: buka pratinjau di HP, coba keempat adegan di portrait dan landscape. Tidak menghalangi produksi art |

**Rincian #3, konsistensi visual:**

- Jendela, rak buku, dan meja teh terbaca sebagai kamar yang sama dilihat lebih dekat: palet,
  garis, dan cahaya sama.
- Meja teh: teko dan cangkir sengaja ditambahkan, sesuai brief.
- **Dinding foto berbeda komposisi.** Di kamar ada kolase padat sekitar 12 foto berbagai ukuran;
  di popup ada 5 polaroid rapi. **Pemilik memutuskan (2026-12-04):** popup tetap 5 polaroid,
  kolase kamar asli tetap.

**Rincian #5, ukuran komik:**

- Desktop: buku memakai tinggi layar penuh dan teks pindah ke samping.
- Portrait: satu halaman per tampilan.
- Landscape: satu halaman, teks di samping gambar.

## Memori

Semua ukuran di bawah adalah perhitungan bitmap RGBA, bukan pengukuran di perangkat.

| Adegan | Gambar didekode saat adegan terbuka | Kira-kira |
|---|---|---|
| Jendela | 1 base (1600×914) + lapisan tirai | 11,7 MB |
| Rak buku + baca | base 960×1600 + 2 halaman 1200×1600 (1 di portrait) | 21,5 MB (13,8 MB) |
| Meja teh | base + 2 lapisan, 1600×1280 | 24,6 MB |
| Dinding foto | base + 1 lapisan, 736×1600 | 9,4 MB |

- Gambar hanya didekode saat adegannya terbuka, dan dilepas saat ditutup (elemen dihapus dari
  DOM).
- **Sebelumnya** semua 17 gambar dimuat ulang ke objek `Image` yang disimpan terus. Kalau semua
  didekode, totalnya bisa sekitar 100 MB.
- **Sekarang** yang dihangatkan hanya cache HTTP. Byte saja, tanpa decode, tanpa objek
  tersimpan. Isinya hanya varian jendela untuk jam saat ini dan tanpa halaman komik. Pemanasan
  mulai 4 detik setelah kamar dimuat, satu file per giliran dengan prioritas rendah.
- Hasil tes portrait: 1.124 KB dalam 8 file, 0 gambar adegan didekode sebelum adegan dibuka.
- **Total unduhan** semua aset S2–S5: 3,1 MB (WebP q90, PSNR ≥ 36 dB; asli Codex 17 MB, tetap di
  `art/submissions`).

**Pilihan lanjutan (belum perlu):** varian 1024 px untuk HP. Di portrait, stage tampil sekitar
360 px CSS, atau ±1080 px pada DPR 3, jadi 1600 px hanya sedikit berlebih.

## Yang tersisa sebelum rilis

1. ~~Art S2–S5~~: disetujui 2026-12-04.
2. ~~Dinding foto~~: 5 polaroid di popup, kolase di kamar.
3. Uji di HP sungguhan (#12).
4. Persetujuan rilis dari pemilik dan rencana integrasi PR #75 / #76 (`INTEGRASI_PR.md`). Setelah
   itu baru merge ke main.
