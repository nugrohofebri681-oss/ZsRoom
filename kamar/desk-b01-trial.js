/* ZsRoom Original: reversible visual trial for two UNAPPROVED Codex desk poses.
 * Isolated to chatgpt/og-room-desk-b01-trial; never ship this into OG production.
 *
 * The actual desk interaction sets P.pose='sit' (see index.html setPose);
 * Codex's review capture forced P.pose='desk' manually. The trial intentionally
 * handles the normal in-game sit state, without changing player movement/saves.
 */
(() => {
  'use strict';
  const prefix = 'art/submissions/og-room-desk-b01/masters/';
  const imageMap = {};
  for (const key of ['maroon', 'cream']) {
    const img = new Image();
    img.decoding = 'async';
    img.src = prefix + 'interaksi-desk-' + key + '.webp';
    imageMap[key] = img;
  }

  let showCandidate = true;
  const chip = document.createElement('button');
  chip.type = 'button';
  chip.id = 'zsDeskB01Toggle';
  chip.textContent = 'B01: sprite baru';
  chip.setAttribute('aria-label', 'Bandingkan sprite duduk baru dengan gambar duduk pink lama');
  chip.title = 'Uji visual saja — belum disetujui, tidak disimpan';
  chip.style.cssText = [
    'position:absolute', 'top:64px', 'right:12px', 'z-index:20000',
    'min-height:44px', 'padding:8px 12px', 'border-radius:9px',
    'border:2px solid #cf91a9', 'background:#2a1729ec',
    'color:#ffe4f0', 'font:600 12px system-ui,sans-serif',
    'box-shadow:0 3px 8px #0008', 'cursor:pointer', 'display:none'
  ].join(';');
  chip.addEventListener('click', () => {
    showCandidate = !showCandidate;
    chip.textContent = showCandidate ? 'B01: sprite baru' : 'B01: pink lama';
    chip.setAttribute('aria-pressed', String(showCandidate));
  });
  document.getElementById('shell').appendChild(chip);

  const drawPrevious = drawPlayer;
  drawPlayer = function drawDeskB01Trial() {
    // Normal actual desk action uses 'sit', but accept 'desk' for QA fixtures.
    // Only desk coordinates, never vanity/bed/another map.
    const desk = currentMap === 'room'
      && (P.pose === 'sit' || P.pose === 'desk')
      && Math.abs(P.x - 442) <= 2
      && Math.abs(P.y - 735) <= 2;
    const outfit = typeof L !== 'undefined' ? L.outfit : '';
    const trialOutfit = outfit === 'maroon' || outfit === 'cream';

    chip.style.display = desk && trialOutfit ? 'block' : 'none';
    if (!desk || !trialOutfit) return drawPrevious();

    if (showCandidate) {
      const img = imageMap[outfit];
      if (img && img.complete && img.naturalWidth > 0) {
        X.save();
        X.imageSmoothingEnabled = true;
        X.imageSmoothingQuality = 'high';
        X.drawImage(img, 350, 566, 185, 164);
        X.restore();
        return;
      }
      // While candidate is loading, keep original renderer; avoid broken icons.
      return drawPrevious();
    }

    // Use the real old pink desk composite to support before/after comparison.
    if (INTERACTION_ASSETS.desk.complete && INTERACTION_ASSETS.desk.naturalWidth > 0) {
      X.save();
      X.drawImage(INTERACTION_ASSETS.desk, 350, 566, 185, 164);
      X.restore();
      return;
    }
    return drawPrevious();
  };

  // Read-only diagnostic marker for reviewers. Does not affect game state.
  window.__ZS_DESK_B01_TRIAL__ = {
    isCandidateVisible: () => showCandidate,
    isLoaded: key => Boolean(imageMap[key]?.naturalWidth),
    assets: Object.freeze({maroon:imageMap.maroon.src,cream:imageMap.cream.src})
  };
})();
