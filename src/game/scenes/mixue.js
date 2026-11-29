/* Mixue — restored from the owner's v9 build (commit fec5924): map art, collision, counter,
   table, mascot, selfie and eating flow, with original dialogue. Remaster adds money + takeaway. */
(function () {
  'use strict';
  const V = () => ZR.data.V9_LINES;
  const S = () => ZR.state.data;
  const scene = {
    id: 'mixue', name: 'Mixue', image: 'assets/img/rooms/mixue.webp',
    origin: [0, 0], size: [1536, 1024], content: { x: 296, y: 16, w: 960, h: 996 }, ambientScale: 0.35,
    walk: { x0: 340, y0: 475, x1: 1185, y1: 948 },
    openings: [{ x0: 650, x1: 890, y0: 900, y1: 1000 }],
    solids: [
      { x: 325, y: 120, w: 890, h: 355 }, { x: 458, y: 665, w: 205, h: 185 }, { x: 847, y: 607, w: 210, h: 145 },
      { x: 847, y: 785, w: 210, h: 150 }, { x: 354, y: 515, w: 275, h: 90 }, { x: 1125, y: 450, w: 95, h: 400 }
    ],
    interactables: [
      { id: 'counter', x: 390, y: 330, w: 700, h: 185, label: 'Kasir' },
      { id: 'exit', x: 650, y: 905, w: 250, h: 100, label: 'Pulang' },
      { id: 'table2', x: 847, y: 607, w: 210, h: 145, label: 'Meja' },
      { id: 'mascot', x: 1110, y: 700, w: 115, h: 180, label: 'Snow King' }
    ],
    spawns: { default: [768, 846, 'up'], door: [768, 846, 'up'] },
    lights: [{ x: 640, y: 300, r: 140, color: '#fff1f4', a: 0.25, kind: 'lamp', always: true }]
  };
  scene.interact = async function (id) {
    const m = S().mixue;
    if (id === 'counter') {
      if (m.carry) return ZR.dlg.say(['Habisin dulu yang ini hehe.', 'Mejanya di sebelah kanan.']);
      ZR.vignette.show('mixue_order');
      await ZR.dlg.say(V().counter);
      const r = await ZR.activities.mixueMenu();
      if (!r) return;
      const it = ZR.data.ITEMS[r.id];
      ZR.state.addMoney(-it.price); ZR.audio.sfx('cash'); m.orders++;
      ZR.emit('mixue:order', { id: r.id });
      if (r.mode === 'bag') {
        ZR.state.give(r.id);
        return ZR.dlg.say([{ who: 'Karyawan Mixue', text: 'Ini pesanannya, dibungkus ya Kak ♡' }, `${it.name} masuk tas. Nanti diminum di kamar hehe.`]);
      }
      m.carry = r.id;
      return ZR.dlg.say(ZR.data.MIXUE_ORDER_LINES[r.id].concat(['Duduk di meja dulu yuk.']));
    }
    if (id === 'table2') {
      if (!m.carry) return ZR.dlg.say(V().tableEmpty);
      const item = m.carry;
      await ZR.dlg.say(V().pap);
      await ZR.activities.selfie(item);
      await ZR.dlg.say(V().papSent);
      ZR.vignette.show('mixue_eat_' + item);
      await ZR.activities.eat(item);
      m.carry = null;
      if (!m.consumed.includes(item)) m.consumed.push(item);
      Object.entries(ZR.data.ITEMS[item].use).forEach(([k, v]) => ZR.state.add(k, v));
      ZR.emit('mixue:ate', { id: item });
      const full = ['twin', 'ochoco', 'original'].every((k) => m.consumed.includes(k));
      return ZR.dlg.say(V().eatDone.concat(full ? V().full : []));
    }
    if (id === 'mascot') {
      ZR.vignette.show('mixue_mascot');
      await ZR.dlg.say(V().mascot);
      const ok = await ZR.dlg.choose('Foto bareng Snow King?', [{ label: '📸 Foto!', value: true }, { label: 'Nanti aja', value: false }]);
      if (ok) {
        ZR.audio.sfx('shutter'); ZR.fx.spawn('sparkle', 1160, 680, 8);
        S().photos.push({ place: 'Snow King', item: null, day: S().day, time: ZR.time.fmt(S().minutes % 1440) });
        ZR.hud.toast('📸 Foto disimpan di album HP');
        ZR.emit('act:photo');
      }
      return;
    }
    if (id === 'exit') {
      if (m.carry) { await ZR.dlg.say(['Eh, pesanannya belum dimakan...', 'Bungkus aja deh, bawa pulang hehe.']); ZR.state.give(m.carry); m.carry = null; }
      await ZR.dlg.say(V().exit);
      return ZR.world.travel('bedroom', 'door', { text: 'sayangg, lagi otw pulang nii hehe', tiny: 'balik ke kamar Zila... ♡' });
    }
  };
  scene.onMove = function (p) { if (p.y > 960 && !ZR.busy && !ZR.dlg.open()) ZR.world.runInteraction('exit'); };
  scene.drawWorld = function (X) {
    const c = S().mixue.carry; if (!c) return;
    const im = ZR.assets.get(ZR.data.ITEMS[c].icon); if (!im) return;
    const p = ZR.player; X.drawImage(im, p.x + 14, p.y - 70, 30, 30 * im.height / im.width);
  };
  scene.preload = () => ['twin', 'ochoco', 'original'].map((k) => ZR.data.ITEMS[k].icon);
  ZR.scenes = ZR.scenes || {};
  ZR.scenes.mixue = scene;
})();
