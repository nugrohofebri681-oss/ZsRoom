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
    bed: ['Hmm.. kok ga ngantuk ya.'],
    nightstand: ['Lampunya masih anget.'],
    window: ['Kotanya masih nyala semua.'],
    vanity: ['Okee, dandan bntr.'],
    wardrobe: ['Bajunya banyak, bingung milihnya.'],
    mirror: ['Hehe, lumayan lah hari ini.'],
    desk: ['Meja belajar.', 'Laptop, buku, catatan.. lengkap.'],
    bookshelf: ['Rak buku. Nanti diisi lagi.'],
    cat: ['Meow~', 'Kenapa, Oyen? Laper ya?', 'Iyaa iyaa, bntr.'],
    catbed: ['Zzz.. purrr..', 'Yang ini tidur terus dari tadi.'],
    table: ['Lilin sama tanaman kecil. Adem.'],
    door: ['Pintu keluar.', 'Nanti dulu, di kamar aja.'],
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
    journal: {
      all: 'Semua beres. Hebat kan hari ini?',
      some: n => 'Udah ' + n + ' dari 3. Pelan-pelan.',
      none: 'Belum ngapa-ngapain. Gapapa, masih ada waktu.',
    },
  },
};
// Base object lines follow the same voice.
if (typeof lines === 'object') Object.assign(lines, ZILA_LINES.base);
