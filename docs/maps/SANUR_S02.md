# Sanur S02 playable (Issue #69)

Status: **preview for the owner's review**. This is not a merge into the game.

- Page: `sanur-s02.html`. Art: `assets/bali-sanur-s02/`. Test: `node tests/sanur-s02.cjs`.
- Art source: Codex PR #68 (`codex/art/sanur-s02`, `b6bc53a`). This branch is stacked on top of it.
- Not changed: `main`, `bali.html`, `assets/bali/`, `index.html`, the POC (`sanur-poc.html`), and published Pages.

## Art layers (not redrawn)

`tools/sanur/s02_integrate.py` copies the Codex art into `assets/bali-sanur-s02/`:

| File | Source | Mode |
|---|---|---|
| `ground.webp` | `sanur-ground.webp` (Codex Q92, byte-identical) | background |
| `obj-alas-layangan.webp` | prop PNG → lossless WebP, checked pixel for pixel | ground decal (above ground, below actors) |
| `obj-<9 props>.webp` | warung, three lamps, garden, parasol, bench, shore jukung, left fence | y-sort with Zila/Febri by `foot` |
| `foreground.webp` | `sanur-foreground.png` (board-aligned composite of both shrubs) | drawn **once**, above actors |

`sanur-full-clean.png` is not loaded by the game. Its only use is the review comparison.

The test checks every frame:

- ground, decal, the 9 props, Zila, Febri and foreground are each drawn exactly once;
- draw order is ground → decal → y-sort → foreground.

## Gameplay geometry (`manifest.json`)

- **Shore:**
  - I traced the lower edge of the foam on the ground at 1:1 and checked it per column against a water/foam pixel mask.
  - It runs from y 412 at the left of the warung to y ≈ 508 in the middle-right.
  - The walk polygon sits 2 u below the foam, and the 24×10 foot box keeps the feet at least 12 u onto wet sand.
  - The wet sand is not blocked entirely, so you can walk behind the lamps and the fence.
- **Collision:** each prop blocks only the part standing on the ground, never the whole sprite box.

  | Prop | What blocks |
  |---|---|
  | warung | floor 210×50 |
  | lamps | 32×14 each |
  | fence | 138×12 |
  | garden | 282×40 |
  | parasol | pole only (you can stand under it) |
  | bench | 92×26 |
  | jukung | 274×44 |
  | shrubs | densest corner only, so the leaf edges can overlap Zila |

- **Anchors from `anchor-changes.json`:**
  - garden `[1248,428,288,132,560]`;
  - right lamp x1184 / y423 / foot 545;
  - left fence x238 / y477 / foot 522;
  - shore boat unchanged.
- **Hotspots:**
  - kite, warung, aside and boat are unchanged;
  - `ubud` moved from y600 to y612 so it sits clear of the new garden base;
  - `uluwatu` is unchanged.

Review overlay: `docs/art-direction/sanur-s02/geometry.webp`.

## Portrait camera (390×844)

- The world scale is unchanged: s = 1.8 × width-contain, Zila **43.4 CSS px**, the same as the room contract.
- At that scale the world is only ≈ 468 px tall. Filling the screen would mean enlarging Zila to ≈ 78 px, which breaks the shared world scale.
- The screen is therefore split on purpose:
  1. **Header** (safe-area aware).
  2. **World**, docked directly below the header. The camera follows Zila horizontally and the full height of the map is always visible.
  3. **Control deck** below the world:
     - a map strip of the whole beach (the walkable area y 380–1024) with yellow hotspots, Zila/Febri dots and a white box showing what the camera sees; tap the map to walk there, or to a hotspot to start it;
     - Sanur stamp / photo chips;
     - a description of the nearest spot;
     - the Action button.
- Tradeoff: the map strip shrinks the scenery to small icons. It replaces the empty bars with something useful, not with more scenery.
- Landscape 800×360 and desktop keep *contain* (33.4 / 66.8 px), with dark side bars.

## Saves

- Progress goes only to `zsroom-sanur-s02-v1`.
- `zilas-world-bali-v1`, `bali-foto-v2` and `zila-album-v1` are only read (Info). Photos do not enter the real album.
- The test checks that those three keys are byte-identical after play and reload, and that no other key is written.

## Tested (headless Chromium, 3 viewports, all passed)

1280×720, 800×360 (touch), 390×844 (touch):

- Zila/Febri scale;
- layers drawn once, in the correct order;
- feet cannot enter foam/sea at 20 shore columns, while the wet sand below stays open;
- holding ↑ from the paving stops on wet sand;
- the pathfinder reaches all 6 hotspots;
- occlusion behind/in front of the warung, middle lamp, left fence and garden edge, and the front shrub covers Zila;
- kite 3 steps → stamp; warung and boat sheets; photo `bali-sanur-1`; Ubud/Uluwatu routes on hold;
- tap to walk; buttons ≥ 44 px; Zila stays on screen;
- portrait: header → world → deck with no empty bar; tapping the map strip reaches the kite;
- reload; real saves unchanged; no console errors/404.

Performance (headless desktop Chromium, **not a phone**):

| Measure | Result |
|---|---|
| update+render average | ≈ 0.15 ms/frame |
| update+render p95 | 0.2 ms/frame |
| download | ≈ 1.3–1.7 MB (art 1.1 MB) |
| decoded images | ≈ 14 MB (ground + foreground 1536×1024 each = 12 MB) |

Images are decoded before the first frame. Assets are not compressed further.

**Not tested:** a physical Android/iPhone, real touch frame rate, notches/safe areas on a real device, slow networks.

## Remaining notes

- Zila and Febri are still the temporary OG Bali sprites. The HUD labels them "SPRITE OG SEMENTARA".
- The photo polaroids still use the old Bali photos (`assets/bali/sanur-1/2.webp`).
- Cosmetic follow-up for Codex (Issue #69): the paving grout near the lower-left is softer, and the warung and lamps have higher contrast than the paving.
