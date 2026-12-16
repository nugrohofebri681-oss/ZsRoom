# Standar Living World (Sprint 2, #170 / #183)

Berlaku untuk 28 zona regional dan interior komersial: Mixue, D'Mentai, Indomaret, mal, dan kampus. Semua memakai satu sistem: `kota/npc.js` (`ZNpc`) ditambah data per lokasi. Tidak ada engine NPC baru per lokasi. Format atlas dan aturan teknis ada di `KONTRAK_NPC.md`.

## 1. Syarat "hidup" per lokasi

Sebuah zona atau interior baru boleh dinyatakan selesai bila:

1. **Ada NPC bernama** (1–7) dengan fungsi atau dialog yang khas tempat itu, bukan dialog generik.
2. **Ada keramaian ambient** dengan kepadatan sesuai tempat: ramai di Malioboro, sepi di Penanjakan sebelum subuh.
3. **Ada aktivitas lokal**, bukan hanya jalan bolak-balik: berdagang, menari, memandu, memotret, menyapu, memancing, melayani.
4. **Ada siklus** untuk interior komersial: masuk → antre → pesan/bayar → menunggu → ambil → duduk atau pergi → keluar.
5. **NPC tidak menghalangi**: tidak berhenti di pintu, exit, titik interaksi, kursi atau kasir milik Zila; NPC yang berjalan mengalah pada Zila.
6. **y-sort dan oklusi benar** dengan lukisan zona; tidak ada sprite NPC yang dilukis ke latar.
7. **Kinerja A05** (4× CPU): update + gambar NPC p90 < 8 ms; atlas dimuat per zona dan dilepas saat keluar.
8. **Mode pemain tanpa blockout**: sebelum seni disetujui, NPC tidak tampil sebagai kotak, dan tidak ada sprite yang meluncur.
9. **Budaya tepat**: pakaian, kerudung, seragam dan bahasa sesuai daerah; tanpa logo merek nyata dan tanpa wajah orang nyata. Tempat suci hanya dilihat dari jalur umum.

## 2. Aktivitas dan dialog per wilayah

| Wilayah | Aktivitas khas | Nada dialog |
|---|---|---|
| Bali (9 zona) | pemandu, pedagang kain dan suvenir, penari, petugas tiket, peselancar, pemetik di Tegallalang | ramah, sedikit kata Bali ("suksma") |
| Jogja (7 zona) | kusir andong, tukang becak, pedagang batik dan bakpia, abdi dalem (jalur umum saja), pelajar, pengamen | santai, sopan, sedikit kata Jawa ("monggo", "nggih") |
| Sabang (7 zona) | nelayan, penjaga perahu, pedagang rujak dan kopi, penyelam, petugas pelabuhan | bahasa Indonesia logat Aceh, sapaan "Kak" dan "Bang" |
| Bromo (5 zona) | sopir jeep, penyewa kuda, penjual syal dan bunga edelweis kering, warga Tengger, wisatawan berjaket | dingin, pagi buta, ajakan melihat matahari terbit |
| Interior Lhokseumawe | kasir, peracik, kebersihan, pelanggan mahasiswa, keluarga, pelajar | "Kak", sopan, kasual |

Kalimat Zila tetap mengikuti Policy R (`docs/ZILA_VOICE.md`, `ZILA_LINES`).

## 3. Interior komersial

| Interior | Status | Rencana NPC |
|---|---|---|
| Mixue | **Berjalan** (data + uji, seni menunggu Codex) | 11 NPC; lihat `KONTRAK_NPC.md` §7 |
| D'Mentai | Mengikuti gerbangnya sendiri | Kasir, juru masak di balik konter (`potong`), 4–8 pelanggan; aset lama `npc-memesan-belakang` tetap |
| Indomaret | Backlog | Kasir, penata rak, 3–6 pembeli melihat rak lalu antre |
| Mal | Backlog | Satpam, SPG, pengunjung `area` di koridor, antre food court |
| Kampus | Backlog | Mahasiswa duduk di bangku, berjalan antarkelas, petugas perpustakaan |

Setiap interior memakai pola yang sama: titik, antre, kursi, dan siklus pelanggan sebagai data, plus rupa yang dipakai ulang lintas lokasi (`aceh-mahasiswi`, `aceh-pemuda`, `aceh-ibu`, `aceh-pelajar`).

## 4. Kendaraan bergerak (lajur produksi dibuka di Wave 2: `KONTRAK_KENDARAAN.md`)

Kendaraan adalah **aktor terpisah**, bukan bagian lukisan latar. Kendaraan memakai rute `ZNpc` dengan atlas sendiri (4 arah, jalan dikunci ke jarak seperti NPC), tidak solid bagi Zila, dan di-y-sort. Kendaraan tidak dikendarai Zila kecuali sebagai node transport yang sudah ada.

| Kendaraan | Zona | Perilaku | Catatan seni |
|---|---|---|---|
| Becak | Malioboro, Kotagede | Melintas di jalur jalan; kadang berhenti di pangkalan dengan tukang becak duduk | Pengayuh sebagai bagian atlas; roda 4 frame |
| Andong | Malioboro, Keraton | Melintas pelan; parkir di pangkalan dengan kuda idle | Kuda dan kereta satu atlas; kusir pose duduk |
| Jeep | Cemoro Lawang, Lautan Pasir, Penanjakan (parkir) | Berangkat dan datang berkala; parkir berjajar | Debu sebagai efek runtime, bukan dilukis |
| Perahu | Iboih, Balohan, Rubiah | Bergoyang di dermaga; sesekali berangkat menuju luar layar | Air tetap di latar; perahu dengan offset gelombang |
| Kapal feri (opsional) | Balohan | Datang dan pergi di batas layar | Skala besar, dipotong tepi layar |

Urutan: becak dan andong dulu, lalu jeep, lalu perahu dan jukung, lalu kuda (opsional). **Status Wave 2: dibuka.** Kontrak atlas (sel besar, pivot, 2,5895 px/u), rute, pangkalan dan cara naik lewat exit `via` yang sudah ada ada di `KONTRAK_KENDARAAN.md`. Tidak ada simulator mengemudi.

## 5. Gerbang

- Semua seni `approved:false` sampai owner menyetujui; Draft PR; sprite lock 63 file tetap; tanpa merge ke main.
- Zona atau interior tidak dinyatakan selesai sebelum NPC dengan seni nyata terintegrasi dan lolos uji.
