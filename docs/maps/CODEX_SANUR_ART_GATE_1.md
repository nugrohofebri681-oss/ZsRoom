# CODEX ART TASK — Bali Sanur, Gate 1 (premium illustrated sample)

> **Owner direction 2026-12-03:** Codex makes finished-quality **2D artwork**; Claude owns camera/world layout, code, manifest integration, collision, UI and gameplay. This is a **single visual validation gate**, not full Sanur production. The procedural art in PR #63 is an engineering blockout and is **not approved final art**.
>
> Branch lineage: PR #61 → PR #62 (World Map Blueprint) → PR #63 (isolated playable Sanur). Codex must create its **own asset-only branch** from `claude/og-sanur-poc` or this contract branch. No `main` modifications, no merge, no overwriting original Bali art or the PR #63 engineering proof.

## 1. References to inspect as IMAGE, not merely read filenames

- **Visual quality anchor:** `assets/kamar/latar-kamar-bersih.webp` (Original bedroom; rich coherent illustration, polished furnishings, lighting, readable perspective).
- **What makes original Sanur special:** `assets/bali/sanur.webp` (tropical jukung boats, warm pink-orange morning sun, shore surf, traditional Balinese warung, stone lamps, lush frangipani and palms). **Preserve or improve visual richness**, do not just mechanically repixelate it.
- **Claude's map geometry:** `assets/bali-sanur-poc/manifest.json`, `docs/maps/SANUR_POC.md`, `docs/art-direction/sanur-poc/bersih.webp`, `docs/art-direction/sanur-poc/lama-vs-baru.webp`, `docs/art-direction/sanur-poc/penggaris.webp`, and `docs/art-direction/sanur-poc/kamar-vs-sanur.webp`. They are **positional guidance only**, not the required fidelity.
- **Global rules:** `docs/WORLD_MAP_ART_BIBLE.md`, `docs/maps/BALI_SANUR_SPEC.md`, `docs/CHARACTER_ART_BIBLE.md` v2 and `docs/ZSROOM_GLOBAL_ART_DIRECTION.md` §2.
- **Reference screenshot with full proportions:** `docs/art-direction/sanur-poc/penggaris.webp`. Zila **95 world units**, Febri **99 world units** (equal-size heads as candidate A). Do not generate new Zila/Febri assets in this batch.

## 2. Target illustration / composition (NO gameplay code in this task)

**Create ONE professional-quality Sanur visual sample** that shows both the **beach sea-to-shore transition** AND a **Balinese warung / walkable sandy area** at the Original room's 3/4 top-down view, consistent lighting and linework. Not a full set of seven props. A premium scene demonstration must be judged before any mass art.

- **Art board baseline:** `1536×1024` world pixel layout, **1 unit = 1 art pixel**, same as room. For Gate 1, a native-pixel full-board **concept** is welcome, but a **polished crop of exactly `768×560` world pixels** is sufficient if geometry and detail remain correct.
- **Reference crop footprint [P]:** original PR #63 Sanur coordinates `x=0..768, y=260..820` (top-left shore → left warung → sandy traversable beach). The crop origin is a registration anchor. **If a different footprint is better compositionally, state its exact global x/y/w/h** and annotate. Don't stretch scenery to cram it into a crop. At least one character-scale 95u ruler overlay must be meaningful.
- **One coherent viewpoint:** distant sea/vista and foamy water blend organically into wet sand and dry walkable beach. Warung roof **shows a visible top surface** consistent with room camera; counter and lanterns feel rooted in the same world, not side-view sticker cutouts pasted onto the beach. A 3/4 top-down environment **does not require** a rigid tiled grid.
- **Stylistic ambition:** premium HD 2D illustrated/pixel-look, like the furnished Original bedroom but location-specific tropical materials. Fine texture and shading, layered shadows, organic water foam, credible wet/dry sand, non-repetitive highlights, local Balinese motifs on roof and carved stone.
- **Unaltered mood cues:** sunrise reflection across the sea, Balinese outrigger jukung boats, pale turquoise surf, golden sand, palm-leaf cast shadows, lush floral borders. Preserve distinctive charm of original Sanur.
- **Uniqueness:** it must read *Sanur Bali*, not an empty generic pastel beach, nor a bedroom rearranged outside. Leave sufficient navigable sand; add **purposeful shoreline micro-details** without blocking gameplay.
- **Art quality rule:** no low-resolution crop enlarged 2×; no uniform 160-color quantization; no coarse procedural sand, flat shapes or obvious cutout seams; no generic muddy brown-grid terrain; no hard line separating two unrelated paintings.
- **No fixed textual labels/UI** baked into the art. No characters/NPCs baked into ground. No independent fake silhouettes pretending to be playable characters.

## 3. Existing geometry to respect during the sample

PR #63 `manifest.json` has the following provisional world placements (they are existing technical anchors, not sacred art anatomy):

| Prop/hotspot | Original x,y, bounding box (world px) | Foot / interaction |
|---|---|---|
| Warung (LEFT) | `x=0,y=366,w=244,h=234` | `foot=600`, collider `x=0,y=530,w=228,h=74`, talk hotspot `(190,640)` |
| Stone lamp left | `x=392,y=402,w=52,h=122` | `foot=524`; feet collider near `(396,510,44,14)` |
| Kite hotspot | `(768,700)` | activity in open sand; outside proposed 0..768 crop edge, mark continuation |
| Walkable shore upper edge | `y≈440–470` varying x | shore curves; should not look like a straight hard seam |
| Sea/vista lower extent | `y≈390` | **provisional**, natural overlap into white surf, not a cut line |
| Zila/Febri ruler | `95u / 99u` standing same foot depth | separate **review overlay** only |

**If a superior artist composition requires moving an object, do not silently reflow manifest or gameplay.** Show `current anchor → proposed anchor` in a short table and leave technical updates for Claude.

## 4. Deliverables — Gate 1 ONLY

Create a new art-only folder; for example:

```text
art/submissions/sanur-g1/
  source/
    sanur-g1.ora                      # layered OpenRaster, or another genuinely editable layered source
    README-layers.md                 # layer order, origin, pixel sizes
  export/
    sanur-g1-clean.png               # 768x560 native world-pixel crop OR 1536x1024 full concept
    sanur-g1-clean.webp              # visually faithful, full quality
    sanur-g1-warung-alpha.png        # separately transparent element IF used in the proof
  review/
    sanur-g1-ruler.png               # Zila 95, Febri 99 full-size overlays; labels outside artwork
    sanur-g1-vs-original.png          # original Sanur + new art at comparable native display scale
    sanur-g1-vs-room.png              # Original bedroom perspective/quality comparison
    sanur-g1-detail-100pct.png        # crop verifying texture/line quality at 1:1 pixels
  REPORT.md
```

The sample **may start as one layered composite**; optional separated warung PNG is useful to prove y-occlusion but must not expand this into a full asset batch. Keep clean art **without any ruler or label** in export. If source cannot be delivered layered, explicitly report limitation — never claim a flattened file is editable-layer source.

`REPORT.md`: source references, crop registration (x,y,w,h), native pixel sizes, layer meanings, preserved motifs, any changed coordinates suggested (without editing gameplay), which visual comparisons passed/failed, and exact open issues.

## 5. Approval requirements before Codex draws the rest

**Visual (owner):**
- At first glance, at least as rich and intentional as the original Sanur art, and *artistically compatible* with the Original bedroom.
- Beach and ocean merge naturally; warung and lamps belong to the same 3/4 world.
- 95u Zila looks grounded at the provided intended foot points; character ruler is correct.
- No obvious duplicated patch/crop/collage seam or missing context.
- Sand is rich enough for gameplay while not distracting from the player.

**Technical (Claude can check AFTER art):**
- Correct dimensions, registration, alpha separation where supplied; no scaling or crop mismatch.
- Cropped art can be placed on the world board without stretched objects.
- No original files, `main`, `bali.html`, save keys, or `sanur-poc.html` gameplay altered by this art PR.

**Stop and revise** if any hard visual requirement fails. Do not start Ubud/Uluwatu, photo illustration remakes, canonical characters, all foreground layers or a complete Bali remake without owner sign-off on this art Gate 1.

## 6. Responsibilities and review sequence

1. **Codex:** create the ONE polished illustrated art sample + layered source + comparison evidence, push an **art-only Draft PR** with a visual contact sheet. Do NOT independently merge or swap the live world art.
2. **Owner and assistant:** inspect actual pixels and comparisons; request corrections or approve.
3. **Claude:** once art approved, register new assets in `sanur-poc.html` isolated preview, tune geometry/camera, solve portrait empty bars and run gameplay tests. No automatic change to `main`.
4. **Codex:** only after proof works, draw remaining Sanur art layers in measured batches with references from the accepted sample.

**Bottom line:** Code POC = architecture. Codex painting = art. The new artwork should *improve* on existing Sanur richness instead of degrading it.
