/* Kamar Zila — the original v8.1 room. World coordinates are the ORIGINAL 1536x1024 space, so all
   original collision/interaction/pose numbers are reused as-is (with documented fixes). */
(function () {
  'use strict';
  const L = () => ZR.data.ORIGINAL_LINES;
  const S = () => ZR.state.data;
  const P = () => ZR.player;

  const scene = {
    id: 'bedroom', name: 'Kamar Zila',
    image: 'assets/img/rooms/bedroom.webp',
    origin: [184, 6], size: [1150, 878],
    content: { x: 196, y: 10, w: 1130, h: 872 },
    // FIX: original allowed walking out of the doorway forever (no lower bound). Opening now ends at y=872.
    walk: { x0: 211, y0: 180, x1: 1326, y1: 849 },
    openings: [{ x0: 690, x1: 816, y0: 703, y1: 872 }],
    solids: [
      { x: 241, y: 190, w: 223, h: 315 },   // bed
      { x: 461, y: 217, w: 72, h: 126 },    // nightstand
      { x: 673, y: 216, w: 259, h: 151 },   // vanity
      { x: 746, y: 343, w: 92, h: 80 },     // stool
      { x: 1004, y: 164, w: 255, h: 218 },  // wardrobe
      { x: 1193, y: 296, w: 104, h: 184 },  // standing mirror
      { x: 220, y: 453, w: 112, h: 230 },   // bookshelf
      { x: 335, y: 554, w: 206, h: 158 },   // desk + chair
      { x: 1065, y: 587, w: 148, h: 116 },  // cat bed
      { x: 1217, y: 525, w: 92, h: 263 },   // right cabinet / plant
      { x: 958, y: 708, w: 161, h: 86 },    // coffee table
      { x: 620, y: 756, w: 76, h: 90 },     // plant L
      { x: 835, y: 760, w: 73, h: 86 },     // plant R
      { x: 900, y: 548, w: 70, h: 52 }      // NEW: Oyen on the rug was walk-through in v8.1
    ],
    interactables: [
      { id: 'bed', x: 241, y: 190, w: 223, h: 315, label: 'Kasur' },
      { id: 'nightstand', x: 461, y: 217, w: 72, h: 126, label: 'Meja lampu' },
      { id: 'window', x: 520, y: 38, w: 415, h: 190, label: 'Jendela' },
      { id: 'vanity', x: 673, y: 216, w: 259, h: 151, label: 'Meja rias' },
      { id: 'wardrobe', x: 1004, y: 164, w: 255, h: 218, label: 'Lemari' },
      { id: 'mirror', x: 1193, y: 296, w: 104, h: 184, label: 'Cermin' },
      { id: 'desk', x: 335, y: 554, w: 206, h: 158, label: 'ZILA-PC' },
      { id: 'bookshelf', x: 220, y: 453, w: 112, h: 230, label: 'Rak buku' },
      { id: 'cat', x: 896, y: 520, w: 80, h: 84, label: 'Oyen' },
      { id: 'catbed', x: 1065, y: 587, w: 148, h: 116, label: 'Kasur kucing' },
      { id: 'table', x: 958, y: 708, w: 161, h: 86, label: 'Meja kecil' },
      { id: 'plants', x: 612, y: 740, w: 300, h: 50, label: 'Tanaman', hit: [{ x: 620, y: 756, w: 76, h: 90 }, { x: 835, y: 760, w: 73, h: 86 }] },
      { id: 'door', x: 698, y: 709, w: 111, h: 145, label: 'Pintu' }
    ],
    poseRects: {
      desk: { x: 326, y: 535, w: 230, h: 194 }, vanity: { x: 658, y: 198, w: 286, h: 233 }, bed: { x: 235, y: 182, w: 236, h: 253 },
      bookshelf: { x: 204, y: 440, w: 148, h: 190 }, mirror: { x: 1170, y: 278, w: 150, h: 192 }, wardrobe: { x: 994, y: 153, w: 280, h: 237 },
      table: { x: 938, y: 683, w: 205, h: 152 }, cat: { x: 858, y: 486, w: 150, h: 175 }
    },
    poseExits: {
      desk: [565, 730, 'left'], vanity: [792, 450, 'up'], bed: [492, 500, 'left'], bookshelf: [360, 610, 'left'],
      mirror: [1145, 465, 'right'], wardrobe: [982, 395, 'right'], table: [930, 790, 'right'], cat: [850, 590, 'right']
    },
    spawns: { default: [780, 585, 'up'], door: [755, 800, 'up'], bed: [492, 500, 'left'] },
    lights: [
      { x: 488, y: 222, r: 95, color: '#ffb066', a: 0.5, kind: 'lamp' },
      { x: 512, y: 268, r: 38, color: '#ffc070', a: 0.45, kind: 'candle' },
      { x: 780, y: 215, r: 115, color: '#ffd8a0', a: 0.38, kind: 'lamp' },
      { x: 520, y: 585, r: 75, color: '#ffc27a', a: 0.4, kind: 'lamp' },
      { x: 440, y: 560, r: 46, color: '#ff9ad0', a: 0.28, kind: 'lamp' },
      { x: 1049, y: 733, r: 52, color: '#ffb35c', a: 0.5, kind: 'candle' },
      { x: 1266, y: 730, r: 52, color: '#ffb35c', a: 0.5, kind: 'candle' },
      { x: 954, y: 246, r: 62, color: '#ff6fc0', a: 0.3, kind: 'neon', always: true },
      { x: 430, y: 72, r: 22, color: '#ffe39a', a: 0.6, kind: 'fairy' }, { x: 470, y: 82, r: 22, color: '#ffe39a', a: 0.6, kind: 'fairy' },
      { x: 510, y: 70, r: 22, color: '#ffe39a', a: 0.6, kind: 'fairy' }, { x: 930, y: 74, r: 22, color: '#ffe39a', a: 0.6, kind: 'fairy' },
      { x: 975, y: 84, r: 22, color: '#ffe39a', a: 0.6, kind: 'fairy' },
      { x: 683, y: 140, r: 170, color: '#cfe0ff', a: 0.22, kind: 'window' }
    ]
  };

  /* ----- Oyen NPC: routine by time of day + per-day state */
  scene.oyenMood = function () {
    const ph = ZR.time.phase(), o = S().oyen;
    if (ph === 'night') return 'sleepy';
    if ((ph === 'dawn' || ZR.time.hour() < 10) && o.fedDay !== S().day) return 'hungry';
    if (ph === 'day') return 'play';
    return 'cuddle';
  };

  /* Zila stays in the room facing the object; the close-up appears as a pop-up vignette
     (the v8.1 pose sprites are no longer stacked on top of the painting). */
  async function posed(objId, vid, fn) {
    const o = scene.interactables.find((x) => x.id === objId);
    if (o) P().faceToward(o);
    return ZR.vignette.during(vid, fn);
  }
  const once = (key) => { const d = S(); if (d.flags[key] === d.day) return false; d.flags[key] = d.day; return true; };

  scene.interact = async function (id) {
    const lines = L(), d = S();
    switch (id) {
      case 'bed':
        return posed('bed', 'bed_cant_sleep', async () => {
          await ZR.dlg.say(lines.bed);
          const r = await ZR.activities.sleepMenu();
          if (r === 'sleep') { ZR.vignette.show('bed_sleep'); await ZR.activities.sleep('bed'); }
        });
      case 'nightstand': {
        const extra = ZR.time.phase() === 'night' ? ZR.data.TIME_LINES.nightstand.night : [];
        return posed('nightstand', 'nightstand', () => ZR.dlg.say(lines.nightstand.concat(extra.slice(1))));
      }
      case 'window': {
        const ph = ZR.time.phase(), key = ph === 'dusk' || ph === 'night' ? 'night' : ph;
        ZR.emit('act:window');
        return posed('window', key === 'night' || key === 'dawn' ? 'window_night' : 'window_day', () => ZR.dlg.say(ZR.data.TIME_LINES.window[key] || lines.window));
      }
      case 'vanity':
        return posed('vanity', 'vanity_makeup', async () => {
          await ZR.dlg.say(lines.vanity);
          await ZR.activities.makeup();
          ZR.vignette.show('vanity_done');
          ZR.fx.spawn('sparkle', 800, 300, 10); ZR.audio.sfx('sparkle');
          await ZR.dlg.say(lines.vanityDone);
          if (once('makeupDay')) { ZR.state.add('mood', 10); ZR.state.addXp(5); }
          ZR.emit('act:makeup');
        });
      case 'wardrobe':
        return posed('wardrobe', 'wardrobe', async () => {
          if (d.flags.outfitDay === d.day) await ZR.dlg.say(['Outfit hari ini udah dipilih hehe.', 'Mau ganti lagi?']);
          else await ZR.dlg.say(lines.wardrobe);
          await ZR.activities.outfit();
        });
      case 'mirror':
        return posed('mirror', 'mirror', async () => {
          await ZR.dlg.say(lines.mirror);
          ZR.fx.spawn('heart', 1240, 300, 4);
          if (once('mirrorDay')) ZR.state.add('mood', 4);
          ZR.emit('act:mirror');
        });
      case 'desk':
        return posed('desk', 'desk_laptop', async () => {
          if (!d.flags.deskIntro) { d.flags.deskIntro = 1; await ZR.dlg.say(lines.desk); }   // v8.1 desk lines were unreachable
          await ZR.dlg.say(lines.deskLaptop);
          await ZR.activities.laptop();
        });
      case 'bookshelf':
        return posed('bookshelf', 'bookshelf', () => ZR.dlg.say(lines.bookshelf));
      case 'cat':
        return posed('cat', 'oyen_talk', oyen);
      case 'catbed':
        ZR.fx.spawn('z', 1125, 612, 2); ZR.audio.sfx('purr');
        return posed('catbed', 'catbed_sleep', () => ZR.dlg.say(lines.catbed));
      case 'table':
        return posed('table', 'table_candles', () => ZR.dlg.say(lines.table));
      case 'plants':
        if (once('plantsDay')) {
          await posed('plants', 'plants_water', () => ZR.dlg.say(['Siram tanaman dulu...', 'Tumbuh yang subur yaa, kalian 🌿']));
          ZR.state.add('mood', 4); ZR.state.addXp(4); ZR.fx.spawn('sparkle', 760, 760, 6);
          ZR.emit('act:plants');
        } else await ZR.dlg.say(['Tanamannya udah disiram hari ini.', 'Daunnya seger banget hehe.']);
        return;
      case 'door':
        return door();
    }
  };

  async function oyen() {
    const D = ZR.data.OYEN, o = S().oyen, mood = scene.oyenMood(), day = S().day;
    ZR.audio.sfx('meow');
    await ZR.dlg.say(mood === 'hungry' ? ZR.data.ORIGINAL_LINES.cat : D[mood].map((t, i) => (i === 0 ? { who: 'Oyen', text: t } : t)));
    ZR.emit('act:oyen');
    const choice = await ZR.dlg.choose('Ngapain sama Oyen?', [
      { label: '🤍 Elus-elus', value: 'pet' },
      { label: '🐟 Kasih makan', value: 'feed' },
      { label: '🧶 Main bola benang', value: 'play', disabled: mood === 'sleepy' },
      { label: 'Udahan dulu', value: null }
    ]);
    if (choice === 'pet') {
      ZR.vignette.show('oyen_pet');
      ZR.audio.sfx('purr'); ZR.fx.spawn('heart', 935, 500, 5);
      await ZR.dlg.say(D.petted.map((t, i) => (i === 0 ? { who: 'Oyen', text: t } : t)));
      if (o.pettedDay !== day) { o.pettedDay = day; o.affection = Math.min(100, o.affection + 5); ZR.state.add('mood', 6); }
      ZR.emit('oyen:pet');
    } else if (choice === 'feed') {
      if (o.fedDay === day) return ZR.dlg.say(D.alreadyFed);
      o.fedDay = day; o.affection = Math.min(100, o.affection + 8);
      ZR.vignette.show('oyen_feed');
      ZR.audio.sfx('eat'); ZR.fx.spawn('heart', 935, 500, 3);
      await ZR.dlg.say(D.fed.map((t, i) => (i === 0 ? { who: 'Oyen', text: t } : t)));
      ZR.state.add('mood', 5); ZR.state.addXp(5); ZR.emit('oyen:feed');
    } else if (choice === 'play') {
      ZR.vignette.show('oyen_play');
      const wins = await ZR.activities.oyenPlay();
      await ZR.dlg.say((wins >= 2 ? D.playedWin : D.playedLose).map((t, i) => (i === 0 ? { who: 'Oyen', text: t } : t)));
      if (o.playedDay !== day) { o.playedDay = day; ZR.state.add('mood', 4 + wins * 3); ZR.state.add('energy', -5); ZR.state.addXp(4 + wins * 2); }
      ZR.emit('oyen:play', { wins });
    }
  }

  async function door() {
    ZR.audio.sfx('door');
    const lines = L();
    const dest = await ZR.dlg.choose(lines.door[0] + ' Mau ke mana?', [
      { label: '🍦 Mixue', value: 'mixue' },
      { label: '🥟 Toko Dimsum', value: 'dimsum' },
      { label: '🗺️ Lihat peta', value: 'map' },
      { label: lines.door[1], value: null }               // original v8.1 line kept as the "stay" option
    ]);
    if (dest === 'map') { P().place(755, 790, 'up'); return ZR.menus.journal('map'); }
    if (!dest) { P().place(755, 790, 'up'); return; }
    if (dest === 'mixue') await ZR.dlg.say(ZR.data.V9_LINES.doorOut);
    await ZR.world.travel(dest, 'door');
  }

  /* walking into the doorway opens the door prompt (no need to press A) */
  scene.onMove = function (p) {
    if (p.y > 852 && !ZR.busy && !ZR.dlg.open()) ZR.world.runInteraction('door');
  };

  let zAcc = 0, meowAcc = 0, dustAcc = 0;
  scene.update = function (dt) {
    zAcc += dt; meowAcc += dt; dustAcc += dt;
    if (zAcc > 2.4) { zAcc = 0; ZR.fx.spawn('z', 1122, 610); }
    if (scene.oyenMood() === 'sleepy' && zAcc === 0) ZR.fx.spawn('z', 945, 540);
    if (meowAcc > 26 + Math.random() * 20) {
      meowAcc = 0;
      if (Math.hypot(P().x - 935, P().y - 570) < 320 && scene.oyenMood() !== 'sleepy') { ZR.audio.sfx('meow'); ZR.fx.spawn('heart', 935, 512, 1, { text: '♪' }); }
    }
    if (dustAcc > 0.7 && ZR.time.phase() === 'day') { dustAcc = 0; ZR.fx.spawn('dust', ZR.rand(600, 900), ZR.rand(240, 520)); }
  };
  ZR.scenes = ZR.scenes || {};
  ZR.scenes.bedroom = scene;
})();
