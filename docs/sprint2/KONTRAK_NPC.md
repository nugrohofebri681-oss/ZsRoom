# Kontrak NPC universal: Sprint 2 Wave 1 (#183)

NPC adalah bagian wajib dari renovasi dunia. Dokumen ini adalah kontrak produksi sprite NPC untuk Codex dan kontrak integrasinya di game. Sistem yang dipakai adalah sistem NPC zona yang sudah ada (`dunia/dunia.js`: rute, ngobrol, non-solid, y-sort). Tidak ada engine baru.

## 1. Audit aset NPC lama

| Aset | Dipakai di | Isi | Keputusan |
|---|---|---|---|
| `assets/bersama/sprite-npc.webp` | D'Mentai, Jogja lama, Sabang lama | 4 berdiri + 2 duduk, chibi pixel-art, hanya tampak depan, rambut/wajah hampir sama | **Dipertahankan di map lama.** Tidak dipakai sebagai seni NPC regional, karena gayanya pixel-art (berbeda dari Zila V2 HD), tanpa frame jalan, tanpa 4 arah, dan wajahnya mirip semua. Di zona regional mode pemain, sheet ini menjadi **fallback berdiri diam** untuk NPC bernama sampai seni nyata disetujui. |
| `assets/dimsum/npc-memesan-belakang.webp` | D'Mentai | 2 pelanggan tampak belakang | Tetap di D'Mentai. |
| Kasir Mixue (`mixue-hd/oklusi-a2-r2`) | Mixue | Kasir dilukis di latar | Tetap: Mixue tidak berubah. |
| Febri (`sprite-febri`, `walk-febri`, arah `*-f-*`) | Perjalanan lama | Karakter pendamping pribadi | **Bukan NPC umum.** Tidak dipakai ulang sebagai keramaian. |

## 2. Format sprite (sama dengan atlas Zila V2)

| Butir | Nilai |
|---|---|
| Sel frame | **256 × 272 px**, pivot kaki **(128, 264)**, latar transparan |
| Skala | **2,5895 px per unit**, sama dengan Zila: tinggi 95 u = 246 px. Jangan menskala sendiri. |
| Tinggi | Dewasa 92–108 u, lansia 88–96 u, anak 65–80 u, diukur dari kaki ke ujung rambut/topi. Nilai per rupa ada di `ZDUNIA_RUPA` (`dunia/data/npc-wave1.js`). |
| Baris 0–3 | `down`, `left`, `right`, `up` |
| Kolom | `idle0`, `idle1`, `walk0`, `walk1`, `walk2`, `walk3` (urutan dan fase langkah sama dengan Zila) |
| Baris 4+ | pose: `kerja` (menata dagangan, menari, menyapu), `duduk`, dan pose lain sesuai peran. Satu baris per pose, maksimal 6 frame. |
| Timing | idle 2 fps. Jalan disinkronkan ke kecepatan: fps = kecepatan / 13,75 u (langkah Zila), dibatasi 4–10, supaya kaki tidak meluncur. |
| Bayangan | **Jangan dilukis.** Runtime menggambar elips bayangan di kaki, sama untuk semua aktor. |

**Gaya.** Chibi HD dengan proporsi dan gaya lukis ZsRoom (Zila V2 / Mixue R2), bukan pixel-art dan bukan foto. Pakaian dan rambut sesuai budaya daerah, sopan, tanpa karikatur, tanpa wajah orang nyata. NPC **bukan Zila yang diwarnai ulang**.

**Paket Codex per rupa:** `art/npc/<rupa>/atlas.png` + `npc.json`:

```json
{ "rupa": "<id>", "tinggi": 98, "pose": { "kerja": { "baris": 4, "n": 4, "fps": 4 } } }
```

Draft PR terpisah dari lingkungan berisi:
- master transparan;
- contact sheet;
- perbandingan dengan Zila 95 u (`docs/sprint2/kontrak/zila-95u.png`);
- komposisi di sampel GWK #177 (desktop, A05 portrait, A05 landscape);
- video putar normal;
- `approved:false`.

**Pemasangan (Claude):**
- Perintah: `python3 tools/dunia/pasang_npc.py art/npc/<rupa>`.
- Pemeriksaan per frame: kaki di y 264 ± 6, tengah x 128 ± 24, tinggi = `tinggi` × 2,5895 ± 8 %, tidak menyentuh tepi sel, idle wajib ada.
- Hasil: `assets/npc/<rupa>.webp` dan `dunia/data/seni-npc.js` (status review).

## 3. Perilaku di game (sudah berjalan, diuji `tools/dunia/test-dunia-npc.cjs`)

- **y-sort dan oklusi:**
  - NPC diurutkan menurut kaki bersama Zila, prop dan layer oklusi lukisan zona.
  - Berdiri di belakang bangunan atau pohon berarti tertutup, di depan berarti menutupi.
  - Sprite NPC tidak pernah dilukis ke `latar.png`.
- **Tidak menghalangi:**
  - NPC tidak solid; Zila bisa lewat.
  - Titik berhenti tidak boleh berada dalam 60 u dari exit, 90 u dari entry, atau 40 u dari titik interaksi (khusus keramaian).
  - Penjual boleh berdiri di balik konternya.
- **Ngobrol:** NPC bernama berhenti, **menghadap Zila**, bicara lewat `ZLok.say` (dialog peran pendek; Zila memakai Policy R), lalu melanjutkan rute. Tidak ada quest paksa.
- **Keramaian ambient** (`ZDUNIA_KERAMAIAN`):
  - `titik`: orang di titik tertentu, misalnya menonton, duduk, melihat dagangan, atau bekerja.
  - `area`: pejalan yang mengembara dengan rute acak ber-seed per zona, sehingga sama setelah travel atau reload, tetap di lantai sah, dan tanpa duplikat.
  - Rupa berselang-seling, jadi tidak ada kembar berdampingan.
  - Keramaian tidak bisa diajak bicara (hanya dekorasi), sedangkan NPC bernama punya fungsi.
- **Kinerja:**
  - Atlas dimuat saat masuk zona (hanya rupa yang dipakai zona itu) dan dilepas saat keluar.
  - NPC di luar layar tidak digambar.
  - Hasil A05 4× CPU dengan semua NPC beranimasi: median 16,7 ms (GWK 20 NPC, Malioboro 22).
- **Tanpa seni:**
  - Mode review menampilkan placeholder debug berlabel "NPC placeholder".
  - Mode pemain tidak pernah memakai bentuk blockout. NPC bernama berdiri diam dengan sheet lama (tidak meluncur), dan keramaian tidak tampil.

## 4. Populasi awal (usulan #183, disetel setelah uji seni nyata)

| Zona | Bernama | Ambient | Total | Target #183 |
|---|---|---|---|---|
| GWK | 7 | 13 | 20 | 16–24 |
| Malioboro | 3 | 19 | 22 | 22–32 |
| Beringharjo | 1 | 11 | 12 | 12–18 |
| Iboih | 3 | 8 | 11 | 10–16 |
| Penanjakan | 2 | 8 | 10 | 10–16 |
| Cemoro Lawang | 2 | 8 | 10 | 10–16 |

## 5. Pustaka rupa dan urutan produksi

**Pilot GWK (Codex, sekarang)** — empat rupa: `bali-pemandu`, `bali-pedagang`, `wisatawan-a`, `petugas`.

| Rupa | Kebutuhan |
|---|---|
| `bali-pemandu` | 4 arah idle + jalan |
| `wisatawan-a` | 4 arah idle + jalan |
| `petugas` | 4 arah idle + jalan |
| `bali-pedagang` | idle 4 arah + pose `kerja` (menata kain). Jalan opsional. |

**Setelah pilot lolos review owner**, batch variasi untuk keenam map Wave 1:
- keramaian umum: `wisatawan-b`/`c`, `keluarga-ayah`/`ibu`, `anak`, `lansia`, `pedagang`;
- regional: `bali-penari` (pose menari), `jogja-kusir`, `jogja-pedagang`, `jogja-pelajar`, `sabang-nelayan`, `sabang-pedagang`, `bromo-sopir`, `bromo-warga`, `wisatawan-dingin`;
- pose yang dipakai data zona sekarang:
  - `duduk`: wisatawan-a, wisatawan-b, wisatawan-c, lansia, keluarga-ayah, jogja-pelajar;
  - `kerja`: bali-penari (menari), bali-pedagang, jogja-pedagang, pedagang.

Peran dan deskripsi tiap rupa ada di `ZDUNIA_RUPA`. Satu master dipakai ulang lintas zona; tidak perlu master unik untuk setiap turis.

**Kendaraan** (becak, andong, perahu yang berangkat) adalah aktor terpisah dari lukisan dan masuk batch berikutnya.

## 6. Gerbang

- Zona HD **tidak** dinyatakan selesai sebelum seni NPC fungsional terintegrasi dan diuji.
- Semua aset `approved:false`, Draft PR, checksum di arsip, sprite lock 63, tanpa merge ke main.
- Persetujuan gaya map dan gaya aktor adalah keputusan owner yang terpisah.
