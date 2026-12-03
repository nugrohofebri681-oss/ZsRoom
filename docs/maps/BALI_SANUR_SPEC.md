# Map Specification — Bali / Sanur, Controlled Art Pilot v0.1

> **Status: G0 spec / no new art approved.** This is the first filled example of `docs/MAP_REQUEST_TEMPLATE.md`, under the `docs/WORLD_MAP_ART_BIBLE.md` contract. Sanur is a unique tropical coastal **location**, not a bedroom-shaped plaza. Proposal **B** (remodel ground to match room-family 3/4 top-down) is the *starting direction*, **not** permission to replace the published Bali map.

## Purpose and baseline

- **Stable map ID:** `bali-sanur`; display: Sanur · Pagi di tepi air.
- **Source:** `bali.html`, `assets/bali/sanur.webp`, `docs/art-direction/bali-usulan-sanur.webp`, `docs/ZSROOM_GLOBAL_ART_DIRECTION.md` §2.6.
- **Owner preference:** existing Bali art has mismatching eye-level angle and disproportionately large characters; liked other maps must remain untouched. Preserve Sanur's distinctive boats, orange-pink dawn, sea horizon, tropical greenery, beach atmosphere, and kite interaction.
- **Preserve all gameplay:** 3-stop Bali route remains Sanur → Ubud → Uluwatu; Sanur's kite activity, conversation, navigation and exit remain accessible; existing `zilas-world-bali-v1` progression and `bali-foto-v2` album saves **must not be reset**.
- **Photo IDs:** `bali-sanur-0` and `bali-sanur-1` already registered in shared `ZAlbum`; never rename. Existing pose art/photos remain until new canonical Zila+Febri illustration is approved.
- **Current problem:** Bali is 1440×960 art fitted to 960×640 canvas with distinct header/footer. Zila is ~12.3% of art height vs ~9.3% in 6 other maps; visible ground band ~31% art height. Merely shrinking sprite creates an eye-level landscape with a thin playable strip.
- **Prototype scope:** **one carefully drawn, truly usable Sanur area** in a *new isolated branch and preview*, not all 3 Bali maps and not a rectangle-only blockout. Do not edit original `bali.html` or published asset in place.

## INHERIT — same as World Map Bible (immutable here)

- Projection: room-family premium HD pixel-look **3/4 top-down**, top surfaces visible on steps, warung roof, table, stone path, benches and shoreline; world verticals upright. Outdoor vista is a real distance plane, not eye-level wallpaper over an unrelated flat grid.
- World baseline art density: **1536×1024**; 1 world unit = 1 background pixel. Scene may extend beyond this using additional same-density chunks if a future expansion needs more space.
- Zila **95 u**, Febri **99 u** on same depth. Painted sprites from Character Art Bible v2 have common runtime frame **224×272, foot pivot (112,264)** pending prototype approval. Scale must match bedroom/Jogja in-game.
- ZUI premium and uniform camera rules (desktop/portrait/landscape; portrait zoom ≈1.8× is **[P]**).
- Draw order: background → actors and anchored scene props sorted by feet y → alpha foreground → lighting → UI.
- Browser save keys/album IDs untouched. Distinctive Sanur art and narrative **customizable**.

## CUSTOMIZE — local Sanur identity

### Art composition (high quality, no grid placeholder)

1. **Distant seascape / sense of Sanur**: calm sunrise, turquoise sea, traditional Balinese jukung outriggers, coastline and pink-orange sky. This should retain recognizable framing/feel of the existing Sanur panorama but may be redrawn for physically coherent perspective. Vista is preferably no more than ~40% of the base art **[P]**.
2. **Continuous shore**: between distant sea and walkable zone, show foamy surf, wet sand, dry sand and a **genuine continuous perspective transition**, not an abrupt seam or generic brown square overlay. Shore curves naturally; sea may overlap rocks.
3. **Traversable top-down 3/4 beach**: wide enough for two characters to walk with palm-frond shadows, footprints, shell clusters, kite preparation area, path toward a small food stall. Sand reads underfoot; details concentrate near edges and do not block clarity.
4. **Local landmarks**: small Balinese thatch-roof warung with visible roof top and counter, lanterns, decorative offerings/flowers, a woven parasol or shelter, beach bench or low stone wall, moored boats on the distant water. Each has compatible top-down projection; avoid generic city street furniture.
5. **Foreground layers**: palms, warung roof edge, hanging leaves/lanterns and near-shore rail segments as transparent y-occlusion objects where necessary, separate from floor image. Keep objects navigable and non-confusing.

### Mood tokens (only Sanur)

- Time: early warm morning / sunrise; peach-gold light from the ocean; cool turquoise reflections and soft palm shadows.
- Local accents: coral pink, golden sand, deep teal, foliage green, warm lantern amber. Values to be **sampled/locked after first finished art crop**, not fabricated as a universal palette.
- Ambient atmosphere: subtle moving water, palm motion at low frame rate (optional). No runtime postprocessing that obscures sprite edges.

### Gameplay intent (existing + art-compatible placement)

| Local hotspot | Player action | Existing mechanic to preserve | Art requirement |
|---|---|---|---|
| `kite` | Ulur benang → tarik → ulur | 3-step kite mini-activity, Sanur stamp | Safe, clear open sand around activity |
| `photo` | Shoot moment 0/1 | `bali-sanur-0`, `bali-sanur-1` via old save + ZAlbum | Framing contains both canonical figures, recognizable sea |
| `route` | Travel to Ubud/Uluwatu | Existing three-location menu & stamp book | Exit marker reachable and visible |
| `social` | Talk, admire boats, take a break | Existing Sanur conversation/aside | Bench / edge of warung, no forced sitting sprite |
| `arrival` | Walk from landing into interactive ground | Existing game intro/re-entry | Spawn and exit not behind overlays |

**Coordinates are not fixed in this spec yet**: the painted shore must define legitimate feet paths. After first crop/area is drawn, annotate polygons in world units. Example **[P] broad planning bands only**: vista y=0..≈350, shore transition ≈250..520, main walkable beach ≈410..975, foreground silhouettes near y≈950..1024. These bands *overlap by design* to avoid a hard pasted seam; change them if better Sanur art needs it. They are not collision measurements.

### Optional space/architecture variations

Sanur need **not** have the same floor width or building density as Mixue or Jogja. If later extending shore into a town or pier, add horizontally adjoining region/chunks and preserve the base density/camera, not a uniformly stretched 1536×1024 backdrop.

## Prototype art brief for one finished-quality crop

Create a **single 1536×1024 native art-board concept** or polished 650×550 native crop centered on the **warung-to-shore interaction**, **not an AI-upscaled thumbnail**. Keep one coherent camera projection from bedroom reference. Ensure:
- At least 3 physically consistent anchors: warung roof, visible top surface of beach bench/wood table, character feet in sand.
- Sea and shoreline integrate naturally into ground; no brown grid blocks and no straight horizon-to-grid seam.
- Zila + Febri shown as measurement overlays at 95/99 u **only for review**, until canonical art approved. No fake claim the characters are final.
- One image with ruler overlay and one clean image; side-by-side with existing Sanur.
- First owner visual review decides whether to replace more of Sanur; no production merge.

## Implementation staging (Claude integration; Codex art after contract)

**G0 — current:** approve blueprint, local mood and what is preserved. This spec's numbers with [P] require proof, not blind acceptance.

**G1 — static visual proof:** polished visual crop matching room-family angle, with natural sea→beach continuity and ruler. Save to `art/...` in a new **Draft** PR; keep original file. Review with owner.

**G2 — playable isolated slice:** create `sanur-poc.html` or test-only scene on separate branch; use global camera Zila95/Febri99, ground collision/occlusion, kite interaction, one existing photo hook. Preserve old iframe route for untouched production. Validate all three viewports.

**G3 — remaining Bali:** after Sanur sign-off, design **Ubud as walkable rice-field terraces and irrigation** (not Sanur promenade with green palette) and **Uluwatu as cliff-edge courtyard/temple and ocean overlook** (not repeated boardwalk); preserve separate save locations and photos.

## Tests and evidence

- Static review: existing vs new Sanur clean art / ruler comparison; no perspective seam.
- `1280×720`, `800×360`, `390×844`: CSS pixel character height according to global camera, not old Bali-specific 87 px portrait vs bedroom 24 px; phone remains controllable.
- Walk to kite, warung, photo and exit with same foot colliders; verify actor can pass behind palm/rail and in front of bench.
- Completion/reload: Sanur stamp and `bali-foto-v2` entries survive, album correctly shows unlocked photo; route to Ubud/Uluwatu still works.
- No missing assets or console errors. Browser automation proof ≠ physical Android device testing.

## Not in this pilot

- No automatic redesign of all Bali art.
- No painting final Febri or mass Zila outfits.
- No unrelated map redraws (room, Mixue, D'mentai, Jogja, Sabang, Bromo remain as currently published).
- No changes to `main`, original Bali, old preview, or saved browser keys.
