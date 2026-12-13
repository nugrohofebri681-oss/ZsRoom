# K2 · Piyama biru — mengelus Oyen

Refs #111 and #147. Nine whole cels use the existing Oyen shell and the current wardrobe's blue pajama reference. The blue button-up has short sleeves with piping, stars, matching shorts, and no striped socks. Face, hair, flower clips, Oyen, pose sequence and expressions follow the Pink master. Some painted seams, star placement and folds differ among cels. Inspect hand-to-head contact on the 3× preview.

The general brief lists 960 × 720. This Oyen scene deliberately shares the original 960 × 960 square canvas, as defined in the current manifest and the Oyen exception in the P1.4 contract. The existing clip lengths, `ms`, `kunci`, original assets and approval are unchanged. The only manifest addition is `outfits.blue` for `oyen-elus`.

[Pink vs blue per cel](pink-vs-blue.png) · [normal playback](normal.mp4) · [3× slow playback](slow.mp4) · [desktop](desktop-blue.png) · [Android portrait](android-portrait-blue.png) · [Android landscape](android-landscape-blue.png).

The actual browser test used the wardrobe to equip blue, reloaded the save, and played all seven action cels in the Oyen popup. Review mode loaded nine blue cels without requesting the Pink ZAdegan frames. Default mode kept the legacy Oyen fallback. Desktop also switched back to Pink and then to an outfit without K2 art. [Browser results](browser.json) · [validator](validator.txt) · [lossless master inventory](MASTERS.md).

This pilot includes only petting Oyen. The separate play action, portraits and seated art remain on their own review gates. The production code and original character files are untouched.

Claude's pre-art fixture suite passed 8/8 on its original base (`f614c85`). On the submission it passes 7/8 as written. Q2 deliberately expects no blue art and consequently sees the real blue cels instead. The actual-art browser run independently verified the default-mode fallback and the no-blue-art behavior on an outfit without pilot assets.
