# Review K2 sampel 1 — `oyen-elus` piyama biru (PR #150)

Status: **lolos review Claude sebagai pilot**. Entri tetap `status: "review"` dan `approved: false`. Hanya pemilik yang menyetujui.

## Hasil visual (contact sheet Pink vs biru, onion-skin, MP4 normal dan pelan)

- **Pakaian sesuai sprite lemari biru.** Ada kemeja lengan pendek dengan pinggiran putih, kantong, motif bintang, dan celana pendek bintang. Tidak ada kaus kaki bergaris dan tidak ada tepi sisa pink.
- **Yang tetap sama dengan Pink:**
  - wajah, rambut, dan jepit bunga;
  - ekspresi per frame, yaitu idle → angkat tangan → elus → mata merem tertawa → tangan kembali;
  - Oyen;
  - framing.
- **Kontak tangan dan kepala Oyen di elus-01/02 terbaca jelas** pada 1× dan 3×.
- **Catatan kecil, tidak memblokir:**
  - letak bintang dan lipatan kain sedikit berganti antar cel;
  - pada kecepatan normal ini tidak mengganggu.

  Polish bisa dilakukan di ronde akhir sebelum approval.
- **Ukuran kanvas.** Kanvas 960×960 mengikuti entri Oyen asli, bukan 960×720 yang tertulis di brief umum. Ini benar: adegan Oyen memang memakai kanvas persegi.

## Integrasi (`claude/s1-k2-pilot`)

- **Manifest selektif.** Hanya `scenes["oyen-elus"].outfits.blue` yang ditambahkan. `ms`, `kunci`, dan entri `original` tidak berubah.
- **Perbaikan "Ajak main".** Tombol ini hanya muncul kalau klip `oyen-main` ada untuk outfit yang dipakai.
  - Di piyama biru, tombol disembunyikan. Aksi yang tersedia: Elus, Kasih camilan, Ngobrol.
  - Sebelumnya tombol ada tapi mati karena `ZAdegan.buka` menolak adegan tanpa frame biru.
  - Frame Pink tidak pernah dipinjam.
- **`test-k2` sekarang memakai art biru asli.** Fixture hanya dipakai untuk potret dan pose duduk yang belum ada.
  - Q2 memeriksa outfit tanpa art K2 (maroon).
  - Uji baru Q9 memeriksa "Ajak main" per outfit.
  - Hasil: **9/9 lulus**.

## Berikutnya (paket pilot, bertahap, satu PR per kelompok)

1. `cermin-ngaca` biru
2. `kasur-tidur` biru (tidur dan bangun, termasuk `bangun-04b`)
3. 8 potret inti biru
4. 2 pose duduk biru (`up`, `down`)

`oyen-main` biru dan tujuh outfit lain tidak dikerjakan sebelum pilot disetujui pemilik.
