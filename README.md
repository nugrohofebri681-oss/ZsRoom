# Arsip master seni lossless — ZsRoom

Branch ini hanya untuk arsip. Branch ini **tidak pernah di-merge** ke branch mana pun dan tidak dibaca oleh game.

Isinya adalah master PNG lossless (atau `masters.zip` lossless) dari kiriman Codex, apa adanya, tanpa kompresi ulang. Runtime webp di game dibuat dari file ini.

## Cara verifikasi

Setelah clone atau unduh ZIP branch ini, jalankan:

```bash
sha256sum -c SHA256SUMS.txt
```

Semua baris harus `OK`.

## Cara mengunduh (pemilik)

- **Lewat web:** buka branch `arsip/master-seni` di GitHub, lalu pilih Code → Download ZIP.
- **Lewat git:**

  ```bash
  git clone --single-branch -b arsip/master-seni https://github.com/nugrohofebri681-oss/ZsRoom.git zsroom-master
  ```

## Aturan

1. **Hanya menambah.** File yang sudah ada tidak boleh diubah atau dihapus. Revisi disimpan dengan nama baru, misalnya `-r2`.
2. **Satu commit per kiriman.** Setiap commit memperbarui `SHA256SUMS.txt` (path relatif dari root branch ini).
3. **Struktur folder:** `<lajur>/<adegan atau paket>/...`, misalnya `p1_4/k1-oyen-elus/`, `k2/blue/oyen-elus/` atau `m1/m1-s/`.
4. **Hapus salinan workspace hanya setelah verifikasi.** Salinan di workspace Codex atau di `art/submissions/` baru boleh dihapus setelah clone baru branch ini lulus `sha256sum -c`.
5. **Kenapa bukan Release?** Lampiran GitHub Release tidak bisa diunggah dari lingkungan cloud. Claude ditolak membuat release (403) dan mengunggah biner (415). Codex ditolak di `uploads.github.com`.

   Branch git bisa di-push, permanen, lossless, dan terlihat oleh pemilik. File yang sama dengan `art/submissions/` memakai blob git yang sama, jadi tidak menambah ukuran repo.
