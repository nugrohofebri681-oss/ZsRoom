# Album "Foto Kita" (Issue #60)

Kode: `kamar/album.js`, `kamar/album.css`. Thumbnail: `assets/album/thumb-<id>.webp`
(360 px, dibuat dari foto yang sudah ada).

## Pintu masuk (satu album, satu data)

- ZILA-PC → **FOTO KITA** (menggantikan toast ARCHIVE).
- Meja belajar → **Lihat foto**. Tombol ini juga menampilkan jumlah foto dan jumlah foto
  baru.

## Kapan foto masuk

Foto masuk **hanya** kalau aktivitas foto di map benar-benar selesai:

| Map | Pemicu | ID |
|---|---|---|
| Jogja / Sabang | hitung mundur booth selesai (`vCapture` → `tUnlock('Foto <pose> di <place>')`) | `jogja-rangkul`, `sabang-lucu`, … (pose: rangkul, peluk, cium, lucu) |
| Bromo | `bMark('photo')` setelah memilih set + pose | `bromo-<maroon|cocoa|blue>-<1|2>` |
| Bali (iframe) | `capture()` menulis `bali-foto-v2`; album menerima event `storage` | `bali-<sanur|ubud|uluwatu>-<0|1>` |

- Membuka kamera tanpa memotret tidak menambah apa pun.
- Foto ulang tidak menggandakan; `n` dan `last` diperbarui.

## Penyimpanan

```text
zila-album-v1 = { v:1, items: { <id>: { first, last, n, via, assumed? } }, seen: [<id>] }
```

- Hanya ID dan waktu. **Tidak ada data gambar (base64).** Gambar dibangun ulang dari
  registry, jadi foto bisa diganti dengan art kanonik nanti tanpa kehilangan progres.
- Tidak ada sinkronisasi cloud. Data hanya di browser ini.

## Migrasi dari simpanan lama (`sync()`)

Simpanan lama hanya dibaca, tidak pernah ditulis ulang. `sync()` aman dijalankan
berkali-kali.

| Sumber lama | Hasil |
|---|---|
| `zila-febri-together-v1.unlocked` berisi `Foto <pose> di jogja|sabang` | `<place>-<pose>` |
| `zila-jogja-v1.photo === true` / `zila-sabang-v1.photo === true` tanpa pose tercatat | `<place>-rangkul` dengan `assumed: true`; ditandai "pose bawaan" |
| `zila-bromo-v1.photos` | `bromo-<id>` (ID tak dikenal diabaikan) |
| `bali-foto-v2` | `bali-<loc>-<i>` |

Kunjungan tanpa foto tidak diisi.

## Menambah map baru

```js
ZAlbum.register({ id: 'lombok-pantai-0', place: 'lombok', title: 'Pantai', caption: '…',
                  src: 'assets/lombok/foto-0.webp' });
// saat aktivitas foto selesai:
ZAlbum.earn('lombok-pantai-0');
```

Untuk lokasi baru, tambahkan juga entri di `PLACES` dan thumbnail 360 px.

## Tes

```bash
node tests/og-album.cjs
SHOTS=out node tests/og-album.cjs
```

Tes berjalan di 1280×720, 800×360, dan 390×844. Yang dicek:

- registry dan aset;
- empty state;
- foto Jogja sungguhan sampai album;
- reload;
- ZILA-PC dan meja menampilkan data yang sama;
- hook Bromo dan Bali;
- migrasi;
- perjalanan Mixue, D'mentai, Sabang, Bromo, dan Bali;
- konsol bersih.

Screenshot ada di `docs/og-room/album/`.
