# Kontrak Produksi Karakter untuk Codex — Batch 1

> **Status:** draf kontrak. Batch 1 hanya boleh dimulai setelah pemilik menyetujui
> `docs/CHARACTER_ART_BIBLE.md` v2. **Tidak ada produksi massal.** Hasil batch 1 tidak
> otomatis dipakai game; pemilik yang memutuskan.
>
> Kalau kontrak ini dan Art Bible berbeda, **Art Bible yang berlaku**. Laporkan
> perbedaannya, jangan menebak.

## 0. Isi batch 1 (hanya ini)

| # | Hasil | Jumlah file |
|---|---|---|
| B1-1 | **Turnaround netral Zila**, 4 arah (`down`, `left`, `right`, `up`), outfit dasar pink, ekspresi `netral` | 4 master + 4 runtime |
| B1-2 | **Satu siklus jalan Zila arah bawah**, 4 frame, outfit sama | 4 master + 4 runtime |
| B1-3 | **Sheet proporsi Zila–Febri**: dua figur berdampingan pada kanvas yang sama. Febri **hanya sebagai acuan ukuran** (siluet/mannequin berwarna datar boleh), **bukan art final Febri**. Dua varian: A (kepala sama) dan B (Febri 2,4 kepala), lihat Bible §4 | 2 PNG |

**Di luar batch 1** (jangan dibuat):

- ekspresi lain;
- arah jalan lain;
- outfit lain;
- portrait;
- Febri final;
- NPC;
- ilustrasi foto;
- latar.

## 1. Sumber referensi

**Pakai:**

| Sumber | Untuk apa |
|---|---|
| `docs/CHARACTER_ART_BIBLE.md` v2 | semua angka; wajib dibaca utuh |
| `docs/character-spec/overlay-zila-896x1088.png` | layer panduan paling atas saat melukis master |
| `docs/character-spec/overlay-zila-224x272.png` | cek hasil runtime |
| `docs/character-spec/proporsi-zila-febri.png` | landmark kedua karakter |
| `assets/kamar/latar-kamar-bersih.webp` | gaya: kluster piksel, garis, cahaya hangat |
| `docs/og-room/ui/grid-kamar.webp` | ukuran kluster piksel kamar |
| `docs/og-room/ui/karakter-lineup.webp` | identitas Zila sekarang: rambut, jepit, mata, palet |
| sprite pink sekarang `assets/bersama/zila-klasik-{down,left,right,up}-{1..4}.png` dan `assets/kamar/lemari-aktivitas-*-down.webp` | warna & identitas, **bukan** proporsi (proporsi lama 2,1 kepala) |

**Jangan dipakai:**

- kandidat duduk dari #56;
- aset reboot/3D;
- foto orang sungguhan;
- arsip chat pribadi;
- gaya anime/ilustrasi lain.

## 2. Ukuran & resolusi

| Hal | Nilai |
|---|---|
| Master | **896 × 1088 px**, RGBA, dilukis di sini |
| Runtime | **224 × 272 px**, diturunkan dari master **tepat ¼ dengan nearest-neighbor** (bukan bilinear) |
| Pivot | runtime **(112, 264)** / master **(448, 1056)**: tengah antara kedua telapak, di garis lantai |
| Tinggi Zila | runtime **246 px** (puncak rambut y = 18, telapak y = 264); master 984 px (y 72 → 1056) |
| Tinggi Febri (sheet B1-3) | runtime **256 px** (y 8 → 264) |
| Margin | ≥ 4 px runtime (16 px master) kosong di semua sisi |
| Garis luar | 8 px master = 2 px runtime, warna `#1c0b0b` |
| Kluster | 8–12 px master (2–3 px runtime) |

## 3. Konsistensi wajah

1. Wajah depan dilukis **sekali** (B1-1 `down`). Frame jalan B1-2 **menyalin kepala ini
   piksel demi piksel**, hanya digeser sesuai bob (§6). Kepala tidak boleh dilukis ulang
   per frame.
2. Mata:
   - tengah iris di **y 105** runtime (420 master);
   - dua highlight putih: besar kiri-atas, kecil kanan-bawah;
   - bulu mata atas tebal;
   - jarak antar-mata sama di semua frame depan.
3. Jepit bunga: dua, pink `#f8a8b8`, di kiri dan kanan atas kepala, pusat ±y 50. Jumlah
   kelopak sama di keempat arah.
4. Poni rata sedikit menyamping, dua helai samping di depan bahu, satu ahoge. Sama di semua
   arah (sesuai sudut pandang).
5. Arah `right` **digambar sendiri**, tidak dicerminkan dari `left`.
6. Warna rambut/kulit/blush/garis dari Bible §6. Jangan menambah warna di luar palet tanpa
   menulis alasannya di laporan.

## 4. Proporsi

Landmark runtime (y dari atas kanvas). Semua arah dan semua frame:

| Landmark | Zila | Febri (B1-3) | Toleransi |
|---|---|---|---|
| Puncak rambut | 18 | 8 | ±3 |
| Garis mata | 105 | 96 | ±2 |
| Dagu | 121 | 111 | ±2 |
| Bahu | 130 | 121 | ±3 |
| Pinggang | 164 | 159 | ±4 |
| Lutut | 211 | 208 | ±4 |
| Telapak | 264 | 264 | ±1 |
| Ujung rambut belakang (Zila) | ±172 | — | ±6 |
| Lebar bahu | ±56 | ±68 | ±6 (provisional) |

- **Varian B1-3 A:** kepala Febri = kepala Zila (102,5 px), Febri 2,5 kepala.
- **Varian B1-3 B:** Febri 2,4 kepala (kepala ±106,7 px, dagu ±115, mata ±99), telapak tetap
  264, puncak tetap 8.

## 5. Lapisan & urutan

Batch 1 dikirim sebagai **gambar gabungan** (satu PNG per frame) **dan** sebagai lapisan
terpisah untuk B1-1 `down` dan seluruh B1-2:

| Lapisan | Isi | Batas |
|---|---|---|
| `hairback` | rambut di belakang badan | — |
| `body` | leher sampai kaki + baju | leher mulai y 117 (dagu − 4) |
| `head` | kepala, wajah, poni, jepit, helai samping depan | kepala/kulit berakhir di y 127 (dagu + 6), di dalam kerah; **hanya helai rambut depan** boleh turun lebih jauh, maksimal y 164 (pinggang) |

- Urutan gambar `down`: `hairback` → `body` → `head`.
- Gabungan ketiga lapisan harus **identik piksel** dengan file gabungan.

## 6. Frame yang dibutuhkan

| File | Isi |
|---|---|
| `turnaround-down` | berdiri, berat sedikit ke satu kaki, tangan rileks |
| `turnaround-left` / `-right` | profil 3/4 |
| `turnaround-up` | belakang, rambut menutupi punggung sampai y ±172 |
| `walk-down-0` | kontak: kaki kiri (kanan-gambar) depan |
| `walk-down-1` | lewat: kaki rapat, **kepala −3 px** |
| `walk-down-2` | kontak: kaki kanan depan |
| `walk-down-3` | lewat, **identik dengan frame 1** (boleh beda bayangan lengan) |

- Diputar 8 fps.
- Langkah maksimum ±22 px dari x 112.
- Tidak ada perubahan tinggi bbox selain bob.

## 7. Ekspor transparan

- PNG-32 RGBA, **tanpa matte/latar**.
- Tepi alpha keras: 0 atau ≥ 230. Blush boleh semi-transparan.
- Tidak ada piksel lain di kanvas: tidak ada sisa sheet, label, grid, atau tanda tangan.
- Tidak ada teks di gambar.
- Profil warna sRGB. Metadata dibersihkan.
- Runtime dibuat dari master dengan nearest-neighbor ¼. Jangan dilukis ulang di ukuran
  kecil.

## 8. Cara validasi ukuran & pivot

```bash
python3 tools/cek-karakter.py art-batch-1/zila --char zila
python3 tools/cek-karakter.py art-batch-1/zila/master --char zila
```

- Semua file **harus PASS**. Lapisan di folder `head/`, `body/`, `hairback/` dicek
  otomatis dengan aturan lapisannya.
- Lalu tumpuk `overlay-zila-224x272.png` di atas tiap frame runtime. Mata, dagu, bahu,
  pinggang, lutut, dan telapak harus kena garis dalam toleransi §4.
- Sheet B1-3 bukan frame runtime; cukup cek manual dengan overlay kedua karakter.

## 9. Struktur folder contoh

```text
art-batch-1/
  zila/
    master/turnaround-{down,left,right,up}.png   896×1088
    master/walk-down-{0..3}.png                  896×1088
    turnaround-{down,left,right,up}.png          224×272
    walk-down-{0..3}.png                         224×272
    head/down-netral.png                         224×272
    body/base/down-idle-0.png                    224×272
    body/base/down-walk-{0..3}.png               224×272
    hairback/down-{0..3}.png                     224×272
  proporsi/
    proporsi-A-kepala-sama.png                   448×272 (dua kanvas berdampingan)
    proporsi-B-febri-2_4.png                     448×272
  bukti/   (lihat §11)
  LAPORAN.md
```

Folder ini dikirim sebagai PR/branch terpisah. Tidak menimpa `assets/`.

## 10. Kriteria PASS / FAIL

**PASS** kalau **semua** terpenuhi:

1. `tools/cek-karakter.py` PASS untuk semua file runtime dan master.
2. Landmark §4 dalam toleransi (dicek overlay; dicatat di LAPORAN.md dengan angka terukur).
3. Kepala di `walk-down-0..3` identik piksel dengan `turnaround-down` (selain offset bob).
4. Gabungan lapisan = file gabungan (selisih 0 piksel).
5. Palet: rambut, kulit, garis, dan jepit dalam ΔE ≤ 6 dari Bible §6.
6. Kanan bukan cermin kiri (jepit dan poni sesuai sisi).
7. Review pemilik: "ini Zila", cocok dengan kamar pada ukuran nyata, jalan tidak berdenyut.

**FAIL otomatis** kalau satu saja terjadi:

- kanvas atau pivot salah;
- karakter terpotong;
- tinggi di luar toleransi;
- ada sisa sheet;
- tepi kabur/anti-alias lebar;
- wajah berbeda antar-frame;
- outfit/ekspresi di luar batch 1;
- dibuat dengan menskalakan sprite lama;
- Febri dibuat dengan skala seragam dari Zila.

## 11. Screenshot pembanding wajib (di `bukti/`)

| File | Isi |
|---|---|
| `overlay-{down,left,right,up}.png` | tiap turnaround runtime dengan overlay, diperbesar 3× nearest |
| `walk-strip.png` | 4 frame jalan berdampingan + overlay |
| `walk.gif` | jalan 8 fps, latar kamar, ukuran 1× dan 3× |
| `lineup-lama-baru.png` | sprite pink lama vs Zila baru, sama tinggi tampil |
| `kamar-1280x720.png`, `kamar-390x844.png`, `kamar-800x360.png` | Zila baru di kamar pada ukuran tampil nyata (boleh tempel manual di atas screenshot game) |
| `dekat-meja.png` | Zila baru di samping meja/lemari kamar, 3× crop: cek kluster & cahaya |
| `proporsi-A.png`, `proporsi-B.png` | sheet B1-3 dengan overlay kedua karakter |
| `cek-karakter.txt` | output lengkap validator |

## 12. LAPORAN.md

Wajib berisi:

- daftar file;
- output validator;
- tabel landmark terukur (angka nyata, bukan target);
- warna yang dipakai;
- apa yang **tidak** sesuai Bible dan alasannya;
- pertanyaan untuk pemilik.

Jangan menulis "lolos" untuk hal yang tidak diuji.
