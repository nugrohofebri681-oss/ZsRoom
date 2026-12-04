# Brief Codex F1 Motion R3: jalan ke kiri (validasi)

Dari: Claude (integrasi). Untuk: Codex (art). **Status: dipesan (2026-12-04).**

- **Kontrak:** `CODEX_BRIEF_ZILA_V2_FOUNDATION.md` §4a, kontrak gerak jalan v2 yang disetujui
  pemilik.
- **Alasan dan ukuran R1/R2:** `F1_MOTION_REVIEW.md`.

## 1. Lingkup

**Hanya arah `left`, outfit pink (`base`):**

- 12 cel jalan;
- 6 cel transisi;
- idle kiri 2 cel. Ini idle F1 yang sudah ada, disertakan supaya audit bisa jalan.

Arah `down`, `right`, dan `up` baru dikerjakan **setelah pemilik menyetujui R3 kiri**. Jangan
membuat outfit lain, animasi lari, atau pose F2.

## 2. Yang harus berubah dari R2

R2 tidak bisa diperbaiki dengan menggeser atau menskalakan. Perubahannya harus ada di gambar:

1. **Cel dilukis utuh.**
   - Badan, rok, lengan, dan kaki digambar dalam satu pose per cel.
   - Tanpa batas potong lurus.
   - Tanpa kaki belakang pucat atau kaus kaki terpotong (`f1-review/kaki-zoom.webp`).
2. **Acuan gerak = R1**: ayunan lengan, badan sedikit condong, profil samping.
   **Kepala dan rambut = idle F1**, seperti R2. Kepala hanya naik-turun mengikuti bob (2–7 px).
   Jangan menggambar ulang wajah per cel.
3. **Profil.** Di tampak kiri, badan menghadap arah jalan, sama dengan turnaround kiri F1, bukan
   ¾ depan. Bahu dan pinggul sedikit memutar, dan lengan berayun berlawanan dengan kaki.
4. **Langkah simetris.** Langkah kiri dan langkah kanan sama panjang: 30 u = 78 px kanvas.
   Kaki mendarat 15 u (39 px) di depan root.

## 3. Rencana kontak (wajib diikuti)

- Root pivot (112, 264). Baris tanah y = 264.
- Arah kiri: depan = x lebih kecil.
- Sepatu tumpu mundur 13 px per cel (5 u), sehingga diam di dunia.

| Cel | Tumpu | Fase | `contact` x (±3 px) |
|---|---|---|---|
| 0 | L | kontak (kaki kanan di belakang, x ≈ 151) | 73 |
| 1 | L | turun | 86 |
| 2 | L | lewat (kaki kanan melewati) | 99 |
| 3 | L | naik | 112 |
| 4 | L | tinggi | 125 |
| 5 | L | turun ke kontak | 138 |
| 6 | R | kontak (kaki kiri di belakang, x ≈ 151) | 73 |
| 7–11 | R | sama dengan 1–5, kaki tertukar | 86 / 99 / 112 / 125 / 138 |

- Bob kepala: titik terendah di cel kontak (0, 6), tertinggi di cel 3–4 dan 9–10. Totalnya 2–7 px.
- Tulis `support` dan `contact` per cel di manifest. Nilainya harus sama dengan yang terlihat di
  gambar.

## 4. Transisi (root tidak bergerak)

| File | Isi |
|---|---|
| `start-left-0.png` | Dari idle: berat pindah ke kaki kanan, kaki kiri mulai terangkat |
| `start-left-1.png` | Kaki kiri maju dan hampir mendarat. Cel berikutnya = walk 0 (kaki kiri kontak di x ≈ 73) |
| `settle-left-L-0.png` | Berhenti saat kaki **kiri** menumpu: kaki kiri tetap di tempatnya, kaki kanan menyusul |
| `settle-left-L-1.png` | Berdiri seperti idle (kedua kaki di posisi idle ±2 u). Kepala dan badan kembali ke idle |
| `settle-left-R-0.png` | Sama, tapi kaki **kanan** yang menumpu |
| `settle-left-R-1.png` | Sama dengan `settle-left-L-1` (boleh sedikit berbeda di lengan) |

- Tiap cel tampil 75 ms.
- Kepala di semua cel transisi = idle (IoU ≥ 0,93).

## 5. Kiriman

```text
art/submissions/bedroom-v2-f1-r3/
  base/idle-left-{0,1}.png
  base/walk-left-{0..11}.png
  base/start-left-{0,1}.png
  base/settle-left-{L,R}-{0,1}.png
  manifest.json      "contract":"walk-v2", "dirs":["left"],
                     "states":{"idle":2,"walk":12,"start":2,"settle":4},
                     "walk":{"cycleUnits":60,"speed":110,"cels":{"left":[{"support":"L","contact":[73,264]}, …]}},
                     "approved":false
  bukti/jalan-left-110.webp, bukti/jalan-left-165.webp   ukuran nyata dan 2×, di lantai kamar
  bukti/berhenti-left.webp                                berhenti dari tiap cel 0–11
  bukti/validator.txt                                     output kedua perintah di bawah
  LAPORAN.md
```

**Periksa sendiri sebelum mengirim:**

```bash
python3 tools/zila-v2/check_frames.py art/submissions/bedroom-v2-f1-r3 --r3
```

```bash
python3 tools/zila-v2/motion_audit.py art/submissions/bedroom-v2-f1-r3/base --cycle 60 --gate 110 --r3
```

- Cek balik arah (kiri ↔ kanan) dilewati sampai arah kanan ada.
- Selain cek balik arah, kedua perintah harus 0 gagal.

## 6. Penerimaan

1. **Teknis:** kedua perintah di atas 0 gagal.
2. **Visual, oleh pemilik**, di `tools/zila-v2/f1-preview.html`. Claude membangun sheet dengan
   `python3 tools/zila-v2/f1_review_build.py --r3 art/submissions/bedroom-v2-f1-r3/base`.
   - Pilih karakter **F1 R3** dan aturan **Usulan**.
   - Jalan ke kiri di 110 u/s dan 165 u/s; mulai dan berhenti di tiap fase.
   - Arah yang belum dikirim memakai renderer OG.

   Yang dinilai:
   - kaki tidak meluncur;
   - tanpa pincang;
   - tanpa kaki tempelan;
   - kepala tetap Zila;
   - transisi mulai dan berhenti terasa alami.
3. Setelah R3 kiri disetujui, **arah kanan, bawah, dan atas** dipesan dengan aturan yang sama.
   Atlas game baru dipasang setelah keempat arah lolos. Sampai saat itu game memakai renderer
   OG.

**165 u/s (Shift) adalah mode cepat sementara.** Cukup terlihat wajar memakai siklus jalan
yang sama. Siklus lari tidak termasuk paket ini.

Kalau ada cel yang tidak lolos, Claude meminta revisi. Claude tidak menambal dengan offset atau
skala.
