# GWK · Ungasan (`bali-gwk`): persiapan data Sprint 3 Batch 2

GWK adalah peta Wave 1. Sprint 2 hanya menyimpan tile runtime (`assets/dunia/bali-gwk/`), tanpa master lossless. Folder ini disiapkan Claude supaya kontrak dan pemeriksaan Batch 2 (`docs/sprint3/KONTRAK_PRODUKSI_BATCH2.md` §3) bisa dipakai untuk GWK.

| File | Isi |
|---|---|
| `latar.png` | 16 tile webp runtime yang digabung tanpa kompresi ulang, 3400×3200. **Acuan komposisi saja**: kualitasnya lossy dari asal, jadi tidak boleh menjadi piksel akhir dan tidak boleh dipotong kembali ke `assets/`. |
| `oklusi/<id>.png` | 17 mask oklusi dari atlas `oklusi.webp` (alpha > 127) pada posisi data `occ`. Pikselnya = `latar.png`. |
| `seni.json` | Base oklusi = data runtime = `docs/sprint3/GEOMETRI_BEKU.json`. |
| `sektor.json` | Grid lukis ulang 3×4, sektor 1536×1024, x 0/932/1864, y 0/725/1451/2176, overlap ≥ 298 px. |

- Tidak ada `sektor/`: Codex melukis seluruh sektor native dari awal ke `s3/`, dengan `latar.png` sebagai acuan komposisi.
- Geometri tidak berubah (`node tools/dunia/beku-geometri.cjs --cek`).
- `potong_zona.py --cek` dan `oklusi_ulang.py --cek` lulus pada folder ini.
- `approved:false`.
