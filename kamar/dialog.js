/* Zila's room lines — one place for every line said in the bedroom.
 *
 * Voice guide: docs/ZILA_VOICE.md. In short:
 *  - short and reactive, usually one phrase; a bubble holds 1–2 clauses
 *  - casual Indonesian; iyaa / okee / yaudah / ga / udah / bntr / nanti / kali / sayang
 *    only where the moment earns it, never all in one line
 *  - tone follows the moment: playful when comfy, brief when busy or tired,
 *    warm now and then — not "omaygaddd" or "😭" on every turn
 *  - every line here is newly written fiction; nothing is copied from real chats
 *
 * Loaded after the base game script (so `lines` exists) and before
 * kamar/lemari.js, kamar/makeup.js and room.js, which read ZILA_LINES.
 */
const ZILA_LINES = {
  // short lines for objects that only talk (the base game's `lines` table)
  base: {
    bed: [{ expr: 'capek', text: 'Hmm.. kok ga ngantuk ya.' }],
    nightstand: ['Lampunya masih anget.'],
    window: ['Kotanya masih nyala semua.'],
    vanity: [{ expr: 'senang', text: 'Okee, dandan bntr.' }],
    wardrobe: [{ expr: 'fokus', text: 'Bajunya banyak, bingung milihnya.' }],
    mirror: [{ expr: 'malu', text: 'Hehe, lumayan lah hari ini.' }],
    desk: ['Meja belajar.', 'Laptop, buku, catatan.. lengkap.'],
    bookshelf: ['Rak buku. Nanti diisi lagi.'],
    cat: ['Meow~', { expr: 'senang', text: 'Kenapa, Oyen? Laper ya?' }, { expr: 'senang', text: 'Iyaa iyaa, bntr.' }],
    catbed: ['Zzz.. purrr..', 'Yang ini tidur terus dari tadi.'],
    table: ['Lilin sama tanaman kecil. Adem.'],
    door: ['Pintu keluar.', { expr: 'senang', text: 'Nanti dulu, di kamar aja.' }],
  },
  desk: ['Hmm.. bosen. Ngapain ya.', 'Buka laptop aja deh.'],

  wardrobe: {
    title: 'LEMARI ZILA ♡',
    open: ['Hmm, pake yang mana ya.', 'Bntr, pilih baju dulu.', 'Yang mana ya hari ini.'],
    preview: 'Coba liat dulu..',
    wearing: 'Ini yang lagi dipake.',
    wear: {
      original: 'Balik ke pink aja.',
      maroon: 'Iyaa, yang maroon aja deh.',
      brown: 'Daster aja, kan di kamar.',
      black: 'Hitam. Simpel, okee.',
      white: 'Putih dulu. Bagus ga?',
      blue: 'Piyama biru. Siap rebahan hehe',
      cream: 'Rok krem ini lucu juga.',
      casual: 'Yang pendek aja, adem.',
    },
    toMirror: 'Yaudah, ngaca dulu hehe.',
  },
  mirror: {
    title: 'NGACA DULU ♡',
    poses: ['Hmm.. lumayan.', 'Miring dikit.. nah gitu.', 'Bagus ga? Okee aku suka.', 'Udah ah, nanti ngaca terus.'],
  },

  makeup: {
    title: 'MEJA RIAS ZILA ♡',
    start: 'Okee, mulai dari mana ya.',
    resume: 'Lanjut yang tadi.',
    tools: {
      skin: 'Skincare dulu. Tepuk pelan, tiga titik.',
      cushion: 'Cushion. Ratain di dahi sama pipi.',
      concealer: 'Dikit aja di bawah mata.',
      powder: 'Bedak tipis. Jangan kebanyakan.',
      blush: 'Pilih warna, terus dua pipi.',
      shadow: 'Pilih warna, sapu di kelopak.',
      liner: 'Pelan.. jangan miring.',
      mascara: 'Bulu mata kiri kanan.',
      lip: 'Lipstik. Warna apa ya.',
      brush: 'Sisir kiri kanan.',
      spray: 'Semprot dikit, merem dulu.',
      remove: 'Pembersih. Hapus semua makeup.',
    },
    done: {
      skin: 'Okee, udah lembap.',
      cushion: 'Udah rata.',
      concealer: 'Nah, lebih seger.',
      powder: 'Cukup segini.',
      blush: 'Pipinya pink hehe.',
      shadow: 'Warnanya cakep.',
      liner: 'Aman, ga miring.',
      mascara: 'Kedip kedip.. hehe',
      lip: 'Suka warna ini.',
      brush: 'Rapi. Gitu dong.',
      spray: 'Udah. Tahan lama nih.',
    },
    oneMore: n => 'Satu lagi.. ' + n,
    removed: 'Udah bersih. Mulai lagi boleh.',
    clearAsk: 'Hapus semua? Ketuk sekali lagi.',
    cleared: 'Bersih lagi. Coba look lain?',
    finishTitle: 'HASIL DANDAN ♡',
    finish: ['Gimana? Bagus ga hehe', 'Okee, siap. Cantik kan?', 'Hehe, puas sama yang ini.'],
    finishEmpty: 'Belum dandan apa-apa hehe.',
    saved: 'Look tersimpan',
    unsaved: 'Belum ada makeup',
  },

  // desk activity sheet (kamar/aktivitas.js) — Zila stays standing, no seated sprite
  deskSheet: {
    open: ['Hmm, ngapain ya di meja.', 'Okee, duduk bntr.', 'Meja ini lagi rapi, tumben hehe.'],
    night: ['Udah malem.. yang ringan aja ya.', 'Lampunya anget. Enak buat nulis.'],
    laptopSub: 'surat & game di ZILA-PC',
    journalSub: { todo: 'tulis satu kalimat', done: 'udah ditulis hari ini' },
    photosSub: (n, fresh) => n ? n + ' foto' + (fresh ? ' · ' + fresh + ' baru' : '') : 'album masih kosong',
    photosBack: 'Hehe, liat lagi nanti.',
    photosNone: 'Belum ada foto. Nanti jalan-jalan dulu.',
    focusSub: (n, max) => n >= max ? 'beres hari ini' : n + '/' + max + ' bagian',
    journalAsk: 'Hari ini rasanya gimana ya..',
    journalPick: 'Okee. Terus, satu kalimat aja.',
    journalSaved: 'Udah. Besok nulis lagi.',
    feelings: {
      senang: ['Hari ini banyak ketawanya.', 'Ada hal kecil yang bikin seneng.', 'Pengen hari kayak gini lagi.'],
      biasa: ['Biasa aja, tapi tenang.', 'Ga ada yang aneh-aneh. Okee.', 'Pelan-pelan, yang penting jalan.'],
      capek: ['Capek, tapi udah usaha.', 'Pengen tidur cepet malam ini.', 'Besok pasti lebih enteng.'],
      kangen: ['Lagi kangen.. dikit. Eh, banyak.', 'Nanti telpon aja kali ya.', 'Liat foto lama, jadi senyum.'],
      semangat: ['Besok mau lebih rajin.', 'Ada rencana kecil buat minggu ini.', 'Okee, satu-satu dulu.'],
    },
    focusAsk: 'Okee, fokus. Tiga bagian aja.',
    focusStep: ['Satu beres. Lanjut.', 'Dua.. dikit lagi.', 'Udah! Ternyata bisa hehe.'],
    focusBusy: 'Bntr, lagi nulis..',
    focusDone: 'Udah cukup buat hari ini.',
    focusTitle: 'Tugas kecil beres',
    focusCard: 'Tiga bagian selesai. Sisanya besok aja, pelan-pelan.',
    back: 'Oke, balik dulu.',
  },
  bedSheet: {
    open: ['Kasurnya manggil-manggil..', 'Rebahan bntr boleh kali ya.'],
    night: ['Udah malem. Tidur apa scroll dulu ya..', 'Ngantuk dikit. Dikit aja.'],
    restSub: 'energi naik dikit',
    rested: 'Hmm.. enak. Udah agak seger.',
    restedAgain: 'Barusan rebahan. Nanti ketiduran beneran.',
    scrollSub: 'satu video lagi..',
    sleepSub: 'merem dulu',
    callSub: 'kalau belum ngantuk',
  },

  cat: {
    title: 'SINI, OYEN ♡',
    hello: 'Sini.. mau dielus?',
    pet: ['Lembut banget bulunya.', 'Purrr.. nyaman ya?', 'Jangan gigit ya.'],
    play: 'Hap! Eh, jangan dicakar.',
    meow: 'Meow juga.. hehe, ga ngerti.',
  },

  sleep: {
    scroll: ['Satu video lagi.', 'Bntr, ini lucu..'],
    sleep: ['Merem dulu..', 'Kok masih kepikiran aja.'],
    fail: { scroll: 'Malah ga ngantuk.', sleep: 'Ga bisa tidur..' },
    call: 'Telpon sayang aja kali ya.',
  },

  room: {
    window: {
      pagi: ['Udah terang. Okee, semangat.', 'Pagi.. adem di luar.'],
      siang: ['Panas di luar. Di kamar aja.', 'Siang gini enaknya rebahan.'],
      sore: ['Langitnya oren. Cantik.', 'Udah sore aja.'],
      malam: ['Lampu kotanya bagus malam ini.', 'Ada bintang satu.. eh pesawat.'],
    },
    lampOn: 'Nyalain lampu. Anget.',
    lampOff: 'Matiin dulu, biar adem.',
    tea: 'Teh anget. Seger lagi.',
    teaEmpty: 'Tehnya abis. Nanti bikin lagi.',
    bookPrompt: 'Komik, novel, buku catatan. Mau ngapain?',
    book: ['Haha, bagian ini lucu.', 'Satu chapter lagi.', 'Bntr, lagi seru.'],
    tidy: 'Rapihin dikit. Nanti diisi lagi.',
    tired: 'Capek.. rebahan bntr yuk.',
    celebrate: 'Tiga rencana kecil hari ini beres semua.<br>Zila senyum-senyum sendiri.. hehe',
    shelf: { comicSub: 'satu chapter aja', journalSub: 'di meja belajar', tidySub: 'biar enak diliat' },
    journal: {
      all: 'Semua beres. Hebat kan hari ini?',
      some: n => 'Udah ' + n + ' dari 3. Pelan-pelan.',
      none: 'Belum ngapa-ngapain. Gapapa, masih ada waktu.',
    },
  },
  // Level C scenes (kamar/scenes.js). Short, reactive, one phrase each.
  scene: {
    window: {
      title: 'Lihat ke luar', open: { pagi: 'Pagi.. langitnya masih pucat.', siang: 'Terang banget di luar.', sore: 'Langitnya oranye. Bagus.', malam: 'Kotanya masih nyala semua.' },
      sky: ['Satu.. dua.. bintangnya dikit hari ini.', 'Lampu gedung itu belum mati dari tadi.', 'Adem liatnya.'],
      curtainClose: 'Tutup tirai dulu ah.', curtainOpen: 'Buka lagi. Pengen liat langit.',
      plant: ['Disiram dikit ya.', 'Daunnya baru satu, hehe.'], plantDone: 'Udah, jangan kebanyakan.',
      figure: ['Pajangan kucing. Mirip Oyen.', 'Dia jaga jendela.'],
    },
    shelf: {
      title: 'Rak buku', open: 'Komik, novel, boneka. Mau yang mana?',
      plant: 'Tanamannya seger. Aman.', plush: ['Empuk.', 'Yang ini paling lucu.', 'Peluk bntr.'],
      box: 'Buku catatan. Nulis jurnal di meja aja ya.',
      pick: 'Okee, baca yang ini.', done: 'Udah ah, besok lanjut.',
    },
    comic: {
      title: 'Kucing Oranye & Payung',
      pages: [
        ['Hujan sore. Si oranye bangun dari tidur siang.', 'Dia ngintip keluar pintu.'],
        ['Ada payung kuning jatuh.', '"Punya siapa ya?"'],
        ['Dia bawa payungnya keliling.', 'Ga ketemu yang punya.'],
        ['Akhirnya dipake berdua sama burung kecil.', 'Hujannya jadi ga serem.'],
      ],
      react: ['Haha, lucu.', 'Bntr, satu halaman lagi.', 'Aww.'],
    },
    novel: {
      title: 'Surat di Laci Meja',
      pages: [
        ['Bab 1', 'Laci meja itu macet sejak hari pertama pindahan.'],
        ['', 'Waktu akhirnya kebuka, isinya cuma satu amplop tanpa nama.'],
        ['', 'Tulisan di dalamnya pendek: "Kalau kamu baca ini, rumah ini udah punya penghuni baru yang baik."'],
        ['', 'Dia senyum sendiri, terus nyimpen amplopnya lagi.'],
      ],
      react: ['Hmm, penasaran.', 'Satu bab dulu.', 'Manis juga.'],
    },
    bed: {
      title: 'Kasur', pillow: ['Ditepuk biar empuk.', 'Nah, gini.'], heart: 'Bantal hati. Peluk.',
      teddy: ['Halo, beruang.', 'Jagain ya nanti malem.'], tuck: 'Selimutnya ditarik.. anget.', untuck: 'Kegerahan, buka dikit.',
      lampOn: 'Lampu nyala.', lampOff: 'Lampu mati. Gelap, enak buat tidur.',
      needDark: 'Lampunya matiin dulu ya.', sleeping: 'Merem.. merem..',
    },
    tea: {
      title: 'Meja teh', open: 'Lilin, tanaman, sama teh anget.',
      pour: 'Tuang dikit.. pelan-pelan.', poured: 'Udah ada tehnya.', needPour: 'Tuang dulu tehnya.',
      sip: 'Hmm.. anget.', empty: 'Abis. Nanti bikin lagi.',
      candleOff: 'Lilinnya ditiup.', candleOn: 'Nyalain lagi.', book: 'Buku kecil. Isinya resep teh.', plant: 'Tanaman mini. Gemes.',
    },
    photos: {
      title: 'Dinding foto', open: 'Foto-foto kecil. Ada ceritanya semua.',
      shots: ['Foto ini pas jalan sore.', 'Ini waktu nonton bareng.', 'Langitnya lagi bagus waktu itu.', 'Tiket kecil, disimpen aja.', 'Yang ini blur, tapi suka.'],
      neonOff: 'Neonnya dimatiin.', neonOn: 'Good vibes nyala lagi.',
    },
  },
  // P1 portrait preview (tools/p1/dialog-preview.html): one short conversation that walks
  // through all seven expressions. Febri has no portrait art yet: the crest stands in.
  p1Demo: [
    { speaker: 'Zila', expr: 'netral', text: 'Hmm, udah sore ternyata.' },
    { expr: 'senang', text: 'Hehe, lucu yaa. Oyen tidur lagi.' },
    { speaker: 'Febri', text: 'Lagi ngapain?' },
    { speaker: 'Zila', expr: 'malu', text: 'Ga ngapa-ngapain kok. Cuma ngaca bntr.' },
    { expr: 'fokus', text: 'Bntr, lagi nyusun catatan dulu.' },
    { expr: 'capek', text: 'Aduh.. capek juga ya hari ini.' },
    { expr: 'sedih', text: 'Tehnya udah dingin. Lupa diminum.' },
    { expr: 'kaget', text: 'Eh! Lampunya mati sendiri?' },
    { expr: 'senang', text: 'Oh, ketekan ternyata. Okee, aman.' },
  ],
};
// Dialogue lines are strings or { speaker, expr, text } (ZDialog, P1 portraits). Without a
// speaker the line is Zila's; without expr it is 'netral'. The old canvas box and the Mixue
// log print lines with String(), so object lines also stringify to their text.
(function textual(v) {
  if (Array.isArray(v)) v.forEach(textual);
  else if (v && typeof v === 'object') {
    if (typeof v.text === 'string' && !Object.prototype.hasOwnProperty.call(v, 'toString'))
      Object.defineProperty(v, 'toString', { value() { return this.text; } });
    else Object.values(v).forEach(textual);
  }
})(ZILA_LINES);
// Base object lines follow the same voice.
if (typeof lines === 'object') Object.assign(lines, ZILA_LINES.base);
