#!/usr/bin/env python3
"""Generate docs/ASSET_INVENTORY.json from curated audit data + measured file facts.
Scoring rubric (0-100) = Technical 25 + Craft 25 + Consistency 25 + Game-readiness 25 (see ARTWORK_AUDIT.md)."""
import json, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIG = 'original/index.html (inline base64, commit 1d9399f)'
V9 = 'git show fec5924:index.html (inline base64, owner v9 build)'

def facts(rel):
    p = os.path.join(ROOT, rel)
    if not os.path.exists(p):
        return None, None, None
    try:
        im = Image.open(p); return f'{im.width}x{im.height}', im.format, os.path.getsize(p)
    except Exception:
        return None, os.path.splitext(p)[1][1:].upper(), os.path.getsize(p)

A = []
def add(name, category, src, game_file, function, quality, issues, consistency, recommendation, priority, cls, score, spec, src_res=None, src_fmt='PNG (base64)'):
    res, fmt, size = facts(game_file) if game_file else (None, None, None)
    A.append({
        'name': name, 'category': category,
        'location': {'original_source': src, 'game_file': game_file},
        'function': function,
        'resolution_format': {'source': f'{src_res or "-"} {src_fmt}', 'game': f'{res or "-"} {fmt or "-"}' + (f' ({size // 1024} KB)' if size else '')},
        'visual_quality_now': quality, 'issues': issues, 'art_direction_consistency': consistency,
        'recommendation': recommendation, 'priority': priority, 'classification': cls, 'score_0_100': score,
        'replacement_spec': spec
    })

# ---------------- environment
add('Bedroom painting (room area)', 'Bedroom artwork / house interior', ORIG + ' const BG', 'assets/img/rooms/bedroom.webp',
    'Single static background for Kamar Zila: floor, walls, all furniture, window, decor.',
    'Strong: warm cohesive pixel-painted cozy room, rich props, readable 3/4 top-down perspective.',
    ['Was a full UI mockup: fake HUD panels baked into the image (fixed: cropped to room, real HUD built)',
     'Ghost of an erased character + shadow on the big rug (fixed: inpaint + texture transfer)',
     'Single flat layer: no foreground/occlusion layers, no separate interactive objects',
     'Lighting baked for evening only; no day/night variants',
     'AI-generation tells in micro-detail (smeared books, inconsistent pixel grid ~1.5px)'],
    'High — this image defines the art direction.',
    'KEEP as hero art. Later: split into layers (floor, back-wall props, furniture with alpha, foreground) for depth sorting; paint day + night variants.',
    'P1', 'POLISH', 80, {'dimensions': '2300x1756 (2x of 1150x878 room crop)', 'note': 'see ASSET_PRODUCTION_ROADMAP R-BED-01'}, '1536x1024')
add('Fake HUD panels (profile, status, time, task, location, controls, notes, music, hotbar)', 'UI', ORIG + ' const BG (outside room)', None,
    'Painted mockup of a game UI; never functional in v8.1.',
    'Nice visual language (plum panels, pink hearts) but static pixels that lied about features.',
    ['Not interactive; values never changed', 'Covered ~35% of the screen', 'English labels mixed with Indonesian dialogue'],
    'Matches room palette.', 'REPLACED in code by a real DOM HUD that copies the same visual language and values (100/80/75, 06:30, Lv.1 0/50).',
    'P0', 'REPLACE', 55, {'status': 'done in remaster (css/game.css, src/ui/hud.js)'}, '1536x1024 regions')
add('Mixue shop interior', 'Exterior/commercial interiors', V9 + ' MIXUE_BG', 'assets/img/rooms/mixue.webp',
    'Second playable map (owner v9).', 'Good, same style as bedroom; clean tiles; clear counter.',
    ['NPCs baked into the painting (cannot move/animate)', 'Real brand logo painted in', 'Slightly flatter lighting than bedroom'],
    'Medium-high.', 'KEEP; extract baked NPCs to sprites; consider generic signage if ever published publicly.', 'P3', 'POLISH', 72, {'see': 'R-MIX-01'}, '1536x1024')
add('Toko Dimsum interior', 'Exterior/commercial interiors', V9 + ' dsBG', 'assets/img/rooms/dimsum.webp',
    'Third playable map (owner v9): cashier mini-game.', 'Good; warm red palette; readable counter/kitchen.',
    ['No NPC art at all (v9 drew a rectangle person)', 'Counter front must be an occlusion layer (done at runtime by re-blitting a rect)'],
    'Medium-high.', 'KEEP; CREATE customer NPC sprites; export counter-front as alpha layer.', 'P3', 'POLISH', 75, {'see': 'R-DIM-01'}, '1536x1024')
for nm, desc in [('Bed + bedding', 'bed'), ('Nightstand + lamp', 'nightstand'), ('Vanity + mirror bulbs + stool', 'vanity'), ('Wardrobe', 'wardrobe'),
                 ('Standing mirror', 'mirror'), ('Desk + laptop + chair', 'desk'), ('Bookshelf', 'bookshelf'), ('Coffee table + candles', 'table'),
                 ('Cat bed (sleeping cat)', 'catbed'), ('Potted plants', 'plants'), ('Door + door mat', 'door'), ('Window + night city', 'window')]:
    add(nm, 'Furniture / interactive objects', ORIG + ' const BG (painted)', 'assets/img/rooms/bedroom.webp',
        f'Interactable "{desc}" (rect in src/game/scenes/bedroom.js).', 'Detailed, consistent with room.',
        ['Painted into background: no hover/highlight state, no open/closed states, no occlusion'] + (['Night-only; needs day sky'] if desc == 'window' else []) + (['Door has no opening animation'] if desc == 'door' else []),
        'High.', 'KEEP pixels; extract as separate alpha layer with anchor at floor contact for depth sorting & highlight.', 'P2', 'POLISH', 78,
        {'see': 'R-FURN-*'}, 'in 1536x1024')
add('Floor & wall textures', 'Floor / wall textures', ORIG + ' const BG', 'assets/img/rooms/bedroom.webp', 'Wood floor, plaster walls, rugs.',
    'Good warm wood; rugs nicely textured.', ['Not tileable/separable for new rooms (living room, kitchen need matching tiles)'], 'High.',
    'CREATE tileable 64px floor/wall set matching this palette for expansion rooms.', 'P4', 'KEEP', 80, {'see': 'R-TILE-01'}, 'in 1536x1024')

# ---------------- characters
add('Zila walk cycle (16 frames: down/left/right/up x4)', 'Main character sprites / animation frames', ORIG + ' const CHAR', 'assets/img/chars/zila_walk.png',
    'Player movement animation.', 'Charming chibi design that matches the portrait, but technically rough.',
    ['Chroma-key holes: eyes and gaps between hair strands were transparent (fixed: enclosed-hole fill)',
     'Slicing slivers of neighbour frames on frame 3 of every direction (fixed: component filter)',
     '"down" frame 3 is actually a side-walk frame (fixed: cycle 0-1-0-2)',
     'Inconsistent frame sizes 48-87 px wide, 91-95 tall drawn at one fixed height → size pumping (fixed: uniform scale, bottom-centre anchor)',
     'Only ~95 px tall: soft/blurry at HD zoom; 1-bit alpha with dark fringe',
     'No idle, run, sit, carry or emote animations'],
    'Medium: matches portrait identity; lower fidelity than environment.', 'REMASTER: redraw same design at 2x (192 px tall) with clean alpha, 6-8 frame walk, idle breathing, run.',
    'P1', 'REMASTER', 52, {'see': 'R-ZILA-01'}, '48-87 x 91-95 px each')
add('Zila interaction poses (8)', 'Character animation frames', ORIG + ' INTERACTION_ASSET_SRC', 'assets/img/chars/',
    'Shown in place of the walk sprite while using desk, vanity, bed, bookshelf, mirror, wardrobe, table, cat.',
    'Expressive, sells the "living room" idea.',
    ['Speech bubble "..." baked into 5 poses', 'Different scale/rendering vs walk frames', 'Frame border line + neighbour panel in cat pose (fixed)',
     'Single frame each (no in/out animation)'],
    'Medium.', 'REMASTER with the new walk sprite: 2-4 frame loops, bubbles as separate UI.', 'P2', 'REMASTER', 60, {'see': 'R-ZILA-02'}, '90-144 x 104-114 px')
add('Zila + orange cat pose', 'Character animation frames', ORIG + " INTERACTION_ASSET_SRC['cat']", 'assets/img/chars/zila_pose_cat.png',
    'Pose when talking to Oyen.', 'Cute, but the cat is ORANGE while Oyen in the room painting is grey/white tuxedo.',
    ['Cat colour mismatch with the painted Oyen (mitigated: painted Oyen hidden during pose)', 'Frame artefacts (fixed)'],
    'Low (continuity break).', 'REPLACE with pose using the tuxedo Oyen, or repaint Oyen orange everywhere (owner decision — name "Oyen" suggests orange).', 'P1', 'REPLACE', 45, {'see': 'R-ZILA-03'}, '90x105')
add('Zila portrait', 'Character portraits', ORIG + ' const BG (profile panel)', 'assets/img/ui/portrait_zila.png',
    'HUD portrait + dialogue portrait.', 'Best character art in the project: clean, expressive.', ['Only one expression', 'Low-res 128x134'],
    'High — reference for character consistency.', 'KEEP; CREATE expression set (happy, laugh, sad/😭, sleepy, surprised, blush, pout) at 512 px.', 'P1', 'KEEP', 85, {'see': 'R-ZILA-04'}, '128x134 crop')
add('Character expressions', 'Character expressions', None, None, 'Dialogue emotions.', 'Missing (remaster shows an emote badge).',
    ['No expression art exists'], '-', 'CREATE 7 expressions from the portrait.', 'P1', 'CREATE', 0, {'see': 'R-ZILA-04'})
add('Outfits & accessories', 'Clothing and accessories', None, None, 'Wardrobe outfit choice (stored as flag, not yet visible).', 'Missing.',
    ['Only pink pyjama exists'], '-', 'CREATE campus shirt + outing dress variants of walk/portrait.', 'P3', 'CREATE', 0, {'see': 'R-ZILA-05'})
add('Oyen (awake, on rug)', 'NPC sprites', ORIG + ' const BG (painted)', 'assets/img/rooms/bedroom.webp', 'NPC cat with routine/dialogue.',
    'Cute, consistent.', ['Painted into background: cannot walk, animate or react', 'Heart bubble baked'], 'High.',
    'CREATE animated Oyen sprite sheet (idle, walk 4-dir, sleep, eat, play) so routines can move him.', 'P3', 'CREATE', 70, {'see': 'R-OYEN-01'})
add('Oyen portrait (crop)', 'Character portraits', ORIG + ' const BG', 'assets/img/ui/portrait_oyen.png', 'Dialogue portrait for Oyen.', 'Usable but tiny (80x88 upscaled).',
    ['Low resolution'], 'High.', 'POLISH: paint 256 px portrait.', 'P3', 'POLISH', 62, {'see': 'R-OYEN-02'}, '80x88 crop')
add('Mixue staff (painted) + portrait crop', 'Secondary / NPC sprites', V9 + ' MIXUE_BG', 'assets/img/ui/portrait_mixue_staff.png', 'Counter NPC.', 'OK.',
    ['Static, baked; portrait is an upscaled crop'], 'Medium-high.', 'CREATE sprite + portrait.', 'P3', 'POLISH', 58, {'see': 'R-NPC-01'}, '96x116 crop')
add('Dimsum customers (Kak Naya, Bang Rafi, Febri, Bu Rini, Dek Salsa)', 'NPC sprites', V9 + ' dsCustomer() rectangles', None,
    'Customers at the cashier.', 'v9 used a primitive rectangle person; remaster shows a name card instead.', ['No art'], '-',
    'CREATE 5 customer sprites (idle + walk) + portraits. Febri especially (main secondary character).', 'P3', 'CREATE', 0, {'see': 'R-NPC-02'})
add('Febri (secondary main character)', 'Secondary character sprites', None, None, 'Partner; currently only phone calls and a dimsum customer.', 'Missing in v8.1.',
    ['No sprite/portrait in the original commit (later commits on main have Febri art — reuse after owner review)'], '-',
    'CREATE/IMPORT from owner\'s later Jogja/Sabang builds after review.', 'P1', 'CREATE', 0, {'see': 'R-FEB-01'})

# ---------------- items / ui
for k, nm in [('twin', 'Twin Topping Milk Tea'), ('ochoco', 'O-Choco Lucky Sundae'), ('original', 'Es Krim Original')]:
    add(nm, 'Food and drinks', V9 + ' MIXUE_ITEM_IMAGES', f'assets/img/items/mixue_{k}.png', 'Menu/inventory item icon.', 'Good, readable.',
        ['Different render style (smoother) than room pixels'], 'Medium-high.', 'KEEP.', 'P5', 'KEEP', 80, {}, 'var')
add('Dimsum food icons (siomay, hakau, bakpao)', 'Food and drinks', None, None, 'Inventory/POS icons.', 'Missing (emoji used).', ['Emoji placeholder'], '-',
    'CREATE 3 icons 96 px.', 'P3', 'CREATE', 0, {'see': 'R-ITEM-01'})
for k in ['phone', 'book', 'boba', 'camera', 'headphones']:
    add(f'Hotbar icon: {k}', 'UI icons', ORIG + ' const BG (hotbar)', f'assets/img/ui/icon_{k}.png', 'Hotbar slot icon.', 'Cute, readable.',
        ['Cut from mockup at ~40-55 px; soft edges when scaled'], 'High.', 'POLISH: redraw at 96 px with transparent bg.', 'P5', 'POLISH', 70, {'see': 'R-UI-02'}, '~40x55 crop')
add('Album art (morning lo-fi)', 'UI icons', ORIG + ' const BG (music panel)', 'assets/img/ui/album_lofi.png', 'Music player cover.', 'Nice.', ['Small'], 'High.', 'KEEP', 'P5', 'KEEP', 74, {}, '64x90 crop')
add('Dialogue box', 'Dialogue boxes', ORIG + ' drawDialog() canvas rects', 'css/game.css #dialog', 'Dialogue UI.',
    'v8.1 drew flat rectangles on canvas; long lines overflowed the box.', ['Text overflow', 'No portrait / name', 'Fixed 24px canvas font scaled with canvas'],
    'Medium.', 'REPLACED by DOM dialogue box in the same colours with portrait, name, wrap, typewriter, choices.', 'P0', 'REPLACE', 40, {'status': 'done'})
add('ZILA-PC desktop, sleep menu, makeup overlay, otw transition', 'UI', ORIG + ' / ' + V9 + ' CSS', 'css/game.css', 'Overlay UIs.', 'Charming chunky pixel UI.',
    ['Emoji icons; 9-11 px text on phones'], 'High.', 'KEEP; raise min text size; optional painted icons.', 'P5', 'KEEP', 72, {})
add('Laptop apps (Sayang OS, Letters, Special Delivery)', 'Interactive content', ORIG + ' ZILA_APPS (base64 HTML)', 'assets/apps/', 'Personal mini-sites opened from ZILA-PC.',
    'Personal content — not audited for art changes.', ['Were 4 MB of base64 loaded at startup (fixed: lazy files)'], 'n/a', 'KEEP untouched.', 'P5', 'KEEP', None, {})
add('Lighting & shadows', 'Lighting and shadows', ORIG + ' (baked)', 'src/game/fx.js', 'Mood lighting.', 'Baked warm evening light; v8.1 had a flat 22% rect shadow.',
    ['No time-of-day', 'Character shadow was a rectangle'], 'Medium.', 'Runtime grading + glows added; CREATE painted light/shadow maps per room.', 'P5', 'CREATE', 50, {'see': 'R-FX-01'})
add('Visual effects (hearts, sparkles, Zzz, steam, dust)', 'Visual effects', None, 'src/game/fx.js', 'Ambient & feedback particles.', 'Procedural glyph particles (temporary).',
    ['Not painted art'], 'Medium.', 'CREATE small sprite VFX sheet.', 'P5', 'CREATE', 40, {'see': 'R-FX-02'})
for nm in ['House exterior (Rumah Zila)', 'Roads & sidewalks', 'Vegetation & trees', 'Exterior buildings (Indomaret, warung, warkop, kampus, mall)', 'Environmental decorations (outdoor)']:
    add(nm, 'Exterior / world', None, None, 'World expansion.', 'Missing.', ['Not in original'], '-', 'CREATE per ASSET_PRODUCTION_ROADMAP P4.', 'P4', 'CREATE', 0, {'see': 'P4 section'})
add('App icon / favicon', 'UI icons', None, 'assets/img/ui/portrait_zila.png (temporary)', 'Browser tab / home-screen icon.', 'Uses portrait crop.', ['No square icon set'], '-',
    'CREATE 512/192/32 px icon from portrait.', 'P5', 'CREATE', 30, {'see': 'R-UI-03'})

out = {'generated_by': 'tools/asset_inventory.py', 'original_commit': '1d9399f99c7b54c8fa4941ecf0b7e51179ec8d86',
       'scoring': 'Technical 25 + Craft 25 + Consistency 25 + Game-readiness 25',
       'classes': ['KEEP', 'POLISH', 'REMASTER', 'REPLACE', 'CREATE'], 'count': len(A), 'assets': A}
os.makedirs(os.path.join(ROOT, 'docs'), exist_ok=True)
json.dump(out, open(os.path.join(ROOT, 'docs/ASSET_INVENTORY.json'), 'w'), indent=1, ensure_ascii=False)
from collections import Counter
print(len(A), Counter(a['classification'] for a in A))
