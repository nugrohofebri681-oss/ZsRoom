# Sprint 1 · M1-S Mixue product conditions

Refs #101 and #149. The first sample contains four product-size variants and 27 transparent PNGs for catalog, held, and table. Full-state art and the neutral empty straw cup are reused. King Cone and Oreo Mi-Sundae from #126 remain untouched.

| Product | Native 512 px | Preview at 64 and 28 px |
|---|---|---|
| Brown Sugar Pearl M | [native](native-brown-sugar-pearl.png) | [gallery](galeri-brown-sugar-pearl.png) |
| Brown Sugar Pearl L | [native](native-brown-sugar-pearl@L.png) | [gallery](galeri-brown-sugar-pearl@L.png) |
| Mocha Shake M | [native](native-mocha-shake.png) | [gallery](galeri-mocha-shake.png) |
| Strawberry Sundae M | [native](native-strawberry-sundae.png) | [gallery](galeri-strawberry-sundae.png) |

Brown Sugar Pearl keeps the existing lid and straw. Mocha shows receding coffee-chocolate shake with residue on the cup. Strawberry preserves its red spoon and shows the spooned-out surface, residue, and an empty intact cup. The illustrated liquid levels approximate the four runtime categories. Menu art from #103 is the product source of truth. No additional claim about retail packaging is made.

The manifest retains the original canvas, product footprint, and anchor for every role and size. Strawberry's painted alpha naturally starts lower as the ice cream disappears, while its registered product frame and base stay fixed. [Measurements](measurement.json). The blank neutral cup for straw drinks is the existing shared #126 asset, so its silhouette change at 0% follows the approved contract.

[Mixue tabletop, desktop](desktop-meja.jpg) · [Inventory, desktop](desktop-tas.jpg) · [Android portrait inventory](android-portrait-tas.jpg) · [Android landscape tabletop](android-landscape-meja.jpg).

For evidence, the official builder ran in a temporary copy. Its output was served only to test browsers, and the real Mixue renderer showed the new art in the inventory, table, and per-role lookup. A test fixture placed items at specified consumption levels to compare the variants. All 27 files loaded on desktop and both A05-emulated layouts. Brown Sugar M and L used separate keys. [Browser report](runtime-browser.json) · [builder output](builder.txt) · [node lookup regression](test-m1.txt).

The reviewed package manifest is additive. Claude runs the integration builder after review. The engine, catalog prices, product data, and other registered art are untouched. Status remains `review`, `approved:false`.

Official order regression passed 42/42. The default shop suite passed all 28 gameplay and performance checks it ran, then stopped when launching its optional video recorder because this Cloud environment lacks the Playwright recording binary. [Order suite](test-mixue-pesan.txt) · [shop suite](test-mixue-toko.txt) · [shop recorder note](test-mixue-toko-notes.txt). The gameplay artwork captures above are actual runtime screenshots.
