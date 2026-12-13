# P01B · Zila menggigit es krim cone

Revisi Policy R untuk [Draft PR #122](https://github.com/nugrohofebri681-oss/ZsRoom/pull/122) dan [Issue #116 A2](https://github.com/nugrohofebri681-oss/ZsRoom/issues/116). Zila Pink menunjukkan antusiasme sebelum gigitan pertama, menyipit sambil menyentuh pipi ketika giginya ngilu, lalu tertawa. Pada gigitan akhir, ia menghabiskan potongan waffle dan memberi kedip jahil. Frame utuh mengikuti shell Oyen.

- [Perbandingan sebelum dan sesudah](bite-before-after.png) · [Contact sheet](contact.png) · [Onion skin](review-makan-cone-original.jpg)
- [Normal](normal.mp4) · [Pelan 3×](slow.mp4) · [Android portrait saat ngilu](android-portrait.png) · [Android habis](android-4-habis.png)
- [Master PNG](masters.zip) · [Asli ImageGen penuh](bite-penuh-source.png) · [Asli ImageGen sebagian](bite-sebagian-source.png)
- [Audit revisi dan hash cel yang dipertahankan](bite-audit.json) · [Timing](timing-audit.json) · [Validator](validator.txt) · [Browser](browser.json) · [SHA-256](SHA256SUMS.txt)

## Kontrak

Scene makan-cone memakai klip gigit. Kunci item jilat tetap sesuai kontrak inventory. Durasi setiap aksi 1800 ms dan cue perubahan level tetap 1115 ms dalam cel kontak indeks 4. Klip dan status ada di manifest popup terbaru. Folder runtime lama dipindahkan ke makan-cone. Aksi tersedia dalam mode review.

| Level awal | Klip | Level akhir | Visual |
|---|---|---|---|
| 100% | gigit@penuh | 75% | Gigit soft serve, tarik cone, reaksi ngilu dan permukaan lebih rendah. |
| 75% | gigit@sebagian | 50% | Gigit porsi yang sudah berkurang, kembali ke idle sebagian. |
| 50% | gigit@sebagian | 25% | Gigit porsi sebagian, lalu tampilkan idle hampir dengan sisa waffle kecil. |
| 25% | gigit@hampir | 0% | Gigit waffle terakhir, kedip jahil lalu tangan kosong. |

Stage sebagian melayani 75% dan 50% pada konfigurasi Claude. Kedua klik membuka dari porsi sebagian, sehingga tidak ada lompatan ke cel penuh. Pada 25%, adegan langsung menuju sisa waffle kecil. Porsi sebagian sudah terkena gigitan dengan permukaan tidak rata. Tekstur lekuk gigi sengaja tetap halus agar bentuk soft serve tetap terbaca, dan paling jelas pada master atau playback pelan.

Cel antusias awal, idle penuh dan kedip, idle hampir, seluruh gigitan waffle terakhir serta idle habis dipertahankan. Audit memuat SHA-256 untuk setiap cel runtime yang dipindahkan dengan byte identik. Presentasi ngilu dilukis bersama tangan dan cone pada satu cel. Tidak ada pergeseran cue maupun perubahan engine. Lima gambar sumber lama tetap tersimpan sebagai riwayat visual.
