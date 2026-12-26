# Brief Batch K1: aktivitas kamar (ZAdegan, gaya popup Oyen)

Issue: #110 (diperbarui). Dasar: Batch P (popup frame utuh ZAdegan), Policy R (`docs/character/ZILA_PERSONALITY_BIBLE.md`), acuan ekspresi #130, potret #132.

**Pembagian kerja (Workflow Q):**
- Codex: ilustrasi, ekspresi, pose, animasi.
- Claude: config adegan, dialog, gameplay, wiring, review.
- Tidak ada engine baru. Semua adegan memakai ZAdegan seperti Batch P.

**Batas.**
- **Pink original saja.** Tujuh outfit lain (K2) **tidak** diproduksi sebelum pemilik selesai meninjau standar visual Batch P.
- Sprite utama dan lock tidak berubah.
- `status: "review"`, `approved:false`.
- Satu Draft PR per adegan (atau dua yang berkaitan), base `claude/p1_4-adegan-oyen`.
- Popup Oyen dipertahankan: bentuk shell, ukuran, tombol dan hati sama. Yang baru hanya frame di dalamnya.

## Kontrak teknis (sama dengan Batch P)
- Frame utuh `item: "dalam-frame"`, kanvas 960×720 (4:3); adegan Oyen 960×960 (1:1).
- Klip `idle` (loop, boleh kedip) + klip aksi 6–12 frame. `ms` per frame. `kunci` = frame kontak.
- `ubah` = ms ketika state berubah (lihat CODEX_KONTRAK §3.5).
- Tahap visual memakai `<klip>@<tahap>` bila keadaan sebelum dan sesudah berbeda (seperti `idle@dibuka` pada kado). Keadaan sesudah aktivitas **harus** terlihat di idle akhir: kasur rapi tetap rapi, surat yang sudah dibuka tetap terbuka.
- Ekspresi mengikuti busur **sebelum → selama → sesudah** (Bible §15). Kunci ekspresi §4. Wajah konsisten dengan #130/#132.
- Bukti: contact sheet, MP4 normal + pelan, validator `tools/inti/review_seni.py`, uji di `?seni=review` desktop + A05.

## Adegan

| # | sceneId | Objek kamar | Klip | Busur emosi (Policy R) | Perubahan state (Claude) |
|---|---|---|---|---|---|
| 1 | `kasur-tidur` | Kasur (Rebahan) | `idle`, `tidur` (menguap → rebah → mata terpejam, napas), `bangun` (menggeliat, mata setengah) | **tidur:** capek → ngantuk → tenang. **bangun:** ngantuk → kesal lucu ("lima menit lagi") → senang | energi pulih, waktu berganti |
| 2 | `kasur-hp` | Kasur | `idle` (rebahan scroll), `ketawa` (video lucu), `kaget` | iseng → ketawa / kaget → ngantuk ("satu video lagi") | mood +, energi sedikit − |
| 3 | `meja-belajar` | Meja belajar (duduk) | `idle` (menulis), `belajar` (fokus → menopang dagu bosan → semangat lagi), `beres` | fokus → bosan → puas ("Yehhh beres!") | tugas hari ini selesai |
| 4 | `meja-ketik` | Laptop | `idle` (mengetik), `ketik` (cepat, berhenti mikir, lanjut) | fokus → penasaran → puas | (dipakai aplikasi laptop yang ada) |
| 5 | `jurnal-tulis` | Meja belajar + buku catatan (item `buku.catatan`) | `idle`, `tulis` (buka buku → menulis → senyum kecil → tutup) | fokus → malu/senang kecil | entri jurnal +1 |
| 6 | `baca-surat` | Item surat (baru, barang cerita) | `idle`, `buka` (amplop dibuka), `baca` (membaca, ekspresi berubah), `idle@dibuka` | penasaran → malu / terharu / ketawa, **sesuai isi surat** (seperti kado) | surat `tertutup → dibaca` |
| 7 | `cermin-ngaca` | Cermin | `idle`, `ngaca` (merapikan rambut, muter badan, pose) | iseng → puas **atau** ragu ("baguss ga si?") | — |
| 8 | `rias-skincare` | Meja rias + item `skincare.pelembap`, `makeup.bedak` | `oles-krim`, `bedak` (dua klip dalam satu adegan) | fokus → segar/puas; sesekali ragu | `dipakai` +1 per item |
| 9 | `meja-rapikan` | Meja belajar | `idle@berantakan`, `rapikan` (ambil, susun, tepuk), `idle@rapi` | kesal lucu ("berantakan kali") → fokus → puas ("Rapi! Tumben hehe") | meja `berantakan → rapi` (terlihat di idle) |
| 10 | `oyen-elus`, `oyen-main` | Oyen (popup Oyen, 1:1) | `elus` (gemas, menguyel pipi), `main` (mainan bulu: Oyen menerkam → kaget → ketawa) | gemas / kaget → ketawa / jahil | mood + |

**Urutan yang disarankan:**
1. 10 (Oyen, memperluas popup yang disukai pemilik)
2. 1 (tidur/bangun)
3. 3 (belajar)
4. 9 (rapikan)
5. 6 (surat)
6. 7 (cermin)
7. 8 (skincare)
8. 2 (HP)
9. 5 (jurnal)
10. 4 (ketik)

Codex boleh mengerjakan adegan berikutnya selama adegan sebelumnya ditinjau.

## Yang dikerjakan Claude setelah art lolos
- Entri `ADEGAN.aktivitas` per adegan (`seni`, `klip.aksi`, cue `ubah`), dialog per busur dengan variasi saat diulang (Bible §15.5), dan jalur dari objek kamar yang sudah ada (label `LABEL` di `room.js`).
- Item baru `surat.*` (isi sebagai data, seperti kado), state meja `berantakan/rapi`.
- Uji: alur normal dari objek, batal, ulang, save/load, pindah map.

## Objek tambahan K1 (art Codex, bukan adegan)

Keputusan pemilik K1-A: camilan Oyen tidak boleh berhenti setelah 3 camilan awal habis.

**Sudah jalan tanpa art** (`inti/kamar.js`, `ZToples`):
- Toples camilan di kamar.
- Zila mengambil camilan dari toples ke tas, paling banyak 3 sekaligus di tas.
- Toples terisi lagi sampai 6 sekali sehari.
- Nanti toko (Indomaret dan lainnya) mengisi toples lewat `ZToples.isi(n)`.
- Tidak ada lapar, kematian atau hukuman untuk Oyen.
- Selama belum ada gambar, toples dibuka dari popup Oyen (tombol "Ambil camilan di toples"). Tidak ada gambar pengganti di kamar.

**Diminta dari Codex.** Satu Draft PR `codex/art/k1-toples-camilan`, status `review`, `approved:false`:

| Aset | Ukuran | Keterangan |
|---|---|---|
| `toples-camilan` objek kamar | sesuai skala latar `latar-kamar-bersih` (sekitar 40–56 px tinggi dunia) | Toples kaca kecil bertutup, berisi camilan ikan, tutup pink pucat. Diletakkan di lantai dekat kasur kucing atau di rak bawah. Diberi tiga varian `penuh`, `sedikit` dan `kosong`, anchor di dasar, dan tanpa bayangan lantai tertanam (bayangan dibuat game). |
| ikon inventaris (opsional) | 512 px, gaya #126 | Hanya bila toples kelak bisa dipindah. Untuk sekarang tidak wajib. |
| klip popup Oyen `ambil-camilan` (opsional, 1:1, 960×960) | 6–8 frame | Zila membuka toples dan Oyen langsung menoleh. Busur ekspresi: iseng → ketawa. Boleh digabung dengan adegan `oyen-main`. |

Gaya: lukisan kamar yang ada, palet latar, garis lembut. Jangan mengubah latar kamar, lemari atau sprite.

Setelah lolos, Claude memasang:
- titik interaksi `toples` di `room.js` (label "Toples camilan · Ambil");
- varian gambar mengikuti stok.

## Konsep jangka panjang: buket bunga (belum diimplementasikan)

Keputusan pemilik K1-A: buket **tetap segar**. Tidak ada aturan layu berdasarkan waktu nyata.

Yang sudah ada sekarang:
- `cond: 'layu'` dan ikon layu #126 tetap ada di data, tetapi tidak ada kode yang mengubah buket menjadi layu.
- Buket sudah bisa ditaruh di meja, meja rias dan rak (`tempat: ['meja','rias','rak']`), jadi berfungsi sebagai dekorasi.

Arah nanti, hanya bila dibutuhkan:
1. **Pajang di vas:** bila Codex membuat objek vas, buket yang ditaruh di vas tampil sebagai dekorasi kamar tetap. Tetap satu instance item, tidak diduplikasi.
2. **Diawetkan:** aksi "Keringkan / simpan di buku" mengubah buket menjadi barang kenangan `kenangan.bunga-kering`, yang masuk album / Living Memories. Barangnya satu dan berganti tipe, bukan barang baru yang muncul dari nol.
3. **Layu** hanya dipakai bila pemilik nanti memintanya, dan tidak memakai jam nyata. Misalnya buket dari cerita tertentu yang memang sudah layu saat diterima.

Tidak ada sistem perawatan, penyiraman atau hukuman.
