"""Validate the S7 submission files, independently of game integration."""
import hashlib
import json
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent
data = json.loads((root / "manifest.json").read_text())
expected = {key: (1600, 1000, False) for key in ("wallpaper-day", "wallpaper-night", "boot")}
expected.update({"icon-" + key: (128, 128, True) for key in ("surat", "game", "galeri", "catatan", "musik", "fokus")})
expected.update({key: (64, 64, True) for key in ("button-close", "button-minimize")})
expected.update({key: (32, 32, True) for key in ("cursor-arrow", "cursor-hand")})
expected["window-frame"] = (256, 206, True)
assert data["approved"] is False
assert len(data["assets"]) == len(expected)
assert {row["id"] for row in data["assets"]} == expected.keys()
for row in data["assets"]:
    path = root / row["file"]
    key = row["id"]
    assert hashlib.sha256(path.read_bytes()).hexdigest() == row["sha256"], key
    assert (root / row["source"]).is_file(), key
    with Image.open(path) as im:
        alpha = "A" in im.getbands()
        assert (*im.size, alpha) == expected[key], key
        assert (*im.size, alpha) == (row["width"], row["height"], row["alpha"]), key
        if alpha:
            mask = im.getchannel("A")
            assert mask.getextrema() == (0, 255), key
            if key == "window-frame":
                assert row["insets"] == [32] * 4
                w, h = im.size
                assert mask.crop((32, 32, w - 32, h - 32)).getbbox() is None
                for edge in (mask.crop((32, 0, w - 32, 32)), mask.crop((0, 32, 32, h - 32)),
                             mask.crop((32, h - 32, w - 32, h)), mask.crop((w - 32, 32, w, h - 32))):
                    assert edge.getbbox(), "Missing illustrated frame edge"
            else:
                assert all(mask.getpixel(point) == 0 for point in ((0, 0), (im.width - 1, 0),
                    (0, im.height - 1), (im.width - 1, im.height - 1))), key
            if key.startswith("cursor"):
                x, y = row["hotspot"]
                assert 0 <= x < 32 and 0 <= y < 32
    print("PASS", key, row["width"], row["height"])
print(f"{len(expected)}/{len(expected)} assets pass")
