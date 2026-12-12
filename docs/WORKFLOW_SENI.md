# Workflow wajib produksi artwork & animasi ZsRoom (poin Q)

Berlaku untuk **semua peta dan semua aktivitas**: kamar, Mixue, D'mentai, Jogja, Sabang, Bromo, Bali/Sanur, dan peta baru.

Peran:
- **Claude** — Lead Developer, Technical Director dan Art Production Coordinator.
- **Codex** — Visual Asset Artist dan Animation Producer.
- **Pemilik** — satu-satunya yang menyetujui gaya, identitas karakter, desain utama dan `approved:true`.

> Lebih baik interaksi belum tersedia daripada tersedia dengan visual buruk atau terlihat dipaksakan.

## 1. Aturan
1. Animasi tidak boleh dipaksakan dengan aset yang tidak dirancang untuk aktivitas itu.
   - Contoh: frame "mengelus kucing" untuk adegan "memberi camilan", atau sprite jalan untuk "merapikan meja".
2. Dilarang memotong sprite, memanipulasi gambar, merotasi anggota tubuh, atau memakai transform sederhana pada satu gambar diam (goyang, geser, putar, zoom) sebagai animasi karakter.
   - Transisi UI seperti fade masuk atau keluar tetap boleh.
3. Setiap kebutuhan seni baru menjadi tugas Codex: pose, ekspresi, gerak tangan, latar, atau objek. Formatnya issue dengan brief dan kontrak teknis.
4. Sebelum produksi, Claude menyusun:
   - kebutuhan aset;
   - brief visual;
   - kontrak teknis (kanvas dan format frame utuh; layer/anchor hanya bila memberi manfaat visual yang jelas);
   - urutan fase animasi dan timing;
   - spesifikasi integrasi.
5. Codex memproduksi aset premium sesuai brief, lalu mengirimnya sebagai PR art. Kirim **Draft PR, `approved:false`**.
6. Claude **wajib meninjau secara visual di dalam game** sebelum integrasi. Hasil yang kurang baik dikembalikan dengan permintaan revisi di issue atau PR terkait.
7. Aset yang belum memenuhi standar **tidak boleh diintegrasikan** hanya demi menyelesaikan tahap.
8. Placeholder hanya untuk uji engine internal (`?seni=sementara`) dan tidak pernah tampil ke pemain.
9. Kreativitas tidak dibatasi oleh aset yang belum ada. Bila interaksi yang bagus butuh aset baru, ajukan produksinya.
10. Perubahan besar pada identitas karakter, gaya art atau desain utama tetap meminta persetujuan pemilik. Kebutuhan aset kecil tidak perlu.

## 2. Gerbang di engine (`inti/seni.js`, ZSeni)

Sejak P1.4 R semua adegan memakai **satu popup universal**, ZAdegan (`inti/adegan.js`). Popup ini memakai wadah dan gaya popup mengelus Oyen (`#lBubble`) dan memutar **frame utuh** secara frame-by-frame. Artwork dan timing ada di manifest. Teks, suara, aksi dan cue state ada di `inti/data/adegan.js`. Lihat `docs/p1_4/AUDIT_POPUP_OYEN.md`.


| Mode | Cara | Yang tampil |
|---|---|---|
| `pemain` (default) | URL biasa | Hanya adegan dengan status `lolos` dan frame untuk outfit yang sedang dipakai. Selain itu dipakai **bentuk ringkas**: state tetap berubah, satu baris di bar dialog dan suara pelan, tanpa gambar dipaksakan. |
| `review` | `?seni=review` | Ditambah adegan berstatus `review` (kiriman Codex yang sedang ditinjau Claude). |
| `sementara` | `?seni=sementara` | Uji engine internal: semua adegan termasuk stand-in, berlabel "ART SEMENTARA · uji internal". Adegan frame utuh yang masih `review` tidak tampil di sini. |

- Outfit yang frame-nya belum dikirim **tidak pernah dipinjami outfit lain**; adegan itu memakai bentuk ringkas.
- Status per adegan ada di `assets/popup/manifest.json` (`review` / `lolos` / `revisi`). Status diubah Claude setelah review; **`approved:false` tetap milik pemilik.**

## 3. Alur per batch
1. **Kebutuhan.** Audit interaksi (`docs/p1_4/AUDIT_SENI_INTERAKSI.md`) menentukan aset yang perlu dibuat dan masuk batch mana.
2. **Brief dan kontrak.** Claude menulis issue batch:
   - daftar adegan;
   - fase dan timing dari engine;
   - kanvas, klip per aksi, durasi, dan frame tempat kontak/telan terjadi;
   - frame utuh (`dalam-frame`) sebagai bawaan; layer hanya dengan alasan visual;
   - aturan identitas;
   - acuan visual;
   - dependensi.
   Detail teknis mengikuti `docs/p1_4/CODEX_KONTRAK_P1_4.md`.
3. **Produksi.** Codex membuat branch `codex/art/<batch>` dan mengirim Draft PR ke branch integrasi yang disebut di issue, lengkap dengan contact sheet dan GIF/MP4 per adegan.
4. **Gerbang teknis.** Claude menjalankan `python3 tools/inti/review_seni.py <sceneId>`. Yang diperiksa:
   - ukuran kanvas, alpha, dan potongan di tepi;
   - jumlah frame per fase, kecocokan timing dengan engine;
   - anchor per frame, layer jari;
   - lompatan posisi kepala antar-frame.
   Hasilnya contact sheet dengan onion skin di `docs/p1_4/review/`.
5. **Review visual.** Claude memutar adegan di game dengan `?seni=review` (desktop serta emulasi A05 portrait dan landscape) dan merekamnya: `SENI=review node tools/inti/demo-p1_4.cjs`. Daftar periksa ada di §4.
6. **Keputusan.**
   - **Revisi**: status `revisi`, lalu komentar di PR/issue dengan frame yang bermasalah dan alasannya. Kembali ke langkah 3.
   - **Lolos**: status `lolos`, diintegrasikan, lalu tes dijalankan ulang.
7. **Persetujuan pemilik.** Pemilik menilai hasil di game. Hanya pemilik yang boleh mengubah `approved`. Batch berikutnya (outfit lain, produk lain) dimulai setelah sampel disetujui.

## 4. Daftar periksa review visual (setiap adegan, setiap outfit)
- Wajah, rambut, jepit, proporsi dan warna kulit sama dengan sprite utama V2. Ekspresi terukur.
- Tangan:
  - jumlah jari benar;
  - tidak ada tangan ekstra;
  - tangan memegang item di titik yang sama di setiap frame;
  - jari depan berada di atas item.
- Tidak ada clipping: gelas tidak menembus tangan, sendok tidak menembus wajah, rambut tidak menembus bahu.
- Tidak ada objek melayang tanpa pegangan.
- Gerak natural:
  - ada antisipasi, aksi dan follow-through;
  - kepala tidak meloncat;
  - kecepatan cocok dengan timing engine;
  - perubahan state (level turun, kado terbuka) terjadi di cue yang benar.
- Outfit dan warnanya sama dengan yang dipakai di peta, dan tidak berubah di tengah adegan.
- Terbaca di ponsel (emulasi A05 portrait 360×800 dan landscape 800×360), tidak buram, tidak pecah.
- Tidak ada white-wash, potongan kasar, atau pinggiran putih (halo).

## 5. Batch dan dependensi
Rinciannya di `docs/p1_4/AUDIT_SENI_INTERAKSI.md` §3. Ringkasnya:

```
P  (PoC, 1 outfit) ──review + persetujuan gaya pemilik──► K2 (outfit lain)   ──► semua adegan P di 8 outfit
 │                                                    ├─► M1 (state 46 produk Mixue, #101)
 │                                                    ├─► K1 (aktivitas kamar lama: rapikan, regangkan, fokus, tidur/HP/kucing per outfit)
 │                                                    └─► T1 (Jogja/Sabang: minum/makan/duduk per lokasi)
 └─ sampel duduk (#99) ──► ZDuduk (engine Claude) ──► duduk di semua kursi semua peta
D'mentai: diblokir (pemilik: jangan mulai D'mentai)
```
