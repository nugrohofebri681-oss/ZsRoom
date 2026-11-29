# PREMIUM ART DIRECTION — Zila's Room HD

> Target: **HD 2D illustrated cozy life sim** yang terasa seperti *kelanjutan* lukisan kamar original, bukan gaya baru. Stardew Valley hanya referensi kedalaman gameplay/eksplorasi — **tidak** dijadikan template visual dan tidak ada aset yang disalin.

## 1. Pilar
1. **Hangat & personal** — setiap ruangan menceritakan Zila (foto, catatan, boneka, lilin).
2. **Hand-painted, bukan vektor** — tekstur kuas lembut di atas bentuk organik; tepi sedikit tidak sempurna.
3. **Cahaya bercerita** — lampu kecil, lilin, neon, cahaya jendela; waktu terasa lewat warna.
4. **Mudah dibaca** — siluet jelas di atas lantai; objek interaktif kontras sedang terhadap latar.
5. **Konsisten** — satu perspektif, satu arah cahaya utama, satu palet master.

## 2. Perspektif & skala
| Parameter | Nilai |
|---|---|
| Proyeksi | 3/4 top-down (≈ 35–40° kemiringan), sama dengan kamar original |
| Skala dunia | 1 unit = 1 px pada ruang dunia 1536×1024 kamar; **produksi 2×** (3072×2048) lalu ekspor 1× dan 2× |
| Tinggi karakter dewasa | 104 px dunia (208 px @2×); kepala ≈ 40 % tinggi (chibi) |
| Pintu | 111×145 px dunia |
| Grid lantai | papan kayu 24 px; ubin 48 px |

## 3. Palet master (diambil dari lukisan original)
| Peran | Hex |
|---|---|
| Void / outline terdalam | `#0b080e` `#1b1219` |
| Plum UI / bayangan dingin | `#211624` `#2b1934` `#4a2945` |
| Pink utama | `#dc87a8` `#f0b6ca` `#ffd4e5` |
| Rose aksen / hati | `#e0517a` |
| Kayu | `#5a3a2a` `#7a5038` `#a36d4a` |
| Cahaya hangat | `#ffb066` `#ffd8a0` `#ffe39a` |
| Malam jendela | `#1d1f4a` `#3a3f8a` `#8fa8ff` |
| Daun | `#3f6b3a` `#6c9a4a` |

Aturan: bayangan bergeser ke plum (bukan hitam), highlight ke krem hangat; saturasi tertinggi hanya untuk objek fokus.

## 4. Cahaya
* Cahaya kunci: **kiri-atas** (lampu meja lampu & jendela atas), kehangatan 2700K.
* Cahaya pengisi: ambient plum lembut dari bawah-kanan.
* Bayangan kontak: elips lembut 25 % opacity di bawah objek & karakter; tanpa drop-shadow keras.
* Setiap ruangan diproduksi dalam varian **day / golden / night** atau dengan *light map* terpisah (preferensi: layer cahaya terpisah agar runtime dapat mencampur).

## 5. Karakter
* Zila: rambut coklat gelap panjang dengan pita pink, mata besar coklat dengan 2 kilau, piyama pink kerah putih (outfit dasar). Referensi identitas: `assets/img/ui/portrait_zila.png`.
* Oyen: **perlu keputusan pemilik** — lukisan kamar = tuxedo abu/putih; pose = oranye. Nama "Oyen" lazim untuk kucing oranye.
* Outline 1 px warna gelap lokal (bukan hitam murni); shading 3 tingkat + rim light hangat tipis.
* Animasi: walk 8 frame/arah, idle 4 frame (napas + kedip), run 6 frame, interaksi 2–4 frame loop.

## 6. Lingkungan & props
* Material harus terbaca: kayu berserat, kain berbulu (karpet), keramik mengilap, daun matte.
* Hindari: geometri primitif, rumah kotak datar, furnitur tanpa tekstur, vektor polos, elemen acak tanpa arah.
* Prosedural hanya untuk collision/debug/layout (overlay F3).

## 7. Layering (wajib untuk aset baru)
1. `floor` (opaque) 2. `wall_back` 3. `props_back` (alpha) 4. **objek ber-anchor** (alpha, anchor = titik kontak lantai, dipakai depth-sort) 5. `foreground` (alpha, selalu di atas karakter) 6. `light` (additive) 7. `shadow` (multiply).

## 8. UI
* Bahasa visual HUD sudah ditetapkan (`css/game.css`): panel plum gradien, border `#3a2735`, sudut hati pink, font monospace tebal.
* Ikon: 96 px, gaya painted yang sama dengan ikon hotbar mockup, latar transparan.

## 9. Kriteria penerimaan umum
* Dilihat berdampingan dengan kamar original pada zoom 1× & 2×, aset tidak terlihat "dari game lain".
* Alpha bersih (tanpa halo), tanpa teks/watermark, tanpa artefak AI (jari ganda, objek melebur).
* Ukuran & anchor sesuai spesifikasi; nama file sesuai konvensi `ZR_<kategori>_<nama>_v###@<skala>.png`.
