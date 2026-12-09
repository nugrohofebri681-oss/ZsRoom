# CODEX ART BRIEF — KONSEP LUKIS INTERIOR MIXUE A2 (satu gambar)

Untuk: **Codex**. Dari: Claude (layout & integrasi).

Status: **DIKIRIM ke Codex** (P1.1c). Pemilik **menyetujui layout A2** (baseline `dc4f8f0`) dan
mengizinkan produksi **satu konsep lukis berkualitas tinggi untuk ditinjau**. **Jangan memotong layer** dan jangan mengintegrasikan apa pun sebelum
pemilik menyetujui konsep ini.

## 1. Referensi wajib

| File | Fungsinya |
|---|---|
| `assets/kamar/latar-kamar.webp` | **acuan gaya** (Bedroom V2). Mixue harus terasa satu game dengan kamar ini |
| `docs/lhokseumawe/p1_1/kandidat-A2.jpg` | blockout A2 di skala game: posisi dan ukuran semua benda |
| `docs/lhokseumawe/p1_1/kandidat-A2-navigasi.jpg` | lantai jalan, benda solid, titik interaksi, alur pesan → ambil → duduk |
| `docs/lhokseumawe/p1_1/rancangan-oklusi-A2.jpg` | benda yang nanti dipotong sebagai layer oklusi (lukis dengan tepi yang jelas) |
| `docs/lhokseumawe/p1_1/layout-kandidat.json` → `A2` | koordinat persis (dunia 1536×1024 = piksel 1:1) |
| `docs/lhokseumawe/P1_1B_MIXUE_A2.md` | alasan tiap posisi |

## 2. Aturan

| Hal | Aturan |
|---|---|
| Gaya | Sama dengan Bedroom V2: HD 2D lukis / HD pixel-art, **top-down oblique** (sudut pandang kamar), garis coklat-plum, cahaya lembut, bayangan lembut di bawah furnitur, furnitur punya volume dan kedalaman. **Bukan** bentuk kotak/blockout sebagai hasil akhir |
| Warna | Hangat. Merah-pink Mixue sebagai aksen (konter, papan, kursi), **tidak membanjiri** ruangan. Lantai dan dinding netral hangat |
| Ukuran | **1536×1024 px**, opak, WebP atau PNG. Satu piksel = satu unit dunia |
| Komposisi | Ikuti blockout A2. Posisi boleh digeser **≤ 12 px** untuk kerapian. Pergeseran lebih besar **jangan diterapkan diam-diam**: lukis sesuai A2 dan tulis sebagai *usulan* di `usulan` manifest dan di `CATATAN.md`. **Jangan** memindahkan kasir, meja ambil, tali antre, meja, kursi, atau pintu karena jalurnya sudah divalidasi |
| Skala | Zila 95 px tinggi (sprite D). Konter 56, meja 36, kursi 26, tanaman 80 (tinggi tampak). Jangan membesarkan furnitur |
| Kursi | **Hanya di depan dan belakang meja** (tidak ada kursi samping). Sandaran kursi depan cukup tinggi untuk menutupi pinggul orang duduk |
| Lantai jalan | Area hijau di peta navigasi harus terbaca sebagai lantai kosong: tidak ada karpet bertekstur ramai, kabel, atau benda kecil yang terlihat seperti rintangan |
| Orang | **Lukis tanpa orang.** Zila, Kak Dani, staf, Kak Rara, Bang Fadil, dan pasangan adalah objek terpisah di game. Kursi NPC dibiarkan kosong |
| Snow King | Patung maskot generik bertema raja salju (mahkota, tongkat es krim). Jangan meniru logo resmi persis |
| Teks | "MIXUE" di papan dan "AMBIL PESANAN" boleh. Tidak ada teks UI, harga asli, atau QR |
| Merek | Nuansa toko es krim bertema Mixue, untuk game pribadi. Jangan menyalin logo/maskot resmi piksel demi piksel. Pemilik meninjau branding sebelum rilis publik |
| Konter & papan | Kasir dan meja ambil harus terbaca sebagai **dua titik berbeda**. Papan menu **tidak padat** dan **tidak tertutup** mesin/freezer: mesin di depan dinding kosong atau di bawah papan, bukan menumpuk di depannya |
| Lajur antre | Lajur antara tali (x 612) dan etalase (x 730) bebas dekorasi: tidak ada pot, standee, atau tanda lantai yang terlihat seperti rintangan |
| Tepi benda | Benda di `rancangan-oklusi-A2.jpg` dilukis dengan **tepi bawah dan siluet yang jelas** terhadap lantai (bayangan lembut boleh), supaya nanti bisa dipotong rapi menjadi 25 layer |
| Privasi | Tanpa wajah orang sungguhan, nama, atau lokasi yang bisa dikenali di poster/jendela |

## 3. Daftar benda (dari `A2`)

Dinding belakang (y 30–330): jendela kiri (x 178–350), papan MIXUE (x 450–680, atas), tiga
papan menu (x 400–740), papan AMBIL PESANAN (x 765–975), pintu staf (x 1060–1150, tidak bisa
dimasuki), jendela kanan (x 1180–1362).

| Benda | x, y, lebar, kedalaman, tinggi tampak | Catatan |
|---|---|---|
| Konter kasir | 430, 322, 290, 64, 56 | merah Mixue, tulisan kecil "ORDER HERE" boleh |
| Mesin es krim | 450, 268, 110, 36, 112 | di belakang konter |
| Freezer kaca | 590, 272, 130, 36, 88 | di belakang konter |
| Etalase topping | 730, 334, 40, 52, 70 | pemisah dua konter |
| Meja ambil | 780, 340, 180, 60, 54 | kayu + putih, **beda warna dari kasir** supaya terbaca sebagai tempat lain |
| Rak gelas | 795, 290, 150, 30, 96 | di belakang meja ambil |
| Tempat sampah | 976, 360, 30, 30, 40 | |
| Tali antre | 612, 452, 8, 176, 46 | tiang + tali, satu sisi |
| Meja T1 / T2 / T3 / T4 | (205,515,118×66) (330,735,110×64) (905,560,124×68) (1095,750,110×64), tinggi 36 | tiap meja satu kursi belakang + satu kursi depan |
| Snow King | 1290, 585, 60, 50, 100 | |
| Tanaman | (170,372) (1316,850) (172,846) (1200,400), 50×40, tinggi 80 | |
| Pintu masuk | x 690–846, y 880–920 | keset/ambang di tengah bawah |

## 4. Kiriman

```text
art/submissions/mixue-hd/konsep-A2.webp        (1536×1024, satu lukisan utuh)
art/submissions/mixue-hd/konsep-A2-manifest.json
art/submissions/mixue-hd/CATATAN.md            (catatan produksi: referensi yang dipakai, pergeseran, usulan, masalah visual yang diketahui)
art/submissions/mixue-hd/blockout-vs-konsep.png (opsional: blockout A2 dan lukisan berdampingan)
```

Kirim lewat branch `codex/art/mixue-a2-konsep` dan **Draft PR**. Tanpa perubahan kode, tanpa menyentuh
`assets/`, `kota/`, `index.html`, `main`, atau atlas Zila. Berhenti setelah satu konsep.

```json
{ "id": "mixue-konsep-A2", "src": "art/submissions/mixue-hd/konsep-A2.webp",
  "size": [1536, 1024], "layout": "A2", "people": false,
  "pergeseran": [ { "benda": "tanaman (1200,400)", "dx": 6, "dy": 0 } ],
  "usulan": [ "pergeseran > 12 px atau perubahan lain, hanya sebagai usulan" ],
  "source": "codex", "approved": false }
```

`approved` hanya diubah oleh pemilik.

## 5. Yang Claude lakukan setelah kiriman

1. `node tools/lokasi/preview-mixue.cjs --bg art/submissions/mixue-hd/konsep-A2.webp` untuk
   screenshot desktop/portrait/landscape dengan Zila asli, tes jalur dan kamera.
2. Perbandingan blockout ↔ lukisan dan catatan pergeseran furnitur.
3. Diserahkan ke pemilik. **Tidak** dipotong, tidak dipasang ke `kota/mixue.js`, sebelum disetujui.
