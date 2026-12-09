/* Which character renderer the bedroom uses while Zila stands or walks (owner decisions 2026-12-06 and 2026-12-08,
 * docs/bedroom-v2/F1_R3_REVIEW.md §20-§22).
 *
 *   v2 (default)  §22: every outfit, the original one included, walks with ZV2 (kamar/zila-v2.js), the smooth path the
 *                 owner liked for the other outfits. The original outfit is drawn from the main sprite of the
 *                 Bromo/Bali update (main f9785bf: the room draws it with assets/bersama/zila-jalan, V_ZILA),
 *                 registered in assets/karakter/zila/v2-temp/original.webp (one pivot, one figure height).
 *   f1            the version of commit c690f81 (default until §22): the original outfit walks with F1 (frozen art,
 *                 12 walk cels + start/stop/settle/K4, kamar/zila-f1.js), every other outfit with ZV2.
 *   hybrid        candidate C (§21): the F1 controller and timing for the original outfit, drawn with the wardrobe
 *                 (lemari) drawings of the original outfit from the ZV2 atlas (registered, one pivot and one figure
 *                 height). Only 3 drawings per direction exist, see §21 for what that costs and the art it needs.
 *                 Other outfits as in f1.
 *   lemari        candidate B (§20): the old wardrobe chain for every outfit (V_ZILA / V_BEACH / Motion + wardrobe
 *                 stills, the room's own controller). Kept for comparison only.
 *
 * Choose with ?zila=f1|hybrid|lemari|v2. ?f1=0 alone means v2 (as before). ?f1=1 alone means f1. ZV2 draws the seated/lying poses in every mode.
 */
// Maps that use the Bedroom V2 character and walk contract (110 u/s, Shift 165): the bedroom and the
// Lhokseumawe district locations of kota/zlok.js. Every other map keeps main's 165 u/s and its own renderer.
function zWalkV2() { return currentMap === 'room' || (typeof ZLok === 'object' && ZLok.has(currentMap)); }
const ZCHAR = (() => {
  const q = new URLSearchParams(location.search), MODES = ['f1', 'hybrid', 'lemari', 'v2'];
  let mode = q.get('zila');
  if (!MODES.includes(mode)) mode = q.get('f1') === '1' ? 'f1' : 'v2';
  return { mode, MODES, build: 'Bedroom V2 1.0 RC1' };
})();
