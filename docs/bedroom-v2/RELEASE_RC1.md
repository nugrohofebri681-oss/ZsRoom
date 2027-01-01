# Bedroom V2 1.0 RC1

Kandidat rilis berdasarkan keputusan pemilik: atlas `74ac920` diterima sebagai kandidat final. Sprite D adalah karakter utama.

- Cabang integrasi `claude/bedroom-v2-1.0-integration` (dari `main` f9785bf). Preview RC1: cabang `preview-bedroom-v2-1.0-rc1`, sama dengan kepala cabang integrasi. Tag git belum dibuat (push tag ditolak dari lingkungan ini); bisa dibuat pemilik lewat GitHub Releases pada commit yang sama.
- Cabang pengembangan: `claude/f1-r3-left-review` (commit kode RC1 `8da0702`).
- Identitas di game: `ZCHAR.build` = "Bedroom V2 1.0 RC1", atlas build `88c0e802`. Buka dengan `?versi=1` untuk menampilkannya di layar.
- **Belum di-merge ke `main`. GitHub Pages produksi tidak diubah.** Menunggu tes HP fisik dan persetujuan pemilik.

## Perubahan RC1 di atas 74ac920

- **Kecepatan jalan hanya untuk kamar.** Walk contract v2 (110 u/s, Shift 165 u/s) sebelumnya berlaku di semua peta. Sekarang hanya di kamar; peta lain kembali persis seperti `main` (165 u/s, Shift ×1,55). Ini diuji terhadap worktree `main`.
- **Ketuk-untuk-jalan:** pemetaan kamera kamar (`zrToWorld`) hanya aktif di kamar.
- **Atlas aman dari cache.** Manifest atlas selalu divalidasi ulang. Setiap atlas dimuat dengan kunci isi (`outfit.webp?v=<hash>`), sehingga HP tidak bisa mencampur manifest lama dengan gambar baru. Gambar atlas identik byte dengan `74ac920`.
- **Tes baru `tools/bedroom-v2/test-rc1.cjs`** memeriksa:
  - pintu → setiap tujuan → kembali ke kamar;
  - kecepatan per peta dibandingkan dengan `main`;
  - identitas rilis;
  - kunci cache;
  - file hilang (404);
  - error JavaScript.

## Status delapan outfit

Diukur di renderer kamar asli, 1×, 60 fps, empat arah, 110 dan 165 u/s, ditambah 12 belokan. Audit atlas: 32 baris × 6 frame.

| Outfit | Kiri/kanan | Bawah/atas | Status |
|---|---|---|---|
| original (Pink Kesayangan, sprite D) | kepala ≤0,1 u, kaki tetap, 0 serpihan | ayunan kepala bawaan gambar | bersih |
| black | ≤0,3 u, kaki tetap, 0 serpihan | ayunan bawaan | bersih |
| maroon | ≤0,4 u, kaki tetap, 0 serpihan | ayunan bawaan | bersih |
| brown, white, blue, cream | ≤0,6 u, kaki tetap, 0 serpihan | ayunan bawaan | bersih |
| casual | ≤0,5 u, kaki tetap | ayunan bawaan | bersih |

- Di semua 76 sekuens, kode RC1 identik dengan `74ac920`.
- Di atlas: tidak ada piksel di tepi sel, tidak ada potongan rambut atau kaki, dan proporsi tidak berubah (tinggi kepala dan garis kaki sama di semua outfit, diuji di `test-bedroom` dan `zila-d-audit`).
- **Catatan metrik, bukan artefak:**
  - `casual` kiri: 8 px terdeteksi terpisah;
  - `brown` bawah: 3 px terdeteksi terpisah, saat diam.
  - Keduanya bagian dari gambar sendiri (tangan dan helai yang terpisah celah tipis pada ambang alpha). Sudah dicek visual: tidak ada serpihan figur lain.

## Status 13 interaksi kamar

Diuji dengan `test-interactions` 37/37 dan `test-rc1`. Untuk setiap objek:
- panel terbuka di tempat yang benar;
- Zila tidak bergeser dan tidak berubah ukuran;
- panel bisa ditutup;
- Zila berdiri di lantai bebas dan bisa berjalan lagi;
- tanpa error JavaScript.

| Objek | Hasil |
|---|---|
| Lemari (8 outfit) | lolos, ganti outfit saat jalan lolos (`zila-d-audit`) |
| Meja & komputer (ZILA-PC, FOTO KITA) | lolos, transisi duduk → berdiri |
| Kasur (rebahan, tidur, bangun) | lolos, crossfade berdiri ↔ rebahan |
| Meja rias | lolos |
| Cermin | lolos |
| Oyen | lolos |
| Kasur kucing | lolos |
| Lampu (nakas) | lolos (nyala/mati) |
| Jendela | lolos |
| Rak buku | lolos (4 halaman komik) |
| Dinding foto | lolos |
| Meja kecil | lolos |
| Pintu | lolos: Mixue dan D'mentai pergi-pulang. Jogja, Sabang, Bromo, dan Bali memakai cutscene sendiri dan bereaksi persis seperti `main`. |

## Hasil regresi

Hasil di cabang pengembangan (`8da0702`). Kolom "integrasi" diisi untuk suite yang ikut dibawa ke cabang integrasi; tanda "—" berarti suite itu tidak dibawa ke sana.

| Suite | Pengembangan | Integrasi |
|---|---|---|
| test-bedroom (termasuk kunci karakter) | 131/131 | 131/131 |
| test-interactions | 37/37 | 37/37 |
| zila-d-audit (4 arah, diagonal, stop, belok, RUN, ganti outfit) | 40/40 | 40/40 |
| test-rc1 (dibandingkan dengan `main`) | 10/10 | 10/10 |
| A05 v2 (portrait, landscape, multitouch, CPU 4×) | 14/14 | 14/14 |
| A05 f1 | 14/14 | 14/14 |
| og-room-smoke / og-album | lolos | lolos |
| atlas_seams (32 baris) | 0 serpihan, 0 tepi | sama |
| Zila lock | utuh | utuh |
| f1-room / f1-frames / f1-turns | 21/21 · 15/15 · 12/12 | — |
| cek-karakter | 10/10 | — |
| F1 freeze | utuh | — |

Emulasi A05 bukan tes HP fisik. Tes HP fisik dilakukan pemilik.

## Uji di HP: checklist singkat

1. Buka preview, lalu tambahkan `?versi=1` di URL. Di kiri bawah harus tampil **`Bedroom V2 1.0 RC1 · atlas 88c0e802 · v2`**.
2. Jalan ke empat arah dan diagonal, dengan joystick dan dengan ketuk lantai.
3. RUN dengan jari kedua. Berhenti, berbalik, lalu jalan lagi.
4. Lemari: coba kedelapan outfit. Untuk Pink Kesayangan, Hitam, dan Maroon, jalan kiri dan kanan.
5. Duduk di meja, buka ZILA-PC, lalu tutup.
6. Matikan lampu, rebahan di kasur, tidur, lalu bangun.
7. Meja rias, cermin, Oyen, kasur kucing, jendela, rak buku, dinding foto.
8. Pintu: ke Mixue lalu pulang. Ke D'mentai lalu pulang.
9. Putar HP ke landscape, lalu kembali ke portrait.

## Memastikan browser memuat atlas terbaru

- Lencana `?versi=1` harus menunjukkan **atlas 88c0e802**. Jika angkanya lain, atau lencana tidak muncul, halaman lama masih ter-cache.
- Atlas dimuat dengan `?v=<hash isi>` dan manifest selalu divalidasi ulang. Setelah `index.html` dan skrip baru termuat, atlas lama tidak bisa tercampur.
- Jika halaman lama masih muncul:
  1. buka ulang dengan parameter baru, misalnya `index.html?versi=1&r=2`;
  2. jika belum berubah, di Chrome Android pilih ⋮ → Setelan → Privasi → Hapus data penjelajahan → "Gambar dan file dalam cache";
  3. bila game dipasang ke layar utama, tutup penuh lalu buka lagi.
- Untuk preview lewat githack, URL dengan **hash commit** (bukan nama cabang) selalu menunjuk versi yang tepat. URL cabang bisa ter-cache beberapa menit.

## Yang masuk ke `main` (PR integrasi)

**87 file** (86 file kamar + dokumen ini), semuanya untuk kamar.

| Kelompok | File |
|---|---|
| Inti game | `index.html` (hanya bagian kamar), `motion.js` (parameter fase opsional), `navigation.js` (ketuk-untuk-jalan kamar), `room.js`, `room.css` |
| Modul kamar | `kamar/*` (20 file: dialog, UI, lemari, rias, aktivitas, album, scene, mode karakter, ZV2, F1) |
| Aset | `assets/karakter/zila/v2-temp/*` (8 atlas sprite D + manifest), `assets/kamar/*` (18: latar bersih, scene), `assets/album/*` (20 thumbnail) |
| F1 alternatif (beku) | `docs/bedroom-v2/f1-review/sheet-f4.webp`, `motion-f4.json` (dibaca runtime oleh `?zila=f1`) |
| Penjaga dan tes | `docs/bedroom-v2/ZILA_LOCK.json`, `tools/zila-v2/{zila_lock.py, build_atlas.py, atlas_seams.py, test-android-a05.cjs}`, `tools/bedroom-v2/{serve.cjs, test-bedroom.cjs, test-interactions.cjs, zila-d-audit.cjs, test-rc1.cjs}`, `tests/{og-room-smoke.cjs, og-album.cjs}` |
| Dokumen | `docs/bedroom-v2/RELEASE_RC1.md` (dokumen ini) |

Semua 63 gambar sumber yang dikunci sudah ada di `main` dan tidak diubah.

## Yang tetap di cabang pengembangan (tidak masuk `main`)

Saat audit, selisih cabang pengembangan terhadap `main` adalah 1060 file. Selain file di atas, yang tetap di cabang pengembangan:

| Jumlah | Isi | Alasan |
|---|---|---|
| 542 | `art/submissions/*`: cel F1 beku dan kiriman Codex | Sumber produksi, bukan runtime. Tetap beku (`f1_freeze.py`). |
| 322 | `docs/bedroom-v2/*`: laporan, bukti, sheet review | Dokumentasi kerja, bukan runtime. |
| 48 | `docs/og-room/*` | Audit kamar OG terdahulu. |
| 26 | `docs/art-direction/*`, `docs/character-spec/*`, `docs/ZSROOM_GLOBAL_ART_DIRECTION.md`, art bible, kontrak Codex, `ZILA_VOICE.md` | Sebagian tidak terkait kamar (arah seni global, usulan Bali). |
| 35 | alat F1, skrip bukti, `cek-karakter`, `clean-room-bg` | Alat kerja. |
| 1 | `zila-v2-preview.html` | Halaman pratinjau lama. |

Temuan audit di luar ruang lingkup kamar:
- Kecepatan jalan global sudah diperbaiki di RC1.
- Selain itu tidak ada perubahan pada peta lain, `bali.html`, `bromo.js`, atau file Sanur S02.

## Sisa masalah (tidak menghalangi)

1. Saat jalan bawah/atas, outfit lemari punya ayunan kepala 3–8 u. Ini sifat gambar 2-pose yang sudah ada sejak awal.
2. Saat mulai/berhenti, outfit lemari berganti dari foto lemari ke sheet jalan. Kepala dan kaki tetap di tempat, tetapi lipatan baju bisa berbeda.
3. Ilustrasi di popup **Aktivitas** memakai art aksi pink lama untuk semua outfit. Ini ilustrasi panel, bukan karakter di kamar.
4. Tes HP fisik Samsung A05 belum dilakukan. Itu satu-satunya penghalang rilis.
