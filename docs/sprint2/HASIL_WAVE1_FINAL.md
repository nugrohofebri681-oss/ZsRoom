# Sprint 2 Wave 1: hasil integrasi kualitas final

Dasar: checkpoint `2c94ec1`. Paket koreksi terpasang: GWK #198 `6b5644a`, Malioboro #200 `87fad70`, Iboih #199 `d920e40`, Penanjakan #201 `a1f586b`. Codex tidak diminta melukis ulang apa pun. Semua aset tetap `approved:false`, Draft PR #115, tanpa merge ke main. Wave 2 belum dibuka.

## Ringkasan

| Target | Hasil |
|---|---|
| Map HD bisa dimainkan | 6/6: GWK, Malioboro, Beringharjo, Iboih, Penanjakan, Cemoro Lawang |
| NPC regional | 85: GWK 20, Malioboro 22, Beringharjo 12, Iboih 11, Penanjakan 10, Cemoro 10 |
| NPC Mixue | 11 |
| POI | GWK 15/15, Malioboro dan pasar dua arah, Iboih 7/7, Penanjakan semua. Dicapai lewat perjalanan normal (tombol panah, tanpa teleport) |
| NPC di atap, melayang, menembus bangunan, duduk tanpa kursi | 0 (audit dinamis selama perjalanan) |
| Placeholder di mode pemain | 0 |
| Zila lock | 63 berkas utuh; sprite asli tidak diubah |

## Ketajaman master

Metrik sama dengan review Bedroom V2 dan Mixue R2: seluruh master, rata-rata |a − LANCZOS(½→2×)| pada luminans, bukan metrik crop.

| Zona | Sebelum | Sesudah | Acuan |
|---|---|---|---|
| GWK | 0,71 | 5,73 | Bedroom 5,8 |
| Malioboro | 0,74 | 5,06 | Mixue 4,29 |
| Iboih | 1,4 | 6,3 | |
| Penanjakan | 1,69 | 2,92 (lantai 2,74, langit 1,29) | angka terendah; di kamera gameplay tetap terbaca tajam |

## Perbaikan per zona

- **GWK:** bordes 170 u dan semua tangga tersambung. Tiga `walkAdd` usulan ditolak setelah audit (satu menutup pot tanaman, dua sudah tercakup). Solid mengikuti lukisan dan kios timur punya oklusi per piksel. Titik foto Wisnu ada di sisi timur podium: camY 3, figur dan mahkota masuk layar, 72% bentang sayap.
- **Malioboro:** jejak dua bangku dipasang. Bangku depan pasar bisa diduduki dengan pose duduk Zila yang sudah ada; outfit tanpa pose duduk mendapat label "Istirahat" dan Zila tetap berdiri. Bangku samping hanya menjadi penghalang. Pintu pasar bekerja dua arah. Target interaksi dipilih dengan aturan `resolve()` asli.
- **Iboih:** atap kios dan homestay dibuat solid. NPC yang tadinya duduk tanpa kursi kini berdiri menghadap laut. Rute pejalan dipindah. Pejalan pantai timur memakai rupa lokal Sabang berhijab, bukan kembaran turis.
- **Penanjakan:** dua celah balustrade 146 u dibuka. Teras warung, bangku teras dan bangku dek bisa dicapai, dan NPC melintasi kedua celah. Varian subuh diverifikasi (geometri dan mask identik), disimpan, dan tidak diintegrasikan karena engine tidak diperluas.

## Performa Mixue (emulasi; perangkat fisik belum diuji)

Regresi sebelumnya, A05 potret DPR2: 25,9–36,9 fps sambil membawa nampan. Profil Chrome mengungkap tiga penyebab nyata. Semuanya diperbaiki tanpa mengurangi kualitas, jumlah NPC atau fitur:

1. **Resample lukisan latar setiap frame** di mode kamera potret (skala 1,265): `drawImage` dunia penuh dengan smoothing. Ablasi: tanpa lukisan 56–60 fps, dengan lukisan 27,5–38 fps. Perbaikan: lukisan di-cache sekali pada resolusi perangkat (`kota/zlok.js` `drawPainting`, sekitar 10 MB), lalu digambar 1:1 per frame. Transformasi kamera dibulatkan ke piksel perangkat utuh, sama seperti jalur lanskap. Ketajaman sama; selisih posisi kamera paling banyak 1 piksel perangkat.
2. **`innerHTML` deck konteks ditulis ulang setiap frame** di potret, memicu layout dan paint per frame. Sekarang hanya ditulis bila target atau kata kerjanya berubah.
3. **`save/clip/restore` per NPC** walau tidak ada potongan konter. Di profil A05 pasangan ini sekitar 60% sampel CPU. Sekarang hanya dipanggil bila ada potongan; pikselnya identik.

Hasil uji resmi `test-mixue-toko` (CPU ×4, SwiftShader; ambang tidak diubah: desktop ≥ 55, A05 ≥ 30, membawa ≤ 10% lebih lambat dari tangan kosong):

| Profil | Tangan kosong | Membawa 6 produk |
|---|---|---|
| Desktop | 60,1 | 60,1 |
| A05 potret DPR2 | 53,7–60,3 | 53,1–59,2 |
| A05 lanskap | 45,2–59,2 | 37,5–54,6 (regresi berurutan: 47,3) |

Metode uji ditingkatkan, ambang tidak diubah. Satu jendela 180 frame di GPU emulasi terbukti sangat bising: 10 putaran identik lanskap memberi 33–51 fps dengan tangan kosong (rata-rata 44,2) dan rata-rata 43,2 saat membawa. Karena itu uji kini mengambil median tiga pasangan berselang-seling (kosong, bawa, kosong, bawa, …). Satu putaran yang berjalan **paralel** dengan putaran kedua gagal di rasio lanskap (37,5 / 45,2); putaran berurutan lulus. Lihat bagian regresi.

**Memori:** salinan atlas NPC Mixue sekitar 36 MB dan cache latar sekitar 10 MB. Keduanya dilepas saat keluar map.

**Perangkat fisik:** belum diuji karena tidak ada A05 fisik di lingkungan ini. Semua angka di atas berasal dari emulasi Playwright/Chromium.

## K9 (test-k1, frame terlambat potret) diulang secara terkontrol

| Kondisi | `2c94ec1` lama | Sekarang |
|---|---|---|
| Terisolasi | 1 dari 2 gagal (terlambat 7/56) | 3/3 lulus (terlambat 0, 1, 5) |
| Beban CPU terkontrol (3 proses sibuk) | lulus (5/60) | lulus (2/72) |

Probe dan profil CPU menunjukkan frame terlambat muncul tepat setelah klik, ditambah tugas panjang berkala sekitar 50 ms. Sebanyak 85% sampel adalah kerja native: kanvas kamar Bedroom V2 terus dirender di bawah popup. Masalah ini sudah ada sebelumnya dan termasuk lingkup Bedroom V2, yang tidak diubah di sprint ini. **Usulan untuk owner:** hentikan render kamar saat popup penuh menutupinya, di sprint Bedroom.

## Regresi penuh (berurutan)

Semua suite dijalankan berurutan dalam satu sesi, tanpa proses browser lain:

| Suite | Hasil |
|---|---|
| test-k1 | 12/13 (K9 potret: 8 dari 61 frame terlambat, batas 6; lihat K9) |
| adegan, inventory, k2, t1, m1 | 22/22, 34/34, 9/9, 15/15, 9/9 |
| mixue, mixue-r2, mixue-pesan | 38/38, 37/37, 42/42 |
| bedroom, zila-d-audit, android-a05, interactions, rc1 | 131, 40, 14, 39, 8 lulus; 0 gagal |
| mixue-toko | 29/29 (potret membawa 53,1 fps; lanskap membawa 47,3 fps) |
| mixue-npc, mixue-tutup | 12/12, 6/6 |
| dunia, dunia-npc, dunia-format, dunia-jalan | 15/15, 14/14, 9/9, 4/4 |
| Zila lock | utuh, 63 berkas |

**A/B K9 setelah regresi** (isi K9 persis, berselang-seling, 8 putaran per versi): `2c94ec1` 0/8 gagal, total 11 frame terlambat; versi sekarang 0/8 gagal, total 5 frame terlambat. K9 hanya gagal di dalam rangkaian penuh test-k1, dan HEAD lama gagal dengan pola yang sama, jadi tidak ada regresi dari perubahan Wave 1. Ambang K9 tidak diubah.

## Bukti

- Perjalanan normal: `docs/sprint2/bukti/jalan/` (J1 GWK, J2 Malioboro dan pasar, J3 Iboih, J4 Penanjakan; video, tangkapan layar, `hasil-jalan.json`).
- Enam map dan Mixue (desktop, A05 potret, A05 lanskap, video berjalan): `docs/sprint2/bukti/wave1/`.

## Sisa pekerjaan (tidak diblokir, butuh keputusan owner)

1. K9: render kamar Bedroom V2 di bawah popup (sudah ada sebelumnya).
2. Ketajaman Penanjakan 2,92 (lantai 2,74) masih di bawah Mixue. Dipertahankan karena di kamera gameplay hasilnya setara; owner yang memutuskan perlu tidaknya lukis ulang.
3. Outfit Bromo (jaket maroon) belum punya pose duduk, jadi bangku Penanjakan memakai "Istirahat".
4. Varian subuh Penanjakan disimpan dan belum dipakai.
