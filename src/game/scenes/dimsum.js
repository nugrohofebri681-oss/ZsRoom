/* Toko Dimsum — restored from the owner's v9 build: Zila works the cashier. Collision, counter
   occlusion and order data from fec5924; the hand-drawn rectangle "customer" is replaced by a
   name card until a real NPC sprite exists (see ASSET_PRODUCTION_ROADMAP.md). */
(function () {
  'use strict';
  const S = () => ZR.state.data;
  const scene = {
    id: 'dimsum', name: 'Toko Dimsum', image: 'assets/img/rooms/dimsum.webp',
    origin: [0, 0], size: [1536, 1024], content: { x: 296, y: 16, w: 960, h: 996 }, ambientScale: 0.35,
    // v9 tested feet point against x 414..1122, y 351..907; converted to the shared feet-box test
    walk: { x0: 397, y0: 332, x1: 1139, y1: 910 },
    openings: [{ x0: 663, x1: 877, y0: 880, y1: 975 }],
    solids: [{ x: 392, y: 170, w: 650, h: 164 }, { x: 390, y: 383, w: 658, h: 110 }, { x: 440, y: 615, w: 192, h: 142 }, { x: 890, y: 657, w: 194, h: 143 }],
    interactables: [
      { id: 'pos', x: 715, y: 380, w: 75, h: 30, label: 'Mesin kasir' },
      { id: 'steam', x: 610, y: 290, w: 145, h: 40, label: 'Kukusan' },
      { id: 'exit', x: 690, y: 904, w: 160, h: 64, label: 'Pulang' },
      { id: 'table', x: 440, y: 615, w: 192, h: 142, label: 'Meja' },
      { id: 'customer', x: 700, y: 500, w: 100, h: 90, label: 'Pelanggan' }
    ],
    spawns: { default: [770, 850, 'up'], door: [770, 850, 'up'] },
    lights: [{ x: 445, y: 90, r: 60, color: '#ff7a5a', a: 0.4, kind: 'lamp', always: true }, { x: 1030, y: 90, r: 60, color: '#ff7a5a', a: 0.4, kind: 'lamp', always: true }, { x: 690, y: 90, r: 55, color: '#ff7a5a', a: 0.35, kind: 'lamp', always: true }]
  };
  const order = () => ZR.data.DIMSUM_ORDERS[S().dimsum.done % ZR.data.DIMSUM_ORDERS.length];
  const behind = () => ZR.player.y < 400;

  scene.interact = async function (id) {
    if (id === 'pos') {
      if (!behind()) return ZR.dlg.say(['Mesin kasirnya di balik meja.', 'Jalur staf ada di sebelah kanan meja.']);
      ZR.vignette.show('dimsum_cashier');
      const name = await ZR.activities.dimsumPOS();
      if (name) {
        ZR.fx.spawn('heart', 750, 520, 3);
        ZR.emit('dimsum:served', { name });
        await ZR.dlg.say([`${name}: Makasih, Zila!`, 'Sama-sama, ditunggu datang lagi yaa ♡']);
        ZR.hud.toast(`+${ZR.rupiah(ZR.data.DIMSUM_WAGE)} upah · next: ${order().name}`);
      }
      return;
    }
    if (id === 'customer') return ZR.dlg.say([{ who: order().name, text: order().line }, behind() ? 'Siap, aku catat di kasir yaa.' : 'Aku ke belakang kasir dulu ya, lewat jalur staf di kanan.']);
    if (id === 'steam') { ZR.fx.spawn('steam', 680, 290, 6); ZR.vignette.show('dimsum_steam'); return ZR.dlg.say(ZR.data.V9_LINES.steam); }
    if (id === 'table') return ZR.dlg.say(ZR.data.V9_LINES.dsTable);
    if (id === 'exit') {
      await ZR.dlg.say(['Shift hari ini cukup dulu.', 'Pulang ke kamar yuk hehe.']);
      return ZR.world.travel('bedroom', 'door', { text: 'sayangg, lagi otw pulang nii hehe', tiny: 'balik ke kamar Zila... ♡' });
    }
  };
  scene.onMove = function (p) { if (p.y > 950 && !ZR.busy && !ZR.dlg.open()) ZR.world.runInteraction('exit'); };
  let steamAcc = 0;
  scene.update = function (dt) { steamAcc += dt; if (steamAcc > 0.5) { steamAcc = 0; ZR.fx.spawn('steam', ZR.rand(620, 740), 300); } };
  /* customer card in front of the counter */
  scene.drawWorld = function (X, now) {
    const o = order(), y = 560 + Math.sin(now / 500) * 2;
    X.save();
    X.fillStyle = 'rgba(48,32,50,.92)'; X.strokeStyle = '#d49389'; X.lineWidth = 3;
    X.beginPath(); X.roundRect ? X.roundRect(670, y - 22, 160, 56, 10) : X.rect(670, y - 22, 160, 56); X.fill(); X.stroke();
    X.fillStyle = '#ffe2c4'; X.font = 'bold 18px ui-monospace,monospace'; X.textAlign = 'center'; X.fillText('🛎️ ' + o.name, 750, y + 2);
    X.fillStyle = '#d8b6c8'; X.font = '13px ui-monospace,monospace'; X.fillText('menunggu pesanan', 750, y + 22);
    X.restore();
  };
  /* occlusion: counter front is drawn over Zila when she stands behind it (v9 technique) */
  scene.drawOver = function (X) {
    const im = ZR.assets.get(scene.image);
    if (im && behind()) X.drawImage(im, 390, 383, 658, 110, 390, 383, 658, 110);
  };
  ZR.scenes = ZR.scenes || {};
  ZR.scenes.dimsum = scene;
})();
