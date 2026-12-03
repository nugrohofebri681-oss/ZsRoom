# Permintaan Aset untuk Codex — Lemari & Makeup

Status: **draf, belum dipesan.** Tunggu persetujuan pemilik/Creative Director sebelum
batch pertama dibuat. Tidak ada aset yang disetujui otomatis. Kerjakan dalam batch kecil
(satu baris tabel = satu batch), review dulu, baru lanjut.

## Aturan gaya (berlaku untuk semua batch)

- Acuan karakter: set lemari `assets/kamar/lemari-aktivitas-<outfit>-*.webp`
  (chibi hi-res, tinggi 320 px, rambut cokelat panjang dengan jepit bunga pink, mata cokelat).
- Wajah, poni, jepit, dan proporsi kepala:badan **harus sama** dengan outfit maroon/cream.
- Latar transparan, WebP, tanpa sisa potongan sheet di tepi; satu karakter per file.
- Pivot: titik tengah bawah di antara kaki, sama dengan sprite berdiri.
- Nama file mengikuti pola yang ada supaya kode cukup menambah entri di peta aset.

## Daftar

| ID | Prio | Aset | Sumber sekarang | Usulan | Arah/frame | Ketergantungan | Alasan |
|---|---|---|---|---|---|---|---|
| A1 | **P0** | Casual dalam gaya set lemari | `assets/sabang/zila-pantai-*` (wajah & proporsi beda) | `assets/kamar/lemari-aktivitas-casual-{down,left,right,up}.webp`, ±230×320 | 4 arah berdiri + atlas jalan `room-casual` 2 frame/arah | Keputusan CD: casual dipertahankan atau diganti | Konsistensi karakter |
| A2 | **P0** | Duduk di meja per outfit | `assets/kamar/interaksi-desk.webp` 132×117, selalu pink | `interaksi-desk-<outfit>.webp`, ±264×234 (2×) | 1 pose × 7 outfit (maroon, brown, black, white, blue, cream, casual) | Batch 1: maroon + cream dulu sebagai uji | Baju berganti saat duduk |
| A3 | **P0** | Duduk di meja rias per outfit | `interaksi-vanity.webp` 166×120 | `interaksi-vanity-<outfit>.webp`, ±332×240 | 1 pose × 7 | Setelah A2 disetujui | Sama |
| A4 | **P0** | Rebahan di kasur per outfit | `interaksi-bed.webp` 262×119 | `interaksi-bed-<outfit>.webp`, ±524×238 | 1 pose × 7 | Setelah A2 | Sama |
| A5 | P1 | Aktivitas kucing / scroll HP / tidur per outfit | `lemari-aktivitas-{cat,scroll,sleep}-{0,1}.webp`, pink | `lemari-aktivitas-<act>-<outfit>-{0,1}.webp`, 420 px | 2 frame × 3 aktivitas × 7 | A2–A4 | Konsistensi |
| A6 | P1 | Jalan 3 frame untuk outfit lemari | atlas `room-<outfit>` 2 frame | 3 frame/arah seperti `zila-jalan` | 4 arah × 3 | — | Langkah lebih halus |
| A7 | P1 | Close-up wajah untuk makeup | wajah sprite berdiri diperbesar | `makeup-wajah-<outfit>.webp`, ±320×270, mata terbuka, ekspresi netral | 1 per outfit (atau 1 wajah + rambut netral jika baju tidak terlihat) | Anchor `M_FACE` harus diukur ulang | Liner/mascara terlalu kecil |
| A8 | P1 | Idle/ekspresi | tidak ada | kedip + senyum kecil, 2–3 frame, arah down | per outfit | A1 | Karakter terasa hidup |
| A9 | P2 | Ikon alat makeup seragam | `assets/kamar/makeup-*.webp` (56–104 px, ukuran tidak seragam) | 104×104 semua, gaya sama | 12 ikon | — | Rapi di grid |
| A10 | P2 | Thumbnail lemari | memakai sprite down | 96×96 crop dada ke atas | 8 | A1 | Tombol lemari lebih jelas |

## Cara menyerahkan (untuk Codex)

1. Satu batch per PR, kecil; sertakan grid perbandingan dengan sprite maroon.
2. Jangan mengubah kode; cukup aset + catatan ukuran/pivot.
3. Tunggu review pemilik/CD sebelum batch berikutnya.
