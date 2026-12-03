# ZsRoom Original — B01 desk sprite trial (NOT APPROVED)

This branch **does not approve or integrate** Codex artwork into production. It is an isolated, reversible game-camera visual test atop **Draft PR #56** / `codex/art/og-desk-batch-01`, which itself sits on **Claude room layer 2 PR #54**.

## How to try
1. Open: https://raw.githack.com/nugrohofebri681-oss/ZsRoom/chatgpt/og-room-desk-b01-trial/index.html?fresh
2. Go to **Lemari** in the room, select **Dress maroon** or **Atasan maroon + rok cream** and press **Pakai yang ini**. Leave wardrobe dialog.
3. Approach **meja belajar** and use the normal interaction button (**A** on mobile / **E** on desktop) to sit. This uses the real gameplay `setPose('desk')` path.
4. While seated, the small `B01: sprite baru` toggle appears in the upper right. Tap it to switch to the original pink desk composite (`B01: pink lama`), and tap again to compare.
5. Stand up, switch outfit, repeat. Try portrait 390x844, landscape 800x360 and desktop 1280x720.

## Why this needs live review
- Codex's nine gallery screenshots used a controlled browser fixture, forcing `P.pose='desk'` even though normal `setPose('desk')` changes `P.pose` to `sit`. The trial deliberately handles the **actual `sit` state** and original interaction coordinates.
- Both new images are only backs of the character, and **maroon/cream clothing differences are small and masked by the chair**. This is an aesthetic review point, not technical approval.
- Current CSS/art style does not prove that the generated head/shoulder silhouette matches the original standing wardrobe sprites at room scale.
- `main`, original site, `preview-og-room-rework`, `preview-og-room-layer2`, prior pose art, engine and localStorage are unchanged.
- Only maroon and cream seated desk actions are intercepted; other outfits and other interactions still use their earlier behavior.

## Important limitations
- **The new preview URL is provided but has not been exercised on a physical phone.** Real-journey desktop/mobile browser test also remains a required QA gate. Avoid claiming it is approved/playable on all platforms without such verification.
- No artwork resizes/crops were performed. WebP assets are read straight from the unapproved source tree of #56.
- Toggle state is local to the page and resets on reload. No save-format or wardrobe state change.
- No merge into `main` or approved-art manifest. Production decisions wait for Creative Director review.

## What to evaluate
- Is the character recognizably the **same Zila** as standing sprites?
- Does the outfit visibly remain maroon/cream during interaction, especially on 800x360?
- Are shoulder/arm, flower clips, hair and back silhouette coherent?
- Does the body physically sit in the same chair with no floating/clipping/occlusion seams?
- Does the before/after feel like a genuine visual upgrade, or an incongruent art-style replacement?

If not acceptable, leave both candidates unapproved, and request a **single revised maroon prototype** before producing more assets.
