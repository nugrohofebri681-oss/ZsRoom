/* Zila's room lines — one place for every line said in the bedroom.
 *
 * Voice: docs/character/ZILA_PERSONALITY_BIBLE.md (Policy R). In short:
 *  - short and reactive, one phrase; a bubble holds 1–2 clauses
 *  - Zila is expressive, spontaneous, playful, curious, can be cute-annoyed, shy, tired; not always calm or romantic
 *  - spoken Indonesian: lengthened words (kaliii, abisss), isss / yehhh / emmm / waw / hehe, "kali" for emphasis,
 *    short questions, small jokes; capitals only at a peak, emoji rarely — never every trait in one line
 *  - every line here is newly written fiction; nothing is copied from real chats
 *
 * Loaded after the base game script (so `lines` exists) and before
 * kamar/lemari.js, kamar/makeup.js and room.js, which read ZILA_LINES.
 */
const ZILA_LINES = {
  // short lines for objects that only talk (the base game's `lines` table)
  base: {
    bed: ['Kasurnya manggil-manggil.. tapi belum ngantuk sih.'],
    nightstand: ['Lampunya masih anget. Jangan dimatiin dulu yaa.'],
    window: ['Waw, kotanya masih nyala semua.'],
    vanity: ['Dandan bntr ahh. Bntr doang kok.. katanya.'],
    wardrobe: ['Bajunya banyak, tapi kok ga ada yang pas yaa 🙄'],
    mirror: ['Hehe, lumayan lah hari ini. Lumayan banget malah.'],
    desk: ['Emmm.. belajar apa rebahan yaa.', 'Laptop, buku, catatan.. lengkap. Niatnya yang belum.'],
    bookshelf: ['Komiknya udah dibaca semua. Mau beli lagiii.'],
    cat: ['Meow~ eh, aku yang meow.', 'Kenapa, Oyen? Laper lagi? Isss baru juga makan.', 'Iyaa iyaa, bntr Oyeen.'],
    catbed: ['Zzz.. purrr.. enak kali hidupmu, Oyen.', 'Yang ini tidur terus dari tadi. Iri deh.'],
    table: ['Lilin sama tanaman kecil. Adem kali liatnya.'],
    door: ['Mau ke mana yaa hari ini?', 'Nanti dulu ahh, mager.'],
  },
  desk: ['Emmm.. bosen. Ngapain yaa.', 'Buka laptop aja deh. Bntr doang.'],

  wardrobe: {
    title: 'LEMARI ZILA ♡',
    open: ['Emmm.. pake yang mana yaa.', 'Semua lucu, gimana dong 😭', 'Hari ini mood-nya warna apa yaa?'],
    preview: 'Coba liat dulu.. baguss ga si?',
    wearing: 'Ini yang lagi dipake. Lucu kan?',
    wear: {
      original: 'Balik ke pink. Paling favorit pokoknya.',
      maroon: 'Maroon! Keliatan dewasa ga si? Hehe.',
      brown: 'Daster aja, kan di kamar. Nyaman kaliii.',
      black: 'Hitam. Simpel tapi keren, ya kan?',
      white: 'Putih bersih. Jangan kena es krim yaa, Zila.',
      blue: 'Piyama biru. Siap rebahan seharian hehe.',
      cream: 'Rok krem ini lucu kaliii. Muter dulu ahh.',
      casual: 'Yang pendek aja, adem. Gerah tau.',
    },
    toMirror: 'Ngaca dulu! Penasaran hasilnya.',
  },
  mirror: {
    title: 'NGACA DULU ♡',
    poses: ['Emmm.. lumayan. Lumayan banget.', 'Miring dikit.. nah gitu! Cakep.', 'Baguss ga si? Aku sih suka hehe.', 'Udah ahh, nanti ngaca terus sampe malem.'],
  },

  makeup: {
    title: 'MEJA RIAS ZILA ♡',
    start: 'Okee, mulai dari mana yaa. Skincare dulu kali yaa.',
    resume: 'Lanjut yang tadi. Jangan sampe berantakan.',
    tools: {
      skin: 'Skincare dulu. Tepuk-tepuk pelan.. tiga titik.',
      cushion: 'Cushion. Ratain di dahi sama pipi.. fokus, Zila.',
      concealer: 'Dikit aja di bawah mata. Biar ga keliatan begadang.',
      powder: 'Bedak tipis. Tipis yaa, jangan kayak donat gula.',
      blush: 'Blush! Mau warna apa yaa..',
      shadow: 'Eyeshadow.. pilih warna, sapu pelan.',
      liner: 'Pelan.. pelan.. jangan miring. Tahan napas.',
      mascara: 'Bulu mata kiri kanan. Jangan kedip dulu!',
      lip: 'Lipstik. Emmm.. warna apa yaa hari ini?',
      brush: 'Sisir dulu, kusut kali tadi.',
      spray: 'Semprot dikit.. merem.. psst!',
      remove: 'Pembersih. Hapus semua makeup.',
    },
    done: {
      skin: 'Udah lembap. Seger kaliii.',
      cushion: 'Rata! Ga belang kan?',
      concealer: 'Nah, mata pandanya ilang hehe.',
      powder: 'Cukup segini. Aman.',
      blush: 'Pipinya pink hehe. Kayak abis dipuji.',
      shadow: 'Waw, warnanya cakep.',
      liner: 'Aman, ga miring! Bangga dikit boleh ya.',
      mascara: 'Kedip kedip.. lentik ga si?',
      lip: 'Suka warna ini. Suka kaliii.',
      brush: 'Rapi. Gitu dong, rambut.',
      spray: 'Udah. Awet sampe malem nih.',
    },
    oneMore: n => 'Satu lagi.. ' + n,
    removed: 'Udah bersih. Mau coba look lain ahh.',
    clearAsk: 'Hapus semua? Yakin? Ketuk sekali lagi.',
    cleared: 'Bersih lagi. Coba yang beda yuk!',
    finishTitle: 'HASIL DANDAN ♡',
    finish: ['Gimana? Baguss ga si hehe', 'Udah siap. Cantik kan? Bilang iya.', 'Emmm.. ketebelan ga si? Ah gapapa, suka.'],
    finishEmpty: 'Belum dandan apa-apa. Muka bantal dong hehe.',
    saved: 'Look tersimpan',
    unsaved: 'Belum ada makeup',
  },

  // desk activity sheet (kamar/aktivitas.js) — Zila stays standing, no seated sprite
  deskSheet: {
    open: ['Emmm.. ngapain yaa di meja.', 'Okee, duduk bntr. Bntr doang.', 'Mejanya rapi. Tumben kali hehe.'],
    night: ['Udah malem.. yang ringan aja yaa.', 'Lampunya anget. Enak buat nulis.. atau bobo.'],
    laptopSub: 'surat & game di ZILA-PC',
    journalSub: { todo: 'tulis satu kalimat', done: 'udah ditulis hari ini' },
    photosSub: (n, fresh) => n ? n + ' foto' + (fresh ? ' · ' + fresh + ' baru' : '') : 'album masih kosong',
    photosBack: 'Hehe, liat lagi nanti. Senyum-senyum sendiri tadi.',
    photosNone: 'Belum ada foto. Jalan-jalan dulu yuk!',
    focusSub: (n, max) => n >= max ? 'beres hari ini' : n + '/' + max + ' bagian',
    journalAsk: 'Hari ini rasanya gimana yaa..',
    journalPick: 'Okee. Satu kalimat aja, jangan jadi novel.',
    journalSaved: 'Yehhh, udah. Besok nulis lagi.',
    feelings: {
      senang: ['Hari ini banyak ketawanya.', 'Ada hal kecil yang bikin seneng kaliii.', 'Pengen hari kayak gini lagi. Lagi!'],
      biasa: ['Biasa aja, tapi tenang.', 'Ga ada yang aneh-aneh. Okee lah.', 'Pelan-pelan, yang penting jalan.'],
      capek: ['Capek kaliii, tapi udah usaha.', 'Pengen bobo cepet malam ini.', 'Besok pasti lebih enteng. Harus!'],
      kangen: ['Lagi kangen.. dikit. Eh, banyak.', 'Nanti telpon aja kali yaa.', 'Liat foto lama, jadi senyum-senyum.'],
      semangat: ['Besok mau lebih rajin. Beneran!', 'Ada rencana kecil buat minggu ini hehe.', 'Okee, satu-satu dulu. Semangat, Zila!'],
    },
    focusAsk: 'Okee, fokus. Tiga bagian aja. Bisa bisa.',
    focusStep: ['Satu beres! Lanjut.', 'Dua.. dikit lagiii.', 'Yehhh beres! Ternyata bisa hehe.'],
    focusBusy: 'Bntr, lagi nulis.. jangan diganggu.',
    focusDone: 'Udah cukup buat hari ini. Otaknya penuh.',
    focusTitle: 'Tugas kecil beres',
    focusCard: 'Tiga bagian selesai. Sisanya besok aja, pelan-pelan.',
    back: 'Udah ahh, balik dulu.',
  },
  bedSheet: {
    open: ['Kasurnya manggil-manggil..', 'Rebahan bntr boleh kali yaa.'],
    night: ['Udah malem. Bobo apa scroll dulu yaa..', 'Ngantuk dikit. Dikit aja. Hoaam.'],
    restSub: 'energi naik dikit',
    rested: 'Emmm.. enak kali. Udah agak seger.',
    restedAgain: 'Barusan rebahan. Nanti ketiduran beneran loh.',
    scrollSub: 'satu video lagi..',
    sleepSub: 'merem dulu',
    callSub: 'kalau belum ngantuk',
  },

  cat: {
    title: 'SINI, OYEN ♡',
    hello: 'Oyeeen, sini! Mau dielus ga?',
    pet: ['Isss lembut kaliii bulunya.', 'Purrr.. nyaman yaa? Gemes kali kamu.', 'Eh eh, jangan gigit! Hahaha.'],
    play: 'Hap! Eh, jangan dicakar! Curang kamu.',
    meow: 'Meow juga.. hehe, ga ngerti tapi iyain aja.',
  },

  sleep: {
    scroll: ['Satu video lagi. Satu lagi beneran.', 'Bntr, ini lucu kaliii..'],
    sleep: ['Merem dulu.. udah ahh, mau bobo.', 'Kok masih kepikiran aja sih.'],
    fail: { scroll: 'Yahh, malah ga ngantuk.', sleep: 'Ga bisa bobo.. mumang kaliii.' },
    call: 'Telpon sayang aja kali yaa. Hehe.',
  },

  room: {
    window: {
      pagi: ['Udah terang! Okee, semangat.', 'Pagi.. adem kali di luar.'],
      siang: ['Panas kaliii di luar. Di kamar aja ahh.', 'Siang gini enaknya rebahan. Fix.'],
      sore: ['Waw, langitnya oren. Cantik kaliii.', 'Eh, udah sore aja?'],
      malam: ['Lampu kotanya bagus malam ini.', 'Ada bintang! Eh.. pesawat. Yahh.'],
    },
    lampOn: 'Nyalain lampu. Anget.',
    lampOff: 'Matiin dulu, biar adem.',
    tea: 'Teh anget. Ahh.. seger lagi.',
    teaEmpty: 'Tehnya abisss. Nanti bikin lagi.',
    bookPrompt: 'Komik, novel, buku catatan. Mau yang mana yaa?',
    book: ['Hahaha bagian ini lucu kaliii.', 'Satu chapter lagi. Janji.', 'Bntr, lagi seru! Jangan diganggu.'],
    tidy: 'Rapihin dikit. Biar enak diliat.',
    tired: 'Capek kaliii.. rebahan bntr yuk.',
    celebrate: 'Tiga rencana kecil hari ini beres semua.<br>Zila senyum-senyum sendiri.. YEHHH!',
    shelf: { comicSub: 'satu chapter aja', journalSub: 'di meja belajar', tidySub: 'biar enak diliat' },
    journal: {
      all: 'Semua beres! Hebat kan hari ini?',
      some: n => 'Udah ' + n + ' dari 3. Pelan-pelan aja.',
      none: 'Belum ngapa-ngapain hehe. Gapapa, masih ada waktu.',
    },
  },
  // Level C scenes (kamar/scenes.js). Short, reactive, one phrase each.
  scene: {
    window: {
      title: 'Lihat ke luar', open: { pagi: 'Pagi.. langitnya masih pucat.', siang: 'Terang kaliii di luar.', sore: 'Langitnya oranye. Bagus kaliii.', malam: 'Kotanya masih nyala semua. Ga pada bobo yaa?' },
      sky: ['Satu.. dua.. bintangnya dikit hari ini.', 'Lampu gedung itu ga mati-mati dari tadi. Lembur yaa?', 'Adem liatnya.'],
      curtainClose: 'Tutup tirai dulu ahh.', curtainOpen: 'Buka lagi! Pengen liat langit.',
      plant: ['Disiram dikit yaa. Tumbuh yang tinggi.', 'Daunnya baru satu. Semangat, kamu!'], plantDone: 'Udah, jangan kebanyakan. Nanti kembung.',
      figure: ['Pajangan kucing. Mirip Oyen! Tapi ini lebih kalem.', 'Dia jaga jendela. Satpam kecil hehe.'],
    },
    shelf: {
      title: 'Rak buku', open: 'Komik, novel, boneka. Mau yang mana yaa?',
      plant: 'Tanamannya seger. Aman.', plush: ['Empuk kaliii.', 'Yang ini paling lucu. Jangan bilang yang lain.', 'Peluk bntr. Bntr aja.'],
      box: 'Buku catatan. Nulis jurnal di meja aja yaa.',
      pick: 'Okee, baca yang ini!', done: 'Udah ahh, besok lanjut.',
    },
    comic: {
      title: 'Kucing Oranye & Payung',
      pages: [
        ['Hujan sore. Si oranye bangun dari tidur siang.', 'Dia ngintip keluar pintu.'],
        ['Ada payung kuning jatuh.', '"Punya siapa ya?"'],
        ['Dia bawa payungnya keliling.', 'Ga ketemu yang punya.'],
        ['Akhirnya dipake berdua sama burung kecil.', 'Hujannya jadi ga serem.'],
      ],
      react: ['Hahaha lucu kali kucingnya.', 'Bntr, satu halaman lagi!', 'Awww gemes.'],
    },
    novel: {
      title: 'Surat di Laci Meja',
      pages: [
        ['Bab 1', 'Laci meja itu macet sejak hari pertama pindahan.'],
        ['', 'Waktu akhirnya kebuka, isinya cuma satu amplop tanpa nama.'],
        ['', 'Tulisan di dalamnya pendek: "Kalau kamu baca ini, rumah ini udah punya penghuni baru yang baik."'],
        ['', 'Dia senyum sendiri, terus nyimpen amplopnya lagi.'],
      ],
      react: ['Emmm.. penasaran kaliii.', 'Satu bab dulu. Eh, dua deh.', 'Manis juga yaa.'],
    },
    bed: {
      title: 'Kasur', pillow: ['Ditepuk biar empuk. Puk puk.', 'Nah, gini.'], heart: 'Bantal hati. Peluk!',
      teddy: ['Halo, beruang. Kangen ga?', 'Jagain yaa nanti malem.'], tuck: 'Selimutnya ditarik.. anget kaliii.', untuck: 'Gerah! Buka dikit.',
      lampOn: 'Lampu nyala.', lampOff: 'Lampu mati. Gelap, enak buat bobo.',
      needDark: 'Lampunya matiin dulu yaa. Silau tau.', sleeping: 'Merem.. merem.. udah ahh, mau bobo.',
    },
    tea: {
      title: 'Meja teh', open: 'Lilin, tanaman, sama teh anget. Healing dulu.',
      pour: 'Tuang dikit.. pelan-pelan.. jangan tumpah.', poured: 'Udah ada tehnya.', needPour: 'Tuang dulu tehnya, Zila.',
      sip: 'Emmm.. anget kaliii.', empty: 'Yahh, abisss. Nanti bikin lagi.',
      candleOff: 'Fuuh! Lilinnya ditiup.', candleOn: 'Nyalain lagi.', book: 'Buku kecil. Isinya resep teh. Pengen coba semua.', plant: 'Tanaman mini. Gemes kaliii.',
    },
    photos: {
      title: 'Dinding foto', open: 'Foto-foto kecil. Ada ceritanya semua.',
      shots: ['Foto ini pas jalan sore. Rambutku berantakan kali 😭', 'Ini waktu nonton bareng. Ketawa terus.', 'Langitnya lagi bagus waktu itu.', 'Tiket kecil, disimpen aja. Kenangan.', 'Yang ini blur, tapi suka. Jangan dihapus.'],
      neonOff: 'Neonnya dimatiin.', neonOn: 'Good vibes nyala lagi!',
    },
  },
};
// Base object lines follow the same voice.
if (typeof lines === 'object') Object.assign(lines, ZILA_LINES.base);
