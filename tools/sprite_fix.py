"""Technical cleanup for the original Zila sprites (no redraw, identity preserved).

1. Remove slicing slivers: thin connected components hugging the left/right edge
   that come from neighbouring frames of the original sprite sheet.
2. Fill chroma-key holes: transparent pixels fully enclosed by the character
   (eyes, gaps between hair strands) are filled with the darkest neighbouring
   colour, iteratively, so eyes read as dark irises instead of see-through holes.
"""
import numpy as np, cv2
from PIL import Image

def remove_slivers(rgba):
    a = (rgba[:, :, 3] > 127).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(a, connectivity=8)
    if n <= 1:
        return rgba
    h, w = a.shape
    areas = stats[1:, cv2.CC_STAT_AREA]
    main = 1 + int(np.argmax(areas))
    mx0 = stats[main, cv2.CC_STAT_LEFT]; mx1 = mx0 + stats[main, cv2.CC_STAT_WIDTH]
    out = rgba.copy()
    for i in range(1, n):
        if i == main:
            continue
        x, y, cw, ch, area = stats[i]
        # component entirely outside the main body's column span = neighbour-frame sliver
        separate = x + cw <= mx0 - 1 or x >= mx1 + 1
        edge = x <= 2 or x + cw >= w - 2
        if (separate and edge and cw <= 8) or area < 4:
            out[lab == i, 3] = 0
    return out

def fill_holes(rgba):
    a = rgba[:, :, 3] > 127
    tr = (~a).astype(np.uint8)
    pad = np.pad(tr, 1, constant_values=1)
    _, lab = cv2.connectedComponents(pad, connectivity=4)
    holes = ((lab != lab[0, 0]) & (pad == 1))[1:-1, 1:-1]
    out = rgba.copy()
    rgb = out[:, :, :3].astype(np.int32)
    lum = rgb @ np.array([299, 587, 114]) // 1000
    filled = a.copy()
    todo = holes.copy()
    h, w = a.shape
    for _ in range(40):
        if not todo.any():
            break
        new = []
        ys, xs = np.nonzero(todo)
        for y, x in zip(ys, xs):
            best = None
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < h and 0 <= xx < w and filled[yy, xx]:
                        if best is None or lum[yy, xx] < lum[best]:
                            best = (yy, xx)
            if best is not None:
                new.append((y, x, best))
        if not new:
            break
        for y, x, b in new:
            rgb[y, x] = rgb[b]; lum[y, x] = lum[b]
            filled[y, x] = True; todo[y, x] = False
    out[:, :, :3] = rgb.astype(np.uint8)
    out[holes, 3] = 255
    return out

def crop_alpha(rgba):
    ys, xs = np.nonzero(rgba[:, :, 3] > 0)
    return rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def clean(path_or_img, holes=True, crop=True):
    im = path_or_img if isinstance(path_or_img, Image.Image) else Image.open(path_or_img)
    rgba = np.array(im.convert('RGBA'))
    rgba[:, :, 3] = np.where(rgba[:, :, 3] > 127, 255, 0)
    rgba = remove_slivers(rgba)
    if holes:
        rgba = fill_holes(rgba)
    return crop_alpha(rgba) if crop else rgba
