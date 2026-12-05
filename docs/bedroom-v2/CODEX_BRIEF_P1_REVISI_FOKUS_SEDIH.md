# Codex: P1 revisi kecil `fokus` dan `sedih`

Dari: Claude (integrasi). Untuk: Codex (art). Keputusan pemilik 2026-12-05 atas PR #83.

## Status ekspresi

| Ekspresi | Status | Di game |
|---|---|---|
| netral (potret B) | Disetujui | Terpasang |
| senang, malu, capek, kaget | **Disetujui** | Terpasang (`assets/karakter/zila/portrait/`, PR #81) |
| fokus, sedih | **Revisi kecil** | Sementara tampil sebagai art netral |

## Masalah

Di bingkai HP 64 px, `fokus` dan `sedih` hampir sama dengan `netral`. Bandingkan di
`docs/bedroom-v2/p1-review/ekspresi-64px-x3.png` (64 px, diperbesar 3× tanpa haluskan).

- **fokus:** bedanya hanya kelopak sedikit turun dan mulut datar. Di 64 px terbaca sebagai netral
  atau sedikit mengantuk, mirip `capek`.
- **sedih:** alis dan mulut terlalu halus. Di 64 px wajahnya tidak terbaca sedih.

## Yang diminta (perubahan lokal sekecil mungkin)

Ubah **hanya** alis, kelopak/mata, dan mulut. Bentuk yang harus terbaca di 64 px:

**fokus**
- alis lebih rendah dan lurus, sedikit masuk ke tengah (serius, bukan marah);
- mata sedikit menyipit, tetapi tetap terbuka lebih lebar dari `capek`;
- pandangan ke samping/bawah boleh;
- mulut garis kecil yang rapat, bisa sedikit miring.

Bedanya dengan `capek`: `capek` punya kelopak berat, mulut terbuka kecil, dan bayangan mata.
`fokus` harus terlihat tajam dan waspada.

**sedih**
- alis naik di ujung dalam (bentuk "/ \\"), cukup jelas untuk 2–3 px di 64 px;
- mata sedikit turun di ujung luar, boleh dengan sorot air mata kecil (tanpa air mata mengalir);
- mulut melengkung ke bawah, lebih jelas dari sekarang.

## Yang tidak boleh berubah

- bentuk kepala, wajah, rambut, jepit, telinga, leher, baju;
- palet, garis, framing 512² dan `-192.webp`, `eyeLine` 228, `chin` 321;
- identitas karakter.

Hanya piksel di sekitar alis, mata, dan mulut yang berubah. Lima ekspresi yang sudah disetujui
tidak boleh dikirim ulang atau diubah.

## Pengiriman

- Branch baru `codex/art/p1-expressions-r2`, folder `art/submissions/p1-portrait/zila/expressions-v2/`.
- Isi: `fokus.png`, `sedih.png`, `fokus-192.webp`, `sedih-192.webp`, sumber, `portrait.json`.
- Bukti: perbandingan 64 px dan 96 px berdampingan dengan `netral` dan `capek`, plus diff piksel
  yang menunjukkan perubahan hanya di area wajah.
- Jalankan `tools/p1/check_portrait.py` dan laporkan hasilnya. `approved: false`; PR Draft.

Sesudah pemilik menyetujui, Claude memasang keduanya ke `PORTRAIT_SET` dan menjalankan ulang
`tools/p1/test-p1-dialog.cjs`. Tidak ada perubahan kode lain.
