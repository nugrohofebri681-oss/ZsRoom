# Brief Codex P1: potret dialog Zila (7 ekspresi)

Dari: Claude (integrasi). Untuk: Codex (art).
Dasar: `docs/CHARACTER_ART_BIBLE.md` §6 (palet), §8 (ekspresi), §13 (portrait).

**Status (2026-12-04): tahap 1 dipesan.** Pemilik menyetujui produksi potret `netral`. Potret itu
ditinjau di ukuran desktop (96 px) dan HP (64 px) sebelum enam ekspresi lain dibuat. Potret
Febri tetap placeholder.

1. **Tahap 1:** potret `netral` saja, outfit pink (`original`).
2. **Tahap 2:** enam ekspresi lain, **hanya setelah pemilik menyetujui tahap 1.** Bingkai,
   kepala, rambut, dan bahu dikunci dari `netral` yang disetujui.

Paket ini tidak menunggu F1 R3. Kepala, rambut, jepit, dan wajah Zila sudah tetap: idle F1 sama
dengan idle game sekarang. Yang belum disetujui di F1 hanyalah gerak jalan.

## 1. Untuk apa potret ini

Kotak dialog di bawah layar (`kamar/zdialog.js`) sekarang punya slot potret di kiri:

```
┌──────────┬─[ ZILA ]──────────────────────────────┐
│          │ Hehe, lucu yaa. Oyen tidur lagi.      │
│  potret  │                                       │
│          │                              ketuk ▸  │
└──────────┴───────────────────────────────────────┘
```

- **Ukuran tampil:** bingkai 96 px di desktop, 64 px di HP. Untuk bark (ucapan singkat):
  56 / 44 px.
- **Pemakaian lain:** crest sheet 52 px, HUD, dan kartu momen 96 px (Art Bible §13). Semua
  memakai file yang sama.
- **Ganti ekspresi** antarbaris memakai cross-fade 180 ms di bingkai yang sama. Kalau kepala,
  rambut, atau bahu bergeser antarekspresi, perpindahannya akan terlihat melompat. Karena itu
  aturan §3 ketat.
- **Sekarang** slot itu diisi crest monogram "Z" dengan label ekspresi. Crest adalah
  placeholder sementara, ditandai `data-temp` di DOM.
- Pratinjau: `tools/p1/dialog-preview.html`. Pakai `?potret=<folder>/` untuk melihat kiriman
  di kotak dialog yang sebenarnya.

## 2. Spesifikasi gambar

| | Master | Runtime |
|---|---|---|
| File | `{expr}.png` | `{expr}-192.webp` |
| Ukuran | **512×512 RGBA** | **192×192**, WebP dengan alpha |
| Latar | transparan | transparan |
| Isi | bust | master diperkecil (Lanczos), **tanpa crop atau geser** |
| Kualitas | — | q ≥ 90, ±20–40 KB per file |

**Komposisi** (Art Bible §13):

- Bust 3/4, menghadap sedikit ke kanan layar. Kepala, rambut, bahu, dan dada atas terlihat.
- Bahu **terpotong oleh tepi bawah kanvas**, jadi bust tidak melayang.
- Atas, kiri, dan kanan **tidak terpotong**: sisakan ≥ 3 px kosong.
- **Garis mata di 42% tinggi** (y ≈ 215). Puncak kepala sampai dagu = 58% tinggi. Dagu di
  ±66% (y ≈ 338). Puncak kepala di 3–12% dari atas.
- Kepala sedikit di kanan tengah. Rambut panjang boleh turun ke bahu, tapi tetap di dalam
  kanvas.

**Identitas** = Zila F1. Jangan membuat desain baru.

- **Rujukan:**
  - master turnaround F1 di PR #72 `art/submissions/bedroom-v2-f1/`;
  - idle game sekarang `assets/karakter/zila/v2-temp/original.webp` (kolom idle0);
  - `assets/kamar/lemari-aktivitas-original-down.webp`.
- **Sama persis dengan sprite:**
  - rambut cokelat gelap `#4a2a2a`/`#5a3a3a`/`#6a3a3a`;
  - kulit `#f8c8a8`/`#f8b8a8`; blush `#f89888`;
  - jepit bunga pink `#f8a8b8`;
  - poni dan helai samping;
  - garis luar `#1c0b0b`.
- **Outfit:** pink `original`, atasan piyama pink dengan kerah seperti sprite. Hanya bahu dan
  dada atas yang terlihat.
- **Gaya:** piksel HD lukis yang sama dengan latar kamar. Kluster sekitar 2× lebih halus
  daripada sprite. Bukan ilustrasi realistis, bukan chibi baru.
- **Cahaya:** lampu kamar hangat dari kiri atas, bayangan ke plum `#5a2c4a`. Tanpa rim light
  biru.

**Dilarang** sebagai potret final:

- emoji, monogram, atau huruf;
- crop dari sprite jalan atau idle;
- siluet atau bayangan datar;
- teks di gambar;
- latar tidak transparan.

## 3. Ekspresi (Art Bible §8)

| Ekspresi | Mata | Alis | Mulut | Blush / lain |
|---|---|---|---|---|
| `netral` | terbuka normal | datar | garis kecil | tipis |
| `senang` | ^ ^ melengkung, atau terbuka dengan highlight besar | naik | senyum terbuka kecil | normal |
| `malu` | sedikit menunduk, melirik ke samping | naik di tengah | bergelombang | **tebal** + 3 garis kecil |
| `fokus` | sedikit menyipit | turun di dalam | lurus | tipis |
| `capek` | setengah tertutup | turun di luar | sedikit terbuka | tanpa blush, bayangan bawah mata 1 tingkat |
| `sedih` | terbuka, iris turun | naik di dalam | melengkung turun | tipis |
| `kaget` | lebar, iris mengecil | naik tinggi | bulat kecil | tanpa blush |

**Aturan kunci antarekspresi:**

1. **Satu desain, tujuh wajah.** Kerjakan `netral` dulu. Enam lainnya dibuat dari salinan
   `netral`, dan yang dilukis ulang hanya area wajah.
2. **Di atas dagu dan di luar kotak wajah, isinya identik dengan `netral`:** rambut, poni,
   jepit, telinga, dan garis kepala. Validator mengizinkan selisih alpha ≤ 0,2% dan warna
   Δ ≤ 3.
3. **Posisi mata sama.** Hanya bentuk kelopak, iris, dan highlight yang berubah.
4. **Pose halus hanya di bawah dagu.** Contoh: bahu sedikit naik untuk `kaget`, sedikit turun
   untuk `capek`/`sedih`. Silhouette keseluruhan IoU ≥ 0,97 terhadap `netral`. Kepala tidak
   miring atau bergeser. Kalau sebuah ekspresi butuh kepala miring, tanyakan dulu.
5. **Tanpa tangan di depan wajah.** Untuk `malu`, pakai blush dan lirikan, bukan tangan di
   pipi.
6. **Kedip tidak termasuk paket ini.** Kedip dikerjakan nanti sebagai lapisan mata
   (Art Bible §8).

## 4. Penyerahan dan pemeriksaan

```text
art/submissions/p1-portrait/zila/
  portrait.json        { "who":"zila", "outfit":"original", "eyeLine":215, "chin":338,
                         "face":[x,y,w,h], "exprs":["netral"], "approved":false }
  netral.png           512×512 RGBA master
  netral-192.webp      runtime
  contact.png          lembar kontak: semua ekspresi berdampingan pada latar krem + gelap
  NOTES.md             catatan singkat dan apa yang belum yakin
```

- **`face`:** kotak wajah di master, tempat ekspresi boleh berbeda. Isinya mata, alis,
  mulut, dan pipi. Jangan masukkan rambut atau poni.
- **Pemeriksaan otomatis:**
  `python3 tools/p1/check_portrait.py art/submissions/p1-portrait/zila`
  - Validator mengecek:
    - ukuran, alpha, dan tepi tidak terpotong;
    - bust menyentuh bawah;
    - garis mata, dagu, dan puncak kepala;
    - warna lukis dan kulit di kotak wajah (bukan crest atau siluet);
    - ekspor 192 sama dengan master diperkecil (PSNR ≥ 30 dB);
    - konsistensi dengan `netral` (siluet, rambut di atas dagu, puncak kepala).
  - **Lolos validator tidak berarti art disetujui.**
- **Pemeriksaan di game:** buka
  `tools/p1/dialog-preview.html?potret=../../art/submissions/p1-portrait/zila/`. Lalu jalankan
  percakapan 9 baris, yang memakai ketujuh ekspresi plus Febri.
- **Persetujuan:**
  - Pemilik melihat potret di kotak dialog pada ukuran 96 px dan 64 px.
  - Kalau setuju, Claude menyalin file ke `assets/karakter/zila/portrait/` lalu mendaftarkannya
    di `ZUI.PORTRAITS`.
  - Tidak ada kode UI lain yang perlu diubah.
  - `approved` hanya diubah oleh pemilik.
- **Kalau tidak cocok:** Claude meminta revisi. Claude tidak menambal dengan skala, crop, atau
  offset.

## 5. Yang tidak termasuk

- **Febri:** kotak dialog sudah memakai ulang data dan layout untuk Febri dan NPC lain, tetapi
  wajah Febri belum ditentukan. Tetap crest "F" sampai pemilik memberi rujukan. Jangan
  menggambar Febri.
- **Outfit lain:** potret memakai outfit pink saja. Kalau nanti perlu per outfit, hanya
  lapisan bahu yang ditukar, setelah F3.
- **Kedip dan animasi mulut:** paket terpisah.
