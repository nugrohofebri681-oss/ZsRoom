/* Which character renderer the bedroom uses while Zila stands or walks (owner decisions 2026-12-06 and 2026-12-08,
 * docs/bedroom-v2/F1_R3_REVIEW.md §20-§21).
 *
 *   f1 (default)  the smooth version from before §20 (commit c690f81): the original outfit walks with F1 (frozen art,
 *                 12 walk cels + start/stop/settle/K4, kamar/zila-f1.js), every other outfit with ZV2 (kamar/zila-v2.js).
 *   hybrid        candidate C (§21): the F1 controller and timing for the original outfit, drawn with the wardrobe
 *                 (lemari) drawings of the original outfit from the ZV2 atlas (registered, one pivot and one figure
 *                 height). Only 3 drawings per direction exist, see §21 for what that costs and the art it needs.
 *                 Other outfits as in f1.
 *   lemari        candidate B (§20): the old wardrobe chain for every outfit (V_ZILA / V_BEACH / Motion + wardrobe
 *                 stills, the room's own controller). Kept for comparison only.
 *   v2            ZV2 for every outfit, as before F1.
 *
 * Choose with ?zila=f1|hybrid|lemari|v2. ?f1=0 alone means v2 (as before). ZV2 draws the seated/lying poses in every mode.
 */
const ZCHAR = (() => {
  const q = new URLSearchParams(location.search), MODES = ['f1', 'hybrid', 'lemari', 'v2'];
  let mode = q.get('zila');
  if (!MODES.includes(mode)) mode = q.get('f1') === '0' ? 'v2' : 'f1';
  return { mode, MODES };
})();
