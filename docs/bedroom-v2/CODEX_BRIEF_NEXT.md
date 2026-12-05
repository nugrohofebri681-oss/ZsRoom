# Brief produksi berikutnya untuk Codex: F2, F3, S1, S6, S7, S8

Dari: Claude (integrasi). Untuk: Codex (art).

## Status pesanan (keputusan pemilik 2026-12-04, diperbarui 2026-12-05)

| Paket | Status | Brief |
|---|---|---|
| F1 R3.1, arah **kiri** + transisi | **Lolos uji integrasi** (PR #84 → PR #80), referensi teknis. Pemeriksaan visual 1×: stop-0 → 1 bersih; koreksi kecil K4 (2 cel sisipan), lalu dibekukan | `F1_R3_REVIEW.md` §8–9, `CODEX_BRIEF_F1_R31_K4.md` |
| F1 arah kanan, bawah, atas | **Dipesan**, prioritas kanan (termasuk 2 cel sisipan K4), lalu bawah, lalu atas | `CODEX_BRIEF_F1_ARAH_LAIN.md` |
| P1 potret **netral** | **Disetujui** (potret B), terpasang di PR #81 | `CODEX_BRIEF_P1_PORTRAIT.md` |
| P1 ekspresi | PR #83: senang, malu, capek, kaget **disetujui**; fokus dan sedih **revisi kecil** (jelas di 64 px) | `CODEX_BRIEF_P1_REVISI_FOKUS_SEDIH.md` (branch P1) |
| S7 layar ZILA-PC | **Dipesan**, bisa jalan sendiri | bagian "S7" di bawah |
| S2–S5 adegan kamar | **Art disetujui** (arah visual Bedroom V2). Rilis belum disetujui | PR #74 |
| F2, S1, F3, S6 | Belum dipesan. Tetap menunggu persetujuan karakter dan potret yang disebut di tabel urutan | di bawah |
| S8 kucing | Belum dipesan. Tidak tergantung Zila | di bawah |
| Potret Febri | Tetap crest placeholder | — |

Uji di HP fisik tetap terbuka. Uji ini tidak menghalangi produksi art.

---

Brief di bawah awalnya disiapkan sebelum keputusan di atas. Paket yang memakai badan Zila
menunggu F1 R3 disetujui (`F1_MOTION_REVIEW.md` §5–6). Pengecualiannya:

- **S7** tidak memakai Zila, jadi boleh jalan kapan saja.
- **S8** juga tidak memakai Zila.
- **P1** (portrait) punya brief sendiri (`CODEX_BRIEF_P1_PORTRAIT.md`). Hanya potret `netral`
  yang boleh dibuat lebih dulu.

**Aturan umum** (sama dengan `CODEX_BRIEF_AKTIVITAS.md` §1 dan Art Bible v2):

- Gaya HD 2D lukis yang sama dengan `assets/kamar/latar-kamar.webp`.
- Zila memakai identitas F1: kepala, rambut, jepit bunga, wajah, dan proporsi. Jangan membuat
  desain baru.
- Tanpa teks UI di gambar. Tanpa wajah atau identitas orang sungguhan.
- `approved` hanya diubah oleh pemilik.
- Kalau ada yang tidak lolos, Claude meminta revisi. Claude tidak menambal dengan skala atau
  offset.

## Urutan produksi yang disarankan

| # | Paket | Butuh | Alasan |
|---|---|---|---|
| 1 | **F1 R3** — jalan, 12 cel × 4 arah + transisi (pink) | Kontrak gerak disetujui | Semua paket berbadan Zila memakai kerangka ini |
| 2a | **P1 netral** — potret netral 512² (pink) | Identitas F1 (kepala/rambut sudah ada di master F1) | Dialog adalah wajah game. Ini cuma 1 gambar untuk validasi |
| 2b | **S7** — layar ZILA-PC | — | Tidak tergantung karakter. Bisa paralel dengan #1 |
| 3 | **P1 enam ekspresi lain** | P1 netral disetujui | Bingkai dan kepala dikunci dari potret netral |
| 4 | **F2** — interaksi, duduk, rebahan (pink) | F1 R3 disetujui dan terpasang | Kerangka badan dari F1 |
| 5 | **S1** — adegan tidur | F2 rebahan disetujui, piyama disetujui | Zila rebahan harus sama dengan pose F2 |
| 6 | **F3** — 7 outfit lain | F1 + F2 disetujui | Diproduksi massal, jadi kerangka harus final |
| 7 | **S6** — meja rias premium | P1 (wajah) + F3 (outfit di cermin) | Pantulan wajah dan outfit harus sama |
| 8 | **S8** — kucing | — | Tidak tergantung Zila. Prioritas rendah, bisa diselipkan kapan saja |

Prioritas pemilik tetap: kamar asli selesai dengan art premium yang konsisten dan gerak yang
alami. Karena itu #1 adalah penghambat utama.

---

## F2 — pose duduk, rebahan, dan interaksi (pink)

Detail kanvas ada di `CODEX_BRIEF_ZILA_V2_FOUNDATION.md` §7. Tambahan dari review gerak:

| State | Arah/tempat | Cel | Catatan |
|---|---|---|---|
| `interact` | 4 arah | 3: raih, sentuh, kembali | Kaki **tidak bergerak**. Telapak sama persis dengan idle (cek: `check_frames.py`, telapak 264 ± 1, pusat 112 ± 4). Kepala identik idle, boleh miring ≤ 3°. Lengan meraih setinggi meja (y ≈ 150 di kanvas) |
| `sitdown` → `sit` | `desk` (tampak belakang) | 3 transisi + 2 loop mengetik | Mulai dari idle-up. Akhir transisi = `sit-0`. Badan bawah tertutup sandaran kursi; kode memotong di y dunia 702 (`ref/kursi-meja.png`) |
| `liedown` → `lie` | `bed` | 3 transisi + 2 loop napas | Kanvas 224×384, pivot (112,64) = tengah kepala di bantal kiri. Selimut depan sebagai lapisan `lie-bed-blanket.png`. Mata terbuka di `lie-0`; `lie-1` napas (dada naik 2 px) |
| `turn` (baru, opsional) | kiri↔atas, atas↔kanan, kanan↔bawah, bawah↔kiri | 1 cel per pasangan | Belok 90° saat jalan sekarang lompat sampai 15 u (review §4.3). Satu cel ¾ di antara dua arah membuatnya halus |

**Lolos:**

- `check_frames.py` 0 gagal.
- Transisi dibalik (bangun/berdiri) tanpa lompatan > 2 px di kepala.
- Kepala identik dengan idle di semua cel.
- Bukti di kamar: duduk di meja, rebahan di kasur, interaksi di lemari/meja rias.

## F3 — outfit lemari yang konsisten

Detail ada di `CODEX_BRIEF_ZILA_V2_FOUNDATION.md` §8. Outfit: `maroon`, `brown`, `black`,
`white`, `blue`, `cream`, `casual`.

- **Kerangka sama persis dengan pink.**
  - Setiap cel F1 + F2 punya kaki tumpu (`support`, `contact`) dan siluet tubuh yang sama dengan
    `base` (±3 px).
  - `motion_audit.py --gate 110` harus lolos per outfit, dengan **posisi kontak sama** dengan
    `base` (±1 u). Kalau tidak, ganti outfit di lemari akan membuat kaki melompat.
- **Kepala tidak dilukis ulang.** Rambut, wajah, dan jepit diambil dari `base`. Hanya pakaian
  yang berubah. Kerah boleh menutup leher, tapi tidak menutup rambut.
- **Bukan recolor.** Tiap outfit punya potongan, bahan, lipatan, dan aksesori sendiri. Hindari
  rok sangat lebar yang mengubah siluet langkah.
- **Kirim satu outfit dulu** (`maroon`) untuk review. Sisanya menyusul setelah disetujui.
- **Bukti:**
  - jalan 4 arah di kamar;
  - lembar banding 8 outfit di frame yang sama;
  - hasil `check_frames.py --motion` dan `motion_audit.py` per outfit.

## S1 — adegan tidur bergambar

Spesifikasi kasur ada di `CODEX_BRIEF_AKTIVITAS.md` §2 S1. Tambahan:

- Zila memakai **pose rebahan F2** dan piyama yang disetujui bersama F2. Jangan menggambar Zila
  versi baru.
- **State tambahan:** `sleep` (mata terpejam, napas 2 cel) untuk tombol Tidur. Kode menampilkan
  "zzz" di atasnya.
- **Hotspot** sama dengan versi sementara: `pillow`, `heart`, `teddy`, `blanket`, `lamp`.
  Lampu = lampu kamar yang sesungguhnya (`ZR.toggleLamp`).
- **Lapisan** `lamp`, `dark`, dan `tucked` harus tepat 1:1 di atas base. Tanpa filter gelap
  seluruh panel; gelap dilukis di lapisan `dark`.
- **Bukti:** desktop, HP landscape, dan HP portrait. Alur: lampu menyala → matikan → tidur.

## S6 — meja rias premium dan interaktif

Isinya mengikuti `docs/AUDIT_LEMARI_MAKEUP.md` dan `docs/ASSET_REQUEST_CODEX.md`, sebagai adegan
Level C (`INTERAKSI.md`).

- **Base.** Cermin close-up dengan meja rias, lampu bohlam di bingkai, dan 12 alat makeup di
  posisi tetap. Setiap alat menjadi hotspot ≥ 6% sisi pendek.
- **Wajah di cermin** = **kepala potret P1** (bingkai yang sama), sehingga ekspresi dan makeup
  bisa ditumpuk. Lapisan makeup per alat: transparan, ukuran sama dengan wajah P1.
  - bedak, blush, lipstik (3 warna), eyeliner, maskara, eyeshadow (2), highlight, jepit rambut,
    parfum (efek kilau saja).
- **Outfit di cermin** mengikuti F3. Cukup bagian bahu, satu lapisan per outfit.
- **State:**
  - sebelum/sesudah;
  - lampu cermin menyala/mati;
  - alat terangkat (sprite kecil per alat saat dipakai).
- **Lolos.** Lapisan makeup menumpuk tanpa geser 1 px. Wajah identik P1 `netral`/`senang`.
  Terbaca di HP portrait lebar 360 px.

## S7 — artwork ZILA-PC (boleh mulai sekarang)

Tidak memakai Zila, jadi tidak menunggu F1.

- **Wallpaper** 16:10, 1600×1000: versi siang dan malam. Pemandangan lembut yang cocok dengan
  kamar; boleh langit kota dari jendela kamar.
- **Ikon aplikasi** 128 px, transparan: Surat, Game, Galeri, Catatan, Musik, Fokus. Gaya lukis
  lembut, bukan ikon OS asli. Tanpa logo merek.
- **Bingkai jendela aplikasi** 9-slice PNG (sudut 32 px), plus tombol tutup/kecilkan sebagai
  sprite terpisah.
- **Kursor** (panah dan tangan), 32 px.
- **Layar boot/kunci** 16:10 dengan nama "ZILA-PC". Teks di dalam dunia boleh.
- **Lolos.** Terbaca di layar laptop dalam adegan meja (lebar tampil ±600 px) dan di HP portrait.
  Tanpa teks UI di gambar selain nama di layar boot.

## S8 — animasi interaksi kucing (opsional)

Upgrade `assets/kamar/lemari-aktivitas-cat-*.webp`. Tidak memakai Zila.

- Kanvas sama untuk semua cel, dengan pivot di tengah kaki kucing.
- **Cel:**
  - diam (napas 2 cel);
  - dielus (mata menyipit, 2 cel);
  - mendengkur (badan naik-turun pelan, 2 cel);
  - main (cakar terangkat, 3 cel);
  - meong (mulut terbuka, 1 cel).
- Warna dan corak sama dengan kucing di art kamar (hitam-putih di kasur kucing).
- Tetap ringan: ±40 KB per cel WebP.
- **Lolos.** Tidak ada lompatan posisi antar-cel (pivot tetap). Terbaca di popup elus kucing di
  HP portrait.
