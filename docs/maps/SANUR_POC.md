# Prototipe Sanur (kamera dunia + art baru)

Status: **prototipe untuk direview**. Halaman ini terpisah dan tidak dipakai game.
`bali.html`, `assets/bali/`, `index.html`, dan save pemain tidak diubah.

- Halaman: `sanur-poc.html`
- Art: `assets/bali-sanur-poc/`
- Pembuat art: `tools/sanur/paint_sanur.py`
- Gambar review: `tools/sanur/review_sanur.py` → `docs/art-direction/sanur-poc/`
- Tes: `node tests/sanur-poc.cjs` (`SHOTS=dir` untuk screenshot)

Ubud dan Uluwatu **belum** dikerjakan. Titik rute ke sana hanya menampilkan pesan
"belum dipindah ke kamera baru".

## Mengikuti spec

| Spec (WORLD_MAP_ART_BIBLE / BALI_SANUR_SPEC) | Di prototipe |
|---|---|
| Papan 1536×1024, 1 unit = 1 px | ya, `ground.webp` 1536×1024 |
| Zila 95 u, Febri 99 u | ya, tanpa faktor skala per map |
| Proyeksi 3/4 top-down seperti kamar | pantai dilukis ulang dari atas; vista laut tetap lukisan lama |
| Vista ≤ ±40% tinggi | vista berakhir di y ≈ 390 (38%) |
| Pantai menyambung: buih → pasir basah → pasir kering | ya, tanpa grid tempelan |
| Warung (atap terlihat), lentera, canang, payung, bangku, perahu | ya |
| Occluder depan | semak kamboja kiri dan kanan bawah (`depan.webp`) |
| y-sort per kaki, collider kaki 24×10 | ya |
| ZUI bersama | `kamar/ui.js` + `kamar/ui.css` |
| Kamera HP | desktop *contain* 66,8 px · landscape 33,4 px · portrait *follow* 1,8× → 43,4 px |

## Lapisan art

1. `ground.webp`: langit, laut, dan kapal dari lukisan Sanur lama (dipotong per kolom),
   lalu air dangkal, buih, pasir, bayangan palem, dan dekorasi yang dilukis baru.
2. `obj-<id>.webp`: properti yang bisa dilewati di depan/belakang (warung, taman, 2 lampu
   batu, bangku, payung, jukung). Diurutkan bersama Zila dan Febri berdasarkan `foot`.
3. `depan.webp`: semak depan, selalu di atas karakter.
4. `manifest.json`: properti, poligon area jalan, collision, spawn, dan hotspot dalam
   koordinat dunia.

Art dibuat di papan 768×512, dikuantisasi ke 160 warna yang diambil dari Sanur lama,
lalu diperbesar 2× tanpa smoothing. Warung, taman, lampu, dan semak dipotong dari
lukisan lama lalu dipixel ulang agar gayanya tetap sama.

## Interaksi

| Hotspot | Isi |
|---|---|
| `kite` | layangan 3 langkah (Ulur → Tarik → Ulur), lalu kartu "CAP SANUR"; layangan terbang di atas laut |
| `warung` | pesan Zila dan Febri |
| `aside` | 4 baris cerita berdua → foto pose `bali-sanur-0` / `bali-sanur-1` (ID lama, tidak diganti) |
| `boat` | jukung |
| `ubud`, `uluwatu` | ditahan sampai Sanur direview |

## Save

- Progres prototipe hanya ditulis ke `zsroom-sanur-poc-v1`.
- `zilas-world-bali-v1`, `bali-foto-v2`, dan `zila-album-v1` hanya **dibaca** (tombol
  Info). Tes memastikan isinya tetap sama byte demi byte setelah bermain dan reload.

## Hasil tes (3 viewport, 20 cek per viewport, semua lolos)

1280×720, 800×360, 390×844:

- skala Zila dan Febri, kamera;
- collision laut dan warung;
- jalan ke layangan dengan pathfinder;
- aktivitas layangan dan cap;
- y-sort dengan lampu (lewat di belakang dan di depan);
- foto;
- rute ditahan;
- ketuk untuk jalan;
- ukuran tombol ≥ 44 px;
- Zila tetap terlihat di layar;
- reload;
- save asli tidak berubah;
- konsol bersih.

Screenshot: `docs/art-direction/sanur-poc/uji-*.webp`.

## Yang masih kurang (jujur)

- Art dibuat dengan kode dan potongan lukisan lama, bukan dilukis tangan oleh artist.
  Cukup untuk menilai kamera, skala, dan tata letak, tapi belum setara art final.
- Vista (laut, gunung, kapal) masih lukisan lama yang sudut pandangnya setinggi mata.
- Bagian tengah bawah pantai masih cukup kosong.
- Sprite Zila dan Febri masih sprite Bali lama yang diperkecil, belum karakter kanonik
  proporsi A.
- Di portrait 390×844 dunia hanya setinggi ±470 px, jadi ada ruang gelap di atas dan
  bawah (sesuai kontrak *follow* 1,8×). Bisa diisi HUD atau gradien saat review.

## Kalau disetujui

1. Ganti art dengan versi yang dilukis artist, memakai `penggaris.webp` dan `manifest.json`
   sebagai patokan.
2. Pindahkan logika ke `bali.html`, tetap memakai key save lama.
3. Baru setelah itu lanjut ke Ubud dan Uluwatu dengan pola yang sama.
