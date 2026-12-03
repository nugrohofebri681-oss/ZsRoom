# ZsRoom — Reusable Map Production Request Template

> Copy this document into `docs/maps/<MAP_ID>_SPEC.md` for each *new or revised* map. Fill only map-specific values. Global camera/art rules come from [WORLD_MAP_ART_BIBLE.md](WORLD_MAP_ART_BIBLE.md) and [CHARACTER_ART_BIBLE.md](CHARACTER_ART_BIBLE.md); don't paste conflicting sizes into each request.
>
> This template is for **Claude design/integration**, **Codex asset creation**, and owner review alike. **A map's contents and story are never required to match another map.**

## 0. Identification and scope
- Map ID (stable): `<id>`
- Display name & inspiration: `<name>`
- Indoor / outdoor / mixed: `<type>`
- New map or retrofit? If retrofit, existing branch/file: `<path>`
- Owner-approved aspects to **preserve** (specific features): `<...>`
- Specific problems to fix: `<...>`
- Main route in and route out: `<...>`
- Delivery scope: one approved crop / one scene / multi-area AFTER gates.
- Save migration needed? Existing IDs/keys: `<...>`

## 1. INHERIT — LOCKED / do not redesign per location
| Contract ID | Inherited property | Global reference | Exception? |
|---|---|---|---|
| CAM-01 | Same room-family 3/4 top-down view; ground plane visible | WORLD_MAP_ART_BIBLE A | Only owner-approved |
| CAM-02 | 1536×1024 baseline density; larger world uses chunks, never stretching | WORLD_MAP_ART_BIBLE A | Specify chunk plan |
| CHAR-01 | Zila 95u / Febri 99u at same depth | CHARACTER_ART_BIBLE v2 | No |
| CHAR-02 | Sprite frames 224×272, foot pivot (112,264) | CHARACTER_ART_BIBLE v2 | No without Bible revision |
| DEPTH-01 | Background → y-sorted actors → foreground → lighting → ZUI | WORLD_MAP_ART_BIBLE A | No |
| WALK-01 | Foot-based collisions, walkability, interaction range from data | WORLD_MAP_ART_BIBLE A | Tune local layout |
| UI-01 | Shared ZUI with local color accents and 44px targets | PR #59 / Global Art Direction | No |
| SAVE-01 | Stable save keys, photo IDs, game routes and achievements | Game / ZAlbum | No |
| MOBILE-01 | Shared camera rule across portrait, landscape and desktop | WORLD_MAP_ART_BIBLE A | [P] until approved |

**Do NOT interpret "same angle" as same background, location, architectural layout, path arrangement, color palette, activity set, season, or map dimensions.**

## 2. CUSTOMIZE — fill for this location

```yaml
map:
  id: "<stable-id>"
  title: "<place-name>"
  type: outdoor            # outdoor | indoor | mixed
  visual_identity: "<what makes this place unmistakable>"
  story_purpose: "<why Zila/Febri are here>"
  time_of_day: "<...>"
  light_source: "<direction/temperature>"
  accent_colors: ["<hex>", "<hex>", "<hex>"]

world:
  baseline_density: "1536x1024 @ 1u=1px"   # inherited
  world_size_u: [1536, 1024]                 # choose >= baseline if large world; [P]
  chunk_layout: "single"                     # horizontal / region arrangement if larger
  camera_target: "follow Zila, global rules"
  vista_band: "<landmark/background composition>"
  playable_ground: "<terrain and walkable layout>"
  depth_occluders: ["<foreground item + foot anchor>"]

actors:
  protagonists: ["Zila 95u", "Febri 99u"]     # inherited
  npcs: ["<role/count/spawn/interaction>"]
  props: ["<thing + reason + footprint/height>"]

gameplay:
  entry_exit: ["<transition name + location>"]
  activities: ["<verb/object/progression>"]
  hotspots: ["<id + anchor (x,y) + reach distance>"]
  walk_regions: ["<polygon or rectangle>"]
  blockers: ["<collision polygon + reason>"]
  checkpoints: ["<what can be saved/reloaded>"]
  photos: ["<stable ZAlbum ID + trigger + source/recipe>"]
```

**Positions:** World coordinates are the global 1536×1024 reference plane in units, **not** screen/CSS pixels. Before art review, all proposed coordinates are explicitly `[P]`; derive final foot anchors, hotspots and blocker polygons from the finished walkable ground and validate paths.

## 3. Art production contract

- Original reference frame(s) with **specific preservation annotations**.
- One composition draft at correct projection and one **100% detail crop**, compared beside the Original bedroom and the map's visual reference.
- Labeled layers: `<id>-background`, `<id>-ground`, `<id>-foreground`, `<id>-collision` (metadata, not baked colors), `<id>-landmarks`.
- Source at native working resolution; exported runtime WebP/PNG at approved density, alpha foreground separate. Store source as source; do not upscale a tiny screenshot for production.
- **No plain box/blockout as final illustration**. An initial blockout is allowed only as composition evidence.
- Duo character ruler at the same foot-depth; confirm head identity, feet anchor and consistent proportions.
- Register every earned photo in the shared `ZAlbum`. All photos must be triggered by actual gameplay.

## 4. Mandatory before/after review

| Target | Before capture | After capture | Pass criteria |
|---|---|---|---|
| Desktop 1280×720 | screenshot | screenshot | projection, readable walk space, no visual seam |
| HP landscape 800×360 | screenshot | screenshot | HUD/actions, no crop of essential location |
| HP portrait 390×844 | screenshot | screenshot | follow camera, consistent size, reach all hotspots |
| Duo lineup | feet at same y | side-by-side ruler | Zila 95u, Febri 99u; no giant head |
| Occlusion | behind foreground prop | front of same prop | correct foot-y sort |
| Navigation | entry path | every essential hotspot + exit | no blocked routes |
| Persistence | old save | new save/reload | stories, photo IDs, album, quests preserved |

**Evidence must come from executed code if described as a gameplay test.** A static mockup must be labeled as a static mockup. Browser automation is not a real Android device check.

## 5. Review gates

- **G0:** owner approves the specification and what will be retained.
- **G1:** art proof — one finished-quality crop or one small area, plus layout/ruler; *no mass asset batch*.
- **G2:** playable isolated preview with collision, lighting, UI and photos, screenshots at 3 sizes.
- **G3:** owner reviews visual coherence, mobile feel, route and atmosphere; only then other areas.
- **G4:** optional merge to production after regression. Never merge automatically.

### Copyable task to Claude or Codex

> Implement `docs/maps/<MAP_ID>_SPEC.md` under `docs/WORLD_MAP_ART_BIBLE.md` v0.1. Treat INHERIT rules as fixed, customize only section 2. Preserve any marked old art/quests/saves. Deliver one small high-quality area and evidence at 3 viewports in a **new isolated Draft PR**, not a broad map replacement. Stop for owner visual approval before continuing.
