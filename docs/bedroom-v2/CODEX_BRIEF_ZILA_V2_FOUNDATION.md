# CODEX ART PRODUCTION BRIEF — ZILA V2 CHARACTER FOUNDATION

Untuk: **Codex** (produksi art). Dari: Claude (integrasi gameplay).

**Status (2026-12-04):**

- Kontrak ini **berlaku**.
- **Kontrak gerak jalan v2 (§4a) disetujui pemilik** dan menggantikan aturan jalan §4.
- F1 R1 dan R2 tidak disetujui (`F1_MOTION_REVIEW.md`).
- Pesanan aktif: **F1 R3 arah kiri saja**, termasuk transisinya (`CODEX_BRIEF_F1_R3.md`). Tiga arah
  lain menunggu persetujuan R3 kiri.
- Renderer OG yang sekarang tetap menjadi cadangan sampai R3 lolos penerimaan teknis dan visual.

Tujuannya satu sistem karakter Zila yang dipakai di kamar asli dan semua lokasi ZsRoom
berikutnya. Brief ini memperbarui `docs/CHARACTER_ART_BIBLE.md` (v2) dan
`docs/CODEX_CHARACTER_PRODUCTION_CONTRACT.md` di poin yang disebut di §10. Selain poin itu,
kedua dokumen tetap berlaku (wajah, proporsi, palet, ekspresi).

## 0. Urutan & gerbang

| Batch | Isi | Siapa menyetujui | Mulai kapan |
|---|---|---|---|
| **F1 — master** | Zila **pink kesayangan** saja: turnaround master 4 arah, idle 4×2, jalan 4×8 | Pemilik | Sekarang, kalau pemilik setuju |
| F2 — pose | Pink saja: interaksi 4×3, duduk di meja, rebahan di kasur (§7) | Pemilik | Setelah F1 lolos dan terpasang di kamar |
| F3 — lemari | 7 outfit lain dengan frame F1+F2 yang sama (§8) | Pemilik | Setelah F2 lolos. **Jangan dikerjakan massal sebelum F1 disetujui** |
| F4 — aktivitas | Ilustrasi scene: tidur, jendela, membaca, kucing, makeup, layar PC | Pemilik | Brief terpisah (`AKTIVITAS_ASET.md`, menyusul) |

Claude memasang setiap batch di kamar dan menjalankan validator. Claude tidak menyetujui
art. Kalau ada frame yang tidak sesuai, **Claude minta revisi art**. Claude tidak
menyembunyikannya dengan skala atau offset per frame.

## 1. Referensi wajib

| Apa | File | Dipakai untuk |
|---|---|---|
| Gaya utama (kamar asli) | `assets/kamar/latar-kamar.webp` (1536×1024) | Warna, tebal garis, cara shading, tingkat detail |
| Kamar tanpa objek bergerak | `assets/kamar/latar-kamar-bersih.webp` | Uji tempel |
| Skala di kamar | `docs/bedroom-v2/ref/skala-di-kamar.png` | Kotak hijau 224×272 dan pivot merah di karpet, pada kepadatan piksel kanvas karakter |
| Kursi meja | `docs/bedroom-v2/ref/kursi-meja.png` | F2 duduk |
| Kasur | `docs/bedroom-v2/ref/kasur.png` | F2 rebahan |
| Identitas Zila | `assets/bersama/zila-jalan-{down,left,right,up}-{1,2,3}.webp` | Wajah, rambut, pita, baju pink. Gambar ulang dengan kualitas lebih tinggi, **jangan diubah identitasnya** |
| Overlay ukuran | `docs/character-spec/overlay-zila-224x272.png`, `…-896x1088.png` | Lapisan paling atas saat melukis |
| Lineup proporsi | `docs/character-spec/proporsi-zila-febri.png` | Tinggi relatif ke Febri |
| Placeholder sekarang | `assets/karakter/zila/v2-temp/*.webp`, `zila-v2-preview.html` | **Hanya ukuran dan posisi, bukan acuan gaya.** Ini art lama yang dinormalkan |

Aturan gaya: Zila harus terlihat dilukis oleh tangan yang sama dengan kamar.

- Saat tampil di kamar, karakter diperkecil 2,59× dari kanvas runtime (246 px → 95 px
  kamar). Karena itu garis luar di kanvas runtime ±**3 px** (setara ±1,2 px di kamar,
  sama dengan garis furnitur).
- Warna garis luar coklat-plum gelap (bukan hitam murni), seperti garis di art kamar.
- Shading 2–3 tingkat dengan cahaya hangat lampu dari kiri atas. Pantulan dingin jendela
  hanya tipis di tepi kanan.
- **Jangan menggambar bayangan jatuh di lantai.** Renderer menggambar satu bayangan elips
  yang sama untuk semua outfit.
- Lolos atau tidaknya dinilai **di dalam kamar**, bukan pada sprite terpisah yang cantik.

## 2. Kanvas, skala, jangkar

| Hal | Nilai |
|---|---|
| Kanvas runtime | **224 × 272 px**, RGBA, semua frame dan arah sama |
| Kanvas master | **896 × 1088 px** (4×). Turunkan ke runtime dengan filter halus (Lanczos/area). Jangan nearest-neighbor: kamar bergaya lukisan HD, bukan pixel art 1:1 |
| Pivot / jangkar lantai | **(112, 264)** runtime = titik tengah di antara kedua telapak, tepat di garis lantai |
| Tinggi Zila | **246 px**. Puncak kepala y = 18 ±3. Ahoge/helai boleh +6 px |
| Skala dunia | 246 px = 95 unit dunia = 2,5895 px per piksel kamar |
| Margin | ≥ 4 px kosong di kiri, kanan, dan bawah. Baris y 265–271 kosong |
| Transparansi | Latar 100% transparan. Tepi anti-alias boleh. Tanpa halo warna latar dan tanpa piksel sisa di sudut |

## 3. Arah & perspektif

Perspektif top-down 3/4 seperti furnitur di kamar: kamera sedikit dari atas, lantai
terlihat.

- `down`: menghadap kamera.
- `up`: membelakangi kamera.
- `left` / `right`: profil 3/4 menghadap samping.

`right` **boleh** cermin dari `left` hanya kalau tidak ada detail asimetris (belahan
rambut, pita, kancing). Kalau ada, gambar terpisah. Semua arah memakai pivot yang sama.
Tengah telapak harus di x = 112 ±4 (`down`/`up`) atau ±10 (`left`/`right`).

## 4. Animasi F1

> **Diganti oleh §4a untuk `walk`.** Baris `walk` dan aturan jalan di bawah adalah kontrak lama
> (R1/R2). Baris `idle` tetap berlaku.

| State | Arah | Frame | Urutan | Irama |
|---|---|---|---|---|
| `idle` | 4 | 2 | 0 = netral, 1 = napas (bahu & kepala turun 1–2 px, kaki diam) | Frame 1 tampil 0,6 s tiap 2,4 s |
| `walk` | 4 | **8** | 0 kontak kiri · 1 turun · 2 lewat · 3 naik · 4 kontak kanan · 5 turun · 6 lewat · 7 naik | Digerakkan oleh **jarak**: 1 siklus (8 frame) = 2 langkah = 60 unit dunia → 7,5 u per frame. Pada kecepatan jalan 165 u/s ≈ 22 fps, saat lari ≈ 34 fps |

Aturan jalan:

- **Panjang langkah.** Satu langkah 30 u = **78 px** runtime. Di tampilan samping,
  jarak tumit depan ke tumit belakang saat kontak ±70 ±8 px, supaya kaki tidak meluncur.
  Di `down`/`up`, kaki bergerak naik-turun ±10 px dan lebar telapak tetap.
- **Bob badan.** 0, −2, −4, −2 (frame 0–3), lalu diulang untuk 4–7.
- **Kaki yang menapak** tetap di y = 264 ±1.
- **Lengan** berayun berlawanan dengan kaki. **Rambut** belakang terlambat 1 frame dari
  badan, ayunan ≤ 4 px.
- **Tinggi bbox** antar-frame berbeda ≤ 3 px selain bob. Tidak ada "denyut".
- **Kedip** (opsional F1): frame `idle-<dir>-2` = frame 0 dengan mata tertutup. Ditampilkan
  120 ms tiap 3–5 s.

Renderer sudah membaca jumlah frame dari manifest. Kalau Codex hanya sanggup 6 frame
jalan, kirim 6 dengan urutan yang sama (kontak, lewat, naik per langkah) dan tulis di
manifest. Jangan dicampur antar-arah.

## 4a. Kontrak gerak jalan v2 (disetujui pemilik 2026-12-04)

Dasar ukur dan alasan: `F1_MOTION_REVIEW.md` §2–5.

| Parameter | Nilai |
|---|---|
| Root pivot, kanvas, skala | Tetap: (112, 264), 224×272, figur 246 px = 95 u |
| Kecepatan jalan | **110 u/s** |
| Shift | **165 u/s** (× 1,5) |
| Siklus | **60 u** = 2 langkah × 30 u |
| Cel jalan per arah | **12** (6 per langkah), interval 5 u (13 px kanvas), 45 ms per cel di 110 u/s |
| Urutan cel | 0–5 langkah kaki **kiri** menumpu (0 = kontak), 6–11 langkah kaki **kanan** menumpu (6 = kontak). Per langkah: kontak, turun, lewat, naik, tinggi, turun-ke-kontak |
| Kaki tumpu | Satu sepatu tumpu per cel. Selama satu langkah, sepatu itu mundur tepat 5 u per cel (±1 u) di kanvas, sehingga diam di dunia |
| Metadata | `walk.cels.<dir>[i] = { "support": "L"/"R", "contact": [x, y] }` (px kanvas, titik tengah telapak tumpu di baris tanah). Harus cocok dengan raster: x ±3 px, y ±2 px |
| Simetri | Langkah kiri dan kanan sama panjang (rasio ≤ 1,15). Kanan = cermin gerak kiri, dilukis sendiri |
| Badan | Kepala dan rambut identik dengan idle (IoU ≥ 0,93 setelah bob). Lengan berayun berlawanan dengan kaki. Bob kepala 2–7 px. Cel dilukis utuh (tanpa kaki tempelan) |
| Transisi | Per arah: `start-<dir>-0/1` (dari idle ke cel 0), `settle-<dir>-L-0/1` dan `settle-<dir>-R-0/1` (dari langkah kiri / kanan ke idle). **Settle**: 75 ms per cel, root diam; sepatu tumpu tetap di tempat; cel terakhir berdiri seperti idle (±2 u). **Start** (koreksi 2026-12-04): root **ikut maju** sesuai art; renderer memakai jarak yang terukur dari kaki belakang (R3 kiri: start-1 di 4,6 u, cel 0 di 10,4 u). Cel terakhir start menyambung ke cel 0 (±2 u). Aturan lama "root diam" untuk start keliru: di art R3 kaki tumpu start-1 sudah 4,6 u di depan start-0, jadi root diam membuat kaki lompat 4,6 u |
| Renderer (v2, 2026-12-04) | **Mulai**: start-0 lalu start-1 menurut jarak (melambat-masuk dari 0,45 v), lalu cel 0. **Berhenti**: kalau masih di cel entri settle dan ≤ 1,25 u lewat awalnya, settle di tempat; kalau tidak, jalan terus (melambat ke 0,45 v) sampai awal cel entri berikutnya **dari kaki mana pun**, lalu `settle-L`/`settle-R` dengan root diam, atau **(R3.1, diterima 2026-12-05)** `stop-L`/`stop-R` berjangkar: stop-X-0 dengan sepatu depan di sepatu tumpu X (fase kaki 0–2) atau stop-Y-0 dengan sepatu belakang di sepatu tumpu X (fase 4–5), toleransi 2 u; root paling awal menang; stop-X-1 maju sejauh yang diukur dari art sehingga sepatu depan diam. Total perpindahan root lepas → idle ≤ 15 u (`F1_R3_REVIEW.md` §8). Cel entri = cel jalan yang sepatu tumpunya ada di posisi sepatu `settle-X-0` (±2 u), diukur dari art. **Tekan lagi** saat settle-0 / stop-0: lanjut jalan dari posisi root sekarang tanpa start; sesudahnya: start. Balik arah / belok: lanjut di cel yang sepatu tumpunya paling dekat |

**Shift 165 u/s adalah mode cepat sementara.** Mode ini memakai siklus jalan yang sama (5,5
langkah/s). Ini bukan animasi lari final; siklus lari punya kontrak sendiri nanti.

**Gerbang lolos R3** (ketiganya wajib; lolos validator saja tidak cukup):

1. `python3 tools/zila-v2/check_frames.py <kiriman> --r3`: 0 gagal. Cek struktur tetap: ukuran,
   RGBA, sudut transparan, margin, baris kepala, telapak dan pusat kaki idle, jumlah frame,
   keselarasan lintas outfit. Untuk cel jalan dan transisi, aturan baris telapak dan pusat kaki
   diganti oleh audit gerak.
2. `python3 tools/zila-v2/motion_audit.py <kiriman>/base --cycle 60 --gate 110 --r3`: 0 gagal.
   Ini mencakup:
   - drift kaki tumpu;
   - langkah rata;
   - geser saat cel ditahan;
   - kepala sama dengan idle;
   - ayunan lengan dan bob;
   - cadence;
   - balik arah (setelah arah lawan ada);
   - cel transisi;
   - metadata;
   - **mulai/berhenti terlihat** (simulasi renderer v2 dari tiap 12 fase × 3 posisi lepas, di 110 dan
     165 u/s): pendaratan tiap pergantian cel jalan termasuk 11→0 ≤ 2 u; lompatan kaki terlihat saat
     berhenti ≤ 2 u; jalan sesudah lepas ≤ 15 u (¼ siklus); lepas → idle ≤ 0,35 s di 110 u/s; mulai
     ≤ 2 u; tekan lagi saat settle ≤ 2 u; minimal satu cel entri per kaki. Angka lama
     `stopPopByPhaseU` / `startPopCurrentWorstU` tetap dicatat tetapi hanya **diagnostik** (jarak ke
     idle kalau renderer memotong langsung tanpa art transisi), bukan lompatan yang terlihat.
3. **Review visual pemilik** di `tools/zila-v2/f1-preview.html` (110 dan 165 u/s, mulai/berhenti
   di tiap fase, balik arah, belok) dan di kamar.

Game sudah memakai kecepatan v2 (`index.html`: `P.speed` 110, Shift × 1,5) dengan renderer OG.
Atlas jalan baru baru dipasang setelah keempat arah R3 lolos gerbang.

## 5. Nama file & struktur kiriman

```text
kiriman-f1/
  master/turnaround-{down,left,right,up}.png     896×1088 (tidak dimuat game)
  base/idle-{dir}-{0,1}.png                      224×272
  base/walk-{dir}-{0..7}.png                     224×272
  bukti/di-kamar-{dir}.png                       sprite ditempel di latar-kamar (lihat §6)
  bukti/jalan-{dir}.webp                         animasi 3 detik, ukuran tampil nyata dan 2×
  bukti/validator.txt                            output check_frames.py
  manifest.json
  LAPORAN.md
```

- `base` = outfit pink kesayangan. Nama outfit lain di F3: `maroon`, `brown`, `black`,
  `white`, `blue`, `cream`, `casual` (sama dengan `L.outfit` di save).
- Format nama: huruf kecil, ASCII, `-` sebagai pemisah, frame mulai dari 0.

`manifest.json`:

```json
{
  "char": "zila", "version": 2, "batch": "F1", "status": "codex-delivery", "approved": false,
  "frame": [224, 272], "pivot": [112, 264], "figure": 246, "units": 95,
  "dirs": ["down", "left", "right", "up"],
  "states": { "idle": 2, "walk": 8 },
  "walk": { "cycleUnits": 60, "order": "contactL,down,pass,up,contactR,down,pass,up" },
  "mirroredRight": false,
  "outfits": { "base": { "label": "Pink kesayangan" } }
}
```

**Untuk R3 (kontrak gerak v2)** strukturnya sama dengan tambahan berikut:

- `base/walk-{dir}-{0..11}.png`;
- `base/start-{dir}-{0,1}.png` dan `base/settle-{dir}-{L,R}-{0,1}.png`;
- di manifest: `"states": { "idle": 2, "walk": 12, "start": 2, "settle": 4 }`,
  `"walk": { "cycleUnits": 60, "speed": 110, "cels": { "<dir>": [ {"support":"L","contact":[x,y]}, … ] } }`,
  dan `"contract": "walk-v2"`.

`approved` hanya diubah oleh pemilik. Claude menggabungkan PNG ke atlas runtime
(`assets/karakter/zila/v2/<outfit>.webp`). Codex tidak perlu membuat atlas.

## 6. Bukti yang wajib dikirim

1. **Tempel di kamar.** Per arah: idle-0 di 3 titik (karpet tengah, depan lemari, dekat
   meja), pada skala tampil nyata. Pakai `docs/bedroom-v2/ref/skala-di-kamar.png` sebagai
   acuan posisi.
2. **Lembar banding.** Zila lama (`assets/bersama/zila-jalan-down-1`) di sebelah Zila V2
   pada tinggi yang sama, untuk memeriksa identitas.
3. **Animasi jalan** per arah, 3 detik, dengan garis lantai dan pivot. Ukuran tampil nyata
   dan 2×.
4. **Output validator.** Semua harus `ok`:

```bash
python3 tools/zila-v2/check_frames.py kiriman-f1
```

## 7. F2 (spesifikasi saja, belum dipesan)

| State | Arah/tempat | Frame | Kanvas & jangkar |
|---|---|---|---|
| `interact` | 4 arah | 3: raih, sentuh, kembali | 224×272, pivot (112,264) |
| `sitdown` / `sit` | `desk` | 3 transisi + 2 loop (mengetik) | 224×272. Pivot (112,264) = titik dunia (418,687). Tampak belakang. Bagian bawah tubuh akan tertutup sandaran kursi dari art kamar (kode memotong di y dunia 702). Lihat `ref/kursi-meja.png` |
| `liedown` / `lie` | `bed` | 3 transisi + 2 loop (napas) | **224×384**. Pivot (112,64) = tengah kepala di bantal kiri = titik dunia (312,325). Tubuh lurus ke bawah di bawah selimut. Selimut depan dikirim sebagai lapisan `lie-bed-blanket.png` 224×384 yang cocok dengan selimut di `ref/kasur.png` |

Bangun dan berdiri memakai urutan transisi yang dibalik, jadi tidak perlu frame baru.

## 8. Kompatibilitas outfit (F3)

- **Kerangka sama.** Setiap outfit memakai pose kerangka yang sama dengan `base`: frame ke-n
  di arah yang sama punya posisi telapak, lutut, pinggul, dan tangan yang sama (±3 px).
  Validator membandingkan tengah telapak tiap frame dengan `base` (dx ≤ 3, dy ≤ 1).
- **Tinggi sama.** Tinggi, ukuran kepala, wajah, dan rambut sama. Beda tinggi kepala:badan
  antar-outfit = **0**. Ini penyebab utama bug lama (lihat `AUDIT.md` §2).
- **Siluet.** Rok/gaun boleh melebar, tapi tetap dalam margin. Sepatu boleh beda, telapak
  tetap di y = 264, tanpa hak tinggi.
- **Bukan recolor.** Setiap outfit adalah desain baru: bahan, potongan, lipatan, dan
  aksesori.
- **Warna yang diminta pemilik:** maroon, coklat, hitam, putih, biru. Ditambah krem dan
  santai yang sudah ada di save.

## 9. Kriteria LOLOS / GAGAL F1

| Cek | Lolos |
|---|---|
| Validator | 0 gagal |
| Identitas | Pemilik mengenali Zila tanpa diberi tahu (wajah, poni, dua pita, rambut panjang coklat) |
| Konsistensi kamar | Tebal garis, saturasi, dan arah cahaya tidak terlihat "ditempel" pada `bukti/di-kamar-*` |
| Jalan | Tanpa kaki meluncur pada video 1× dan 2×, tanpa denyut tinggi, ayunan lengan/kaki benar di 4 arah. Sejak kontrak v2: gerbang §4a (validator `--r3`, audit gerak `--gate 110 --r3`, dan review visual pemilik) |
| Tepi | Tanpa halo di latar terang (karpet) maupun gelap (lantai kayu) |

## 10. Perbedaan dari Art Bible v2 / kontrak batch 1

| Poin | Sebelumnya | Sekarang |
|---|---|---|
| Frame jalan | 4 (kontak, lewat, kontak, lewat) | ~~8~~ → **12 + 6 transisi** (kontrak v2, §4a) |
| Irama jalan | 8 fps tetap | Digerakkan oleh jarak: ~~7,5 u~~ → **5 u per cel** (§4a) |
| Kecepatan | 165 u/s, Shift × 1,55 | **110 u/s, Shift 165 u/s** (§4a; Shift = mode cepat sementara) |
| Validasi jalan | Baris telapak + pusat kaki per frame | Struktur tetap; kaki tumpu, langkah, transisi diukur gerak (§4a) |
| Duduk/rebahan | Tidak per outfit (keputusan lama) | Diminta lagi oleh pemilik: F2 untuk pink, F3 untuk outfit lain |
| Penurunan master | Nearest-neighbor | Filter halus, mengikuti gaya kamar HD |
| Lapisan | Kepala/rambut/badan terpisah (head-locked) | **Frame penuh per outfit** (mode `full` di §11 Art Bible) supaya Codex lebih mudah. Kerangka sama dijaga oleh validator |
