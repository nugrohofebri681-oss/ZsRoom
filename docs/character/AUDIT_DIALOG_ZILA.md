# Audit dialog & kepribadian Zila per map (Policy R)

Acuan: `docs/character/ZILA_PERSONALITY_BIBLE.md`. Audit ini mencakup dialog, respons, ekspresi, dan popup. Sebagian besar perbaikan hanya mengubah teks dan konfigurasi. Tidak ada engine baru; struktur data dan jumlah baris tetap, jadi kode dan tes tidak berubah perilaku.

## Ringkasan

| Map / sistem | Temuan | Tindakan |
|---|---|---|
| **Kamar**: furnitur, lemari, cermin, meja rias, meja belajar, kasur, teh, jendela, rak, foto (`kamar/dialog.js`) | Rapi, tetapi **kalem dan datar**: banyak baris netral ("Meja belajar.", "Lampu nyala."), sedikit humor, kesal lucu, atau antusias. | **Ditulis ulang** seluruhnya dengan kunci dan jumlah baris yang sama. Ditambah: antusias (WAW, kaliii), jahil (prank kecil, "bilang iya"), kesal lucu ("Isss", "Gerah tau"), malu, capek atau ngantuk ("Udah ahh, mau bobo"), dan preferensi ("Paling favorit pokoknya"). |
| **Oyen** (popup elus `kamar/lemari.js`) | "Sini.. mau dielus?" lembut saja. | Gemas, ketawa, dan kaget lucu: "Isss lembut kaliii bulunya", "Eh eh, jangan gigit! Hahaha". Art popup Oyen **tidak diubah**. |
| **Popup konsumsi** (`inti/konsumsi.js`) | Semua langkah memakai ekspresi `senang` dan baris pendek yang generik ("Segerr", "Habis 😋"). | Busur emosi per langkah: **antusias** di awal → `fokus` saat makan atau minum → reaksi per langkah (girang, puas, kaget "otakku beku", iseng, kesal "kok cepet sih") → `puas` di akhir ("Yehhh udah abisss"). |
| **Es krim cone** | Diperlakukan sebagai "Jilat". | Kebiasaan Zila: **menggigit** es krim. Tombol "Gigit", baris "Hap! Isss ngilu kaliii.. tapi enak". Scene P01B menjadi `makan-cone` dengan klip `gigit`. Kontrak konsumsi tidak berubah: tool `jilat`, 4 langkah, dan tahap yang sama. |
| **Aktivitas kamar** (`inti/kamar.js`): kado, lipstik, camilan Oyen, buket | Satu nada senang. | **Kado:** penasaran ("digoyang dulu.. bunyi ga?") → fokus → kaget ("EH?! Waw..") → girang. **Lipstik:** penasaran → fokus → puas, atau sesekali ragu atau malu ("ketebelan ga si?"). **Oyen:** iseng ("tebak aku bawa apa?", "duduk dulu.. pinter!") → ketawa → kesal lucu saat habis. **Buket:** girang → puas. |
| **Mixue** (`kota/mixue.js`, `index.html`) | Netral dan instruktif ("Mejanya kosong dan bersih."). | Spontan dan lucu: "Semua keliatan enak kaliii 😭", "Sabarrr", "Pesan dulu, baru duduk. Masa duduk doang hehe", "Bersih! Rajin kan aku". Baris staf atau NPC tidak diubah. |
| **Jogja** (`index.html`) | Natural, tetapi beberapa kalimat panjang dan menjelaskan. | Dipersingkat dan dibuat lebih spontan: "Jogjaaa!", "jadwalnya jangan penuh kali yaa 🙄", "Jangan jawab ‘terserah’", serta capek di akhir hari. Baris yang sudah baik dipertahankan. |
| **Sabang** (`index.html`) | Sama seperti Jogja. Banyak romantis, sedikit capek atau lucu. | "AKHIRNYAAA! Pantaiii!", "aku bukan tour guide yaa. Kalau nyasar, nyasar bareng", "kaki udah pegel kali 😭". Rasio romantis diturunkan. |
| **Bromo** (`bromo.js`) | **Sudah sesuai**: "Omayygaddd", "lima menit lagii.. ehh engga", "Cantik kaliii🥺". | Dipertahankan. |
| **Bali** (`bali.html`) | **Sudah sesuai**: "Ihh lucu", "serius kali tadi wkwk", lapar setelah main air. | Dipertahankan. |
| **VN narasi** (Jogja/Sabang `meet`/`call`, `who:'Zila', text:'Kamu…'`) | Narasi orang kedua (gaya cerita), bukan ucapan. | Tidak diubah. Bila suatu saat diubah menjadi ucapan, ikuti bible §5. |
| **D'Mentai** | — | **Tidak disentuh** (D'Mentai ditunda). |
| **Rumah, Indomaret, Mall, Kampus** (belum ada) | — | Brief map wajib mencantumkan 2–3 momen kepribadian (bible §15.5). Usulan: Indomaret (galau memilih snack, "dua aja deh.. eh tiga"), Kampus (semangat → bosan → bangga tugas beres), Mall (mencoba baju, "baguss ga si?"). |

## Ekspresi
- Kunci ekspresi baru di UI (`kamar/ui.js` EXPR): `antusias`, `girang`, `iseng`, `jahil`, `ketawa`, `penasaran`, `kesal`, `puas`, `ngantuk`, ditambah yang lama: `netral`, `senang`, `malu`, `fokus`, `capek`, `sedih`, `kaget`.
- Kunci tanpa potret jatuh ke `netral`, jadi tidak ada gambar yang rusak.
- Potret dan panduan ekspresi dibuat Codex (issue Policy R).

## Art
- **Popup Oyen:** dipertahankan apa adanya.
- **Gelas netral P01A** (#121): ekspresi sesap dengan mata terpejam sudah sesuai ("menikmati").
  - Belum ada reaksi khas di akhir (mis. "otakku beku" atau puas).
  - Tidak wajib. Bila ingin, Codex bisa menambah 1–2 cel reaksi pada klip `minum` sebagai revisi kecil.
  - Ini tidak menghentikan Batch P.
- **Batch P yang sedang diproduksi** (P01B cone, P01C sundae, Oyen, lipstik, kado, buket) langsung memakai busur emosi bible §15.1. Brief sudah diperbarui di issue masing-masing.
