# Sanur S03 · perluasan promenade selatan (#206)

- Master PNG 1536 × 1920 dengan S02 1536 × 1024 dan layer bunga asli utuh sampai tingkat piksel.
- Ilustrasi baru menambahkan kios pasar seni, penyewaan sepeda, warung kopi dan parkir. Sumber outpaint native disimpan di `revisi/raw/`.
- 20 oklusi berasal dari master. Overlay dan potongan resolusi asli ada di `revisi/`.
- Renderer desktop serta ukuran A05 potret/lanskap diuji. Zila berjalan dari S02 ke S03 menggunakan kontrol keyboard pada fixture geometri, dengan POI asli tetap terjangkau.
- Integrasi yang perlu dilakukan Claude ada di `revisi/geometri-usulan.json`: jalur selatan, objek, hotspot dan posisi baru exit GWK. Dimensi runtime pada base masih 1536 × 1024. Fixture validasi memakai dimensi usulan tanpa mengubah engine.
- Ada perubahan halus arah bayangan dan skala sambungan batu di y=1024. S02 dipertahankan identik sesuai brief.
- `approved: false`. Perangkat A05 fisik belum diuji.

Refs #206
