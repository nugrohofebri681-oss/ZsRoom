# P1 Zila netral: review A/B

Status: **menunggu keputusan pemilik.** A dan B sama-sama kiriman Codex dan `approved:false`.
Enam ekspresi lain **tidak** diproduksi sampai versi netral disetujui.

| Versi | Commit | File runtime |
|---|---|---|
| **A**, awal (dipertahankan, byte sama) | `39e8f57` | `art/submissions/p1-portrait/zila/netral-192.webp` |
| **B**, R2 (perbaikan kecil) | `4ea5935` | `art/submissions/p1-portrait/zila/r2/netral-192.webp` |

Permintaan pemilik ("perbaikan alternatif kecil tanpa desain ulang wajah atau ubah framing") sudah
dipenuhi oleh B. Codex mengirimnya di PR #77 yang sama.

`retouch.json` mencatat:

- alpha A dipakai ulang piksel demi piksel;
- RGB hanya berubah di empat area: dua iris dan dua jepit, total 9.598 piksel;
- framing, poni, siluet rambut, proporsi wajah, dan outfit sama dengan A.

## Di UI dialog yang asli

Lembar perbandingan: `netral-ab/netral-ab.webp`. Lembar ini dibuat dari renderer ZDialog PR #76
(`tools/p1/dialog-preview.html`).

| Ukuran | Viewport | Slot | Gambar |
|---|---|---|---|
| 96 px | desktop 1280×800 | 96×96 | 92×92 |
| 64 px | ponsel 390×844, sentuh, emulasi | 64×64 | 60×60 |

- A dan B memakai slot yang persis sama. Art termuat (bukan crest), tanpa error JavaScript
  (`netral-ab/geometry.json`).
- Pratinjau langsung: `tools/p1/portrait-ab.html`. Tersedia mode berdampingan dan mode kedip A ⇄ B
  di bingkai yang sama.

**Belum diuji di HP fisik.**

## Dibanding F1 (master turnaround F1, tampak depan)

| Aspek | F1 | A | B |
|---|---|---|---|
| Ukuran iris | Besar, hampir mengisi bukaan mata. Satu highlight putih besar di kiri atas, bawah amber | Oval lebih sempit, sklera terlihat di kedua sisi. Ada pantulan biru kecil | Oval sedikit **lebih sempit** dari A. Highlight satu titik putih dan amber bawah, lebih mirip F1; pantulan biru hilang |
| Jepit bunga | 5 kelopak bulat terpisah, tengah krem, garis gelap | Kelopak lebar dan bulat, rapat | Kelopak lebih terpisah dan meruncing ke tengah, lebih dekat ke F1 |
| Di 96 px | — | Terbaca | Hampir sama dengan A. Beda paling terlihat di highlight mata |
| Di 64 px | — | Terbaca | Praktis tidak bisa dibedakan dari A |

Catatan: potret menghadap 3/4, sedangkan F1 tampak depan, jadi iris memang tampak lebih sempit di
mata yang jauh. B memperbaiki gaya highlight dan jepit, tetapi **ukuran iris justru sedikit lebih
kecil** dari A. Kalau yang dimaksud pemilik adalah iris sebesar F1, A maupun B belum memenuhinya.

**Keputusan pemilik 2026-12-04: B (R2).** Terpasang sebagai `ZUI.PORTRAITS.zila.netral`; lihat `README.md`.

## Langkah berikutnya (pemilik memilih)

1. **Setujui A** atau **setujui B**. Claude lalu memasang `netral-192.webp` sebagai
   `ZUI.PORTRAITS.zila.netral` di branch P1, dan baru sesudah itu enam ekspresi lain dipesan.
2. **Minta C** (draf permintaan, belum dikirim): dari B, perbesar iris secara seragam agar mengisi
   ±75–80% lebar bukaan mata seperti F1, dengan sklera tetap terlihat tipis di sisi luar.
   Pertahankan highlight dan jepit B. Kelopak, arah pandang, alpha, dan framing tidak berubah; hanya
   area iris yang berubah. Bukti: lembar A/B/C di ZDialog 96/64 px.

## Membuat ulang bukti

```bash
node tools/p1/portrait_ab_evidence.cjs docs/bedroom-v2/p1/netral-ab
```

```bash
git show origin/claude/f1-motion-r2-review:art/submissions/bedroom-v2-f1/master/turnaround-down.png > /tmp/f1-down.png
```

```bash
python3 tools/p1/portrait_ab_sheet.py docs/bedroom-v2/p1/netral-ab /tmp/f1-down.png
```
