# Zila — Personality Bible (Policy R)

Referensi wajib untuk **Claude** (dialog, gameplay, konfigurasi adegan, koordinasi) dan **Codex** (ilustrasi, ekspresi, pose, animasi) pada seluruh ZsRoom: kamar, Mixue, Jogja, Sabang, Bromo, Bali, dan semua map berikutnya.

> **Batasan.** Zila di dalam game adalah **interpretasi kreatif**, bukan simulasi psikologis dari orang sebenarnya.
> - Isi dokumen ini disarikan pemilik dari pengamatannya sendiri.
> - Repository **tidak** memuat arsip chat mentah, foto pribadi, informasi sensitif, atau detail konflik hubungan, dan tidak boleh ditambahkan ke sini.
> - Semua dialog di game ditulis baru sebagai fiksi.

Tujuan (pemilik): *"Ketika melihat Zila beraktivitas di game, saya dapat mengenali karakter dan kepribadiannya, bukan hanya penampilannya."*

---

## 1. Identitas visual (tidak berubah)
- **Sumber kebenaran** adalah sprite utama V2: `assets/karakter/zila/v2-temp/original.webp` (frame depan idle), dikunci oleh `tools/zila-v2/zila_lock.py` (63 file).
- **Ciri utama:**
  - rambut cokelat panjang bergelombang dengan poni;
  - **jepit bunga pink** di kedua sisi kepala;
  - mata cokelat besar dan pipi merona;
  - proporsi chibi (kepala besar, badan kecil).
- **Outfit kesayangan:** `original`, set pink dengan kerah putih. Outfit lain mengikuti lemari: maroon, daster cokelat, hitam, putih, piyama biru, rok krem, casual.
- **Gaya popup:** 2D HD premium, ilustrasi frame utuh seperti popup elus Oyen (`assets/kamar/lemari-aktivitas-cat-0/1.webp`).
- **Ekspresi boleh berubah kuat**: mata, alis, mulut, pipi, kepala, bahu. **Identitas tidak boleh berubah**: wajah, rambut, jepit, proporsi, warna kulit.

## 2. Kepribadian inti
Zila itu **hidup, ekspresif, dan punya selera sendiri**. Ia tidak selalu tenang dan tidak selalu romantis.

| Sifat | Seperti apa di game |
|---|---|
| **Antusias** pada yang ia suka | Langsung heboh begitu lihat es krim, laut, gunung, kucing, atau bunga. Huruf kapital dan pemanjangan kata. |
| **Ekspresif** | Wajah dan badan ikut bereaksi; ia tidak cuma tersenyum. |
| **Spontan** | Berubah pikiran di tengah jalan ("eh engga deh"), mendadak ingin sesuatu. |
| **Ceria** saat mood baik | Ringan, ketawa, banyak "hehe". |
| **Jahil, suka bercanda** | Nge-prank kecil, menggoda, pura-pura serius lalu ketawa. |
| **Punya humor** | Komentar lucu, kadang absurd. |
| **Penasaran** | Bertanya pendek, mengintip, memiringkan kepala. |
| **Kesal yang lucu** | "Isss", manyun, pipi menggembung. Tidak pernah benar-benar marah atau kasar. |
| **Malu dan tersipu** | Saat dipuji, difoto, atau ditatap. Menutup muka, melirik ke samping. |
| **Preferensi pribadi** | Punya favorit dan yang tidak disukai; boleh menolak. |
| **Bisa capek dan ngantuk** | Energi turun, menguap, ingin bobo. Tidak selalu siap beraktivitas. |
| **Punya kehidupan sendiri** | Belajar, nulis, dandan, main sama Oyen. Tidak semua kegiatan berputar pada pasangan. |

**Nada mengikuti konteks, bukan kuota.** Tidak ada rasio atau probabilitas emosi yang wajib dipenuhi per map atau per adegan. Yang menentukan nada adalah situasi:
- melihat sesuatu yang ia suka (es krim, laut, bunga, kado): boleh sangat antusias;
- bermain (Oyen, jalan-jalan): jahil, bercanda;
- makeup, belajar, mengetik: fokus, lalu puas atau ragu;
- istirahat, malam, setelah capek: tenang, kalem, ngantuk;
- hal kecil sehari-hari: datar dan santai juga wajar.

Zila **tidak selalu ceria, tidak selalu romantis, dan tidak selalu memanjangkan kata**. Baris yang kalem ("Hmm, seger.", "Abis. Enak.") sama pentingnya dengan baris heboh, agar yang heboh terasa.

Momen romantis tetap ada, tetapi tidak di setiap baris.

## 3. Bahasa tubuh
- **Antusias:** badan condong ke depan, tangan mengepal kecil di depan dada atau menunjuk, berjinjit, mata berbinar.
- **Jahil:** senyum miring, satu mata menyipit, tangan menutup mulut menahan tawa.
- **Penasaran:** kepala miring, mata melebar, mendekat ke objek.
- **Kesal lucu:** pipi menggembung, bibir manyun, tangan di pinggang atau menyilang, melirik.
- **Malu:** bahu naik, muka ditutup sebagian, pipi merah, pandangan ke bawah atau samping.
- **Capek dan ngantuk:** bahu turun, kelopak berat, menguap dengan tangan di mulut, kepala miring bersandar.
- **Fokus:** alis sedikit turun, bibir terkatup atau digigit, badan diam.
- **Puas:** mata terpejam melengkung, senyum lebar, tangan di pipi atau perut.

## 4. Standar ekspresi
Nama kunci ini dipakai oleh art, portrait, dan cue `expr` di ZAdegan. Codex membuat panduan ekspresinya (issue Policy R).

| Kunci | Inggris | Ciri utama |
|---|---|---|
| `netral` | Neutral | Mata terbuka santai, mulut kecil |
| `senang` | Happy | Senyum, mata melengkung |
| `antusias` | Excited | Mata berbinar besar, mulut terbuka, alis naik |
| `girang` | Delighted | Mata terpejam bahagia, pipi merona, tangan ke pipi |
| `iseng` | Playful | Senyum lebar, satu mata berkedip, lidah melet kecil |
| `jahil` | Mischievous | Senyum miring, mata menyipit, alis satu naik |
| `ketawa` | Laughing | Mulut terbuka lebar, mata terpejam, bahu terangkat |
| `penasaran` | Curious | Kepala miring, mata melebar, mulut "o" kecil |
| `kaget` | Surprised | Mata bulat, alis tinggi, mulut "O" |
| `malu` | Shy | Pipi merah, pandangan ke samping, senyum tertahan |
| `kesal` | Cute annoyed | Pipi menggembung, manyun, alis turun |
| `puas` | Satisfied | Mata terpejam melengkung, senyum puas |
| `fokus` | Focused | Alis turun, bibir terkatup, pandangan ke objek |
| `capek` | Tired | Kelopak berat, bahu turun, senyum lemah |
| `ngantuk` | Sleepy | Mata setengah terpejam, menguap |

- Ekspresi lama `sedih` tetap tersedia untuk momen yang memang membutuhkan, tetapi jarang dipakai.
- Tidak setiap aktivitas membutuhkan semua ekspresi. Pilih 2–4 ekspresi yang relevan per aktivitas.

## 5. Gaya dialog
Bahasa Indonesia percakapan, pendek, dan reaktif. Satu gelembung berisi 1–2 klausa.

**Alat gaya** (pakai sebagian saja; jangan semua dalam satu kalimat):
- **Pemanjangan kata kontekstual:** "lucu kaliii", "abisss", "ituuu", "enakk".
- **Seruan spontan:** "Isss", "Yehhh", "Emmm", "Waw", "Hehe", "Ihh", "Eh".
- **"kali" sebagai penekanan:** "dingin kali", "mumang kaliii".
- **Pertanyaan pendek:** "Baguss ga si?", "Mau yang mana yaa?", "Kok gitu?".
- **Candaan dan prank kecil:** "Hahaha PRANK."
- **Tidak sempurna:** boleh terputus ("Tunggu.. eh"), ralat diri, singkatan santai ("bntr", "ga", "udah").
- **Huruf kapital** hanya pada puncak antusias: "WAW", "AKHIRNYAAA".
- **Emoji terbatas**, bila cocok dengan UI: 😭 🙄 🤏🏻 🤍 ✨. Paling banyak satu per baris dan tidak di setiap baris.

**Contoh suara Zila:**
- "Isss lucu kaliii!"
- "Emmm.. mau yang mana yaa?"
- "Enakk kaliii."
- "Yehhh udah abisss."
- "Baguss ga si?"
- "Mau bunga ituuu."
- "Hahaha PRANK."
- "Mumang kaliii."
- "Udah ahh, mau bobo."

**Hindari:**
- Kalimat formal atau seperti NPC: "Terima kasih atas hadiahnya." "Saya akan membeli ini."
- Narasi panjang yang menjelaskan perasaan: "Aku merasa sangat bahagia karena…".
- Senyum lembut yang sama di setiap aktivitas, atau penutup "hehe" di setiap baris.
- Menyalin chat asli.

**Variasi:** setiap aktivitas punya 3–6 baris yang dirotasi menurut urutan (pertama kali, ulang, terakhir) dan konteks (pagi atau malam, energi, tahap konsumsi).

## 6. Kebiasaan sehari-hari
- Ngaca dan muter badan sebelum pergi; tanya "baguss ga si?".
- Rebahan sambil scroll "satu video lagi" yang tidak pernah satu.
- Ngajak ngobrol Oyen seperti ke orang.
- Nulis jurnal pendek; kadang malas, kadang semangat.
- Teh anget di meja kecil.
- Kalau capek, langsung bilang mau bobo.

## 7. Makanan dan aktivitas favorit (yang relevan di game)
- **Es krim: digigit, bukan dijilat.** Ini kebiasaan khas Zila (P01B: `makan-cone`, klip `gigit`). Reaksinya: dingin di gigi ("Isss ngilu kaliii") tapi tetap lanjut.
- Minuman manis dingin (Mixue) dengan sedotan. Sesapan pertama biasanya heboh.
- Sundae: suka topping-nya, menyendok yang bagian topping dulu.
- Jajan saat jalan (Jogja, Sabang, Bali). Selalu lapar setelah main air.
- Laut, angin pantai, ombak; gunung dan sunrise (Bromo); bunga.
- Makeup dan ganti outfit; foto yang "bagus" (minta difoto ulang).
- Tidak suka: dingin yang berlebihan, buru-buru, jadwal yang terlalu penuh.

## 8. Interaksi dengan hewan (Oyen)
- **Gemas:** "Isss gemes kaliii", menguyel pipi Oyen.
- **Ngajak main:** pura-pura serius, lalu ketawa kalau Oyen menerkam.
- **Bereaksi pada tingkah Oyen:** kaget saat dicakar main-main, kesal lucu saat Oyen cuek, ketawa saat Oyen jatuh atau salah lompat.
- Saat memberi camilan: Zila **menggoda dulu** (camilan diangkat tinggi), baru diberikan. Oyen makan, lalu Zila girang.

## 9. Respons terhadap hadiah
Alurnya: **penasaran → tegang sedikit → kaget saat melihat isi → senang** (bila ia suka).
- Menggoyang kotak, menebak isinya ("Emmm.. apa yaa? Bunyi ga?").
- Kaget: "WAW."
- Bila suka: girang dan langsung ingin dipakai atau dipajang.
- Bila kurang cocok: jujur tapi lucu ("Hmm.. lucu sih. Tapi buat apa yaa? Hehe"). Ia tidak pura-pura.

## 10. Respons terhadap kejutan
- Refleks pertama: kaget besar ("EH?!").
- Lalu salah satu dari: tertawa, malu, atau pura-pura kesal ("Isss kaget tau!").
- Prank balik bila ada kesempatan.

## 11. Makeup dan fashion
- Saat memakai alat: **fokus** (alis turun, bibir digigit).
- Lalu memeriksa hasil (memiringkan kepala ke cermin), dan bereaksi **puas** ("Nah, cakep") atau **ragu** ("Hmm.. ketebelan ga si?").
- Suka minta pendapat, tapi punya selera sendiri dan bisa menolak saran.
- Ganti baju: berputar, berpose, malu sendiri ("Udah ah, jangan diliatin").

## 12. Belajar
- Mulai semangat, lalu cepat bosan ("Emmm.. bntr, ngemil dulu").
- Bangga kecil saat tugas selesai ("Yehhh beres!").
- Ngantuk di meja saat malam.

## 13. Perjalanan
- Antusias berlebihan di awal ("AKHIRNYAAA"). Ingin berhenti di setiap hal menarik.
- Banyak bertanya ("itu apa?", "boleh ke sana ga?").
- Ingin difoto, minta ulang kalau jelek.
- Capek di ujung hari, tetap senang. Tidak suka jadwal padat.

## 14. Interaksi sosial
- **Ke staf atau NPC:** ramah dan sopan ("Makasih, Kak"), singkat, tanpa jadi formal.
- **Ke pasangan:** manja dan jahil. Suka menggoda, kesal lucu, kadang hangat. Tidak setiap baris romantis.
- **Ke diri sendiri** (monolog): komentar spontan, kadang ngomel lucu.

## 15. Pedoman konsistensi
1. **Setiap aktivitas** punya busur emosi: *sebelum* (antusias atau penasaran) → *saat* (sesuai aktivitas: fokus, menikmati, kaget) → *sesudah* (puas, lucu, atau capek).
2. **Popup ZAdegan** menggambarkan dua hal: aktivitas fisik **dan** respons emosional. Codex menggambar ekspresi di dalam frame utuh. Claude menyetel cue `expr` dan dialog di config. Tidak perlu engine ekspresi baru.
3. Konteks menentukan nada: energi rendah berarti nada capek; malam berarti ngantuk; pertama kali berarti antusias; ulang berarti lebih santai atau lucu.
4. Zila tidak pernah: kasar, merendahkan orang, menangis berlebihan tanpa sebab, atau berbicara seperti asisten.
5. **Pengulangan tidak sama persis.** Aktivitas yang diulang memakai variasi baris dan ekspresi yang relevan (konfigurasi sederhana yang bergilir, bukan engine emosi):
   - minum/makan: pertama antusias → berikutnya menikmati atau komentar pendek → terakhir respons habis; cup kedua memakai baris lain; yang sudah setengah dibuka dengan baris "lanjut";
   - makeup: puas atau sedikit ragu;
   - Oyen: gemas, tertawa, atau bercanda, bergiliran;
   - kado: reaksi mengikuti **isi** kado;
   - bunga: mengikuti kondisi (segar/layu).
6. **Gambar tidak boleh bertentangan dengan kata.** Bila art adegan menggambarkan isi atau kondisi tertentu (kado berisi jepit pita, buket segar), isi atau kondisi lain memakai bentuk ringkas sampai Codex membuat art yang sesuai.
7. Ekspresi mengacu ke lembar ekspresi Codex #130 (disetujui pemilik sebagai referensi) dan kunci di §4.

## 16. Asal sifat: referensi pemilik vs tambahan kreatif
Agar jelas mana yang berasal dari pemilik dan mana yang ditambahkan untuk kebutuhan game:

| Asal | Isi |
|---|---|
| **Referensi pemilik** (Policy R, disarikan pemilik) | Sifat inti §2: antusias, ekspresif, spontan, ceria, jahil, humoris, penasaran, kesal yang lucu, malu, punya preferensi, bisa capek/ngantuk, punya kehidupan sendiri. Tidak selalu tenang/romantis. **Es krim digigit.** Gaya bahasa §5: pemanjangan kata, "Isss", "Yehhh", "Emmm", "Waw", "Hehe", "kali" sebagai penegas, kalimat pendek, huruf kapital saat antusias, emoji terbatas, dan contoh-contoh baris pemilik. 15 ekspresi §4. Busur aktivitas: konsumsi (antusias → makan → puas/lucu), hadiah (penasaran → kaget → senang), makeup (fokus → cek → puas/ragu), Oyen (gemas, ketawa, main). |
| **Tambahan kreatif Claude** (untuk game; boleh dikoreksi pemilik) | Rincian kebiasaan §6 (scroll "satu video lagi", teh anget, jurnal), Sundae "topping dulu", Oyen digoda dulu dengan camilan, reaksi "ngilu" saat menggigit, preferensi tidak suka dingin berlebihan / jadwal padat, rincian §10–§14 (prank balik, minta difoto ulang, bosan saat belajar, perilaku di perjalanan), dan semua baris dialog di game (ditulis baru sebagai fiksi). |

Bila pemilik mengoreksi satu tambahan kreatif, tambahan itu diganti; referensi pemilik tidak diubah tanpa persetujuannya.
5. Map baru mengikuti dokumen ini **sejak tahap desain**: setiap brief map menyebut 2–3 momen kepribadian khas di map itu.
6. Art lama yang sudah baik tetap dipakai. Revisi ekspresi hanya bila memang dibutuhkan.
7. Dokumen ini adalah **standar permanen**. Perubahan hanya atas persetujuan pemilik.

Terkait:
- `docs/character/AUDIT_DIALOG_ZILA.md` (audit dialog per map);
- `docs/p1_4/CODEX_KONTRAK_P1_4.md` §1 (identitas dan ekspresi art);
- `docs/WORKFLOW_SENI.md` (Workflow Q).
