/* Which character renderer the bedroom uses while Zila stands or walks (owner decision 2026-12-06, F1_R3_REVIEW.md §20).
 *
 *   lemari (default)  the wardrobe-menu sprites and their original walk: original outfit = V_ZILA frames (index.html),
 *                     casual = V_BEACH frames, the other outfits = Motion 'room-<outfit>' sheets + the wardrobe images
 *                     (navigation.js, kamar/lemari.js). Movement is the room's own controller. Nothing is redrawn.
 *   v2                the ZV2 normalised atlas renderer (kamar/zila-v2.js), as before F1.
 *   f1                the F1 four-direction locomotion (kamar/zila-f1.js, frozen art in docs/bedroom-v2/f1-review/).
 *
 * Choose with ?zila=lemari|v2|f1. ?f1rev=<rev> alone implies f1 (older review links keep working).
 * In every mode ZV2 still draws the seated (desk) and lying (bed) poses, which the old chain never drew per outfit.
 */
const ZCHAR = (() => {
  const q = new URLSearchParams(location.search), MODES = ['lemari', 'v2', 'f1'];
  let mode = q.get('zila');
  if (!MODES.includes(mode)) mode = q.has('f1rev') && q.get('f1') !== '0' ? 'f1' : 'lemari';
  return { mode, MODES };
})();
