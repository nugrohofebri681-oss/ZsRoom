# Lhokseumawe District P1.1 — Mixue HD: checkpoint visual

**Status: disetujui pemilik dengan revisi (Layout A → A2, sampel pose Pink 12 frame).** Lanjutan: `P1_1B_MIXUE_A2.md`.

Baseline:
- `bbf873c` (Draft PR #93);
- gameplay P1 tidak diubah sama sekali di checkpoint ini.

Pembagian kerja:
- Claude: layout, skala, navigasi, interaksi, dan integrasi.
- Codex: melukis art HD dari layout yang disetujui.

Gambar di dokumen ini adalah **blockout pada skala game**, bukan lukisan final. Gunanya untuk memutuskan komposisi sebelum Codex melukis.

| Berkas | Isi |
|---|---|
| `p1_1/kandidat-A.jpg`, `-B`, `-C` | Blockout tiap kandidat (1536×1024 = 1× skala game) |
| `p1_1/kandidat-*-navigasi.jpg` | Lapisan navigasi: lantai jalan, solid, garis oklusi, alur, titik interaksi |
| `p1_1/layout-kandidat.json` | Angka layout yang nanti dipakai `kota/mixue.js` |
| `p1_1/pose-mock.jpg` | Mock penempatan pose duduk / makan / minum, Pink kesayangan |
| `tools/lokasi/mixue_layout.py`, `tools/lokasi/pose_mock.py` | Pembuat gambar-gambar di atas (bisa diulang) |

Pembanding "sebelum": `bukti/p0/mixue-desk.jpg`, art lama.

---

## 1. Standar dari Bedroom V2 (diukur, bukan dikira)

| Ukuran | Kamar | Mixue HD (semua kandidat) |
|---|---|---|
| Tinggi Zila | 95 u | 95 u (sprite D tempel, Pink kesayangan) |
| Bingkai dalam | x 180–1337, lantai ±y 280–830 | x 150–1386, lantai y 330–900 |
| Dinding belakang | ±270 u, terlihat | 300 u, untuk papan menu dan logo |
| Kamera | oblik 3/4 tinggi: tampak atas dan depan benda | sama |
| Meja / kursi | meja kerja ±190×110 | meja kafe 110×70 (tinggi 36), kursi 34×42 (26) |
| Konter | — | tinggi 56 u (setinggi pinggang chibi) |

**Lantai jalan (bruto, sebelum dikurangi furnitur):**
- art lama: x 405–1128 × y 486–932, sekitar 322 ribu u²;
- kandidat A: x 175–1365 × y 400–890, sekitar **583 ribu u², ±1,8× lebih luas**.

Lantai kini memakai seluruh lebar bingkai seperti kamar, bukan hanya bagian tengah.

---

## 2. Tiga kandidat komposisi

### A — "Antre lurus" (rekomendasi)
- Pintu di tengah bawah, tali antrian lurus ke **kasir di tengah belakang**.
- **Meja ambil terpisah di kanan belakang**, dengan papan "AMBIL PESANAN" dan staf peracik.
- Empat meja dua kursi: dua kiri, dua kanan.
- Bangku jendela di dinding kiri, Snow King di kanan depan, tanaman di sudut.

### B — "Konter L"
- Kasir memanjang di dinding kanan, meja ambil di belakang.
- Pintu di kiri bawah dan jendela lebar di kiri.
- Tampak segar, tetapi kasir dilihat dari samping, sehingga staf dan pelanggan terlihat dari profil.
- Jalur pintu → kasir → ambil berbentuk zig-zag.

### C — "Lounge depan"
- Konter belakang lebar: ambil di kiri, kasir di kanan. Booth sofa di depan dan pintu di kanan bawah.
- Sandaran booth di depan menutupi pengunjung dan meja, sehingga bagian depan tampak sebagai dinding merah muda.
- Area duduk utama sulit terbaca.

### Kenapa A

1. **Alur paling jelas.** Pintu → antri → kasir → geser ke kanan → ambil → meja. Pemain langsung paham tanpa petunjuk, dan urutannya cocok dengan alur P1 yang sudah jalan (pesan → nomor dipanggil → ambil → duduk).
2. **Kasir dan meja ambil terpisah tetapi berdekatan.** Jaraknya ±470 u, jadi keduanya muat dalam satu pandangan kamera portrait (±570 u lebar). Saat nomor dipanggil, pemain bisa melihat meja ambil tanpa berjalan buta.
3. **Staf dan pengunjung terlihat dari depan.** Kasir menghadap pintu, dan pengunjung duduk di kiri/kanan meja. Wajah terbaca di 1×, tidak seperti profil di B atau punggung di C.
4. **Oklusi alami dan banyak.** Konter, tali antrian, meja, kursi, tanaman, dan patung memberi kedalaman seperti kamar, dengan garis dasar yang mudah dipotong (lapisan biru di gambar navigasi).
5. **Simetri yang tidak kaku.** Rasanya mirip gerai minuman pada umumnya, tetapi tetap desain game; denah ini **tidak** diklaim sebagai denah gerai Mixue mana pun.

### Titik interaksi A (lihat `kandidat-A-navigasi.jpg`)

| # | Titik | Kata kerja | Catatan |
|---|---|---|---|
| 1 | Kasir (Kak Dani) | Pesan / Bicara | Alur P1 tanpa perubahan |
| 2 | Meja ambil | Cek / Ambil | Hanya aktif saat ada pesanan |
| 3–6 | Empat meja | Duduk / Lihat | Zila menuju kursi yang kosong, mengikuti pose di §4 |
| 7 | Snow King | Foto | |
| 8 | Pintu | Keluar | Menu perjalanan sekarang; hub di P3 |
| + | Kak Rara, Bang Fadil, pasangan, staf racik | Sapa | NPC terpisah, §3 |

---

## 3. Konsep NPC terpisah

Setiap NPC adalah aktor sendiri, bukan bagian dari latar: diurutkan menurut y, punya tabrakan, ikut oklusi, dan punya dialog. Aturannya: tidak ada yang berjalan tanpa tujuan, dan tidak ada yang menembus furnitur. Gerakan hanya mengikuti rute tetap di lantai bebas.

| NPC | Pose | Aktivitas (animasi sederhana) | Interaksi | Tabrakan / oklusi |
|---|---|---|---|---|
| Kak Dani (kasir) | berdiri di balik konter | idle 2 frame; mengetik di POS saat Zila memesan | alur pesan (sudah ada) | di belakang konter; konter menutupi badan bawah |
| Staf racik | berdiri di balik meja ambil | idle; "menyiapkan cup" saat pesanan dibuat; mengangkat cup saat nomor dipanggil | "Nomor A-0x!" (bark sudah ada) | sama |
| Kak Rara | duduk, meja kiri atas | idle duduk 2 frame; sesekali menyeruput | dialog P1 | kotak kaki kursi; meja menutupi badan bawah |
| Bang Fadil | berdiri di antrian | idle 2 frame; maju satu langkah saat giliran berubah (rute tetap ±40 u) | dialog P1 | kotak kaki; tali antrian menutupi kaki |
| Pasangan | duduk berdua, meja kanan bawah | idle duduk; bergantian bicara (ikon ♡ / "…") | dialog baru, 2 baris | sama seperti Kak Rara |
| Pengunjung datang/pergi (opsional, P1.1-b) | jalan 4 arah | pintu → antri → ambil → keluar; satu orang tiap ±40 detik | tidak bisa diajak bicara saat berjalan | berhenti bila jalurnya tertutup Zila (seperti NPC World 01) |

Satu NPC berjalan sekaligus sudah cukup hidup dan tetap ringan untuk A05.

---

## 4. Pose Zila: duduk, makan, minum (sampel Pink kesayangan)

`p1_1/pose-mock.jpg` memakai **frame sprite D yang sudah disetujui, tanpa digambar ulang**, ditempatkan di meja kafe seperti kamar mendudukkan Zila di meja kerja. Hasilnya:

| Sudut | Dengan frame yang ada | Kesimpulan |
|---|---|---|
| **Membelakangi kamera** (duduk di sisi depan meja) | Kursi menutup pinggul dan kaki; tampak duduk wajar. Item terlihat di meja di depannya. | **Layak sekarang** dengan teknik kamar. Makan/minum bisa ditandai lewat item di meja dan panel aktivitas yang sudah ada. |
| **Menghadap kamera** (duduk di sisi belakang meja) | Kalau badan dinaikkan, kaki berdiri terlihat ✗. Kalau diturunkan, hanya kepala yang terlihat ✗. Ini karena proporsi chibi: kepala ±½ tinggi badan. | **Perlu frame duduk baru:** badan atas dengan lengan di meja. |
| Samping kiri/kanan | Tidak ada frame | Perlu art baru, atau dihindari dengan menata kursi hanya di depan/belakang meja. |
| Gestur makan/minum | Tidak ada | Perlu art baru: sendok ke mulut, sedot dari cup. |

### Usulan (hemat, tetap rapi)

- Kursi kafe ditata di **sisi depan dan belakang meja saja**, jadi tidak butuh pose samping.
- Codex menggambar **frame badan atas** (pinggang ke atas; bagian bawah selalu tertutup meja atau kursi). Untuk Pink kesayangan dulu:
  1. duduk menghadap kamera: idle 2 frame + makan 2 frame (sendok) + minum 2 frame (sedotan);
  2. duduk membelakangi: idle 2 frame + makan/minum 2 frame (siku bergerak).

  Total **12 frame**, dengan pivot dan skala sprite D yang sama (95 u, pivot 128,264).
- Setelah sampel Pink lolos, 12 frame tersebut dikerjakan untuk 8 outfit (96 frame). Sprite berjalan **tidak diubah**.
- Pose membawa keranjang ditunda ke fase Indomaret.

---

## 5. Rencana lapisan art untuk Codex (setelah layout disetujui)

| Lapisan | Berkas | Isi | Aturan |
|---|---|---|---|
| L0 latar | `assets/mixue-hd/latar.webp` 1536×1024 | lantai, dinding, papan menu, jendela, semua furnitur | tanpa orang; bayangan lembut dilukis; skala 95 u |
| L1 depan | `assets/mixue-hd/depan/<objek>.webp` (alfa) + `depan.json` | potongan setiap objek yang bisa menutupi Zila/NPC: konter ×2, tali, meja ×4, kursi, tanaman, Snow King, bangku | setiap potongan punya `base` y (garis dasar) dan posisi; tepinya bersih, tidak berupa kotak |
| L2 NPC | `assets/mixue-hd/npc/<nama>.webp` atlas | Kak Dani, staf racik, Kak Rara, Bang Fadil, pasangan (+ pejalan opsional) | pivot di kaki seperti sprite D; idle 2 frame; pose duduk badan atas |
| L3 efek | `assets/mixue-hd/fx.webp` | kilau papan menu, uap dingin freezer, cahaya lampu | opsional, ringan |
| Data | `kota/mixue.js` | `walk`, `solids`, `occ`, `spots` dari `layout-kandidat.json`, diukur ulang dari art final | dikerjakan Claude |

Art lama (`assets/mixue/latar-mixue.webp`) **tetap ada** sebagai pembanding dan fallback (`?lok=lama`).

---

## 6. Perkiraan kebutuhan aset dan urutan

| Prioritas | Paket | Isi | Ukuran kira-kira | Gerbang |
|---|---|---|---|---|
| 1 | **Konsep lukis Mixue A** (Codex) | satu lukisan HD utuh dari blockout A, belum dipotong | 1 gambar | pemilik setuju tampilan |
| 2 | **Sampel pose Pink** (Codex) | 12 frame badan atas (§4) | 1 atlas | pemilik setuju pose |
| 3 | L0 + L1 final | latar + ±14 potongan depan | ±1,5 MB webp | before/after 1×, tanpa clipping |
| 4 | L2 NPC | 5 NPC × (idle 2 + aktivitas 2) | ±4 atlas kecil | tidak menembus, oklusi benar |
| 5 | Pose 8 outfit | 96 frame | 8 atlas | `zila_lock` diperbarui dengan izin pemilik |
| 6 | L3 efek, pejalan | opsional | kecil | A05 tetap ≥ target |

Anggaran A05: total aset Mixue HD ≤ 3 MB, dengan satu NPC berjalan sekaligus.

---

## 7. Gerbang mutu sebelum Mixue dinyatakan final

Tes hijau saja **tidak cukup**. Semua butir ini harus lolos:

1. Before/after pada skala 1× (desktop, portrait 412×915, landscape 915×412).
2. Tanpa clipping, sprite terpotong, atau karakter melayang: kaki tepat di lantai, duduk tepat di kursi.
3. Oklusi benar di setiap objek depan, untuk Zila dan NPC.
4. Seluruh alur P1 (`tools/lokasi/test-mixue.cjs`) tetap lolos dengan data layout baru.
5. Emulasi A05 untuk FPS dan memori.
6. Tinjauan visual pemilik di HP fisik. Tidak ada klaim lolos sebelum itu.

---

## 8. Yang perlu diputuskan pemilik

1. Pilih kandidat layout: **A (rekomendasi)**, B, atau C, atau A dengan perubahan.
2. Setuju arah pose: kursi hanya depan/belakang meja, dan 12 frame badan atas untuk sampel Pink.
3. Setelah keduanya disetujui, brief Codex dikirim bertahap: konsep lukis A dulu, lalu sampel pose.

Batasan tetap berlaku:
- PR #92 dan #93 tidak di-merge, `main` tidak diubah;
- Bromo, Bali, Jogja, dan Sabang tidak disentuh;
- sprite Zila tidak dirombak;
- belum ada produksi massal toko lain.
