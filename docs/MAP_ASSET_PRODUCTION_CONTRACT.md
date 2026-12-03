# ZsRoom Original — Universal Map Artwork Production Contract (Claude → Codex) v1

> **Status: reusable contract, artwork NOT approved.** Applies to **EVERY NEW MAP and EVERY OPTIONAL REMAKE** across ZsRoom Original — indoors, city, countryside, shops, seaside, mountains, islands, homes, and future maps. **Bali is just the first test case**, not the only location bound by this contract.
>
> **Division of labor:** Claude is world/map architect and engine integrator; **Codex produces all premium finished 2D illustrated game art** (including background, ground, buildings, props, foreground layers, later character artwork under the separate Character Bible). The owner reviews aesthetic quality, and nothing is merged into `main` automatically.

## 0. Required upstream contracts and hierarchy

Read, in order:

1. `docs/WORLD_MAP_ART_BIBLE.md` — globally inherited camera/projection, scale, feet-pivot, layers, lighting, quality, mobile constraints.
2. `docs/CHARACTER_ART_BIBLE.md` v2 — Zila 95 world units, Febri 99, character identity and presentation (actual new sprites pending).
3. `docs/MAP_REQUEST_TEMPLATE.md` — mandatory per-map **INHERIT vs CUSTOMIZE** form.
4. `docs/ZSROOM_GLOBAL_ART_DIRECTION.md` — source-grounded per-map camera measurement, preservation matrix and lighting reference.
5. The map's own completed spec `docs/maps/<MAP_ID>_SPEC.md`, geometry manifest and screenshots.

**If a value or art requirement conflicts, STOP and report the discrepancy. Do not invent a new camera angle or shrink/enlarge a character to fit arbitrary background art.** Numeric values marked [P] are provisional and subject to owner review.

## 1. What MUST stay consistent in all maps (the inheritance)

- **Visual camera family:** Original bedroom's polished **three-quarter top-down HD 2D pixel-look illustration**; visible tops of furniture/roofs and walkable ground, upright architecture, credible foreground occlusion. Outdoors may include distinctive distant vistas, but walkable ground and perspective must belong to the same world; a landscape strip atop a generic tiled plane is unacceptable.
- **World-space calibration:** baseline 1536×1024 art board at 1px per game world unit. Larger maps use same-density contiguous chunks/regions, not stretching. Character height same-depth: Zila 95u, Febri 99u, foot pivot anchored to world position. Canvas frame 224×272, art heights ~246/256 px and pivot (112,264) are Character Art Bible provisional technical details, not a mandate to redraw existing assets immediately.
- **Layers:** `ground/background` → y-sorted props + characters + NPCs by **feet anchors** → `foreground` transparent occluders → lighting/weather → ZUI. Deliver objects separately where they must pass in front of/behind characters, with unambiguous alpha, original positional coordinates and render pivots.
- **Style and quality:** art at least as carefully finished as the Original bedroom **and strong existing location art**, with believable contact shadows, consistent lighting, material detail, strong silhouette/readability at true in-game scale. Retaining original high-quality elements is welcome; avoid coarse pixel-quantization, jagged/blurred resizing, pasted elements with inconsistent light, random 3D-looking props, solid-color procedural block placeholders as final art.
- **Gameplay continuity:** art obeys existing collision, hotspots, walkable regions, doors, transitions, route, scene IDs, old save keys, original dialogues and ZAlbum photo IDs. Assets must not bake interactive NPCs into backgrounds; future NPCs have independent sprites.
- **Review:** show both actual map size and playable display size on desktop/HP; no "ready to ship" until owner signs off and Claude verifies collisions, depth and performance.

## 2. What MUST DIFFER by map (local identity, not copy-paste layouts)

**Every area is designed for its own place and story.** It may have different:
- Board/chunk counts and footprint, path geometry and route/entrances;
- unique buildings, architectural typology, furniture, flora, topography, terrain, crowd/activity levels, environmental sounds/animation;
- palettes, season, weather, time of day, ambient and directional light;
- playful activities, story/memory/photo spots, easter eggs, local landmarks, background vista and environmental narrative;
- indoor/outdoor balance and whether an interior is a separate enterable scene.

**Examples, NOT templates to clone:** bedroom = private cozy interior; Mixue = lively ice-cream counter and customer flow; D'mentai = bustling dimsum shop; Jogja = shopfronts/angkringan at dusk; Sabang = tropical shoreline and harbour; Bromo = cool volcanic sunrise and jeep; Sanur = sunrise/jukung/kite; Ubud = walkable rice terraces/irrigation; Uluwatu = clifftop temple and sunset.

**Never force every map to look like the bedroom's floor plan, palettes or size.** Same camera/quality grammar ≠ same content.

## 3. Claude-to-Codex map handoff: necessary inputs

Claude must supply a **self-contained** `docs/maps/<MAP_ID>_CODEX_BRIEF.md` or linked Issue, based on a filled `MAP_REQUEST_TEMPLATE.md`, with:

| Information | Minimum concrete detail |
|---|---|
| Map identity | stable ID; indoor/outdoor; original vs remake; accepted old landmarks preserved, local mood |
| Projection | approved global camera/projection with annotated screenshot; no vague "like Stardew" alone |
| World and frame | baseline world size, native art output pixel dimensions and chunk alignment |
| Layout geometry | manifest of walkable regions, collision boxes, hotspots, character footprint; placeholders [P] where art review may change geometry |
| Anchors | per-prop x,y,w,h, *feet y* and render order for all required object sprites |
| Layers | exact file names, alpha requirements, which object is baked/static vs y-sorted/foreground, allowed parallax |
| Character ruler | 95/99u at same depth, pivot and player/camera screenshot sizes (never paint a playable character inside background) |
| Art preservation | crops of high-quality old art to retain/repaint vs discard; map-specific style and atmosphere |
| Photo/memory | preserved or new canonical `ZAlbum` IDs, photo spots and framing constraints; no private photos |
| Review assets | original vs candidate, 1:1 clean art, visual scale overlay, detail crops, layer compositing proof, 3-size browser screenshots after Claude integration |

**Render path is owned by Claude**. Do NOT ask Codex to rebuild game mechanics, camera code, routing, photo saves, scripts, or GitHub Pages.

## 4. Codex responsibilities: artwork, sources, exports and audit

For each approved **small** batch, Codex should:
1. Inspect supplied reference assets *visually*, in addition to reading the written spec. Preserve recognisable landmarks and material/lighting quality where stipulated.
2. Design art specifically for the map's identity at the global angle. Original visual illustration or meticulously edited existing own-source game art; no permanent low-quality procedural placeholder.
3. Draw **one polished approval crop first**. A crop may include a background patch and 1–3 independently rendered objects on matching transparent layers. **No full-map mass painting until approval.**
4. Save high-resolution editable/layered master source where possible (e.g. ORA or other practical editable structure) and runtime-friendly RGBA PNG / WebP exports sized exactly per brief. Source layers remain in a separate `art/submissions/<map-id>/<batch-id>/` location, not replacing production `assets/` files.
5. Export **clean composite, transparent separate layers, detail crop, annotated ruler/geometry alignment and original-vs-proposal comparison**. Describe exact dimensions and origins, preserved parts, compression and visual QA, no false proof of gameplay tests.
6. Use draft branch/PR and report art PASS/FAIL honestly; preserve previous iterations and legacy assets.
7. Wait for owner art sign-off before further batches.

**Do not encode 3D meshes or procedural color-block diagrams as "premium final art".** Codex may use code to assist cropping/exporting/alignment, not as a substitute for an actual premium-quality image.

## 5. Review gates per map and per batch

- **G0 — Spec:** Owner approves map's composition goal; Claude provides map spec, geometry + art brief. Existing liked map art is kept unless specific issues justify change.
- **G1 — Artist proof:** Codex delivers exactly one polished crop + separated prop(s), original/room comparisons. Owner says art quality and perspective are satisfactory, or sends specific notes; no silent approval.
- **G2 — Technical pilot:** Claude installs accepted art in an isolated playable preview with occlusion/collision/pathfinding/album/photo/save tests at 1280×720, 800×360, 390×844.
- **G3 — Full one-map batch:** Only after G1/G2 review, Codex produces the rest of that one map; Claude integrates and tests all routes.
- **G4 — Optional production merge:** After owner sign-off, never automatically merge to `main`.

**Preservation:** original game and saved progress are explicitly protected. For remakes, maintain old asset paths behind an opt-in switch or isolated branch until approval; keep migration compatible.

## 6. Per-map acceptance checklist for Codex and Claude

### Artist-side
- [ ] Composition recognisably belongs to **this** location; no generic placeholder clone.
- [ ] Same camera/projection family as bedroom, with consistent object tops, ground and feet alignment.
- [ ] Detail and atmosphere at least on par with approved Original art (manual creative review).
- [ ] No obvious horizon–ground splice, pasted asset seam, wildly mismatched perspective or lighting.
- [ ] Correct native art dimensions; no fake "HD" via upscaling.
- [ ] Transparent object edges, no baked NPCs/character bodies in the walking background.
- [ ] x/y anchor placement and object box/safe margin documented.
- [ ] Clean art + ruler + layer preview + original-before image for review.

### Claude integration-side
- [ ] Asset files loaded without 404; correct world coords, anchor, depth sorting and collision.
- [ ] Walk to hotspots, route in/out and occlusion in both directions are valid.
- [ ] Zila/Febri at 95/99 units; responsive camera and in-viewport tap targets.
- [ ] Photo IDs/saves and ZILA-PC album preserved.
- [ ] Browser screenshot/test runs at all three sizes; Android device testing reported only if actually done.
- [ ] Existing map and game on `main` unchanged until approval.

## 7. Current first pilot

**Sanur**, based on PR #63 (`claude/og-sanur-poc`) and `docs/maps/BALI_SANUR_CODEX_BRIEF_01.md`, is **G1 candidate only**: technically usable camera/collision prototype already exists but its generated artwork is temporary. The next deliverable is one Codex illustrated crop, not a Claude repaint and not a Bali full-map replacement.

For **any future map**, reuse this exact contract with a *different completed local brief*. The world rules persist; scenery, interactions, architecture and layout do not.
