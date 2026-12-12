# P1.4 R — Audit popup Oyen dan arah popup universal

> **Pembaruan R2 (2026-12-12):** pemilik menyetujui arah ZAdegan.
> - Satu gelas representatif untuk M dan L; tahap visual hanya untuk cone dan sundae.
> - Sampel runtime sekarang memakai frame P01A R2 dari Codex (#114), bukan perataan oleh Claude.
> - Rencana lanjutan: `RENCANA_BATCH_P.md`, `AUDIT_SEMUA_PETA.md`.

Tanggal: 2026-12-12. Basis: `claude/p1_4-inventory` (PR #105) dan PR #113 (P01A R1, arsip).
Arah pemilik: popup mengelus Oyen di Bedroom V2 menjadi standar sistem, tampilan, framing dan cara animasi untuk seluruh interaksi ZsRoom. Sederhanakan sistem, jangan turunkan kualitas visual.

## 1. Popup Oyen yang ada (acuan)

Kode: `kamar/lemari.js` (`lOpen('cat')`, `lCat`, `lAnimation`), gaya `kamar/lemari.css` dan `kamar/ui.css`.

| Bagian | Isi |
|---|---|
| Wadah | `#lBubble` di `#shell`: kotak `.lBox`, header dengan potret Zila, judul, tombol "Tutup ×" |
| Panggung | `.lAnimation`: latar gelap `#211624`, tinggi 250 px (220 di layar sempit, 145 di landscape pendek), gambar `object-fit: contain` |
| Artwork | `lemari-aktivitas-cat-0/1.webp`, 420×420 transparan. **Ilustrasi utuh**: Zila, Oyen dan tangan yang mengelus tergambar bersama dalam satu frame |
| Animasi | 2 frame, ditukar dengan `steps(1)` setiap 0,7 s (loop 1,4 s). "Ajak main" mempercepat menjadi 0,65 s |
| Teks dan aksi | satu baris ucapan `#lSpeech`, tombol pilihan `#lChoices`; tombol pertama adalah aksi utama (pink) |
| Efek | hati `♡` naik saat dielus (efek UI, bukan pengganti gerak karakter) |
| Reduced motion | hanya frame pertama, tanpa animasi |

Yang membuatnya bagus: gambarnya dilukis untuk aktivitas itu, tangan dan kucing sudah menyatu secara natural, dan sistemnya sangat sedikit. Tidak ada layer, anchor, atau kanvas.

Kekurangan yang tercatat sejak audit Q: hanya outfit Pink, dan hanya 2 frame. Keduanya urusan artwork (batch K1), bukan sistem.

## 2. Engine P1.4 sebelum revisi

| Komponen | Pendekatan | Masalah terhadap arah baru |
|---|---|---|
| `inti/popup.js` (ZPopup) | kartu terang terpisah dengan kanvas, partikel, timeline cue | tampilan berbeda dari popup Oyen; dua gaya popup di game |
| `inti/seni.js` (ZSeni) | frame per fase, item digambar engine di anchor `tangan`, layer `jari` di atas item | setiap bentuk gelas butuh titik genggam dan titik sedotan sendiri |
| Kontrak Codex §3.2–3.3 | layer `badan` + `lengan` + `jari`, `item: "layer"` disarankan | produksi seni dipaksa memisah tangan, jari dan objek |

## 3. P01A R1 (PR #113)

- Artwork bagus: identitas Zila terjaga, beat angkat, sesap (mata terpejam), dan turun terbaca jelas. 21 cel badan + 21 layer jari, 1440×1080.
- Masalah utama ada di sistem, bukan di gambar. Gelas L dikalibrasi di bibir, tetapi sedotan gelas M berhenti sekitar 35 px di bawah bibir. Menyelesaikannya dengan anchor per SKU/ukuran akan membuat engine semakin rumit.
- Header produk tampak pucat di popup Android: masalah gaya ZPopup. Di shell Oyen, judul putih di atas plum terbaca jelas.

**Kesimpulan:** P01A R1 bisa disederhanakan tanpa melukis ulang. Untuk gelas L, kontak tangan–gelas–bibir sudah benar, jadi layer badan, gelas katalog L dan jari dapat diratakan menjadi 21 frame utuh. Untuk gelas M, perataan tidak memperbaiki kontak sedotan. Codex perlu membuat frame utuh khusus M, bukan anchor baru.

## 4. Keputusan

1. **Satu popup universal: ZAdegan** (`inti/adegan.js`). Memakai elemen dan gaya popup Oyen (`#lBubble`) di peta mana pun, tidak membuat tampilan baru. `kamar/makeup.js` sudah lebih dulu memakai wadah yang sama.
2. **Frame utuh, frame-by-frame.** Karakter, objek, tangan dan ekspresi tergambar bersama. Engine hanya menukar gambar sesuai durasi per frame. Tidak ada layer, anchor atau jari terpisah.
3. **Konfigurasi adegan, bukan engine per aktivitas** (`inti/data/adegan.js` dan `assets/popup/manifest.json`):
   - manifest (diisi Codex): artwork, urutan frame per klip, durasi per frame, pengulangan, per outfit;
   - konfigurasi (diisi Claude): klip per aksi, suara, teks, aksi dan cue perubahan state.
4. **State tetap di engine.** Barang, jumlah, level konsumsi dan identitas produk ada di `ZTas`/`ZItem`. Ilustrasi tidak menyimpan state. Level ditampilkan di tombol ("Simpan dulu · sisa 80%").
5. **Konsumsi dikelompokkan menurut cara makan, lalu bentuk produk.** Sedotan (gelas `tall` dan `shake`, per ukuran), jilat (`cone`), sendok (`sundae`), gigit. Tidak ada animasi unik per 46 produk.
6. **Gerbang seni dan Workflow Q tetap.** Adegan tampil untuk pemain hanya bila berstatus `lolos`. Status `review` tampil di `?seni=review`. Selain itu pemain mendapat bentuk ringkas. `approved:false` tetap.
7. **Yang tidak diubah:**
   - popup Oyen (`lCat`) tetap berjalan seperti sekarang; R6 di `test-adegan` menjaganya;
   - sprite dan lock Zila;
   - ZPopup tetap ada sebagai engine uji stand-in di `?seni=sementara`, sampai semua adegan pindah ke ZAdegan;
   - D'Mentai tidak disentuh.

## 5. Sampel untuk review: minum Mixue (sedotan, gelas tall L)

> **Pembaruan P01A final (integrasi PR #121):** semua minuman sedotan (tall dan shake, M dan L) kini memakai satu paket gelas netral opak `minum-sedotan-gelas` (Codex PR #121): idle 2 frame dengan kedipan, minum 20 frame. Pengecualian Brown Sugar Pearl dihapus; salinan runtime lama `minum-sedotan-tall-l` dipindah ke arsip `art/arsip/p1_4/p01a-r2-tall-l/` (tidak dimuat game). Catatan di bawah ini mencatat keadaan sampel sebelumnya.

- Scene `minum-sedotan-tall-l`, status `review`. Diturunkan dari P01A R1 dengan meratakan badan + gelas katalog Brown Sugar Pearl L (isi penuh) + jari depan, lalu dikecilkan ke 960×720.
- Klip `idle` (1 frame) dan `minum` (20 frame: angkat 6 · sesap 8 · turun 6, total 2.100 ms). Level turun pada 1.300 ms.
- Cara melihat: buka `index.html?seni=review`, beli Brown Sugar Pearl Milk Tea **L**, lalu Minum dari tas (kamar) atau di Mixue.
- Bukti: `docs/p1_4/adegan/` (`perbandingan-oyen.jpg`, `desktop-*.jpg`, `a05-*.jpg`, `desktop-review.mp4`, `hasil.json`).

### Catatan jujur tentang sampel
- Gelas di frame adalah Brown Sugar Pearl dengan isi penuh, karena diratakan dari P01A. Untuk kelompok `tall` sebaiknya Codex melukis gelas tall yang netral, atau varian warna per keluarga minuman bila pemilik menginginkannya.
- Isi gelas tidak berkurang di gambar. Level ada di engine dan terlihat di tombol. Bila pemilik ingin isi terlihat berkurang, Codex dapat membuat 2–3 varian idle (penuh / setengah / hampir), bukan per produk.
- Idle hanya 1 frame. Popup Oyen memakai 2 frame idle; Codex dapat menambah satu frame kedip agar terasa hidup.
- Gelas M, outfit lain, cone dan sundae belum punya frame. Pemain tetap mendapat bentuk ringkas.

## 6. Pemetaan seluruh aktivitas ke ZAdegan

Semua aktivitas memakai engine dan wadah yang sama; yang berbeda hanya konfigurasi dan artwork. Batch mengikuti `AUDIT_SENI_INTERAKSI.md`.

| Aktivitas | Adegan / klip | Status seni | Batch |
|---|---|---|---|
| Minum (sedotan) | `minum-sedotan-<tall\|shake>-<L\|M>` · idle, minum | **tall-L: sampel review**; lainnya belum | P (M1) |
| Makan cone | `makan-jilat-cone` · idle, jilat | belum | P |
| Makan sundae | `makan-sendok-sundae` · idle, suap | belum | P |
| Mengelus Oyen | `elus-oyen` · idle, elus, main | acuan ada (2 frame Pink); per outfit belum | K1 |
| Memberi makan Oyen | `kucing-camilan` · idle, kasih | belum | P |
| Makeup / skincare | `makeup-<alat>` / `skincare-<alat>` · idle, pakai | belum | K1 |
| Tidur / main HP | `tidur`, `main-hp` · idle | 2 frame Pink (sudah ada di menu tidur) | K1 |
| Membuka hadiah | `buka-kado` · idle, buka | belum | P |
| Membaca surat | `baca-surat` · idle | belum | K1 |
| Melihat bunga | `bunga-cium` · idle, cium | belum | P |
| Belajar / komputer / rapikan meja | `belajar`, `komputer`, `rapikan-meja` | belum | K1 |
| Memasak | `memasak` | belum | nanti |
| Interaksi pasangan | `<lokasi>-peluk` · idle, peluk | ilustrasi diam per lokasi ada | T1 |
| Aktivitas perjalanan | `<lokasi>-<aksi>` | sebagian ilustrasi diam ada | T1 |

Aktivitas lain disambungkan ke ZAdegan saat artwork-nya lolos review. Sampai saat itu tampilannya tidak diubah.
