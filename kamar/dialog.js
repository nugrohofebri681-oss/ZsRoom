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
// Explicit faces (Policy R, P1.4 K1): ex(expr, text|[texts]) returns the text unchanged and records which of the 15
// expression keys that line shows. ZUI.exprDari() reads this table first; its keyword rules are only the fallback for a
// line nobody tagged. Strings stay strings, so the dialog system itself does not change.
const ZILA_EKSPRESI = Object.create(null);
function ex(expr, x) { for (const t of Array.isArray(x) ? x : [x]) ZILA_EKSPRESI[t] = expr; return x; }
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
    poses: [ex('penasaran', 'Emmm.. lumayan. Lumayan banget.'), ex('puas', 'Miring dikit.. nah gitu! Cakep.'), ex('malu', 'Baguss ga si? Aku sih suka hehe.'), ex('iseng', 'Udah ahh, nanti ngaca terus sampe malem.')],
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
    open: [ex('penasaran', 'Emmm.. ngapain yaa di meja.'), ex('netral', 'Okee, duduk bntr. Bntr doang.')],
    // what is standing on the desk decides the remark (inti/hidup.js): many things = she notices the mess
    rapi: [ex('iseng', 'Mejanya rapi. Tumben kali hehe.'), ex('puas', 'Rapi gini enak dipandang.')],
    berantakan: [ex('kesal', 'Isss, mejanya penuh barang. Siapa sih yang naro? ..aku.'), ex('capek', 'Berantakan kaliii. Nanti dirapihin. Nanti.'), ex('iseng', 'Meja apa gudang ini hehe.')],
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
    focusStep: [ex('fokus', 'Satu beres! Lanjut.'), ex('fokus', 'Dua.. dikit lagiii.'), ex('antusias', 'Yehhh beres! Ternyata bisa hehe.')],
    // the middle step now and then: stuck for a moment (Policy R: not every study session goes smoothly)
    focusMumang: [ex('capek', 'Bntr.. ini maksudnya apa sih. Mumang kaliii.'), ex('kesal', 'Isss, udah dibaca tiga kali masih ga ngerti.'), ex('penasaran', 'Emmm.. oh! Oh, gitu. Okee lanjut.')],
    focusBusy: 'Bntr, lagi nulis.. jangan diganggu.',
    focusDone: ex('capek', 'Udah cukup buat hari ini. Otaknya penuh.'),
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
    pet: [ex('girang', 'Isss lembut kaliii bulunya.'), ex('senang', 'Purrr.. nyaman yaa? Gemes kali kamu.'), ex('ketawa', 'Eh eh, jangan gigit! Hahaha.'),
      ex('jahil', 'Oyen.. kamu makin bulet yaa? Eh, bercanda! Hehe.'), ex('iseng', 'Kupingnya dipencet dikit.. boing. Hehe, maaf.')],
    play: ex('ketawa', 'Hap! Eh, jangan dicakar! Curang kamu.'),
    meow: 'Meow juga.. hehe, ga ngerti tapi iyain aja.',
  },

  sleep: {
    scroll: [ex('iseng', 'Satu video lagi. Satu lagi beneran.'), ex('ketawa', 'Bntr, ini lucu kaliii..')],
    sleep: ['Merem dulu.. udah ahh, mau bobo.', 'Kok masih kepikiran aja sih.'],
    fail: { scroll: ex('capek', 'Yahh, malah ga ngantuk.'), sleep: ex('capek', 'Ga bisa bobo.. mumang kaliii.') },
    call: 'Telpon sayang aja kali yaa. Hehe.',
  },

  room: {
    window: {
      pagi: [ex('antusias', 'Udah terang! Okee, semangat.'), ex('senang', 'Pagi.. adem kali di luar.')],
      siang: [ex('capek', 'Panas kaliii di luar. Di kamar aja ahh.'), ex('iseng', 'Siang gini enaknya rebahan. Fix.')],
      sore: [ex('antusias', 'Waw, langitnya oren. Cantik kaliii.'), ex('kaget', 'Eh, udah sore aja?')],
      malam: [ex('senang', 'Lampu kotanya bagus malam ini.'), ex('kesal', 'Ada bintang! Eh.. pesawat. Yahh.')],
    },
    lampOn: 'Nyalain lampu. Anget.',
    lampOff: 'Matiin dulu, biar adem.',
    tea: 'Teh anget. Ahh.. seger lagi.',
    teaEmpty: 'Tehnya abisss. Nanti bikin lagi.',
    bookPrompt: 'Komik, novel, buku catatan. Mau yang mana yaa?',
    book: [ex('ketawa', 'Hahaha bagian ini lucu kaliii.'), ex('iseng', 'Satu chapter lagi. Janji.'), ex('fokus', 'Bntr, lagi seru! Jangan diganggu.')],
    // first time in the room on a new day (inti/hidup.js): she has a life before the player arrives
    bangun: {
      pagi: [ex('ngantuk', 'Hoaam.. lima menit lagi boleh ga sih.'), ex('ngantuk', 'Udah pagi? Kok cepet kali.. masih ngantuk.'), ex('capek', 'Bangun.. bangun.. iya, ini lagi usaha bangun.')],
      siang: [ex('kaget', 'Eh, udah siang?! Kebablasan bobo 😭'), ex('iseng', 'Siang-siang baru melek. Gapapa, hari libur. Kayaknya.')],
      sore: [ex('netral', 'Sore. Hari ini ngapain aja yaa tadi.'), ex('capek', 'Pulang-pulang langsung pengen rebahan.')],
      malam: [ex('senang', 'Malem-malem gini enaknya di kamar aja.'), ex('ngantuk', 'Udah malem.. bentar lagi bobo deh.')],
    },
    // after a small task in the room (inti/hidup.js): a short satisfied remark, now and then, not every time
    puas: [ex('puas', 'Nah. Beres satu.'), ex('puas', 'Okee, produktif juga hari ini hehe.'), ex('senang', 'Satu-satu aja. Yang penting jalan.')],
    tidy: ex('fokus', 'Rapihin dikit. Biar enak diliat.'),
    tired: ex('capek', 'Capek kaliii.. rebahan bntr yuk.'),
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
// ------------------------------------------------------------------ K1: activity scenes in the room (inti/kamar-k1.js)
// Each activity has a start, a middle, an emotional beat and an end (Policy R §15: before -> during -> after). Pools
// rotate, so a repeat is never word-for-word the last one. [line, expr] pairs; the face is explicit, never guessed.
ZILA_LINES.k1 = {
  oyen: {
    title: 'SINI, OYEN ♡',
    buka: [['Oyeeen, sini! Mau dielus ga?', 'senang'], ['Oyen.. kamu ngapain? Sini sama aku.', 'penasaran'], ['Psst, Oyen. Main yuk?', 'iseng']],
    elusMulai: [['Sini.. elus dulu kepalanya.', 'senang'], ['Pelan-pelan yaa..', 'netral'], ['Mana kepala kecilnya? Nah.', 'iseng']],
    elus: [['Isss lembut kaliii bulunya.', 'girang'], ['Purrr.. nyaman yaa? Gemes kali kamu.', 'senang'], ['Eh, dia nyender! Hehe, manja.', 'ketawa'], ['Kupingnya dipencet dikit.. boing. Hehe, maaf.', 'jahil']],
    mainMulai: [['Liat nih.. bulu-bulu! Tangkap!', 'iseng'], ['Siap-siap yaa, Oyen.. satu.. dua..', 'jahil'], ['Hap! Mana bisa nangkep hehe.', 'jahil']],
    mainKaget: [['EH! Cepet kali kamu!', 'kaget'], ['Wah, nerkam! Curang!', 'kaget'], ['Aduh, jangan dicakar!', 'kaget']],
    mainAkhir: [['Hahaha kamu menang deh. Hebat!', 'ketawa'], ['Udah ngos-ngosan dia hehe. Gemes!', 'girang'], ['Lagi? Masih kuat ternyata.', 'iseng']],
    selesai: [['Udah dulu yaa, Oyen. Nanti main lagi.', 'senang'], ['Dia langsung rebahan. Capek juga ternyata.', 'iseng']],
  },
  tidur: {
    title: 'BOBO DULU',
    buka: [['Hoaam.. ngantuk juga ternyata.', 'ngantuk'], ['Kasur udah manggil-manggil..', 'capek'], ['Merem bentar aja. Bentar.', 'ngantuk']],
    rebah: [['Selimutnya ditarik.. anget kaliii.', 'ngantuk'], ['Bantal empuk.. udah ahh.', 'ngantuk']],
    pulas: [['Zzz..', 'ngantuk'], ['Zzz.. hmm.. es krim..', 'ngantuk'], ['Zzz.. jangan dicakar, Oyen.. zzz', 'ngantuk']],
    malas: [['Emmm.. lima menit lagi..', 'ngantuk'], ['Ga mau bangun.. kasurnya nempel.', 'capek'], ['Udah pagi? Masa sih..', 'ngantuk']],
    geliat: [['Hnggg~ pegel semua.', 'capek'], ['Ngulet dulu.. hnggg.', 'capek']],
    semangat: [['Okee! Bangun. Semangat, Zila!', 'antusias'], ['Udah seger! Mau ngapain yaa hari ini?', 'senang'], ['Yaudah, bangun deh. Demi Oyen.', 'iseng']],
  },
  hp: {
    title: 'MAIN HP',
    buka: [['Scroll bentar.. bentar doang.', 'iseng'], ['Ada apa yaa hari ini..', 'penasaran'], ['Rebahan sambil liat video. Healing.', 'senang']],
    ketawa: [['Hahaha apa sih ini, lucu kaliii!', 'ketawa'], ['Kucingnya jatoh hahaha. Kasian tapi lucu.', 'ketawa'], ['Pffft.. hahaha. Ga kuat.', 'ketawa']],
    kaget: [['EH?! Serius?!', 'kaget'], ['Waw.. ga nyangka endingnya gitu.', 'kaget'], ['Hah? Kok bisa?!', 'kaget']],
    ngantuk: [['Satu video lagi.. satu lagi beneran..', 'ngantuk'], ['Matanya udah berat.. tapi seru..', 'ngantuk']],
    tidur: ['Udah ahh, bobo aja.', 'ngantuk'],
  },
  belajar: {
    title: 'BELAJAR',
    buka: [['Okee, fokus. Tiga bagian aja.', 'fokus'], ['Buka buku dulu.. bismillah.', 'fokus'], ['Hari ini harus beres. Harus!', 'antusias']],
    mulai: [['Baca pelan-pelan..', 'fokus'], ['Catet yang penting..', 'fokus']],
    mumang: [['Bntr.. ini maksudnya apa sih. Mumang kaliii.', 'capek'], ['Isss, udah dibaca tiga kali masih ga ngerti.', 'kesal'], ['Emmm.. rumusnya yang mana yaa..', 'penasaran']],
    bosan: [['Bosen.. pengen rebahan.', 'capek'], ['Ngelamun dikit boleh ga sih.', 'iseng']],
    lanjut: [['Oh! Oh, gitu. Okee lanjut.', 'penasaran'], ['Nah, ngerti! Lanjut lanjut.', 'fokus']],
    bagian: n => 'Bagian ' + n + ' beres. Lanjut.',
    beres: [['Yehhh beres! Ternyata bisa hehe.', 'antusias'], ['Selesai! Otaknya penuh tapi bangga.', 'puas']],
    udah: ['Udah beres hari ini. Sisanya besok aja.', 'puas'],
  },
  rapikan: {
    title: 'RAPIKAN MEJA',
    berantakan: [['Isss, mejanya berantakan kali. Siapa sih? ..aku.', 'kesal'], ['Kertas di mana-mana. Okee, beresin.', 'capek']],
    proses: [['Kumpulin.. susun.. tumpuk..', 'fokus'], ['Yang ini di sini, yang itu di situ..', 'fokus']],
    rapi: [['Rapi! Tumben kali hehe.', 'puas'], ['Nah, enak diliat. Jangan diacak lagi yaa.', 'puas']],
    sudah: ['Udah rapi kok. Jangan diberantakin lagi.', 'iseng'],
  },
  surat: {
    title: 'SURAT',
    baru: [['Eh, ada surat! Dari siapa yaa..', 'penasaran']],
    buka: ['Pelan-pelan bukanya.. jangan sobek.', 'fokus'],
    lagi: [['Baca lagi ahh.', 'senang'], ['Surat yang ini.. suka.', 'malu']],
    habis: ['Surat lainnya udah dibaca semua. Simpan baik-baik.', 'senang'],
    // fiction written for the game (Policy R privacy: nothing from real messages)
    isi: [
      { id: 'sahabat', dari: 'dari sahabat', baca: '"Zil, besok jadi kan? Jangan telat lagi. Aku bawa camilan, kamu bawa cerita."', reaksi: ['Hahaha, iya iya. Telatnya cuma sekali kok.. dua kali.', 'ketawa'] },
      { id: 'ibu', dari: 'dari Ibu', baca: '"Jangan lupa makan, jangan begadang terus. Ibu bangga sama kamu."', reaksi: ['Ihh Ibu.. bikin mata panas aja.', 'malu'] },
      { id: 'febri', dari: 'dari Febri', baca: '"Buat yang suka gigit es krim duluan: semangat hari ini. Nanti cerita yaa."', reaksi: ['Ihh.. apaan sih. Disimpen ah.', 'malu'] },
    ],
  },
  ngaca: {
    title: 'NGACA DULU ♡',
    buka: [['Ngaca bentar..', 'iseng'], ['Rambutnya aman ga yaa..', 'penasaran']],
    pose: [['Rapihin poni dulu.. nah.', 'fokus'], ['Miring dikit.. gini?', 'iseng']],
    tanya: [['Gimana? Baguss ga si?', 'malu'], ['Lucu ga? Jujur!', 'iseng']],
    cantik: [['Ihh beneran? Hehe, makasih.', 'malu'], ['Tau kok. Tapi seneng dengernya hehe.', 'jahil']],
    biasa: [['Isss! Biasa aja katanya. Ngambek ah.', 'kesal'], ['Hmph. Yaudah, aku sendiri yang bilang cantik.', 'jahil']],
  },
  rias: {
    title: 'MEJA RIAS ♡',
    buka: [['Skincare dulu apa langsung dandan yaa..', 'penasaran'], ['Muka butuh perhatian hari ini.', 'iseng']],
    krim: [['Tepuk-tepuk pelan.. tiga titik.', 'fokus']],
    krimHasil: [['Seger kaliii. Lembap!', 'puas'], ['Adem. Kulitnya bilang makasih.', 'senang']],
    bedak: [['Bedak tipis.. tipis yaa.', 'fokus']],
    bedakHasil: [['Nah, rata.', 'puas'], ['Emmm.. ketebelan ga si? Ah gapapa.', 'malu'], ['Cakep! Ga belang kan?', 'puas']],
  },
  jurnal: {
    title: 'JURNAL',
    buka: [['Hari ini rasanya gimana yaa..', 'penasaran']],
    pilih: ['Okee. Satu kalimat aja, jangan jadi novel.', 'netral'],
    tulis: [['Nulis pelan-pelan..', 'fokus']],
    senyum: [['Hehe.. ga boleh ada yang baca.', 'malu'], ['Udah. Lega juga ternyata.', 'senang']],
    sudah: ['Udah nulis hari ini. Besok lagi.', 'senang'],
  },
  ketik: {
    title: 'LAPTOP',
    buka: [['Buka laptop.. ngapain dulu yaa.', 'penasaran'], ['Tugas dulu. Habis itu nonton. Janji.', 'iseng']],
    ketik: [['Tak tik tak tik..', 'fokus']],
    mikir: [['Emmm.. kalimat selanjutnya apa yaa..', 'penasaran'], ['Bntr, mikir dulu..', 'penasaran']],
    hasil: [['Nah! Satu paragraf. Bangga dikit boleh.', 'puas'], ['Fiuh. Lumayan buat hari ini.', 'puas'], ['Udah ahh, pegel.', 'capek']],
  },
  toples: {
    ambil: [['Ambil dari toples.. tiga aja yaa. Oyen langsung nengok hehe.', 'iseng'], ['Krasak-krasak.. nah, Oyen udah lari ke sini.', 'ketawa'], ['Segini cukup. Sisanya buat besok.', 'netral']],
    penuhTas: ['Di tas masih ada camilan. Kasih Oyen dulu hehe.', 'iseng'],
    kosong: ['Toplesnya kosong.. besok diisi lagi yaa, Oyen.', 'kesal'],
  },
};
// K1 lines carry their face too (pairs -> ZILA_EKSPRESI), so the RPG bar and the popup agree
(function tag(o) { if (Array.isArray(o) && typeof o[0] === 'string' && typeof o[1] === 'string' && o.length === 2 && !o[1].includes(' ')) { ex(o[1], o[0]); return; } if (o && typeof o === 'object') for (const k in o) tag(o[k]); })(ZILA_LINES.k1);
// Base object lines follow the same voice.
if (typeof lines === 'object') Object.assign(lines, ZILA_LINES.base);

// T1 (Sprint 1, #112): Sabang, a drink on the beach (inti/pantai-t1.js). Same voice as the bible: short, warm, a
// little teasing, "syg" / "kali" / "hehe"; Febri is next to her, so "kamu" is him.
ZILA_LINES.t1 = {
  judul: 'MINUM SAMBIL LIHAT LAUT ♡',
  tombol: 'Minum lagi',
  selesai: 'Udah dulu',
  teguk: 3,
  buka: [['Akhirnyaa.. haus kali dari tadi.', 'senang'], ['Duduk sini dulu syg. Lautnya cantik kali.', 'senang'], ['Minum dulu yaa, baru main air lagi.', 'iseng']],
  'sabang-kelapa': [['Mmm.. kelapanya dingin. Seger kali.', 'senang'], ['Kamu cobain jg syg. Manis kan?', 'iseng'], ['Ga usah buru-buru. Lautnya ga ke mana-mana hehe.', 'senang']],
  'sabang-jeruk': [['Asem asem seger. Pas kali panas gini.', 'senang'], ['Camilannya kamu yg habisin yaa wkwk.', 'iseng'], ['Pelan pelan.. biar lama di sini.', 'senang']],
  'sabang-teh': [['Hangat. Enak kali kena angin laut gini.', 'senang'], ['Hehe.. santai dulu yaa syg.', 'senang'], ['Tiup dulu.. masih panas dikit.', 'netral']],
  teguk_: [['Mmm.. seger.', 'senang']],
  habis: [['Udah habis wkwk. Makasih yaa syg.', 'ketawa'], ['Habis! Yuk, lanjut ke air lagi.', 'girang'], ['Seger. Udah siap jalan lagi hehe.', 'senang']],
};
// T1 shore (sabang-main-air): playing at the edge of the waves, same voice
ZILA_LINES.t1air = {
  judul: 'MAIN AIR DI TEPI OMBAK ♡',
  tombol: 'Main air lagi',
  selesai: 'Udah dulu',
  ronde: 2,
  buka: [['Dinginnn! Tapi enak kali hehe.', 'girang'], ['Sini syg, kakinya basahin dikit aja.', 'iseng']],
  ulang: [['Ombaknya datang! Lariii wkwk.', 'ketawa'], ['Jangan dicipratin balik yaa.. eh udah duluan aku hehe.', 'jahil']],
  puas: [['Udah basah semua wkwk. Seru kali.', 'ketawa'], ['Puas! Yuk, kering-kering dulu.', 'puas']],
};
ZILA_LINES.t1makan = {
  judul: 'SATE SAMBIL LIHAT LAUT ♡',
  tombol: 'Suap lagi',
  selesai: 'Udah dulu',
  ronde: 3,
  buka: [['Wanginya dari tadi syg.. laper kali aku hehe.', 'senang'], ['Satenya datang! Makan dulu yaa, baru jalan lagi.', 'girang']],
  ulang: [['Mmm.. bumbunya enak kali.', 'senang'], ['Kamu jg makan syg, jangan liatin aku aja wkwk.', 'iseng'], ['Pelan pelan.. masih panas dikit.', 'netral']],
  puas: [['Kenyang! Makasih yaa udah nemenin makan.', 'senang'], ['Habis wkwk. Yuk, lanjut jalan.', 'ketawa']],
};
ZILA_LINES.t1bakpia = {
  judul: 'BAKPIA HANGAT ♡',
  tombol: 'Gigit lagi',
  selesai: 'Udah dulu',
  ronde: 3,
  buka: [['Bakpia! Masih anget syg.', 'girang'], ['Satu buat aku, satu buat kamu yaa hehe.', 'senang']],
  ulang: [['Mmm.. lembut kali isinya.', 'senang'], ['Jangan ketawa, pipiku penuh wkwk.', 'ketawa'], ['Satu lagi deh.. eh dua.', 'iseng']],
  puas: [['Udah dulu, sisanya buat oleh-oleh yaa.', 'senang'], ['Kenyang manis hehe. Makasih syg.', 'senang']],
};

// B1 (Sprint 2, #171): sweet tea at Bu Rini's warung in Bromo, before / after sunrise (inti/bromo-b1.js). Cold
// morning, Febri next to her: short, warm, same voice.
ZILA_LINES.b1 = {
  judul: 'TEH MANIS HANGAT ♡',
  tombol: 'Teguk lagi',
  selesai: 'Udah dulu',
  teguk: 3,
  buka: [['Dinginnn.. tehnya dateng! Tanganku langsung anget.', 'girang'], ['Tiup dulu yaa syg, masih panas.', 'senang']],
  teguk_: [['Haaah.. angettt. Manisnya pas kali.', 'senang'], ['Kamu minum jg syg, nanti keburu dingin.', 'iseng'], ['Pelan-pelan.. sambil nunggu mataharinya.', 'senang']],
  habis: [['Habis! Sekarang udah ga menggigil hehe.', 'ketawa'], ['Makasih yaa udah nemenin minum teh di atas awan.', 'senang']],
};
