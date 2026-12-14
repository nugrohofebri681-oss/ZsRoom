# GWK · NPC pilot R2

R2 mempertahankan empat identitas #184. Layout sekarang mengikuti kontrak universal Claude pada 299cd40. Status approved:false dan khusus review. Master transparan ada pada folder art/npc sesuai ID runtime.

| Rupa | Atlas | R2 |
|---|---|---|
| Pemandu wisata | [bali-pemandu](../../../../npc/bali-pemandu/atlas.png) | Idle kedua semua arah. Cel jalan primer tetap dari R1, diregistrasi ulang. |
| Pedagang suvenir | [bali-pedagang](../../../../npc/bali-pedagang/atlas.png) | Idle kedua semua arah dan empat cel menata kain. Satu faktor skala untuk seluruh rangkaian kerja mempertemukan tinggi kepala dengan idle maju. |
| Wisatawan | [wisatawan-a](../../../../npc/wisatawan-a/atlas.png) | Idle kedua semua arah, empat cel duduk, dan walk R1 yang dipertahankan. Pose duduk menunggu pasang ke kursi sebenarnya. |
| Petugas | [petugas](../../../../npc/petugas/atlas.png) | Idle kedua semua arah dan pose walk baru dengan kaki ayun lebih rendah serta pose passing lebih rapat. |

Delapan idle per rupa, 16 walk per rupa bergerak, empat cel kerja pedagang dan empat cel duduk wisatawan. Total 88 cel. Sel 256 × 272, pivot (128,264), skala 246/95 px/u. Tinggi metadata 100/94/98/102 u mengikuti data Claude. Sebagian tinggi gambar terukur sedikit di bawah angka metadata agar margin kepala tetap aman dan masih dalam toleransi validator.

- [Contact sheet idle](contact-sheet.jpg) dan [empat NPC di lukisan GWK](gwk-empat-npc.jpg).
- [Video 1×](gerak-1x.mp4) menunjukkan fase langkah dan pose khusus dengan latar tetap.
- [Renderer desktop](desktop.jpg) · [A05 portrait emulasi](a05-potret.jpg) · [A05 landscape emulasi](a05-lanskap.jpg).
- [Validator resmi](validasi.txt) · [Catatan renderer](renderer.json) · [SHA-256](SHA256SUMS).

Tangkapan renderer memakai empat atlas aktual dan satu potongan Street Theatre R2. Rute wisatawan ditampilkan di plaza hanya di fixture lokal. Belum ada oklusi dari master penuh. Video offline memakai cadence kontrak untuk melihat gerak. Pivot yang sama setiap frame belum membuktikan semua fase kaki tumpu diam sempurna. Kepastian itu, jeda saat berubah arah, pose kerja di balik konter, pose duduk pada kursi, dan A05 fisik masih perlu review sebelum persetujuan dan batch variasi.

[Arsip sumber asli](https://github.com/nugrohofebri681-oss/ZsRoom/tree/arsip/master-seni/sprint2/wave1-revisi-terpadu/npc) · [Koordinasi kontrak](https://github.com/nugrohofebri681-oss/ZsRoom/issues/183)
