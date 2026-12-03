# Panduan Suara Zila (aman privasi)

Sumber: ringkasan gaya **abstrak** di komentar pemilik pada PR #53. Aku tidak membaca arsip
WhatsApp apa pun dan tidak punya aksesnya. Tidak ada kalimat asli yang dikutip atau
disalin; semua baris di `kamar/dialog.js` adalah fiksi baru.

## Prinsip

1. **Pendek dan reaktif.** Biasanya satu frasa. Bubble maksimal 1–2 klausa.
2. **Panel** = 1 kalimat pembuka + maksimal 4 tombol kata kerja.
3. **Bahasa santai**, dipakai seperlunya: iyaa, okee/okey, yaudah, ga, udah/dah, bntr,
   nanti, kali, sayang. Jangan menumpuk beberapa dalam satu baris.
4. **Nada ikut suasana**:
   - santai/senang → main-main, "hehe" sesekali;
   - sibuk/fokus → singkat, instruksi;
   - capek/malam → pelan, pakai "..";
   - hangat → sesekali, tidak tiap baris.
5. **Hindari pengulangan teatrikal**: "omaygaddd", "im so prettyyy", "😭", "sayangg" tidak
   dipakai sebagai default. Tes `og-room-smoke` memastikan tidak muncul di data kamar.
6. **Tulis baru, sesuai konteks.** Jangan memindahkan kalimat dari chat pribadi.

## Contoh (semuanya ditulis baru)

| Situasi | Baik | Hindari |
|---|---|---|
| Buka lemari | "Hmm, pake yang mana ya." | "Omaygaddd bajunya banyak bangett 😭" |
| Pakai outfit | "Iyaa, yang maroon aja deh." | "Im so prettyyy sayangg" |
| Makeup selesai | "Okee, siap. Cantik kan?" | Kalimat panjang 3 klausa |
| Capek | "Capek.. rebahan bntr yuk." | Seruan berlebihan |

## Di mana baris disimpan

`kamar/dialog.js` → `ZILA_LINES` (base, desk, wardrobe, mirror, makeup, cat, sleep, room).
Tambah kalimat baru di sana; jangan menulis string dialog langsung di kode lain.
