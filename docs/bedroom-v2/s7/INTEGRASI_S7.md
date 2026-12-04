# S7 ZILA-PC: integrasi uji gameplay terkendali

Status: **uji integrasi** (disetujui pemilik untuk masuk uji gameplay terkendali, PR #78). Art
masih `approved:false` di manifest Codex. Rilis belum disetujui. Belum masuk `main`.

## Yang dipasang

| Bagian | File |
|---|---|
| Art runtime (salinan persis `art/submissions/bedroom-v2-s7/assets/`, 14 file, 1,5 MB) | `assets/kamar/zila-pc/` |
| Master dan sumber, disimpan untuk rollback | `art/submissions/bedroom-v2-s7/source/`, `.../assets/` |
| Skin | `kamar/zilapc.js`, `kamar/zilapc.css`, dimuat terakhir di `index.html` |
| Uji | `tools/s7/test-zila-pc.cjs` → `docs/bedroom-v2/s7/bukti/` |

## Fungsi lama tetap utuh

Ke-13 tombol aplikasi lama di `index.html` tidak ditulis ulang. Elemen yang sama, dengan `onclick`
yang sama, dipindah ke jendela aplikasi menurut kategori. Penampil surat (`#zviewer`, iframe) juga
tidak diubah.

| Ikon S7 | Isi | Sumber fungsi |
|---|---|---|
| Surat | 9 surat (LETTERS, Special Delivery, Aku Ada di Sini, Random Note, Pace, Surat Pagi, Kangen, Dear Zila, Good Morning) | `openZApp(...)` → `surat/*.html` |
| Game | SAYANG OS dan GAME CENTER | `openZApp('SAYANG OS')` |
| Galeri | Foto Kita, langsung terbuka | `ZAlbum.open('pc')` |
| Catatan | DO_NOT_OPEN.txt | toast lama |
| Fokus | Menutup PC, lalu membuka "Fokus bentar" di meja | `ZDesk.focus()`, aktivitas meja yang sudah ada |
| **Musik** | **Belum pernah ada fungsi musik di game.** Ikon diberi tanda "segera" (`data-temp`). Jendelanya menyebut terus terang bahwa pemutar belum ada | — |

Catatan untuk pemilik: dari enam fungsi yang disebut (Letters, Games, Gallery, Notes, Music, Focus),
**Musik** belum ada sebelum S7. **Fokus** sebelumnya hanya ada di menu meja, bukan di ZILA-PC.
Catatan hanya berisi file lelucon DO_NOT_OPEN.txt. Pemutar musik butuh lagu atau aset audio, jadi
perlu keputusan sendiri. Claude tidak membuat lagu tiruan.

## Desain

- **Wallpaper** adalah wallpaper komputer: pemandangan tropis versi siang atau malam, mengikuti
  `ZR.partOfDay()`. Wallpaper ini **tidak** menggantikan pemandangan jendela kamar. Art kamar asli
  tidak disentuh.
- **Layar boot** tampil 0,9 s setiap PC dinyalakan. Bisa diketuk untuk melewati. Tidak tampil bila
  "kurangi gerak" aktif.
- **Ikon:**
  - desktop: 2 kolom di kiri, dan jendela di kanan sehingga tidak menutupi ikon;
  - ponsel portrait: 3 kolom;
  - ponsel landscape: 6 kolom.

  Label ada di DOM, di atas pil gelap, supaya terbaca di bagian wallpaper mana pun.
- **Jendela aplikasi:**
  - bingkai 9-slice S7 (sudut 32 px);
  - tombol kecilkan dan tutup memakai sprite S7, dengan target 44 px;
  - "kecilkan" menaruh chip di bilah status; chip itu membuka jendela lagi;
  - Esc menutup jendela.
- **Tombol tutup laptop:** fungsinya sama. Ikon ✕ diganti sprite S7 dengan teks "Tutup". Di ponsel
  hanya ikonnya yang tampil, ukuran 44 px.
- **Kursor S7** hanya dipakai bila ada mouse (`pointer: fine`).

## Rollback

Ada dua cara:

- `?pc=og`: ZILA-PC lama tampil apa adanya. `kamar/zilapc.js` tidak melakukan apa pun. Ini diuji.
- Hapus dua baris `zilapc` di `index.html`.

## Uji (`node tools/s7/test-zila-pc.cjs`): 93/93 ✅

Diuji di desktop 1280×800, ponsel 390×844, ponsel kecil 360×640, dan landscape 844×390. Semuanya
emulasi.

Fungsi:

- 6 ikon tampil dan art 128 px termuat;
- 13 tombol asli tetap ada;
- 9 surat terbuka di penampil asli;
- Game, Catatan (toast), Galeri (album, PC tetap terbuka), dan Fokus (sheet meja) berjalan;
- Musik jujur menyebut fitur belum ada;
- kecilkan, chip, buka lagi, dan tutup berjalan;
- boot tampil lalu hilang;
- wallpaper siang dan malam sesuai waktu;
- rollback `?pc=og` berjalan;
- tidak ada error JavaScript.

Keterbacaan dan sentuhan:

- ikon tidak terpotong;
- target ikon ≥ 44 px, gambar ikon ≥ 48 px, label ≥ 12 px;
- tombol tutup laptop dan tombol jendela ≥ 44 px;
- baris surat ≥ 44 px, dengan judul ≥ 13 px dan sub ≥ 12 px;
- jendela tetap di dalam layar laptop;
- tidak ada scroll horizontal.

Regresi: `tests/og-room-smoke.cjs` ✅, `tests/og-album.cjs` ✅, `tools/bedroom-v2/test-bedroom.cjs`
130/130 ✅.

## Catatan terbuka

- **Uji di HP fisik belum dilakukan.**
- Detail kecil ikon (bunga di buku, segel surat) melebur di ukuran ponsel. Siluet tetap terbaca.
  Catatan ini juga ada di laporan Codex.
- Toast target "Buka laptop · 1/3" (sudah ada sebelumnya, dari `room.js`) sebentar menimpa bagian
  atas layar laptop di ponsel kecil.
- Ketebalan bingkai dan kontras malam: keputusan visual pemilik, sesuai laporan Codex.
