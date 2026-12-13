# K1-D · Patch keadaan Bedroom V2

Closes art delivery for #144, #145 and #146 in review mode. Visual approval remains with the owner.

| Patch | World rectangle | Evidence |
|---|---|---|
| Meja rapi | (345, 578), 200 × 60 | [1×](meja-rapi-1x.png) · [3×](meja-rapi-3x.png) |
| Meja berantakan | (345, 578), 200 × 60 | [1×](meja-berantakan-1x.png) · [3×](meja-berantakan-3x.png) |
| Surat tertutup | (384, 619), 26 × 18 | [1×](surat-tertutup-1x.png) · [3×](surat-tertutup-3x.png) |
| Surat terbuka | (384, 619), 26 × 18 | [1×](surat-terbuka-1x.png) · [3×](surat-terbuka-3x.png) |
| Kasur kusut | (255, 222), 197 × 215 | [1×](kasur-kusut-1x.png) · [3×](kasur-kusut-3x.png) |

Three original ImageGen reference edits are preserved. The desk and bed keep original pixels at all four patch edges. Desk editing is limited to the stationery band. The original peach notepad crosses the lower edge of D1 and stays fixed in both states. The lamp, pot, laptop, candle, chair, bed posts, and original background remain in place. The two letter variants have transparent exterior pixels and sit above D1. Their seal and opened silhouette read more readily at 3×. The bed uses the existing original artwork for the tidy state.

[Desktop, tidy and lamp on](desktop-rapi-lampu-nyala.png) · [desktop, tidy and lamp off](desktop-rapi-lampu-mati.png) · [desktop, messy and lamp off](desktop-berantakan-lampu-mati.png) · [Android portrait](android-portrait-berantakan-lampu-nyala.png) · [Android landscape](android-landscape-berantakan-lampu-mati.png).

Desktop testing used the actual K1 actions and shipped manifest in the room renderer. It covers state transition at the cue, cancel before sleep cue, lazy loading, save/reload, bed reset on a new day, and default player gate. Emulated Android used the equivalent saved states to check sight lines and both lamp settings. The test clock was set to 21:00 for the lighting captures. See [browser report](browser.json) and [validation](validator.txt).

Review area at 3×: there is a small painted-wood grain transition underneath the desk paper, and the secondary pillow reads largely as bedding in the rumpled pose. These are localized to the artwork and leave the patch borders unchanged.
