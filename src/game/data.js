/* Game data. ORIGINAL dialogue from v8.1 (commit 1d9399f) and the owner's v9 Mixue/Dimsum build
   (commit fec5924) is kept verbatim in ORIGINAL_LINES / V9_LINES. New remaster lines are additive. */
(function () {
  'use strict';
  const D = (ZR.data = {});

  D.ORIGINAL_LINES = {
    bed: ['Aaghhhh... ga bisa tidur 😭'],
    nightstand: ['Lampu kecilnya masih hangat.', 'Ada beberapa barang kecil yang rapi di samping kasur.'],
    window: ['Kota di luar masih gelap kebiruan.', 'Lampu-lampunya belum benar-benar padam.'],
    vanity: ['Okayy... saatnya berdandan, dempul mode active haha...'],
    vanityDone: ['Omaygaaaddd... cantiknyaaa 😭💗'],
    wardrobe: ['Outfit hari ini belum dipilih.', 'Hmm... masalah besar.'],
    mirror: ['Omygaaad... cantik bangeeet 😭💗'],
    desk: ['Meja belajar.', 'Laptop, buku, catatan... lengkap banget.'],
    deskLaptop: ['Mmm... mmm... bosan kali, enaknya ngapain ya...?', 'Ada apa di sini?'],
    bookshelf: ['Mmm... masih kosong sayangg.. nanti lah ku isi yaa hehe'],
    cat: ['Meow~', 'Mau apa, Oyen? Mau makan? Mm?', 'Meowww~'],
    catbed: ['Zzz... purrrr...', 'Hehe... yang ini masih tidur. Mendengkur aja dari tadi.'],
    table: ['Ada lilin, tanaman kecil, dan beberapa benda mungil.'],
    door: ['Pintu keluar kamar.', 'Belum dulu. Kita bikin kamar ini hidup dulu.'],
    sleepScroll: ['...ga bisa tidur juga 😭', 'Kayaknya... telpon Febri aja deh 📞'],
    sleepForce: ['Huhu... ga bisa... mmm 😭', 'Kayaknya... telpon Febri aja deh 📞']
  };
  D.V9_LINES = {
    doorOut: ['Mmm... keluar bentar yuk?', 'Mixue aja kali yaa... 🍦'],
    counter: [{ who: 'Karyawan Mixue', text: 'Selamat datang di Mixue! Mau pesan apa hari ini? ♡' }, 'Mmm... pilih yang mana yaa...'],
    exit: ['Mmm... udah selesai di Mixue.', 'Balik ke kamar Zila lagi yuk hehe.'],
    tableEmpty: ['Mejanya kosong...', 'Pesan dulu kali yaa hehe.'],
    pap: ['pap dulu dongg'],
    papSent: ['lagi di mixue sayang'],
    mascot: ['Mmm... si Snow King lucu juga 😭🍦', 'Foto dulu ga sih... hehe.'],
    eatDone: ['mmmm.. enak bangettt.. hehe'],
    full: ['huhu.. kekenyangan..mmmm'],
    steam: ['Dimsumnya masih hangat, siap disajikan!', 'Wanginya bikin laper juga hehe.'],
    dsTable: ['Meja sudah bersih dan siap untuk pelanggan.']
  };

  /* contextual remaster lines (time of day / state) — used in addition to the originals */
  D.TIME_LINES = {
    window: {
      dawn: ['Kota di luar masih gelap kebiruan.', 'Lampu-lampunya belum benar-benar padam.'],
      day: ['Langitnya terang banget hari ini.', 'Enaknya keluar jajan ga sih... hehe.'],
      golden: ['Langitnya mulai oranye...', 'Sore-sore gini paling enak minum yang dingin-dingin 🧋'],
      night: ['Lampu kota udah nyala semua.', 'Bintangnya kelihatan dikit... cantik.']
    },
    nightstand: {
      night: ['Lampu kecilnya nyala hangat.', 'HP di sini... nanti telpon sayang sebelum tidur hehe.']
    }
  };

  D.OYEN = {
    hungry: ['Meow~', 'Mau apa, Oyen? Mau makan? Mm?', 'Meowww~'],
    play: ['Meow! 🐾', 'Oyen lagi semangat banget... mau main ya?'],
    cuddle: ['Purrr...', 'Oyen nempel terus dari tadi hehe.'],
    sleepy: ['...mrrp.', 'Oyen udah ngantuk... jangan diganggu yaa.'],
    fed: ['Nyam nyam nyam~', 'Pinter banget makannya, Oyen 💗'],
    petted: ['Purrrrr... 💗', 'Bulunya lembut bangeeet.'],
    playedWin: ['Meow meow! ✨', 'Oyen menang banyak hari ini hehe.'],
    playedLose: ['Mrrp?', 'Hehe... bolanya kabur. Lain kali yaa, Oyen.'],
    alreadyFed: ['Oyen udah makan tadi.', 'Jangan kebanyakan, nanti gendut hehe.']
  };

  D.ITEMS = {
    phone: { name: 'HP Zila', icon: 'assets/img/ui/icon_phone.png', desc: 'Telpon Febri, album pap.', key: true },
    journal: { name: 'Jurnal', icon: 'assets/img/ui/icon_book.png', desc: 'Quest, tugas harian, peta.', key: true },
    camera: { name: 'Kamera', icon: 'assets/img/ui/icon_camera.png', desc: 'Foto mode (simpan screenshot).', key: true },
    headphones: { name: 'Headphone', icon: 'assets/img/ui/icon_headphones.png', desc: 'Musik lo-fi on/off.', key: true },
    twin: { name: 'Twin Topping Milk Tea', icon: 'assets/img/items/mixue_twin.png', desc: 'Boba + Coconut Jelly. +25 energi, +10 mood.', use: { energy: 25, mood: 10 }, price: 16000 },
    ochoco: { name: 'O-Choco Lucky Sundae', icon: 'assets/img/items/mixue_ochoco.png', desc: 'Sundae cokelat. +15 energi, +18 mood.', use: { energy: 15, mood: 18 }, price: 14000 },
    original: { name: 'Es Krim Original', icon: 'assets/img/items/mixue_original.png', desc: 'Soft serve original. +10 energi, +12 mood.', use: { energy: 10, mood: 12 }, price: 8000 },
    bakpao: { name: 'Bakpao Mini', icon: null, emoji: '🥟', desc: 'Bonus dari toko dimsum. +20 energi.', use: { energy: 20, mood: 6 } }
  };

  D.MIXUE_ORDER_LINES = {
    twin: ['Twin Topping Milk Tea... boba + coconut jelly 😭🧋', 'Mmm... dua topping sekaligus. Ini sih enak hehe.'],
    ochoco: ['O-Choco Lucky Sundae 🍫🍦', 'Cokelat + es krim... susah nolaknya 😭'],
    original: ['Es krim original ajaa 🍦', 'Simple... tapi tetep enak hehe.']
  };

  D.DIMSUM_MENU = [{ name: 'Siomay ayam', price: 15000 }, { name: 'Hakau udang', price: 18000 }, { name: 'Bakpao mini', price: 12000 }];
  D.DIMSUM_ORDERS = [
    { name: 'Kak Naya', qty: [1, 1, 0], cash: 50000, line: 'Ayam satu, hakau satu ya, Kak. Bungkus.' },
    { name: 'Bang Rafi', qty: [2, 0, 1], cash: 50000, line: 'Dua ayam dan satu bakpao, makan di sini.' },
    { name: 'Febri', qty: [0, 1, 1], cash: 50000, line: 'Hakau sama bakpao ya, sayangg. Semangat kerjanya ♡' },
    { name: 'Bu Rini', qty: [1, 0, 2], cash: 100000, line: 'Siomay satu, bakpaonya dua ya Nak.' },
    { name: 'Dek Salsa', qty: [0, 2, 0], cash: 50000, line: 'Kak, hakau udangnya dua dong!' }
  ];
  D.DIMSUM_WAGE = 5000;

  /* ---------- quests (event driven, see quests.js) */
  D.QUESTS = [
    { id: 'q_morning', title: 'Selamat pagi, Zila!', desc: 'Wake up and start your day! ♥', reward: { xp: 30, mood: 10 },
      steps: [
        { text: 'Ngobrol sama Oyen', on: 'act:oyen' },
        { text: 'Dandan di meja rias', on: 'act:makeup' },
        { text: 'Cek ZILA-PC di meja belajar', on: 'act:laptop' }
      ] },
    { id: 'q_jajan', title: 'Jajan sore', desc: 'Keluar sebentar, jajan di Mixue.', requires: 'q_morning', reward: { xp: 40, love: 5 },
      steps: [
        { text: 'Keluar lewat pintu kamar', on: 'scene:mixue' },
        { text: 'Pesan menu di kasir Mixue', on: 'mixue:order' },
        { text: 'Pap dulu dongg (di meja)', on: 'mixue:selfie' }
      ] },
    { id: 'q_kasir', title: 'Kasir dimsum', desc: 'Bantu jaga kasir di toko dimsum.', requires: 'q_morning', reward: { xp: 60, money: 20000, item: 'bakpao' },
      steps: [{ text: 'Layani 3 pelanggan dimsum', on: 'dimsum:served', count: 3 }] },
    { id: 'q_malam', title: 'Sebelum tidur...', desc: 'Satu command terakhir hehe.', requires: 'q_morning', reward: { xp: 50, love: 15 },
      steps: [{ text: 'Telpon Febri dari kasur', on: 'act:callFebri' }, { text: 'Tidur nyenyak', on: 'act:sleep' }] },
    { id: 'q_semua_menu', title: 'Kekenyangan', desc: 'Cobain semua menu Mixue.', requires: 'q_jajan', reward: { xp: 50, mood: 15 },
      steps: [{ text: 'Habiskan 3 menu berbeda', on: 'mixue:ate', count: 3, unique: true }] }
  ];

  D.DAILY_POOL = [
    { id: 'd_oyen_feed', text: 'Kasih makan Oyen', on: 'oyen:feed' },
    { id: 'd_oyen_play', text: 'Main sama Oyen', on: 'oyen:play' },
    { id: 'd_makeup', text: 'Dandan', on: 'act:makeup' },
    { id: 'd_outfit', text: 'Pilih outfit hari ini', on: 'act:outfit' },
    { id: 'd_plants', text: 'Siram tanaman', on: 'act:plants' },
    { id: 'd_laptop', text: 'Buka ZILA-PC', on: 'act:laptop' },
    { id: 'd_mirror', text: 'Ngaca dulu', on: 'act:mirror' },
    { id: 'd_mixue', text: 'Jajan di Mixue', on: 'mixue:order' },
    { id: 'd_dimsum', text: 'Layani pelanggan dimsum', on: 'dimsum:served' }
  ];

  /* ---------- world registry: drives the travel map and future expansion.
     status: playable | planned.  'scene' must exist in ZR.scenes for playable entries. */
  D.WORLD = [
    { group: 'Rumah Zila', items: [
      { id: 'bedroom', name: 'Kamar tidur', status: 'playable', scene: 'bedroom', icon: '🛏️' },
      { id: 'living', name: 'Ruang tamu', status: 'planned', icon: '🛋️' },
      { id: 'kitchen', name: 'Dapur', status: 'planned', icon: '🍳' },
      { id: 'bathroom', name: 'Kamar mandi', status: 'planned', icon: '🛁' },
      { id: 'yard', name: 'Halaman rumah', status: 'planned', icon: '🌿' }
    ] },
    { group: 'Sekitar rumah', items: [
      { id: 'mixue', name: 'Mixue', status: 'playable', scene: 'mixue', icon: '🍦', travel: 'menuju Mixue... ♡' },
      { id: 'dimsum', name: 'Toko Dimsum', status: 'playable', scene: 'dimsum', icon: '🥟', travel: 'menuju toko dimsum... ♡' },
      { id: 'neighborhood', name: 'Lingkungan perumahan', status: 'planned', icon: '🏘️' },
      { id: 'indomaret', name: 'Indomaret', status: 'planned', icon: '🏪' },
      { id: 'warung', name: 'Warung', status: 'planned', icon: '🍚' },
      { id: 'warkop', name: 'Warkop', status: 'planned', icon: '☕' }
    ] },
    { group: 'Lhokseumawe & sekitarnya', items: [
      { id: 'batuphat', name: 'Batuphat', status: 'planned', icon: '🌊' },
      { id: 'unimal', name: 'Universitas Malikussaleh', status: 'planned', icon: '🎓' },
      { id: 'mall', name: 'Mall', status: 'planned', icon: '🛍️' }
    ] },
    { group: 'Perjalanan', items: [
      { id: 'sabang', name: 'Sabang', status: 'planned', icon: '🏝️' },
      { id: 'jogja', name: 'Yogyakarta', status: 'planned', icon: '🏯' }
    ] }
  ];
  /* ---------- interaction vignettes (pop-up illustrations). Commissioned art: see
     docs/CODEX_ART_BRIEF_VIGNETTES.md. 'interim' = original v8.1 pose shown until delivery. */
  const pose = (k) => `assets/img/chars/zila_pose_${k}.png`;
  D.VIGNETTES = {
    desk_laptop: { caption: 'Meja belajar · ZILA-PC', interim: pose('desk') },
    vanity_makeup: { caption: 'Meja rias · dempul mode', interim: pose('vanity') },
    vanity_done: { caption: 'Cantiknyaaa 💗', interim: pose('vanity') },
    bed_cant_sleep: { caption: 'Kasur · ga bisa tidur', interim: pose('bed') },
    bed_call: { caption: 'Telpon sayang 📞', interim: pose('bed') },
    bed_sleep: { caption: 'Zzz...', interim: pose('bed') },
    bookshelf: { caption: 'Rak buku', interim: pose('bookshelf') },
    mirror: { caption: 'Cermin', interim: pose('mirror') },
    wardrobe: { caption: 'Lemari · pilih outfit', interim: pose('wardrobe') },
    table_candles: { caption: 'Meja kecil · lilin', interim: pose('table') },
    oyen_talk: { caption: 'Oyen', interim: pose('cat') },
    oyen_pet: { caption: 'Elus-elus Oyen', interim: pose('cat') },
    oyen_feed: { caption: 'Makan dulu, Oyen', interim: null },
    oyen_play: { caption: 'Main bola benang', interim: null },
    catbed_sleep: { caption: 'Kasur kucing', interim: null },
    window_day: { caption: 'Jendela · siang', interim: null },
    window_night: { caption: 'Jendela · malam', interim: null },
    nightstand: { caption: 'Meja lampu', interim: null },
    plants_water: { caption: 'Siram tanaman', interim: null },
    mixue_order: { caption: 'Kasir Mixue', interim: null },
    mixue_selfie: { caption: 'Pap dulu dongg', interim: null },
    mixue_eat_twin: { caption: 'Twin Topping Milk Tea', interim: null },
    mixue_eat_ochoco: { caption: 'O-Choco Lucky Sundae', interim: null },
    mixue_eat_original: { caption: 'Es Krim Original', interim: null },
    mixue_mascot: { caption: 'Foto bareng Snow King', interim: null },
    dimsum_cashier: { caption: 'Kasir dimsum', interim: null },
    dimsum_steam: { caption: 'Kukusan dimsum', interim: null },
    phone_call: { caption: 'Telpon Febri', interim: null }
  };
  /* add an id here after its art is reviewed & placed at assets/img/vignettes/<id>.webp */
  D.VIGNETTES_DELIVERED = [];

  D.XP_LEVELS = [0, 50, 130, 240, 380, 560, 780, 1050, 1400, 1800];
  D.WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
})();
