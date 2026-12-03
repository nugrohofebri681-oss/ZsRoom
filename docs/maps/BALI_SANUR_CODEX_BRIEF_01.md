# Codex Artwork Brief — Sanur Batch S01 (ONE polished proof, not full-map production)

> Read the **UNIVERSAL** `docs/MAP_ASSET_PRODUCTION_CONTRACT.md` first. This exact contract is for *all future maps and remakes*, not Bali-only.
>
> **Roles:** Claude provided the engineering POC, geometry and camera; **Codex owns the premium visual artwork**. This brief is specifically the **G1 art test**; do not touch production Bali or the existing POC gameplay logic. Wait for owner approval before drawing the remaining Sanur area.

## Source of truth

Repository `nugrohofebri681-oss/ZsRoom`; inspect and follow:

- `docs/WORLD_MAP_ART_BIBLE.md` and `docs/CHARACTER_ART_BIBLE.md`.
- `docs/MAP_ASSET_PRODUCTION_CONTRACT.md`.
- `docs/maps/BALI_SANUR_SPEC.md` and `docs/maps/SANUR_POC.md`.
- `assets/kamar/latar-kamar-bersih.webp` — desired camera vocabulary / **minimum high-quality illustrated finish**.
- `assets/bali/sanur.webp` — original beautiful Sanur vista/colors/recognisable character.
- `assets/bali-sanur-poc/ground.webp`, `obj-warung.webp`, `obj-lampu-kiri.webp`, `manifest.json` — **provisional geometry placeholders ONLY**, **NOT** an approved final illustration.
- `docs/art-direction/sanur-poc/lama-vs-baru.webp`, `kamar-vs-sanur.webp`, `penggaris.webp` — objective visual differences and 95/99u rulers.

## Exact first crop / art canvas

Use the existing 1536×1024 *world-aligned* art board; **one single polished test area**:

- **World rectangle:** x = **0..768**, y = **340..940**, extent **768×600** logical pixels. This contains the left Sanur warung, first stone lamp, the sea–shore transition and traversable golden sand/palm shadows. This is a **reference crop**, not a license to create a tiny coarse 384×300 bitmap and stretch it.
- Match the **global bedroom three-quarter top-down** camera in visible surface geometry (warung roof top, counter plane, lamp top, sand underneath protagonist feet). Terrain must flow continuously from water/foam/wet sand to dry walkable beach with no hard horizontal line or obvious cutout seam. The upper portion must still read as **Sanur at warm sunrise**, turquoise water, Balinese outrigger boats and coastal tropical plants.
- **Illustrative quality:** at least as detailed, polished, charming, luminous and materially believable as old Sanur / Original bedroom. Fine shading, natural material detail and intentional pixel clusters. **No 160-color procedural recolor, 2× nearest-neighbor enlargement of a crude generated scene, unshaded primitives, "flat warung box" or generic sand arena.**
- **Reference geometry:** POC warung `x0 y366 w244 h234 foot600` and lamp-kiri `x392 y402 w52 h122 foot524`; these are **provisional anchor references**. If true premium perspective requires changes, provide `anchor-changes.json` and explain them, **not a silent re-scale**. Claude will adjust collider/hotspot after owner approves.
- **Character rulers:** draw a **review-only** Zila95/Febri99 silhouette at same feet y; do not paint them into the ground or claim canonical sprites are finished. Identity/sprite art belongs to another gated batch.

## Artistic priorities

1. Preserve the vivid sea, dawn, Balinese boats, tropical silhouette and feeling of Sanur. Use/rework own existing game reference only when its perspective and lighting actually fits.
2. A **convincing artist-painted Balinese warung** seen top-down 3/4: textured thatch roof with visible upper plane, wood construction, counter, woven baskets / small decorations and convincing warm sunrise illumination; avoid a flat front-facing screenshot pasted onto the terrain.
3. **Integrated stone lantern** and natural contact shadow on sand. Match sun direction/color, avoid hovering.
4. **Natural shoreline:** carefully handled wet/dry sand variation, foamy shallow surf, wave behavior and palm leaf shadows; no abrupt discontinuity between eye-level vista and play plane.
5. **Rich enough but traversable:** details distributed around edges/landmarks (shells, small offerings, foliage) while middle remains readable for Zila/Febri. Do not fill walking space with objects requiring invalid collision.
6. Edge continuity to future unpainted adjacent regions: no hard crop seam at x768, y340/940. Indicate anticipated extension/overlap.

## Files Codex should submit (first art gate ONLY)

Draft PR branch e.g. `codex/art/sanur-s01-premium-crop` stacked on `chatgpt/og-global-map-art-contract` (or use current latest approved art brief as base; **never main**).

Expected under `art/submissions/sanur-s01/`:

| File | What it proves |
|---|---|
| `source/` | Editable high-quality layered art source (ORA or practicable alternatives), preserving intermediate source |
| `cropped-clean.png` | **768×600 native crop** at original world density; alpha not needed in full scene |
| `cropped-with-rulers.png` | same crop with Zila95 + Febri99 ruler, foot anchors and camera guidance |
| `ground-patch.png` | **1536×1024** alpha ground-overlay canvas, crop aligned at x0 y340; outside edited region transparent (for future test integration) |
| `obj-warung.png` | separate transparent artist-painted warung at its proposed native dimensions, with anchor metadata |
| `obj-lampu-kiri.png` | separate transparent artist-painted stone lantern, with anchor metadata |
| `preview-composite.png` | assembled screenshot at 1536×1024 using ground and objects, no doubles or missing shadows |
| `original-vs-proposed.png` | old Sanur crop and candidate crop at same scale; assess quality |
| `bedroom-vs-proposed.png` | OG bedroom vs candidate: art finish/perspective comparison |
| `detail-100percent.png` | unscaled detail of shoreline, warung roof/counter and lantern |
| `anchor-changes.json` | only if planned object x/y/w/h/foot change vs POC manifest; include exact world units |
| `REPORT.md` | asset dimensions, full layer list, creative choices, limits, self-review PASS/FAIL |

**No new character portrait, full 1536×1024 finished scene, Ubud, Uluwatu, new gameplay or unrelated asset batches** in this G1 request. If a naturally continuous concept requires a wider layout, Codex may add a **separate proposal** for the owner, not silently expand production.

## Review acceptance — art quality gate

**Accept for integration only when:**
- Perspective, ground, prop geometry, lighting and contact shadows feel from **one coherent illustrated world** at bedroom-compatible camera.
- Art is recognisably Sanur, with the sea as scenery and a walkable 3/4 area appropriate for interaction.
- Quality and detail **do not regress** from original `assets/bali/sanur.webp` in the candidate's portion.
- Canvas crop/alpha patch/transparent props align with claimed native dimensions and anchors, no low-resolution enlargement masquerading as premium.
- Zila/Febri overlays at correct identical-depth height show plausible scale to warung and lantern.
- Owner explicitly says the polished crop is acceptable; a visual test of this crop **does not approve** all Bali or all future map art.

### What happens afterward (NOT Codex Batch S01)
- **Claude** integrates *approved* art into **separate** Sanur POC branch, updates manifest and walk collision if anchors moved, proves ZUI/camera/HP letterboxing at 3 viewport sizes and photo/save compatibility.
- On approval, **Codex** may paint the remaining Sanur native board with consistent lighting/layers.
- Ubud and Uluwatu require their **own unique map briefs**, inherit same global camera but different landscapes/activities.
- The same cycle applies to **Mixue, D'mentai, Jogja, Sabang, Bromo and all future maps**, though old art that is already liked should be preserved unless needed.

## Safety of original progress
Do not overwrite `assets/bali/sanur.webp`, `bali.html`, `index.html`, original photo assets, `zilas-world-bali-v1`, `bali-foto-v2` or `zila-album-v1`. This batch produces **art only**, not save/playable changes.
