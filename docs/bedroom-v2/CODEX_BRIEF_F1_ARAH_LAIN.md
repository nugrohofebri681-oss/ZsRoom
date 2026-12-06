# Codex: F1 arah kanan, bawah, atas

Dari: Claude (integrasi). Untuk: Codex (art). Keputusan pemilik 2026-12-05.

**Referensi terkunci:** F1 kiri R3.1 (`art/submissions/bedroom-v2-f1-r3-1/`, PR #84). Kiriman
ini lolos semua gerbang `--r31` (`F1_R3_REVIEW.md` §8). Wajah, rambut, jepit, palet, proporsi,
tinggi figur, dan gaya garis untuk arah lain mengikuti referensi ini. Jangan mengubah file kiri.

## Urutan dan pengiriman

Satu arah per kiriman, masing-masing di branch dan folder baru:

| Urutan | Arah | Folder | Branch |
|---|---|---|---|
| 1 | kanan | `art/submissions/bedroom-v2-f1-right/` | `codex/art/f1-right` |
| 2 | bawah (menghadap kamera) | `art/submissions/bedroom-v2-f1-down/` | `codex/art/f1-down` |
| 3 | atas (membelakangi kamera) | `art/submissions/bedroom-v2-f1-up/` | `codex/art/f1-up` |

Kirim arah berikutnya sesudah arah sebelumnya lolos gerbang. Tidak perlu menunggu review visual
pemilik untuk mulai arah berikutnya, kecuali pemilik minta revisi. PR tetap Draft.

## Isi tiap kiriman (24 cel seperti kiri, plus 4 cel sisipan K4 untuk kanan)

Struktur `base/`, `bukti/`, `manifest.json`, `LAPORAN.md` sama dengan R3.1.

| State | Cel | Nama file (`<d>` = right/down/up) |
|---|---|---|
| walk | 12 | `walk-<d>-0` … `walk-<d>-11` |
| idle | 2 | `idle-<d>-0`, `idle-<d>-1` |
| start | 2 | `start-<d>-0`, `start-<d>-1` |
| settle | 4 | `settle-<d>-L-0/1`, `settle-<d>-R-0/1` |
| stop | 4 | `stop-<d>-L-0/1`, `stop-<d>-R-0/1` |
| stop sisipan (K4, kanan saja) | 4 | `stop-<d>-L-a/b`, `stop-<d>-R-a/b` (37,5 ms masing-masing) |

Kontrak sama dengan kiri:

- kanvas 224×272 untuk kanan, **224×312 untuk bawah dan atas** (disetujui pemilik 2026-12-06); pivot (112, 264) dan figur 246 px = 95 u di keempat arah;
- siklus 60 u, 5 u per cel, 110 u/s (Shift 165 u/s);
- manifest per cel berisi `support` dan `contact`, plus blok `stop` dengan jarak maju yang diukur
  dari art; `approved: false`.

**Cel sisipan K4.** Pemeriksaan visual kiri (`F1_R3_REVIEW.md` §9) menemukan kaki ayun tertarik
mundur sampai 18,92 u (sebagaimana tampil) saat stop dimasuki lewat jangkar sepatu belakang. Arah kiri
mendapat 2 cel sisipan per sisi, `-a` dan `-b` (`CODEX_BRIEF_F1_R31_K4.md`). Untuk **kanan**, buat cel `-a`/`-b` dengan syarat yang sama dan kirim
bersama 24 cel lainnya, supaya tidak perlu revisi kedua. Arah kanan boleh dimulai sekarang, tanpa
menunggu K4 kiri disetujui. Untuk bawah dan atas, perlu tidaknya cel `-a`/`-b` diputuskan setelah
kiriman pertama diukur, karena kaki di sumbu y tidak bisa diukur dengan cara yang sama.

## Catatan per arah

**Kanan.** Boleh dimulai dari cerminan kiri, tetapi detail yang tidak simetris harus digambar
ulang, bukan ikut tercermin:

- jepit rambut dan belahan rambut tetap di sisi yang sama pada kepala Zila;
- pola atau detail baju yang hanya ada di satu sisi;
- arah cahaya dan bayangan kamar.

Kaki `L` tetap kaki kiri anatomis Zila. Pada cerminan, label L/R di manifest ikut ditukar.

**Bawah dan atas.** Gerak di sumbu y. Maju = y membesar (bawah) atau y mengecil (atas).

- Tumpuan sepatu diukur di baris telapak, jadi kaki tumpu harus tetap diam di y kanvas selama
  menumpu, setelah dikoreksi gerak root.
- Ayunan lengan dan kaki harus terbaca dari depan atau belakang, tanpa kaki meluncur di 1×.
- Tinggi kepala tidak boleh berdenyut lebih dari kontrak §4a.
- Pada arah atas, jepit dan rambut belakang mengikuti referensi kiri: jangan membuat model rambut baru.

## Gerbang (jalankan sebelum kirim, laporkan hasilnya di `LAPORAN.md`)

Untuk **kanan** pakai `--k4`. Untuk **bawah/atas** pakai `--r31` sampai keputusan cel sisipan untuk arah itu diambil.

```bash
python3 tools/zila-v2/check_frames.py art/submissions/bedroom-v2-f1-<d> --k4
```

```bash
python3 tools/zila-v2/motion_audit.py art/submissions/bedroom-v2-f1-<d>/base --cycle 60 --k4 --gate 110 --dirs <d> --manifest art/submissions/bedroom-v2-f1-<d>/manifest.json
```

Batas yang sama dengan kiri:

| Cek | Batas |
|---|---|
| Pendaratan tiap pergantian cel jalan | ≤ 2 u |
| Total perpindahan root dari lepas sampai idle, termasuk cel stop | ≤ 15 u |
| Lompatan kaki saat masuk stop/settle, mulai, tekan lagi | ≤ 2 u |
| Lepas → idle | ≤ 0,35 s di 110 u/s |
| Kedua sisi stop dipakai | L dan R |

Perencana stop berjangkar sama dengan `bukti/stop-plan.js` milik R3.1. Untuk bawah dan atas,
Claude akan memverifikasi perencana di sumbu y pada kiriman pertama. Kalau audit gagal hanya
karena alat, Claude yang memperbaiki alat. Art tidak perlu disesuaikan dengan bug alat.

## Yang perlu diperhatikan dari kiri

1. Lompatan masuk stop kiri tepat 2,0 u. Usahakan arah lain punya sedikit cadangan (≤ 1,8 u).
2. stop-0 → stop-1 sudah diperiksa visual dan tidak menyentak. Ikuti referensi kiri.
3. Kaki ayun tidak boleh mundur lebih dari 9 u antar frame yang tampil (`legBackU` di audit,
   gerbang `--k4`). Cel sisipan K4 ada untuk ini.

## Jangan

- mengubah art kamar asli, kiri R3.1, potret P1, atau atlas produksi;
- memperbaiki ketidakcocokan dengan skala atau offset; gambar ulang celnya;
- merge ke main.

## Mulai F1 bawah, lalu atas (pemilik 2026-12-05)

Kiri dan kanan **dibekukan** (K4 R2, `F1_R3_REVIEW.md` §13). Jadikan keduanya acuan identitas,
palet, gaya garis, dan pose berhenti. Produksi **bawah** dimulai sekarang dari
`art/submissions/bedroom-v2-f1/master/turnaround-down.png`. **Atas** menyusul setelah bawah lolos,
dari `turnaround-up.png`.

Sumbu Y diukur berbeda dari arah samping (`F1_R3_REVIEW.md` §13 D):

- **Kontak.** Kaki tumpu harus **diam di dunia**: sol tumpu bergeser tepat 5 u (13 px) per cel
  melawan arah root, ±1 u. Sol tumpu tidak perlu berada di baris lantai yang sama. Kaki yang terangkat
  harus jelas terangkat. Jangan menggambarnya diam di tempat seperti kaki tumpu.
- **Label kaki anatomis.** Menghadap kamera, kaki **kiri** Zila ada di separuh **kanan** layar.
  Membelakangi kamera, di separuh kiri. Cel 0–5 menumpu kaki L, dan `support` di manifest memakai label
  anatomis.
- **Kaki ayun.** Angkat kaki secukupnya, maksimal sekitar 6 px kanvas. Angkatan kaki di sumbu Y
  bercampur dengan maju/mundur, jadi angkatan besar akan terbaca sebagai sentakan.
- **K4.** Belum ada cel `-a/-b` untuk bawah/atas. Kirim 24 cel dengan gerbang `--r31`. Claude
  mengukur kaki ayun pada kiriman pertama dan baru meminta sisipan kalau memang perlu.
- **Balik arah bawah↔atas** ditangani Claude di controller. Jangan menambah cel putar tanpa diminta.

**Kanvas bawah/atas: 224×312 (disetujui pemilik 2026-12-06). Produksi dibuka: bawah dulu, lalu atas.**

- **Semua** cel bawah dan atas (idle, walk, start, settle, stop) berukuran 224×312. Validator `--r31` menolak
  224×272 untuk arah ini. Kiri dan kanan tetap 224×272 dan **tidak disentuh** (beku, checksum dijaga).
- Pivot tetap (112, 264), sama dengan arah samping. Tambahan 40 px hanya ada **di bawah** garis kaki. Idle tetap
  berdiri dengan sol di baris 264. Kepala, rambut, dan proporsi sama persis dengan kiri/kanan: jangan
  digeser, diskalakan, atau dipanjangkan untuk mengisi kanvas.
- Root di tengah kedua kaki. Saat kontak, sol depan sekitar 15 u (39 px) di bawah pivot, yaitu baris
  ±303, dan sol belakang sekitar 15 u di atasnya. **Jangan memendekkan langkah, jangan memindah pivot, jangan
  mengorbankan kontak.** Sisakan ≥ 4 px transparan di tepi bawah: validator menolak sol yang menyentuh margin.
- Kaki tumpu diam di dunia: sol tumpu bergeser 5 u (13 px) per cel melawan root, ±1 u. Angkat kaki ayun
  maksimal sekitar 6 px.
- Gerbang: `check_frames.py --r31` dan `motion_audit.py --r31 --gate`. Gerbang sumbu Y meliputi:
  - kaki tumpu meluncur ≤ 1 u, dan bergeser ke samping ≤ 1 u;
  - kaki ayun mundur ≤ 6 px;
  - langkah rata;
  - tidak ada sol yang terpotong.

  Angkat kaki dan kerataan ayun baru dilaporkan. Claude mengkalibrasinya di 1× pada kiriman pertama.
- Laporkan hasil kedua gerbang di `LAPORAN.md`, termasuk kegagalan yang menurutmu kesalahan alat.

Gerbang tetap seperti di atas. Kalau audit gagal karena alat belum menangani sumbu Y, tulis di
`LAPORAN.md`; Claude yang memperbaiki alat, bukan art.
