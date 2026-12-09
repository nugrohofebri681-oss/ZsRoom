# Lhokseumawe P1.1d — Review konsep lukis Mixue A2 di game asli

**Status: review selesai, rekomendasi: REVISI R2 (kecil).** Artwork belum final, dan latar Mixue di game belum diganti.

Artwork: Draft PR #95, commit `a3139c9` (`art/submissions/mixue-hd/konsep-A2.webp`, 1536×1024, RGB opak).
Cabang review: `claude/mixue-a2-konsep-review` (dari `a3139c9`). Tidak ada merge, `main` tidak disentuh.

Semua uji: emulasi Chromium (Playwright), **bukan HP fisik**.

## Ringkasan

| Area | Hasil |
|---|---|
| Komposisi, dua konter, bentuk furnitur | **bagus.** Cocok dengan A2, kasir merah dan meja ambil kayu terbaca sebagai dua tempat |
| Geometri dan navigasi | **lulus.** Semua benda tepat di rect A2, 9/9 titik terjangkau, kedua konter masuk kamera portrait A05 |
| Keseragaman gaya dengan Bedroom V2 | **belum.** Terlalu halus: gaya lukis/ilustrasi, bukan pixel-art; outline gelap hampir tidak ada; lantai mulus |
| Kesiapan 25 layer oklusi | **belum bisa dari lukisan opak.** Potongan kotak menimpa Zila dengan lantai, ekstraksi otomatis gagal pada benda pucat |

## 1. Preview di game asli

`node tools/lokasi/preview-mixue.cjs --bg art/submissions/mixue-hd/konsep-A2.webp --out docs/lhokseumawe/p1_1/review/preview` → **7/7 lulus**.

- Latar 1536×1024 = dunia 1536×1024 (1 px = 1 u, tidak diskalakan ulang).
- Zila memakai sprite D Pink Kesayangan 95 u, atlas yang sama dengan game.
- Viewport:
  - desktop 1536×900;
  - **Samsung A05** 360×800 DPR 2, UA Android, sama dengan `test-android-a05.cjs`;
  - landscape 800×360.
- Pose:
  - kasir;
  - meja ambil;
  - depan meja (kursi depan, membelakangi kamera);
  - belakang meja (sisi kursi belakang, hadap kamera);
  - belakang Snow King;
  - samping tali antre.
- Lembar ringkas: `review/preview-hp.jpg`. File per viewport dan pose ada di `review/preview/`.
- Pembanding `?lok=lama` masih membuka Mixue lama dengan kit mati: `review/preview/pembanding-lok-lama.jpg`.

Catatan kamera:
- Definisi Mixue P1 masih memakai batas kamera art lama (`area` x 330–1215), jadi di portrait Snow King (x 1290) tidak bisa dicapai kamera.
- Preview memakai `area` ruangan A2 (x 126–1412, tinggi 910 seperti P1), sehingga skala layar portrait tetap **k 0,633**, sama dengan P1.
- Saat integrasi nanti, `area` di `kota/mixue.js` harus diganti ke nilai ini. Ini perubahan data, bukan gameplay.

## 2. Keseragaman gaya: Mixue vs Bedroom V2

Gambar: `review/gaya-kamar-vs-mixue.jpg` (kiri kamar, kanan Mixue). Baris atas: di game dengan Zila. Baris bawah: detail 3× tanpa filter.
Angka: `review/metrik-gaya.json`, dibandingkan dengan `assets/kamar/latar-kamar-bersih.webp` (latar kamar yang benar-benar dipakai game).

| Metrik | Kamar | Mixue | Arti |
|---|---|---|---|
| Detail (Laplace rata-rata), seluruh ruang | 23,5 | 19,4 | Mixue sedikit kurang detail |
| Detail lantai | 21,0 (kayu) | **10,2** (keramik) | lantai Mixue separuh tekstur kamar |
| Detail meja | 35,0 | **20,7** | furnitur Mixue jauh lebih halus |
| Tepi tajam, seluruh ruang | 0,38 | 0,30 | |
| Piksel outline gelap, meja | 0,47 | **0,02** | Mixue hampir tanpa outline gelap |
| Saturasi | 0,54 | 0,37 | Mixue lebih pucat |
| Kecerahan | 0,50 | 0,81 | Mixue jauh lebih terang (kamar adegan malam, jadi selisih ini sebagian wajar) |

| Aspek | Penilaian |
|---|---|
| Garis/outline | **beda.** Kamar: outline plum-coklat gelap 1–2 px di setiap benda. Mixue: tepi lembut tanpa garis gelap |
| Tekstur pixel-art HD | **beda.** Kamar: kelompok piksel jelas, dithering di karpet dan kayu. Mixue: gradasi halus seperti ilustrasi digital, marmer lantai mulus |
| Detail furnitur | bentuk bagus dan alami. Detail permukaan lebih sedikit dari kamar |
| Sudut perspektif | **cocok.** Dinding belakang frontal, lantai top-down oblique, dinding samping tipis, sama dengan kamar |
| Cahaya dan bayangan | hangat dan lembut, ada bayangan kontak. Cahaya jendela kiri bagus. Secara keseluruhan terlalu putih/pucat |
| Proporsi Zila | cocok dengan skala A2: konter setinggi pinggang, meja di pinggul. Zila tidak melayang atau tenggelam di semua pose |
| Ketajaman | Mixue lebih lembut dari kamar, terutama di lantai dan permukaan meja |

**Kesimpulan:** dugaan pemilik benar. Mixue terasa lebih halus daripada Bedroom V2, hampir seperti gaya lain. Yang diperlukan adalah **pass pixel-art pada lukisan yang sama**: outline gelap, kelompok piksel, dan tekstur lantai. Tidak menggambar ulang interior, tidak menurunkan resolusi, dan tidak memakai filter pixelate otomatis.

## 3. Geometri dan navigasi

Overlay: `review/konsep-navigasi.jpg`. Perbandingan: `review/blockout-vs-konsep.jpg`.

| Cek | Hasil |
|---|---|
| 9 titik interaksi terjangkau dari pintu (`blocked()` milik game) | lulus 9/9 |
| Berdiri di tiap titik memilih objek yang benar (`resolve()`) | lulus 8/8 |
| Lajur antre (x 620–730) bebas | lulus. Di lukisan hanya ada lantai |
| Tali antre tidak menabrak karakter | lulus. Solid 8 u (x 612–620), kaki Zila ±15 u. Tiang lukis x 610–622 masih di dalam jarak itu |
| Kursi bisa dipakai | titik duduk T2 (385,862) dan T4 (1150,876) bebas. Kursi depan dan belakang ada di semua meja |
| Dua konter di portrait A05 | lulus. Di kasir kamera x 448–1017, di meja ambil x 501–1070 |
| Zila melayang atau tenggelam | tidak ada di 6 pose |

Perbedaan geometri:
- Anchor furnitur yang bergeser: **tidak ada**.
- Perbedaan visual yang dicatat Codex:
  - alas tiang tali 12 px (solid tetap 8 u);
  - papan menu lebih pendek, berhenti di y 151;
  - bingkai lebih tebal.
- Ketiganya tidak memengaruhi gameplay.

**Perbaikan dari sisi Claude (data, bukan art):**
- Potongan oklusi tali antre di rancangan saya salah. Tali memanjang ke arah kedalaman tapi saya beri satu garis dasar di y 628, sehingga potongannya digambar di atas wajah Zila yang berdiri di sampingnya.
- Sekarang hanya **dua tiang** yang menjadi potongan (no. 8 tiang atas, base 456; no. 26 tiang bawah, base 628). Garis tali yang rendah dan tipis tetap di bawah karakter.
- Total potongan menjadi 26: 25 benda, dengan tali antre dihitung dua tiang.
- Bukti: `review/preview/desktop-samping-tali.jpg`.

## 4. Kesiapan layer oklusi

Lembar: `review/oklusi-25.jpg`, data: `review/review-konsep.json`. Uji ekstraksi: `review/uji-ekstraksi-otomatis.jpg`.

**Temuan utama:** lukisan opak dengan potongan kotak **tidak layak** sebagai oklusi final.
- Kotak ikut membawa lantai di sekitar benda.
- Di game, kotak itu menimpa badan Zila. Contoh paling jelas: di belakang Snow King, Zila hilang hampir seluruhnya dan hanya ujung rambutnya yang terlihat.
- Di belakang kursi belakang, ada potongan lantai horizontal di atas sandaran.

Uji ekstraksi otomatis (siluet dari beda warna terhadap lantai sekitar):

| Benda | Hasil siluet otomatis | Catatan |
|---|---|---|
| Meja ambil (5) | rapi | kontras kayu-oranye vs lantai tinggi |
| Konter kasir (1) | rapi (kontras 67) | merah vs lantai |
| Mesin es krim (2) | **bolong** | logam pucat, tertutup konter, kontras dasar 6,7 |
| Rak gelas (6) | **bolong** | gelas putih-pink pucat, kontras dasar 4,7 |
| Sandaran kursi (10–20) | sebagian | dudukan pink mendekati warna lantai |
| Snow King (21) | **gagal** (±15% tertangkap) | patung putih di atas lantai krem |
| Tanaman (22–25) | daun rapi, pot sebagian | pot terakota mendekati lantai |
| Meja (9, 12, 15, 18) | **gagal** | marmer putih hampir sama dengan lantai |

Apakah area di belakang benda perlu dilukis ulang?
- **Tidak**, untuk oklusi. Benda tetap ada di latar, lalu potongan benda yang sama digambar lagi di atas Zila hanya saat Zila berada di belakangnya.
- Yang dibutuhkan adalah **topeng alpha per benda yang tepat piksel**, diekspor Codex dari sumber registrasinya sendiri. CATATAN Codex menyebut furnitur dilukis terpisah lalu digabung, jadi sumbernya ada.
- Pelukisan ulang di belakang benda baru diperlukan kalau suatu benda harus bisa dipindah atau dihilangkan. Itu tidak direncanakan.

Syarat potongan (masuk brief R2):
- PNG RGBA 1536×1024 per benda.
- Piksel benda **identik** dengan latar R2, supaya tidak ada pinggiran ganda.
- Tepi anti-alias maksimal 1 px, tanpa halo lantai.
- Bayangan kontak tetap di latar, tidak ikut potongan.
- Benda yang bertumpuk hanya berisi pikselnya sendiri: kursi belakang tanpa tepi meja, mesin dan freezer tanpa konter.

## 5. Daftar perbaikan visual (R2, kecil)

Detail di `CODEX_BRIEF_MIXUE_R2.md`.

1. **Pass pixel-art** di seluruh lukisan pada 1536×1024. Tidak menurunkan resolusi atau memakai filter:
   - outline plum-coklat gelap 1–2 px di semua furnitur, konter, mesin, tanaman, dan patung (seperti kamar);
   - pewarnaan bertingkat dengan kelompok piksel yang jelas, bukan gradasi halus;
   - dithering ringan di bayangan.
2. **Lantai keramik**:
   - nat yang tegas;
   - variasi warna per ubin dan sedikit dithering;
   - tekstur sekelas lantai kayu kamar, tetapi tetap terbaca sebagai lantai kosong (tanpa benda kecil di lajur).
3. **Warna dan cahaya**:
   - saturasi sedikit naik (target ±0,45);
   - putih dinding dan lantai sedikit lebih hangat dan gelap (target kecerahan ±0,70);
   - siang hari tetap terang, cahaya jendela kiri dipertahankan.
4. **Kontras tepi benda pucat**: meja marmer, Snow King, rak gelas, dan mesin diberi outline gelap dan bayangan kontak yang jelas, supaya terbaca di HP dan tidak menyatu dengan lantai.
5. **Topeng oklusi**: 26 potongan alpha (daftar di §4 dan `layout-kandidat.json` → `A2.occ`), diekspor dari R2.
6. **Tetap sama**: komposisi, posisi semua benda (±0 px), ukuran, lantai jalan, pintu, papan, dan isi dinding.

## 6. Rekomendasi

**Belum bisa disetujui final. Perlu revisi R2 kecil:** pass gaya pixel-art + topeng oklusi.

Komposisi, geometri, dan navigasi sudah lulus dan **tidak perlu diubah**. Interior tidak digambar ulang.

Setelah R2 masuk:
1. `preview-mixue.cjs --bg <R2>` dan `review_konsep.py` dijalankan lagi.
2. Potongan diuji di game, termasuk Zila di belakang Snow King, kursi, dan tiang tali.
3. Diserahkan ke pemilik.

Pose Pink 12 frame, NPC, D'Mentai P2, dan merge PR #92/#93/#95 tetap **tidak** dikerjakan.
