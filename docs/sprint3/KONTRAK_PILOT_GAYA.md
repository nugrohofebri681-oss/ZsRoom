# Sprint 3 — Kontrak pilot gaya (World Visual Harmonization)

**Tujuan:** membuktikan gaya Bedroom V2 di dunia regional dengan tiga sampel. Setiap sampel cukup **satu sektor native** (1536×1024 u). Peta penuh **tidak** dilukis ulang sebelum owner menyetujui gayanya.

**Basis:** `3cfdf06` (penutupan Sprint 2).

**Dokumen acuan:**
- standar: `docs/sprint3/STANDAR_VISUAL.md`;
- audit: `docs/sprint3/AUDIT_GAYA.md`.

**Status:** semua `approved:false`. Draft PR ke `claude/p1_4-adegan-oyen`. Tidak ada merge ke main.

## 1. Tiga pilot

| Zona | Sektor | Rect dunia (x, y, w, h) | Yang harus dibuktikan | Oklusi di sektor (base beku) |
|---|---|---|---|---|
| `bali-kuta` | `c1r2.png` | 732, 976, 1536, 1024 | **Bangunan, paving dan furnitur:** kafe pantai dengan meja-kursi, toko papan selancar, sebagian warung, deret lentera batu, paving promenade dan parkir dengan garis marka | kafe-pantai 1367, toko-papan-selancar 1365, warung 1368 |
| `bali-ubud` | `c1r1.png` | 1264, 488, 1536, 1024 | **Pepohonan, sawah, air dan batu:** teras sawah bawah, tembok batu berlumut, saluran air dengan pintu air (puzzle subak), jembatan kayu, pohon kelapa, pohon kecil, plaza tanah dengan kafe dan meja | kafe 1230, lapak-seni-3 1210, pintu-air-3 810, pohon-2 1590, pohon-3 1090 |
| `bromo-kawah` | `c1r2.png` | 864, 1376, 1536, 1024 | **Tekstur tanah, tangga dan cahaya luar ruangan:** kaki tangga beton dengan pegangan, plaza paving kecil, pasir vulkanik dan jalur setapak, batu besar, warung tenda, tiang tambatan, cahaya fajar dingin-hangat | warung-tenda 2029 |

Sektor dipilih supaya Zila banyak berjalan di dalamnya dan supaya setiap sampel memuat jenis material yang berbeda. Ketiganya mewakili tiga keluarga zona: pantai/kota Bali, alam basah Bali, dan vulkanik Bromo.

## 2. Paket per pilot (`docs/sprint3/pilot/<zona>/`)

| File | Isi |
|---|---|
| `../referensi-kamar-1u1px.jpg` | Frame gameplay kamar pada 1 u = 1 px (acuan gaya utama). |
| `banding-detail.png` | Kamar vs sektor lama, 2× nearest: Zila di lantai, dan kasur/lampu vs objek sektor. |
| `area-sampel.jpg` | Seluruh peta dengan sektor pilot ditandai. |
| `overlay-geometri.jpg` | Sektor pada ukuran native dengan geometri **beku**: walk, prop solid/tembus, solid, POI, exit/entry, rute NPC, keramaian. |
| `oklusi-sektor.jpg` | Oklusi yang menyentuh sektor, diwarnai, dengan garis base dan id. |
| `komposit-zila.jpg` | Frame gameplay asli 1 u = 1 px: Zila dan NPC di sektor ini (kamera = sektor). |
| `kontrak-pilot.json` | Rect, keluaran wajib, sidik geometri, daftar oklusi, walk di sektor, indikator gaya sektor lama vs kamar. |
| master lama | `art/dunia/<zona>/sektor/<file>`: versi Sprint 2, **tidak disalin dan tidak ditimpa**. |

## 3. Keluaran wajib dari Codex

Branch `codex/art/s3-pilot-<zona>` → Draft PR ke `claude/p1_4-adegan-oyen`, berisi hanya:

```
art/dunia/<zona>/pilot-s3/sektor/<file>     PNG RGB 1536×1024, dilukis native dalam gaya kamar
art/dunia/<zona>/pilot-s3/oklusi/<id>.png   (opsional) mask yang dipotong ulang untuk siluet baru: kanvas penuh, base sama
art/dunia/<zona>/pilot-s3/README.md         palet, apa yang disederhanakan, catatan cahaya, sumber
art/dunia/<zona>/pilot-s3/SHA256SUMS
```

- Jangan menyentuh `latar.png`, `sektor/`, `oklusi/` atau `seni.json` Sprint 2.
- Jangan menyentuh `assets/`, `dunia/data/` atau kode.
- Bila `oklusi/` tidak dikirim, Claude membangun ulang oklusi dari piksel baru dengan mask Sprint 2 (`tools/dunia/oklusi_ulang.py`).
- Sambungan dengan sektor tetangga yang masih bergaya lama **wajar untuk pilot**. Tepinya tidak perlu disamarkan.

## 4. Aturan pilot

1. **Geometri beku.** Setiap pintu, tepi bangunan, anak tangga, tepi air, pagar, meja dan batu solid tetap di posisi dan tapak `overlay-geometri.jpg`. Kaki objek tetap di garis base pada `oklusi-sektor.jpg`.
2. **Gaya kamar** (STANDAR §3):
   - kontur hangat 1–2 px;
   - bentuk disederhanakan;
   - cel shading 2–3 nada;
   - lantai walk yang tenang (indikator `teksturLantai` ≤ ~20; kamar 11–16, sektor lama 19–34);
   - palet terbatas.
3. **Identitas lokal tetap:**
   - **Kuta:** arsitektur Bali beratap alang-alang dan genteng, papan selancar berwarna, senja mauve-merah hangat (keputusan pemilik setelah pilot 1; sebelumnya senja oranye).
   - **Ubud:** padi hijau, batu berlumut, pintu air kayu yang dipakai puzzle subak (posisi dan bentuk pintu harus tetap terbaca), kamboja.
   - **Kawah:** tangga beton berpegangan, pasir abu-ungu, warung tenda Tengger, fajar.
   - **Tidak dipaksa pink.**
4. **Native.** Tidak boleh upscale, downscale-lalu-upscale, filter pixelation, posterize otomatis, atau sekadar me-retouch master lama dengan filter. Harus dilukis ulang.
5. Tidak ada objek, POI atau jalur baru. Tidak ada ekspansi dunia.

## 5. Tinjauan (oleh Claude, sebelum owner)

```bash
python3 tools/dunia/tinjau_pilot.py <zona>
```

**Gerbang teknis** (harus lolos):
- ukuran;
- tanpa transparansi;
- native (energi setelah resample 2× ≤ 0,75);
- bukan blok pixelation (< 50% tetangga identik);
- oklusi sesuai `oklusi_ulang.py --cek`.

**Keluaran** di `docs/sprint3/tinjau/<zona>/`:
- `sebelum-sesudah.jpg`: frame gameplay yang sama sebelum dan sesudah;
- `banding-detail.png`: kamar | Sprint 2 | pilot, 2×;
- `a05-lanskap.png` dan `a05-potret.png`;
- `overlay-geometri-baru.jpg`;
- `hasil.json` dengan indikator gaya.

Pilot ditampilkan di game memakai `ZDunia.pasangSeni` dari salinan sementara `tmp-uji-pilot-<zona>/`. Aset repo tidak diubah. Lalu `node tools/dunia/beku-geometri.cjs --cek` harus tetap lolos.

**Review visual Claude** memakai daftar periksa STANDAR §3 dan Workflow Q §4: terbaca di A05, tanpa halo atau potongan kasar. Hasilnya: `revisi`, dengan komentar di PR berisi area dan alasannya, atau diteruskan ke owner.

**Keputusan owner:** gaya disetujui atau direvisi. Baru sesudah itu batch peta penuh dan harmonisasi NPC dibuka. `approved:true` hanya diubah owner.

## 6. Di luar lingkup

- Wave 5 dan zona baru.
- Perubahan geometri atau gameplay.
- Engine baru.
- Revisi Bedroom V2.
- Sprite Zila (63 file terkunci).
- Harmonisasi NPC massal.
- K2 dan D'Mentai (tetap di gerbangnya).

## 7. Revisi putaran 2 (keputusan pemilik: "revisi ketiganya dulu")

Dasar revisi: tinjauan di `docs/sprint3/TINJAUAN_PILOT.md` dan pratinjau di `docs/sprint3/pratinjau/`.

**Cara mengirim:**
- Commit baru di PR yang sama (#277 Kuta, #276 Ubud, #278 Kawah), menimpa `art/dunia/<zona>/pilot-s3/sektor/<file>` dan `SHA256SUMS`. Putaran 1 tetap ada di riwayat git.
- Kirim ulang `oklusi/<id>.png` hanya bila siluet berubah. Base dan tapak tetap.
- README menambah bagian "Putaran 2" berisi apa yang berubah, palet baru dengan titik sampel, dan hash sumber.
- Semua aturan §4 tetap berlaku: geometri beku, native, tanpa objek baru. Tetap Draft dan `approved:false`.

**Berlaku untuk ketiganya:** lapisan butiran halus pada permukaan luas, sesuai STANDAR §3.2. Bidang tetap tenang dalam bentuk, tetapi tidak polos.

### Kuta (#277): revisi kecil
- Paving:
  - tambahkan butiran halus ringan pada permukaan batu, seperti bintik karpet kamar;
  - variasikan ukuran batu, dengan beberapa batu kecil di antara heksagon besar, agar ritmenya tidak seperti stempel;
  - marka parkir tetap terbaca.
- Bangunan, furnitur, lampu dan tanaman **dipertahankan**. Ini bagian terbaik pilot.
- **Palet senja mauve-merah putaran 1 diterima pemilik.** Pertahankan palet itu. Jangan kembali ke oranye.

### Ubud (#276): revisi tanah dan bayangan
- Tanah:
  - dari oranye-salmon terang menjadi cokelat-terakota yang lebih kalem dan sedikit lebih gelap, sedikit condong mauve;
  - oranye cukup untuk aksen (genteng, lampu, cahaya);
  - beri butiran halus, karena saat ini 40% area jalan polos.
- Bayangan kanopi: lebih sedikit, lebih tipis dan bertepi lembut, dan hanya di dekat pohon yang terlihat di frame. Hapus pola puzzle besar yang berulang.
- Lempengan batu dan kerikil: kumpulkan di tepi jalur dan dekat bangunan, sehingga area jalan Zila lebih kosong. Target `teksturLantai` ≤ ~20.
- Padi: variasikan tinggi, kemiringan dan warna rumpun.
- **Dipertahankan:** tembok batu berlumut, air, jembatan, pintu air (puzzle subak, tetap jelas), kafe, dan mask `pohon-3` (sesuaikan bila siluet berubah).

### Kawah Bromo (#278): revisi tekstur, palet dan cahaya
- Pasir:
  - abu-arang hangat (sedikit cokelat), tidak ungu-lavender;
  - ungu cukup untuk bayangan dan latar jauh.
- Tekstur ilustratif halus:
  - butiran pasir vulkanik, riak angin yang tenang, jejak kaki dan kuda di setapak, kerikil kecil;
  - skala halus, bukan foto, dan jalur tetap terbaca;
  - saat ini 46% area jalan polos.
- Cahaya fajar dari satu arah: sisi terang hangat-persik pada tangga, tenda dan batu, dengan bayangan lembut di bawah tenda, batu, tiang dan anak tangga.
- **Dipertahankan:** bentuk dan posisi tangga, pegangan, tenda, batu besar dan tiang tambatan, serta keterbacaan Zila.

### Tinjauan putaran 2
- Claude menjalankan ulang `tinjau_pilot.py`. Hasilnya kini mencakup `mikrotekstur` (median dan porsi polos).
- Pemeriksaan geometri dan oklusi tetap sama.
- Halaman pratinjau diperbarui dengan putaran 2 untuk dinilai pemilik.
