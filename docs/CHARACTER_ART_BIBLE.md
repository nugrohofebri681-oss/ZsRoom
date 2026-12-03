# Character Art Bible — Zila & Febri

> **DRAF untuk review pemilik / Creative Director. Belum disetujui.**
> Jangan dipakai untuk memesan produksi massal. Setelah disetujui, gerbang pertama hanya
> **satu turnaround netral Zila + satu siklus jalan arah bawah** (lihat §10).
>
> Patokan visual: art kamar Original (`assets/kamar/latar-kamar-bersih.webp`).
> Bukan aset reboot/3D, bukan kandidat duduk #56.
> Angka bertanda **[ukur]** diambil dari sprite yang ada sekarang (lihat
> `docs/og-room/ui/karakter-lineup.webp`). Angka bertanda **[usul]** adalah usulan yang
> perlu keputusan pemilik.

## 1. Gaya

- **Tampilan piksel HD yang dilukis**, seperti kamar:
  - kluster piksel terlihat (±2–3 px pada ukuran ekspor);
  - gradasi lembut di dalam bidang;
  - tanpa anti-alias kabur di garis luar.
  
  Bukti grid kamar: `docs/og-room/ui/grid-kamar.webp`.
- **Garis luar** cokelat sangat gelap (±`#1c0b0b`, §6), tidak hitam murni. Tebal ±2 px pada ekspor
  256 px. Garis dalam (lipatan baju, poni) memakai warna gelap dari bidang itu sendiri.
- **Cahaya** dari kiri-atas, hangat seperti lampu tidur kamar. Satu tingkat bayangan +
  satu highlight per bidang. Tidak ada rim-light dramatis.
- **Bayangan kaki** digambar kode, bukan art: elips `#211523`, alpha 0,18, 38×10 unit.
  Sama untuk semua karakter.
- Dilarang:
  - mencampur wajah ilustrasi AI resolusi tinggi dengan badan piksel;
  - blur gaussian;
  - tekstur kertas/noise;
  - teks atau logo di baju.

## 2. Skala & resolusi

| Hal | Nilai |
|---|---|
| Tinggi Zila di dunia | 95 unit logika (koordinat kamar 1536×1024) [ukur] |
| Tinggi Febri di dunia | 104 unit (+9%) **[usul — pemilik menentukan]** |
| Ukuran tampil nyata | ±50 px CSS di desktop 1280×720, ±65 px di HP portrait, ±40 px di HP landscape |
| Master gambar | 1024 px tinggi (kepala sampai telapak), hanya untuk turnaround & portrait |
| Ekspor runtime | **256 px tinggi** per frame (±2,7× tampilan; cukup untuk DPR 3 di HP portrait) |
| Kanvas frame | 192×272 px, sama untuk semua frame & arah. Karakter berdiri dengan telapak di y = 264 |
| Pivot | (96, 264): tengah di antara kedua telapak |
| Margin | ≥ 4 px kosong di tiap sisi; tidak ada piksel karakter lain/sisa sheet |

## 3. Proporsi Zila

Diukur dari sprite sekarang (rata-rata pink, maroon, casual):

- chibi ±2,1 kepala;
- **dagu di 48% tinggi** [ukur];
- **garis mata di 40–42%** [ukur].

| Bagian (% dari tinggi total, dari atas) | Nilai kanonik |
|---|---|
| Puncak rambut (ahoge tidak dihitung) | 0% |
| Jepit bunga, pusat | 15% |
| Garis mata (tengah iris) | 41% |
| Dagu | 48% |
| Bahu | 52% |
| Pinggang | 66% |
| Ujung rambut belakang | **70%** (sekarang 60–78% tergantung outfit; ini sumber inkonsistensi) |
| Lutut | 83% |
| Telapak | 100% |
| Lebar kepala (dengan rambut) | 62% dari tinggi kepala |
| Lebar bahu | 34% dari tinggi kepala |

Pilihan **[usul]** untuk pemilik: proporsi 2,1 kepala (sekarang) atau 2,4 kepala (badan
sedikit lebih panjang, baju dan pose lebih terbaca). Semua angka di atas akan dihitung
ulang kalau 2,4 yang dipilih.

## 4. Identitas Zila (tidak boleh berubah antar-outfit)

- **Rambut:**
  - cokelat tua panjang lurus;
  - poni rata sedikit menyamping;
  - dua helai samping di depan bahu;
  - satu ahoge kecil.
- **Jepit:** dua bunga pink di kiri dan kanan atas kepala (±15% tinggi). Pusatnya lebih
  terang. Jumlah kelopak dikunci di turnaround.
- **Mata:** besar, cokelat, dua highlight putih (besar kiri-atas, kecil kanan-bawah),
  bulu mata atas tebal.
- **Wajah:**
  - pipi blush tipis;
  - mulut kecil;
  - hidung cukup satu titik/garis atau tidak ada;
  - tidak ada gigi saat diam.
- **Kulit:** hangat terang; satu tingkat bayangan di leher & bawah poni.

## 5. Identitas Febri (draf; perlu referensi dari pemilik)

- Rambut hitam pendek berantakan; poni jatuh ke dahi.
- Mata cokelat gelap, sedikit lebih sipit daripada Zila; alis tegas.
- Tinggi 104 unit **[usul]**. Kepala 44% tinggi, jadi sedikit kurang chibi daripada Zila
  agar terbaca lebih tinggi.
- Outfit dasar yang terlihat di atlas sekarang: jaket krem, kaus biru, celana gelap, tas
  selempang.

  **Belum diputuskan** apakah ini outfit kanonik.

## 6. Palet kanonik (hex)

Diukur kasar dari `lemari-aktivitas-maroon-down.webp` (warna dikuantisasi ke langkah 16,
jadi ini perkiraan ±8 per kanal). Palet akan dikunci dari turnaround Gerbang 1 yang
disetujui.

| Peran | Warna terukur |
|---|---|
| Garis luar | ±`#1c0b0b` (cokelat sangat gelap, bukan hitam murni) |
| Rambut Zila: gelap / dasar / terang | ±`#4a2a2a` / `#5a3a3a` / `#6a3a3a` |
| Kulit: dasar / bayangan | ±`#f8c8a8` / `#f8b8a8` |
| Blush | ±`#f89888` |
| Kelopak jepit | ±`#f8a8b8` |
| Rambut Febri | belum diukur terpisah (sampel tercampur wajah); perlu referensi pemilik |

Warna baju per outfit dipilih dari palet kamar (rose, plum, krem, cokelat kayu, biru
langit malam). Satu outfit maksimal 3 warna utama + bayangan.

## 7. Arah, pose, frame

| Set | Arah | Frame | Irama |
|---|---|---|---|
| Idle | bawah, kiri, kanan, atas | 1 (+1 napas opsional, geser 1 px) | napas 0,5 Hz |
| Jalan | 4 arah | **4** (kontak kiri, lewat, kontak kanan, lewat) | 8 fps, urutan 0-1-2-3 |
| Lari | dipakai dari jalan | sama | 12 fps |
| Kepala (lapisan) | 4 arah | 1 per ekspresi + kedip | kedip tiap 3–5 s, 120 ms |
| Rambut belakang (lapisan) | 4 arah | 4 (ikut jalan, ayunan kecil) | 8 fps |

Aturan:

- **Kanan = cerminan kiri dilarang** kalau jepit atau poni asimetris. Gambar terpisah.
- Bob vertikal kepala per frame jalan: 0, −2, 0, −2 px (pada 256 px). Bob ini ditulis di
  manifest, bukan dilukis berbeda-beda.
- Tidak ada pose duduk/rebahan per outfit (keputusan pemilik). Aktivitas memakai sheet UI.

## 8. Ekspresi (lapisan kepala)

`netral`, `senang`, `malu`, `fokus`, `capek`, `sedih`, `kaget`.

Nama ini sama dengan `ZUI.EXPR` di `kamar/ui.js`, jadi portrait dan kepala di dunia
memakai kunci yang sama. Yang berubah hanya mata, alis, mulut, dan blush; garis kepala dan
rambut identik.

## 9. Lapisan & ekspor

```text
zila/
  base/            turnaround master 1024 px (4 arah) — referensi, tidak dimuat game
  head/{dir}-{expr}.png         192×272, hanya kepala + poni + jepit
  hairback/{dir}-{frame}.png    192×272, rambut di belakang badan
  body/{outfit}/{dir}-{frame}.png  192×272, badan + baju, leher sampai kaki
  portrait/{expr}.png           bust 3/4, 512×512 (UI: 96, 52, 26 px)
manifest.json  { frames, pivot:[96,264], fps:8, headOffset:{dir:[[x,y]×4]} }
```

- PNG RGBA tanpa matte; alpha keras di tepi (0 atau ≥ 0,9), kecuali blush.
- Garis potong kepala/badan **di bawah dagu, di dalam kerah**. Setiap outfit wajib punya
  kerah/garis leher yang menutup sambungan 4 px.
- Nama file huruf kecil, tanpa spasi.
- Runtime: game menggabungkan lapisan ke satu atlas per outfit (`character.js`, belum
  dibuat).

## 10. Gerbang & uji penerimaan

**Gerbang 1 (satu-satunya permintaan Codex pertama, setelah Bible disetujui):**

1. Turnaround netral Zila, 4 arah, master 1024 px + ekspor 256 px.
2. Satu siklus jalan arah bawah, 4 frame, ekspor 256 px.
3. Grid perbandingan dengan kamar pada ukuran tampil nyata (desktop + HP).

Uji otomatis per frame (skrip dibuat bersama prototipe):

- dagu di 48% ±1%;
- mata di 41% ±1%;
- pivot ±3 px;
- kanvas tepat 192×272;
- tidak ada piksel di luar pulau utama;
- warna rambut/kulit/jepit dalam ΔE ≤ 4 dari palet §6.

Review manusia:

- Apakah Zila terlihat seperti Zila yang sama di kamar?
- Apakah dia cocok dengan cahaya dan tekstur kamar?
- Apakah gerak jalannya tidak "berdenyut"?

**Gerbang 2:** jalan 4 arah + kepala per ekspresi + portrait. **Gerbang 3:** outfit satu
per satu. **Gerbang 4:** Febri. **Gerbang 5:** NPC.

## 11. Portrait (UI)

- Bust 3/4 menghadap sedikit ke kanan, bahu terlihat, latar transparan.
- 512×512 master; UI memakai 96/52/26 px (crest, header, bubble).
- Gaya sama dengan sprite (piksel HD), bukan ilustrasi realistis.
- Satu file per ekspresi §8. Didaftarkan di `ZUI.PORTRAITS` tanpa mengubah kode UI.
- Sampai portrait disetujui, UI memakai **crest monogram** (Z / F) dengan cincin warna
  ekspresi. Ini placeholder yang sengaja dibuat, bukan potongan sprite.
