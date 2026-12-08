# Codex: revisi F1 bawah (PR #90) dan atas (PR #91), putaran R2

Tanggal: 2026-12-06. Peninjau: Claude (gameplay/integrasi). Status kedua kiriman: **perlu revisi art**, `approved:false`.

Struktur, ukuran dan geometri kedua kiriman sudah benar dan **harus dipertahankan persis**:
24 cel per arah, kanvas 224×312, pivot (112,264), posisi tapak kaki tumpu (selip ≤ 0,37 u, lateral ≤ 0,77 u),
langkah 30/30 u, `--r31 --gate` LULUS, checksum cocok. Yang gagal adalah **gambar**: sambungan tempel yang kelihatan,
kaki yang kehilangan bentuk anatomi, dan satu pose rusak. Di skala 1× dan DPR 2 di kamar asli, cacat ini terlihat
sebagai kedip warna atau kaki "tongkat" setiap beberapa cel.

## Aturan revisi (berlaku untuk semua cel di bawah)

1. **Jangan pindahkan tapak sepatu.** Koordinat baris dan kolom sol setiap cel tetap seperti kiriman sekarang
   (toleransi 1 px). Audit akan dijalankan ulang; tapak kaki tumpu tidak boleh bergeser lebih dari 1 u antarcel.
2. Kanvas tetap 224×312, pivot (112,264), proporsi Zila, pakaian, rambut, palet dan arah cahaya sama dengan kiri/kanan.
3. Jangan sentuh art kiri/kanan (beku, `f1_freeze.py --check`).
4. Tanpa sambungan persegi: tidak boleh ada garis potong lurus vertikal/horizontal, fragmen lepas, atau tepi
   transparan di tengah kaki. Kaki digambar utuh dari rok ke sepatu, bukan tempelan patch sepatu.
5. Kaki selalu punya anatomi yang terbaca: paha, lutut (lipatan atau perubahan arah ringan), betis, pergelangan.
   Kaus kaki bergaris mengikuti silinder kaki dan memendek mengikuti perspektif.
6. Kirim ulang LAPORAN.md, manifest, checksum, contact sheet dan pratinjau 1×; `approved:false`.

## F1 atas (PR #91): revisi wajib

| Cel | Masalah | Yang diharapkan |
|---|---|---|
| walk-up-2, walk-up-5, walk-up-8, walk-up-11 | Kaki tumpu jadi tabung merah muda tanpa kulit, tanpa lutut, garis sepatu rata, potongan keras; walk-up-5 ada potongan vertikal; walk-up-11 sepatu kaki ayun terpotong horizontal. Di gerak 1× tampak kedip warna tiap 3 cel. | Gambar ulang kedua kaki penuh: paha kulit di bawah rok, kaus kaki bergaris, lutut sedikit tertekuk (5–10°) pada kaki tumpu, sepatu dengan sol dan tumit seperti cel lain. |
| walk-up-0, walk-up-6 (kontak) | Kaki depan lurus kaku dari pinggul ke tumit, terbaca sebagai tongkat (catatan pemilik: "paha dan betis terlalu lurus"). | Lutut kaki depan sedikit tertekuk saat tumit mendarat; betis sedikit meruncing ke pergelangan; kaki belakang menekuk lebih jelas (tumit mulai terangkat). |
| walk-up-1, walk-up-7 | Noda gelap di bawah sol; walk-up-7 juga buram/smear di kaki. | Sol bersih, garis tajam setara cel lain; hilangkan smear. |
| settle-up-L-0 | Garis putih vertikal (seam) di kaki. | Kaki utuh tanpa seam. |
| stop-up-L/R | Tidak ada cel K4 untuk berhenti dari kaki belakang. | Tambah `stop-up-L-a`, `stop-up-L-b`, `stop-up-R-a`, `stop-up-R-b` (lihat bagian K4). |

## F1 bawah (PR #90): revisi wajib

| Cel | Masalah | Yang diharapkan |
|---|---|---|
| start-down-1 | Pose rusak: kaki seperti lempengan, tidak menyambung ke pinggul, sepatu ganda. | Gambar ulang pose penuh: satu kaki mulai melangkah (tumit terangkat), kaki lain menumpu, satu sepatu per kaki. |
| walk-down-0 | Takik persegi di sisi dalam lutut. | Kontur lutut halus. |
| walk-down-10 | Sepatu terpotong lurus. | Sepatu utuh. |
| walk-down-11 | Fragmen lepas di bawah sepatu kanan dan sepatu terpotong. | Hapus fragmen, sepatu utuh. |
| settle-down-L-0, settle-down-R-0 | Potongan vertikal di kaki. | Kaki utuh tanpa seam. |
| walk-down-0/1/5/6/7/11 (kaki belakang) | Kaki belakang diangkat dengan lutut naik ke arah rok; di 1× terbaca seperti berbaris/melompat, bukan berjalan. | Untuk tampak depan, kaki belakang memendek karena perspektif dan tumit terangkat, tetapi lutut tidak naik melewati tinggi lutut kaki tumpu kecuali tepat di tengah ayunan (walk-down-3/9). |
| stop-down-L/R | Tidak ada cel K4. | Tambah `stop-down-L-a`, `stop-down-L-b`, `stop-down-R-a`, `stop-down-R-b`. |

## Cel K4 vertikal (baru, kedua arah)

Hasil kalibrasi pada art asli 1×: berhenti dari cel dengan kaki tumpu di **belakang** (walk-5 → stop-R-0 dan
walk-11 → stop-L-0) melompat 11,59 u (bawah, 26/60 titik lepas > 9 u) dan 13,13 u (atas, 8/60). Semua titik lepas
lain ≤ 7,72 u. Gerbang K4 tetap **9 u** seperti kiri/kanan. Solusinya sama dengan K4 horizontal:

- `stop-<arah>-<X>-a`: kaki depan menapak, kaki belakang mulai ditarik; tapak kaki tumpu tetap di posisi walk-5/11.
- `stop-<arah>-<X>-b`: kaki belakang dibawa ke samping kaki tumpu, berat bergeser ke tengah; tapak tetap.
- Lalu stop-X-0/1 yang sekarang. Total geser root selama a+b+0 ≤ 15 u; setiap cel ≤ 9 u terhadap posisi kaki depan.
- Lengan: ayunan berkurang bertahap (a: setengah, b: hampir diam), bahu tidak naik.
- Ukuran 224×312, pivot sama, nama berkas persis seperti di atas.

## Gerbang sebelum kirim

```
python3 tools/zila-v2/check_frames.py art/submissions/bedroom-v2-f1-<d> --k4
python3 tools/zila-v2/motion_audit.py art/submissions/bedroom-v2-f1-<d>/base --cycle 60 --k4 --gate 110 --dirs <d> --manifest art/submissions/bedroom-v2-f1-<d>/manifest.json
python3 tools/zila-v2/f1_freeze.py --check
```

Laporkan juga: selip tapak maks, lateral maks, langkah kiri/kanan, legBack K4 per cel, dan foto 1× setiap cel yang
direvisi berdampingan dengan versi lama.
