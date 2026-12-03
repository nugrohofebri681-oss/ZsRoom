# ZsRoom Original — World Map Art Bible v0.1

> **Status: DRAF / approval gate.** One reusable visual + technical contract for future maps. Branch stacked on PR #61 (`claude/og-living-memories`). It does **not** alter any published map, scene or save data.
>
> **Rule:** Inherit the global rules, customize the location. Consistency ≠ identical scene layout. The Original bedroom is the reference for projection, character scale and craftsmanship, **not** the model for outdoor floor plans.

## Canonical references and precedence

1. `assets/kamar/latar-kamar-bersih.webp` — visual/three-quarter top-down language, stylization and depth.
2. `docs/CHARACTER_ART_BIBLE.md` v2 — character identities, outfit dimensions, foot/pivot, duo photos.
3. `docs/ZSROOM_GLOBAL_ART_DIRECTION.md` §2 — source-based camera/scale measurements from the existing maps. This document makes those rules *reusable*; do not copy unapproved numbers as absolute truth.
4. `docs/art-direction/skala-karakter-per-map.webp` and `docs/art-direction/bali-usulan-{sanur,ubud,uluwatu}.webp` — diagnosis and **blockout**, not finished Bali art.

Where documents disagree, flag a contract conflict before making art. No forced conversion of already-liked maps.

## A. INHERITED RULES — not changed for an individual map

| ID | Subject | Global rule | Status / acceptance |
|---|---|---|---|
| CAM-01 | Projection | Cozy premium HD-pixel-look **three-quarter top-down**, visible top surfaces on traversable ground/props, world verticals predominantly upright. Indoor rear wall allowed; outdoor backgrounds become a **distant vista**, not a replacement for traversable ground. No forced rigid isometric grid. | **[P]** approve via room + outdoors screenshot |
| CAM-02 | Reference unit | Baseline logical art board **1536×1024**; 1 world unit = 1 px on that board. A map may be bigger via adjoining chunks/regions with the *same density and camera*, not by stretching all its content. | Existing six maps; chunking **[P]** |
| CHAR-01 | Same-depth scale | Zila **95 world units**, Febri **99**; feet grounded at their pivot. No arbitrary per-location sprite multipliers. A foreground character may only vary visibly with *explicit* perspective depth rule. | Owner decision (art pending) |
| CHAR-02 | Sprite export | Read Character Art Bible v2: common **224×272** frame, pivot **(112,264)**, Zila **246 px** painted height, Febri **256 px** (provisional until first art gate). Do not confuse painted pixels with world units. | Bible v2 |
| DEPTH-01 | Draw order | Background → ground/footprint actors and movable props ordered by foot-y → separate foreground occluders → light/weather → shared UI. Trees/lamps/walls have foot anchors, not hardcoded "always on top" hacks. | Must test behind and in front |
| WALK-01 | Collision | World-space foot collider independent from visible sprite alpha; baseline **24×10 units** [P]. Collision polygons/boxes and hotspots live in data/manifest, and move with redraws. | Tests required |
| UI-01 | Interface | Shared ZUI bubble/sheet/moment and ≥44 CSS px actions. Place-specific accent color is allowed; UI does not consume/resize the gameplay canvas differently per map. | PR #59 / #61 |
| ART-01 | Rendering | Match room's polished painted HD-pixel-look, readable outlines, warm/cool lighting and contact shadows, no blurry upscaled stickers or flat placeholder rectangles in final art. | Human review |
| SAVE-01 | Continuity | Preserve travel route semantics, save keys, progression, existing photo IDs and gallery registration. May replace photo source artwork, never silently reset earned photos. | Regression test |
| MOBILE-01 | Camera | Same camera policy by viewport, not unique per map: desktop 1536×1024 contain-by-height baseline (Zila ≈67 CSS px at 1280×720); mobile landscape ≈33 px at 800×360; portrait follow and **1.8× width-contain zoom is a proposed starting point**, ≈43 px at 390×844. Review controls & reachability before locking. | **[P]** code screenshot and real phone review |

**Camera calculations:** world-height `H_world=1024`; for a fit-by-height viewport `H_screen`, a 95-unit character appears `95 * H_screen/1024` CSS px before safe-area reductions. Mobile portrait must use **one** follow/zoom policy with edge clamping; don't compare 24 px in bedroom against 87 px in Bali as acceptable. HUD overlays rather than shrinking one map's canvas.

## B. Scene-dependent customization — always different by location

The *following may change radically* within the rules: map footprint and number of chunks, ground geometry, traversable paths, indoor/outdoor ratio, buildings, shops, cliffs, beach/sea/sawah, NPC population, palette/time/weather, narrative interactions, landmarks, camera target within available walkable world, and photo spots. Each location must have its own recognizable composition and sense of place. Do not reuse bedroom furniture, generic tiled plazas or the same Bali "walkway" for every scene.

### Outdoor depth guidance
- Prefer a naturally continuous transition among deep vista, shore/terrace/cliff terrain, traversable plane and foreground vegetation/railings. **Do not paste a landscape strip above an unrelated grid floor.**
- The `>=45%` walkable-height / `<=40%` vista bands in Global Art Direction §2 are **provisional scene-planning heuristics**, not universal geometric laws for every viewport, multi-chunk area or compact indoor room. Exceptions require a demonstrated playable route and no character being confined to a thin ribbon.
- Vertical faces, rooftops, pavement ellipses, boulders, rails, tables and NPC grounding must share a compatible camera language. Render rail posts/lamp poles as foreground occluders with y anchors.
- Actual perspective baked into a raster backdrop cannot be corrected merely by `canvas.scale()` or crop. Redraw incompatible parts selectively.

### Relative prop scales (working estimates, world units; verify visually beside 95u Zila)
| Asset | Initial visual height | Notes |
|---|---:|---|
| Door | 125–135 | May be part of façade, opening/entry footprint separately marked |
| Table/counter | 45–55 | Top clearly visible in 3/4 view |
| Chair seat | 26–30 | Backrest separate where needed |
| Bench | 30–35 (back ≈50) | Foot anchor at legs |
| Street lamp | 220–260 | Foreground occlusion and actual footprint |
| Small kiosk | 140–170 | Rooftop reads from above; separate walk/collision data |
| Jeep | 110–125 | Match wheels/ground perspective |
All values **[P]**; do not scale whole sprite relative to one misleading landscape feature.

## C. Required deliverables for *each* map (not always all in one PR)

1. Map Request Template completed (`docs/MAP_REQUEST_TEMPLATE.md`).
2. Mood reference + annotated view and character ruler at **one shared scale**.
3. Native layered source/background and separate alpha foreground; runtime WebP/PNG, no baked NPCs where interactions are planned.
4. World manifest: dimensions, origin, walk regions, object anchors, collision volumes, hotspots, stage transitions, photo IDs, lights.
5. 3 screenshots at 1280×720, 800×360, 390×844 with a Zila/Febri ruler at *same ground depth* and one occlusion test.
6. Navigation path to each critical interaction; game save/reload and album remains intact.
7. Before/after where an existing map is revised. Never replace an art asset solely because a map is old.

## D. Acceptance checks and stop conditions

**Automated checks can catch:** logical map dimensions/aspect, invalid coordinates, oversized/undersized sprite pixel-height, missing foreground, out-of-range hotspots, inaccessible essential interactions, missing photo IDs/paths, broken route transitions, console errors, mobile overflow. Require tests against 3 viewport sizes. Numeric thresholds must be tested, not invented.

**Human sign-off is still required** for: visual match to bedroom, natural perspective, recognizability, terrain continuity, nuanced lighting, non-repetitive local identity, attractive character proportions, comfortable navigation.

**HARD STOP:** unapproved full-map redraw; a tilted/eye-level scene sold as 3/4 gameplay; foreground grid pasted under vista; wrong character identity; non-reversible changes to main/published branch; save/photo ID breakage.

## E. Production priority and owner decisions

- **Keep** bedroom, Jogja, Sabang, Bromo backgrounds as primary examples; correct specific layering/character scale/HUD later.
- **Selective correction** of Mixue and D'mentai; don't redraw until crop-based evidence and owner request.
- **Bali first** as the mismatch: concept B (targeted re-projection), **not final art approval**. Start with **Sanur only**; Ubud and Uluwatu must each get distinct terrain designs later.
- Character lineup **A recommended for prototype**: heads equal size, Zila ~2.4 heads, Febri ~2.5, 95:99 units. No mass Codex order until prototype approved.
- `docs/maps/BALI_SANUR_SPEC.md` is the worked example for the future map-building pipeline.

*This is a reusable blueprint for art and engineering, not a command to make every map look or play the same.*
