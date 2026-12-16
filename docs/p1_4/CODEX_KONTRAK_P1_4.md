# Kontrak teknis Codex — P1.4 (item, state konsumsi, popup animasi, duduk)

> **Revisi P1.4 R (2026-12-12) — berlaku di atas semua bagian di bawah.** Standar popup adalah popup mengelus Oyen di Bedroom V2. Ringkasannya ada di §0; latar belakangnya di `docs/p1_4/AUDIT_POPUP_OYEN.md`. Bila ada yang bertentangan, §0 yang berlaku.

## 0. Kontrak frame utuh (P1.4 R)

### 0.1 Prinsip
- Satu adegan = **satu rangkaian ilustrasi utuh**. Karakter, tangan, objek (gelas, cone, kado, kucing), ekspresi dan aktivitas tergambar bersama secara natural di setiap frame, seperti `assets/kamar/lemari-aktivitas-cat-0/1.webp`.
- **Tidak perlu memisah** badan, lengan, jari, objek dan latar menjadi layer. Tidak perlu anchor `tangan`, titik `mulut`, atau layer `-jari`. Pisahkan hanya bila ada manfaat visual yang jelas, dan tulis alasannya di PR.
- **Frame-by-frame.** Jumlah frame dan durasi mengikuti kebutuhan gerak, bukan aturan 6–12 per fase. Beat yang penting (antisipasi, kontak, follow-through) boleh ditahan lebih lama.
- **Bukan transform.** Goyang, geser, putar atau zoom pada satu gambar diam tetap dilarang (Workflow Q). Setiap perubahan gerak adalah gambar baru.
- **State tidak digambar sebagai logika.** Level isi, jumlah dan identitas produk dipegang engine. Gambar cukup menunjukkan aktivitasnya.

### 0.2 Format
```
assets/popup/<sceneId>/<outfit>/
  idle-00.webp [idle-01.webp ...]     transparan, kanvas sama
  <klip>-00.webp ... <klip>-NN.webp   satu klip per aksi (mis. minum, gigit, suap, elus, buka)

assets/popup/manifest.json  →  "scenes": { "<sceneId>": {
    "status": "review", "issue": <n>, "item": "dalam-frame", "kanvas": [960, 720],
    "klip": { "idle": { "ms": 700, "ulang": true },
              "minum": { "ms": [88, 87, ..., 99] } },        satu angka untuk semua frame, atau satu per frame
    "outfits": { "original": { "dir": "assets/popup/<sceneId>/original/",
        "frames": { "idle": ["idle-00.webp"], "minum": ["minum-00.webp", ...] } } } } }
```
- Kanvas 4:3 (960×720 cukup untuk panggung popup; boleh kirim master lebih besar di `art/submissions/`). Adegan kucing boleh 1:1.
- Latar transparan. Panggung popup Oyen yang memberi latar gelap; jangan menambah latar terang di frame.
- Idle: 1–2 frame, natural (kedip atau perubahan ekspresi ringan), seperti popup Oyen. Contoh durasi kedip: `[1800, 120]`.
- Klip aksi: 2–48 frame, **sesuai kebutuhan aktivitas**. Aktivitas sederhana cukup sedikit frame. Jangan menambah frame hanya untuk mengejar jumlah. Durasi per frame minimal 40 ms.
- **Tahap visual** (cone, sundae): klip per tahap dengan akhiran `@<tahap>`, yaitu `idle@penuh`, `idle@sebagian`, `idle@hampir`, `idle@habis`, dan bila perlu `gigit@hampir`. Engine memilih tahap dari level di inventory; klip tanpa akhiran menjadi cadangan. Tidak ada art per persentase.
- **Persetujuan per adegan**: pemain hanya melihat adegan dengan `status: "lolos"` dan `"approved": true`. Kolom `approved` hanya diisi pemilik. Codex selalu mengirim `status: "review"`.
- Cue state untuk konsumsi ditentukan Claude di `inti/data/adegan.js` (misalnya level turun pada 1.300 ms). Sebutkan di PR pada frame mana kontak/telan terjadi agar cue bisa disamakan.
- **Aktivitas non-konsumsi** (kado, lipstik, camilan Oyen, buket, dan seterusnya): tandai frame perubahan langsung di klip aksi dengan `"ubah": <ms>`, misalnya `"buka": { "ms": [...], "ubah": 1500 }` ketika jepit keluar dari kado. Engine mengubah item tepat di sana. Tanpa `ubah` dipakai 60 % durasi klip. Nama klip aksi: `buka` (buka-kado), `oles` (makeup-lipstik), `kasih` (kucing-camilan), `cium` (bunga-cium).

### 0.3 Pengelompokan konsumsi Mixue
Kelompokkan menurut **cara makan**, lalu **bentuk produk**. Jangan membuat animasi untuk tiap 46 produk.

| Kelompok | sceneId | Produk |
|---|---|---|
| Minum dengan sedotan | `minum-sedotan-gelas` (satu paket, **terintegrasi** dari PR #121) | form `tall` dan `shake`, ukuran M dan L |
| Makan cone (**digigit**, kebiasaan Zila — Policy R) | `makan-cone`, klip `gigit` | form `cone` |
| Makan dengan sendok | `makan-sendok-sundae` | form `sundae` |

- Gambar gelas/cup di frame dibuat netral untuk kelompoknya. Bila perlu, buat varian warna per keluarga minuman, tetapi hanya setelah pemilik memintanya.
- **Satu gelas representatif untuk M dan L** bila sudah terlihat natural (keputusan pemilik). Ukuran dan identitas produk tampil di UI dan tersimpan di inventory. Paket terpisah hanya bila satu gelas jelas tidak natural. **Jangan menyelesaikan selisih ukuran dengan anchor, layer jari, atau compositing.**
- Minuman dengan kemasan opak: cukup indikator sisa di UI, tidak perlu tahap visual.
- Cone dan sundae: tahap visual penuh / sebagian / hampir / habis (lihat §0.2).

### 0.4 Yang tetap berlaku
§1 (identitas), Workflow Q (`docs/WORKFLOW_SENI.md`), `status` per adegan, `approved:false` milik pemilik, Draft PR, dan larangan mengubah sprite utama / lock Zila. Gerbang teknis: `python3 tools/inti/review_seni.py <sceneId>` (cabang `klip`).

---

Pembagian kerja (poin H):
- **Codex**: membuat art.
- **Claude**: integrasi, uji, dan review.

Ketentuan umum:
- Semua aset baru dikirim dengan `approved:false`. Hanya pemilik yang boleh mengubahnya.
- **Mulai dari batch PoC** (§5): satu outfit, *Pink kesayangan* (`original`). Batch berikutnya baru dibuat setelah pemilik menyetujui sampel.
- Jangan membuat atlas *held* untuk setiap kombinasi item × outfit.

## 1. Aturan identitas (poin J), berlaku untuk semua aset
- **Wajah, rambut, jepit pink, proporsi kepala dan badan, serta warna kulit sama dengan sprite utama V2** (`assets/karakter/zila/v2-temp/original.webp`, frame depan idle).
  - Sprite utama, outfit dan atlas jalan tidak boleh diubah (dikunci `tools/zila-v2/zila_lock.py`).
- Gaya: **2D HD premium** yang tetap terbaca sebagai Zila yang sama. Boleh lebih detail dan lebih halus daripada pixel sprite, tetapi tidak boleh berganti gaya wajah.
- Larangan:
  - fragmen sprite;
  - jari cacat atau tangan ekstra;
  - gelas tembus tangan, sendok tembus wajah;
  - objek melayang tanpa pegangan;
  - outfit berubah di tengah adegan;
  - warna tidak cocok dengan outfit di peta.
- Kontinuitas frame: posisi kepala tidak meloncat antar-frame, dan tangan selalu memegang item pada titik yang sama.
- **Ekspresi (Policy R):** Zila ekspresif, bukan selalu senyum lembut. Ikuti `docs/character/ZILA_PERSONALITY_BIBLE.md` §3–4 (15 ekspresi: netral, senang, antusias, girang, iseng, jahil, ketawa, penasaran, kaget, malu, kesal, puas, fokus, capek, ngantuk). Mata, alis, mulut, pipi, kepala, bahu dan bahasa tubuh boleh berubah kuat; **wajah, rambut, jepit, proporsi dan identitas tidak**.
- Setiap klip aksi menggambarkan **aktivitas fisik dan respons emosional**: sebelum (antusias/penasaran) → saat (sesuai aktivitas) → sesudah (puas/lucu/capek). Pilih 2–4 ekspresi yang relevan; jangan semua.

## 2. Art item (inventory, detail, dunia)
| Peran | Ukuran | Anchor | Catatan |
|---|---|---|---|
| `ikon` / `detail` | 512×512 PNG transparan | – | Pakai kartu yang sama dengan produk Mixue (PR #103). Sertakan `bbox` [x0,y0,x1,y1] isi gambar. |
| `meja` (dunia) | tinggi 8–26 unit dunia (1 px art = 1 unit), PNG transparan | bawah-tengah | Untuk diletakkan di permukaan. Mengikuti skala art kamar dan Mixue. |

Item dasar PoC: kado kecil (terbungkus, dibuka), jepit pita, buket bunga (segar, layu), lipstik, bedak, pelembap, camilan Oyen, buku catatan, foto polaroid.
- Ikon makeup dan skincare sementara memakai `assets/kamar/makeup-*.webp`. Yang lain memakai vektor stand-in di `inti/data/item-dasar.js`.
- Lokasi file: `assets/item/<kategori>/<id>[-<state>].png`.

### 2.1 Art state konsumsi (poin D)
- Tahap per produk:
  - **cone**: penuh / sebagian / setengah / hampir habis. Tidak perlu tahap "kosong" karena cone habis dimakan.
  - **sundae dan gelas**: penuh / sebagian / setengah / hampir / **kosong** (kemasan).
  - **Kemasan buram** (cup tertutup yang isinya tidak terlihat): cukup penuh dan kosong.
- Format: satu PNG per tahap dan per peran (`catalog` 512, `table` 64, `held` bila perlu), dengan **kanvas dan anchor yang sama dengan art penuh**, sehingga hanya isinya yang berubah.
- **Tidak boleh berupa white-wash atau potongan kasar.** Yang dikurangi adalah isinya: es krim makin kecil dengan bekas jilatan, permukaan sundae turun dengan sisa saus, level minuman turun dengan boba yang tersisa di dasar.
- Tabel aset: `kota/data/mixue-aset.js` → `sizes[S][role].states = { sebagian, setengah, hampir, kosong }`. `tools/toko/build_aset.py` akan diperluas setelah format disepakati.

## 3. Popup animasi (poin C)
### 3.1 Panggung
- Rasio adegan **4:3** (logis 480×360; kirim 1920×1440 atau 1440×1080). Adegan kucing **1:1** (1080×1080).
- Latar terpisah dari karakter. Latar boleh berupa ilustrasi lembut sesuai lokasi (kamar, Mixue).

### 3.2 Format pengiriman (format berlayer lama — diganti §0.2; dipakai hanya bila pemisahan layer memberi manfaat visual yang jelas)
```
assets/popup/<sceneId>/<outfit>/
  latar.webp                      (opsional, bila adegan punya latar sendiri)
  <fase>-<nn>.webp                frame per fase, transparan, ukuran kanvas sama
  manifest bagian di assets/popup/manifest.json:
  "scenes": { "<sceneId>": { "outfits": { "original": {
      "frames": { "angkat": ["…-00.webp", …], "minum": [...], "turun": [...], "idle": [...] },
      "fps": 12,
      "titik": { "mulut": [x,y], "tangan": [x,y] per frame (opsional),
      "item": "layer" | "dalam-frame" } } } }
```
- **`item: "layer"`** (disarankan untuk konsumsi): tangan memegang **posisi** item, sedangkan item digambar mesin pada titik `tangan` per frame dengan art state yang benar (§2.1).
  - Akibatnya satu set frame bisa dipakai untuk semua 40 produk Mixue per kategori.
  - Jari depan dikirim sebagai layer `<fase>-<nn>-jari.webp` agar bisa digambar **di atas** item, sehingga gelas tidak tembus tangan.
- **`item: "dalam-frame"`**: untuk adegan unik (buket, kado) yang lebih bagus bila digambar utuh.

### 3.3 Hemat aset per outfit (diganti §0: kirim frame utuh per outfit; jangan memaksakan layer badan/lengan/jari)
Badan/kepala per outfit, tangan + item dipakai bersama:
- Frame terdiri dari layer `badan` (per outfit) ditambah layer `lengan` (per outfit, karena lengan baju) ditambah `jari` (bersama).
- Bila sebuah adegan tidak bisa dipisah dengan rapi, kirim satu outfit dulu.
- Mesin memilih folder `<outfit>` sesuai `L.outfit`. Bila outfit itu belum ada, **pemain mendapat bentuk ringkas** (state berubah, satu baris dialog, suara pelan, tanpa gambar). Stand-in hanya tampil di uji internal `?seni=sementara`. **Outfit tidak pernah diganti diam-diam.**

### 3.5 Review dan status (workflow wajib, `docs/WORKFLOW_SENI.md`)
- Setiap adegan di manifest punya `status`. Kiriman Codex selalu `review`; Claude mengubahnya menjadi `lolos` atau `revisi` setelah review.
- Sertakan per adegan: `kanvas`, `fps`, `item`, `fase` (ms, sama dengan tabel §3.4), `itemUkuran` (tinggi item dalam px kanvas, untuk `item:"layer"`), dan per outfit `dir`, `frames`, `jari`, `tangan` (satu titik per frame, **termasuk `idle`**).
- Gerbang teknis: `python3 tools/inti/review_seni.py <sceneId>` harus 0 FAIL. Yang diperiksa:
  - ukuran;
  - alpha;
  - tepi kiri, atas dan kanan tidak terpotong (bawah boleh terpotong untuk close-up dada);
  - 6–12 frame per fase;
  - timing sama dengan engine;
  - anchor dan jari.
  Catatan "kepala meloncat" wajib dijelaskan atau diperbaiki.
- Review visual di game dengan `?seni=review` mengikuti daftar periksa `docs/WORKFLOW_SENI.md` §4. Revisi diminta di PR atau issue batch, dengan frame dan alasannya.
- `approved` tetap `false`; hanya pemilik yang mengubahnya.

### 3.4 Adegan PoC dan timing (ms, dari mesin)
| sceneId | Fase | Cue state (mesin) |
|---|---|---|
| `konsumsi-sedotan` | angkat 0–525 · minum 525–1510 · turun 1510–2100 | level turun pada 1300 |
| `konsumsi-jilat` | angkat 0–450 · jilat 450–1300 · turun 1300–1800 | level turun pada 1115; jilatan terakhir = gigit cone |
| `konsumsi-sendok` | sendok ke cup 0–425 · ke mulut 425–1020 · makan 1020–1225 · kembali 1225–1700 | level turun pada 1055 |
| `buka-kado` | angkat · buka pita (600) · buka tutup (1150) · isi keluar (1500) · lihat | kado `dibuka` dan jepit masuk tas pada 1500 |
| `makeup-lipstik` | angkat · oles ×2 (750, 1150) · turun | look `lip` tersimpan pada 1500 |
| `kucing-camilan` | Oyen menunggu · camilan diberikan · makan (1250) · senang / dengkur | qty −1 pada 1250 |
| `bunga-cium` | angkat ke hidung · hirup · turun | – |

Frame per fase: 6–12 (12 fps). Animasi boleh *frame-by-frame* atau per bagian (*part animation*), tetapi **bukan sekadar zoom, goyang atau transform pada satu gambar statis**.

## 4. Duduk (#99, poin E)
- Satu pose duduk di peta per arah kursi (`up` untuk kursi Mixue depan, `down` untuk kursi belakang, `left`/`right` bila perlu). Skala sama dengan sprite V2 (95 unit).
- Untuk tiap pose, kirim:
  - **pivot pinggul**;
  - **titik tangan**;
  - **garis bawah** yang tertutup meja (oklusi).
- Tidak perlu pose makan di peta, karena detail makan ada di popup.
- Sampel: kursi Mixue `kursi-depan-t2` (arah `up`) dan kursi meja belajar kamar (arah `up`).
- Mesin (Claude) akan membuat `ZDuduk`, yaitu anchor/arah/ukuran/oklusi per kursi di semua peta, menggantikan `ZV2.SEATS` yang hanya berlaku di kamar.

## 5. Batch PoC (satu outfit: `original`)

> P1.4 R: item 1–6 dikirim sebagai **frame utuh** (§0). P01A R1 berlayer (#113) dan R2 frame utuh (#114) disimpan sebagai arsip; runtime kini satu paket gelas netral `assets/popup/minum-sedotan-gelas/` (Codex PR #121) untuk semua minuman sedotan; salinan R2 lama di `art/arsip/p1_4/p01a-r2-tall-l/`. Urutan dan isi batch berikutnya: `docs/p1_4/RENCANA_BATCH_P.md`.
Kirim sebagai satu PR art (`codex/art/p1_4-poc`), base `claude/p1_4-inventory`:
1. `konsumsi-sedotan`, frame penuh dan layer jari;
2. `konsumsi-jilat`;
3. `konsumsi-sendok`;
4. `buka-kado` (`dalam-frame`);
5. `makeup-lipstik`;
6. `kucing-camilan` (Oyen 8 frame + tangan Zila memberi);
7. art state 4–5 tahap untuk: Brown Sugar Pearl Milk Tea **L**, King Cone, Oreo Mi-Sundae (§2.1);
8. ikon 512 + art `meja` untuk 9 item dasar (§2);
9. dua pose duduk sampel (§4);
10. contact sheet tiap adegan (semua frame berurutan), ditambah satu GIF/MP4 pendek per adegan.

Setelah dikirim, Claude akan:
- memasang aset lewat manifest;
- menjalankan `tools/inti/test-inventory.cjs`;
- membuat contact sheet di dalam game;
- melaporkan masalah sesuai daftar §1.

Produksi outfit lain dan 40 produk baru dimulai **setelah pemilik menyetujui**.
