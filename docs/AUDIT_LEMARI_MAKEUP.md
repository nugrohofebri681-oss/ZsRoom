# Audit Lemari & Makeup — ZsRoom Original (lapis 2)

Branch: `claude/og-room-layer2` (bertumpuk di atas `claude/og-room-rework` / PR #53).
`main`, situs Pages OG, dan `preview-og-room-rework` **tidak diubah**.

> Audit ini memeriksa setiap outfit dan setiap alat makeup satu per satu, bukan cuma
> "fiturnya jalan". Hasil audit lama (PR #53) **tidak** dipakai sebagai persetujuan.
> Fitur lemari dan makeup tetap menunggu review Creative Director.
>
> Catatan jujur: aku **tidak** punya akses ke arsip WhatsApp. Panduan suara
> (`docs/ZILA_VOICE.md`) hanya disusun dari ringkasan gaya abstrak di komentar PR #53.
> Tidak ada isi chat yang dibaca, dikutip, atau disalin.

Bukti visual ada di `docs/og-room/layer2/`.

## 1. Ringkasan temuan

| # | Masalah | Dampak | Status |
|---|---|---|---|
| 1 | Ada dua gaya gambar Zila: sprite piksel klasik (fallback saat preload) dan set chibi hi-res | Sekilas terlihat seperti karakter lain saat load lambat | Didokumentasikan; butuh keputusan CD |
| 2 | Outfit **casual** memakai sprite pantai Sabang (`zila-pantai-*`), wajahnya beda (senyum lebar), proporsinya beda dari set lemari | Zila tidak konsisten antar-outfit | **Butuh aset (P0)** |
| 3 | Sisa potongan sheet (helai rambut tetangga) di sisi kiri/kanan sprite maroon, brown, black | Garis rambut melayang di samping Zila | **Diperbaiki** (trim runtime, ukuran & pivot tetap) |
| 4 | Noda kecil di bawah kaki: maroon, brown, white, blue | Bayangan ganda/kotor | **Diperbaiki** (trim baris, kanvas ukuran sama) |
| 5 | Pose duduk/rebahan (meja, meja rias, kasur) **selalu pink**, berapa pun outfitnya | Baju berganti sendiri saat duduk | **Butuh aset (P0)** |
| 6 | Aktivitas (kucing, scroll HP, tidur) juga selalu pink | Sama dengan #5 | **Butuh aset (P1)** |
| 7 | Pose interaksi resolusinya rendah (desk 132×117, vanity 166×120, bed 262×119) dibanding sprite berdiri (±220×320) | Terlihat buram saat diperbesar | **Butuh aset (P0)**, digabung dengan #5 |
| 8 | Outfit tidak terbawa ke map lain (Bromo, Sabang, dst.) | Diharapkan—dibatasi ke kamar | Didokumentasikan |
| 9 | Makeup: titik tap tetap, eyeliner di bawah mata, lipstik di bawah mulut untuk outfit selain pink | Makeup "meleset" | **Diperbaiki** (anchor wajah per outfit) |
| 10 | Skincare, cushion, powder tidak terlihat bedanya → centang ✓ palsu | Progres palsu | **Diperbaiki** (layer terlihat untuk setiap alat) |
| 11 | Target tap 27 px | Susah di HP | **Diperbaiki** (44 px, cincin visual 22 px) |
| 12 | "Ngaca dulu" tidak membuka cermin | Alur putus | **Diperbaiki** |
| 13 | Makeup tidak tersimpan; pembersih menghapus semua dengan satu tap | Hasil hilang tanpa sengaja | **Diperbaiki** (`zila-makeup-v1`, konfirmasi dua langkah) |
| 14 | Cermin tidak menampilkan makeup | Inkonsisten | **Diperbaiki** (pantulan pakai look yang sama) |
| 15 | Di 800×360 (HP landscape) baris tombol lemari/cermin/makeup terpotong | Tidak bisa lanjut | **Diperbaiki** (baris aksi sticky, layout dipadatkan) |
| 16 | Dialog terlalu teatrikal dan tersebar di banyak file | Suara Zila tidak konsisten | **Diperbaiki** (`kamar/dialog.js`, panduan suara) |
| 17 | Avatar HUD selalu pink | Inkonsisten | **Diperbaiki** (ikut outfit) |

## 2. Audit outfit satu per satu

Sumber sprite berdiri: `assets/kamar/lemari-aktivitas-<outfit>-<arah>.webp` (tinggi 320 px),
kecuali **original** (`assets/bersama/zila-jalan-*`) dan **casual** (`assets/sabang/zila-pantai-*`).
Jalan: atlas `room-<outfit>` di `motion.json`, 2 frame per arah. Semua dimuat lazy saat
lemari dibuka; ukuran per file 19–25 KB.

Legenda: ✅ baik · ⚠️ cacat minor/diperbaiki di kode · ❌ butuh aset baru · — tidak ada.

| Outfit | Ukuran (down/left/right/up) | Tepi & sisa sheet | Proporsi vs original | Jalan | Idle | Cermin | Duduk meja / meja rias / kasur | Aktivitas | Wajah & rambut | Warna |
|---|---|---|---|---|---|---|---|---|---|---|
| original (pink) | 3 frame/arah (jalan hi-res) | ✅ | acuan | ✅ 3 frame | — (frame 1) | ✅ | ✅ (memang pink) | ✅ | acuan | ✅ |
| maroon | 212/240/236/211 ×320 | ⚠️ helai rambut di kiri/kanan, noda bawah kaki → trim | ✅ | ⚠️ 2 frame | — | ✅ | ❌ jadi pink | ❌ pink | ✅ | ✅ |
| brown (daster) | 212/234/235/211 | ⚠️ helai rambut kiri/kanan, noda kaki → trim | ✅ | ⚠️ 2 frame | — | ✅ | ❌ | ❌ | ✅ | ✅ |
| black | 224/245/247/221 | ⚠️ helai rambut kiri/kanan → trim | ✅ | ⚠️ 2 frame | — | ✅ | ❌ | ❌ | ✅ | ✅ (kontras rendah di malam) |
| white | 229/192/192/229 | ⚠️ noda kaki → trim | ✅ | ⚠️ 2 frame | — | ✅ | ❌ | ❌ | ✅ | ✅ |
| blue (piyama) | 228/185/184/228 | ⚠️ noda kaki → trim | ✅ | ⚠️ 2 frame | — | ✅ | ❌ | ❌ | ✅ | ✅ |
| cream | 234/192/193/236 | ✅ bersih (tidak disentuh) | ✅ | ⚠️ 2 frame | — | ✅ | ❌ | ❌ | ✅ | ✅ |
| casual | sprite pantai Sabang | ✅ | ❌ kepala & badan beda skala, garis gaya beda | ✅ | — | ✅ | ❌ | ❌ | ❌ senyum lebar, poni beda | ⚠️ cerah ala pantai |

Catatan teknis:

- **Pivot & bayangan**: trim memakai kanvas berukuran sama (piksel di luar pulau utama
  dikosongkan), jadi skala dan titik kaki tidak bergeser. Tes memastikan ukuran tidak berubah
  dan sprite yang sudah bersih (white-left, cream-down) tidak disentuh.
  Bukti: `side-sliver-before-after.webp`.
- **Arah**: keempat arah ada untuk semua outfit. Jalan outfit lemari hanya 2 frame (original 3),
  jadi langkahnya sedikit lebih patah — butuh aset kalau mau setara (P1).
- **Idle / ekspresi**: tidak ada outfit yang punya idle atau ekspresi. Semua berdiri kaku (P1).
- **Pose interaksi**: bukti `pose-duduk-selalu-pink.webp`. Tidak bisa diperbaiki tanpa aset
  baru; mewarnai ulang secara kode akan merusak detail dan tidak disarankan.
- **Grid perbandingan**: `outfit-matrix.webp` (8 outfit × 4 arah).

## 3. Audit makeup per alat

Kanvas 320×270; sprite digambar setinggi 350 px. Anchor wajah per outfit di `M_FACE`
(`kamar/makeup.js`), bukti posisi: `face-anchors.webp`. Hasil sebelum/sesudah untuk 8 outfit:
`makeup-before-after.webp`.

| Alat | Sebelum | Sesudah | Titik tap | Terlihat? | Catatan sisa |
|---|---|---|---|---|---|
| skin (skincare) | tak terlihat, ✓ palsu | kilau dewy di pipi & hidung | 3 | ✅ halus | — |
| cushion | tak terlihat | lapisan tipis pipi & dagu (bukan menutup mata) | 3 | ✅ halus | — |
| concealer | di posisi tetap | bawah mata sesuai anchor | 2 | ✅ | — |
| powder | identik dengan cushion | lapisan matte terpisah | 3 | ✅ halus | beda tipis dari cushion — wajar |
| blush | meleset di outfit lain | pipi sesuai anchor, 3 warna | 2 | ✅ | — |
| shadow | meleset | kelopak (lid-2), 3 warna | 2 | ✅ | — |
| liner | di **bawah** mata | garis atas + wing | 2 | ✅ | — |
| mascara | meleset | bulu mata atas | 2 | ✅ | — |
| lip | di **bawah** mulut | bibir + titik kilau, 3 warna | 1 | ✅ | — |
| brush | tidak ada efek | kilau rambut kiri/kanan | 2 | ✅ | — |
| spray | tidak ada efek | kilau kecil | 1 | ✅ | — |
| remove (pembersih) | hapus semua 1 tap | tetap alat terpisah; tombol "Bersihkan semua" minta konfirmasi | 1 | ✅ | — |

Status alur:

| Aspek | Status |
|---|---|
| Urutan | Bebas; badge nomor urutan saran; dibuka di alat pertama yang belum selesai |
| Progres | "Look tersimpan · n/11 langkah · urutan bebas" — hanya dihitung setelah semua titik alat diketuk |
| Sebelum/sesudah | Tombol "Selesai · lihat hasil" menampilkan dua kanvas |
| Simpan | `zila-makeup-v1` (`done` + `colors`); `zila-lemari-v1` tetap untuk outfit |
| Reset | Dua tap ("Bersihkan semua" → "Yakin, hapus semua") |
| Cermin | Pantulan memakai look yang sama (dataURL resolusi asli sprite) |
| Ganti outfit | Look ikut pindah ke anchor outfit baru |
| Keluar | Tombol tutup / Esc membebaskan karakter (`vEnd`), tidak ada state nyangkut |
| Keyboard / pembaca layar | Setiap target adalah `<button>` dengan `aria-label`; alat punya label + urutan |
| Portrait 390×844 | Cermin `min(300px,84vw)`, target 44 px |
| Landscape 800×360 | Grid 172 px + kanvas, baris aksi sticky |

Yang **masih** butuh aset: close-up wajah khusus makeup (saat ini wajah sprite berdiri
diperbesar; detail mata kecil sehingga liner/mascara hanya beberapa piksel) — P1.

## 4. Perbaikan teknis di branch ini (tanpa aset baru)

- `kamar/dialog.js` — semua kalimat kamar di satu tempat (`ZILA_LINES`).
- `kamar/lemari.js` + `lemari.css` — kode lemari/cermin/kucing/tidur dipindah dari
  `index.html`; trim sisa sheet; badge "♡ lagi dipake"; tombol "Udah dipake";
  fallback gambar; "Ngaca dulu" membuka cermin; baris aksi sticky; tombol 44 px.
- `kamar/makeup.js` + `makeup.css` — ditulis ulang agar terbaca & dapat dites:
  anchor per outfit, layer terlihat per alat, simpan, sebelum/sesudah, reset dua langkah,
  cermin menampilkan makeup, layout portrait & landscape.
- `room.js` — kalimat dari `ZILA_LINES.room`; avatar HUD ikut outfit.
- `tests/og-room-smoke.cjs` — tes Playwright di 1280×720, 800×360, 390×844.

Cara menjalankan tes:

```bash
node tests/og-room-smoke.cjs
```

## 5. Bukti

| File | Isi |
|---|---|
| `sebelum-portrait.webp`, `sebelum-landscape.webp` | Kondisi lama (baris aksi terpotong di landscape) |
| `sesudah-portrait.webp`, `sesudah-landscape.webp`, `sesudah-desktop.webp` | Setelah perbaikan |
| `outfit-matrix.webp` | 8 outfit × 4 arah |
| `side-sliver-before-after.webp` | Sisa sheet sebelum/sesudah trim |
| `pose-duduk-selalu-pink.webp` | Pose interaksi yang selalu pink |
| `makeup-before-after.webp` | Titik lama vs anchor baru, 8 outfit |
| `face-anchors.webp` | Posisi anchor wajah per outfit |

## 6. Belum diputuskan (untuk CD)

- Apakah casual dibuat ulang dalam gaya set lemari, atau diganti outfit lain.
- Apakah sprite piksel klasik tetap dipakai sebagai fallback loading.
- Daftar aset: `docs/ASSET_REQUEST_CODEX.md`. Tidak ada aset yang dipesan atau disetujui.
