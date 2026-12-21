# Wave 4 · Anoi Itam (#261)

Master 2800 × 2000 dengan 6 sektor 1536 × 1024 native. Pasir vulkanik hitam, air jernih, Benteng Jepang dilihat dari luar, meriam tua, pondok dan warung rujak.

- Oklusi berasal dari piksel master. Paket memuat sumber PNG, sektor, metadata overlap, overlay, crop 1:1, screenshot renderer, checksum dan keluaran validator.
- Validator karya dan sprite lock 63 file lulus. Renderer Chromium desktop serta emulasi A05 potret dan lanskap memuat karya dan menjangkau 5 POI serta 2 exit pada checkpoint.
- Geometri integrasi perlu penelusuran terhadap lukisan. Ganti tepi walkable lurus dengan batas yang mengikuti garis pasir hitam kering dan arah pantai. Periksa titik melihat pasir/laut serta tapak pohon, pertahankan benteng hanya dari luar. Sisi selatan telah dilukis sebagai daratan dengan lintasan kerikil. Usulan disimpan di `geometri-usulan.json`, di luar data gameplay.
- `approved:false`. Samsung A05 fisik belum diuji.

Refs #261

Fixture terpisah dengan batas pasir kering dan dua titik pandang yang digeser lulus untuk lima POI serta dua exit pada ketiga viewport. Data gameplay untuk integrasi tetap mengikuti keputusan Claude. Lihat `fixture-garis-pantai/renderer-fixture.json`.
