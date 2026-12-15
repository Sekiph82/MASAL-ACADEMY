"""Build game-ready ERA assets from art/cut (output of slice-era.py).

- Measuring tools: fixed readings are removed (needles / liquid column / ruler digits are
  inpainted) so the game draws the live value itself.
- Sprites are upscaled 2x with premultiplied-alpha Lanczos + light unsharp mask (the
  approved sheets are 1536 px wide; SM-X810 needs larger sprites).
- Output: game/assets/era/<group>/<name>.webp (lossless alpha) and game/era-assets.js
  (window.ERA_ASSETS = {key: {src, w, h}}) plus art/cut/QC.md listing every asset.
Usage: python tools/build-era-assets.py
"""
import json, os
import numpy as np
import cv2
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.dirname(HERE)
CUT = os.path.join(GAME, 'art', 'cut')
OUT = os.path.join(GAME, 'game', 'assets', 'era')


def inpaint(rgba, mask, radius=3):
    rgb = cv2.cvtColor(rgba[..., :3], cv2.COLOR_RGB2BGR)
    m = (mask.astype(np.uint8) * 255)
    m = cv2.dilate(m, np.ones((3, 3), np.uint8), iterations=1)
    m &= (rgba[..., 3] > 200).astype(np.uint8) * 255  # never paint outside the object
    out = cv2.inpaint(rgb, m, radius, cv2.INPAINT_TELEA)
    rgba = rgba.copy()
    rgba[..., :3] = cv2.cvtColor(out, cv2.COLOR_BGR2RGB)
    return rgba


def face_mask(rgba, cx, cy, r):
    h, w = rgba.shape[:2]
    yy, xx = np.mgrid[:h, :w]
    return (xx - cx) ** 2 + (yy - cy) ** 2 <= r * r


def paint_disc(rgba, cx, cy, r, color, half=False):
    """Repaint a dial face (soft edge) so the fixed needle disappears; game draws the live needle."""
    h, w = rgba.shape[:2]
    yy, xx = np.mgrid[:h, :w]
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    t = np.clip((r - d) / 2.5, 0, 1)
    if half:
        t = t * (yy <= cy + 1)
    out = rgba.astype(float)
    for c in range(3):
        out[..., c] = out[..., c] * (1 - t) + color[c] * t
    out[..., 3] = np.maximum(out[..., 3], t * 255)
    return out.astype(np.uint8)


def face(rgba):
    a = rgba.astype(int)
    white = (a[..., :3].min(axis=2) > 205) & (rgba[..., 3] > 200)
    import scipy.ndimage as nd
    lab, n = nd.label(white)
    big = 1 + int(np.argmax(nd.sum(white, lab, range(1, n + 1))))
    ys, xs = np.nonzero(lab == big)
    col = np.median(a[..., :3][lab == big], axis=0)
    return xs, ys, col


def clean(name, rgba):
    import scipy.ndimage as nd
    a = rgba.astype(int)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    h, w = rgba.shape[:2]
    if name in ('dyn-dial', 'stopwatch', 'gauge', 'meter'):
        white = (a[..., :3].min(axis=2) > 200) & (rgba[..., 3] > 200)
        lab, n = nd.label(white)
        sizes = nd.sum(white, lab, range(1, n + 1))
        keep = [i + 1 for i, s_ in enumerate(sizes) if s_ > 0.15 * sizes.max()]
        fw = np.isin(lab, keep)
        pts = np.argwhere(fw)[:, ::-1].astype(np.int32)
        hull = cv2.convexHull(pts)
        F = np.zeros((h, w), np.uint8)
        cv2.fillConvexPoly(F, hull, 1)
        F = nd.binary_erosion(F.astype(bool), iterations=2)
        col = np.median(a[..., :3][fw], axis=0)
        ink = F & ~white
        il, inn = nd.label(ink)
        isz = nd.sum(ink, il, range(1, inn + 1))
        out = rgba.copy()
        if inn:
            # needle = the biggest ink strokes (ticks are many small marks)
            order = np.argsort(-isz)
            needle = np.zeros_like(ink)
            for j in order[:3]:
                if isz[j] > 0.25 * isz.max():
                    needle |= il == (j + 1)
            needle = nd.binary_dilation(needle, iterations=2) & F
            out[..., :3][needle] = col.astype(np.uint8)
        ys, xs = np.nonzero(F)
        if name in ('gauge', 'meter'):
            cx, cy, r = (xs.min() + xs.max()) / 2, ys.max(), (xs.max() - xs.min()) / 2
        else:
            cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
            r = 0.5 * min(xs.max() - xs.min(), ys.max() - ys.min())
        return out, {'cx': round(cx / w, 4), 'cy': round(cy / h, 4), 'r': round(r * 0.8 / w, 4)}
    if name == 'dyn-tube':
        red = (R > 150) & (G < 120) & (B < 120)
        return inpaint(rgba, red), None
    if name == 'ruler':
        dark = (R < 140) & (G < 130) & (B < 90) & (rgba[..., 3] > 200)
        lab, n = nd.label(dark)
        m = np.zeros_like(dark)
        for i, sl in enumerate(nd.find_objects(lab)):
            if sl[0].start > 0.3 * h and sl[0].stop < 0.8 * h:  # digits sit below the ticks
                m |= lab == i + 1
        yellow = (R > 200) & (G > 150) & (B < 90)
        col = np.median(a[..., :3][yellow], axis=0)
        out = rgba.copy()
        m = nd.binary_dilation(m, iterations=1) & (rgba[..., 3] > 200)
        out[..., :3][m] = col.astype(np.uint8)
        return out, None
    if name == 'push':
        # the sheet's push pose carries a grey stone block; the game draws its own crate -> crop at block face
        al = rgba[..., 3] > 100
        cx = int(w * 0.85)
        rows = np.nonzero(al[:, cx])[0]
        if len(rows):
            ref = np.median(a[rows, cx, :3].astype(int), axis=0)
            d = np.abs(a[..., :3].astype(int) - ref).sum(axis=2)
            blk = (d < 70) & al
            lab, n = nd.label(blk)
            if n:
                k = lab[rows[len(rows) // 2], cx]
                if k:
                    xs = np.nonzero((lab == k).any(axis=0))[0]
                    left = int(xs.min())
                    if left > w * 0.4:
                        out = rgba.copy()
                        # block body + its light edges/shadow (low saturation) right of the block face
                        rgbi = a[..., :3].astype(int)
                        sat = rgbi.max(axis=2) - rgbi.min(axis=2)
                        greyish = (sat < 95) & (rgbi[..., 2] >= rgbi[..., 0] - 10)
                        kill = nd.binary_dilation(lab == k, iterations=1)
                        ys = np.nonzero((lab == k).any(axis=1))[0]
                        y0, y1 = int(ys.min()), min(h, int(ys.max()) + 8)
                        whiteish = (sat < 70) & (rgbi.min(axis=2) > 120)
                        kill[y0:y1, left + 2:] |= greyish[y0:y1, left + 2:]
                        kill[y0:y1, left - 6:left + 3] |= whiteish[y0:y1, left - 6:left + 3]
                        out[kill, 3] = 0
                        out[max(0, y0 - 5):y1, left + 6:, 3] = 0  # block top/side edge lines
                        lab2, n2 = nd.label(out[..., 3] > 40)
                        if n2 > 1:
                            sizes = nd.sum(out[..., 3] > 40, lab2, range(1, n2 + 1))
                            keepc = 1 + int(np.argmax(sizes))
                            out[(lab2 != keepc) & (lab2 > 0), 3] = 0
                        cols = np.nonzero((out[..., 3] > 20).any(axis=0))[0]
                        return out[:, : cols.max() + 2], None
    return rgba, None


def upscale(rgba, k=2):
    a = rgba[..., 3:4].astype(float) / 255
    pm = rgba[..., :3].astype(float) * a
    H, W = rgba.shape[0] * k, rgba.shape[1] * k
    pm_u = cv2.resize(pm, (W, H), interpolation=cv2.INTER_LANCZOS4)
    a_u = cv2.resize(a[..., 0], (W, H), interpolation=cv2.INTER_LANCZOS4)
    a_u = np.clip(a_u, 0, 1)
    rgb = np.where(a_u[..., None] > 0.01, pm_u / np.maximum(a_u[..., None], 1e-3), 0)
    out = np.dstack([np.clip(rgb, 0, 255), a_u * 255]).astype(np.uint8)
    im = Image.fromarray(out, 'RGBA')
    rgb_im = im.convert('RGB').filter(ImageFilter.UnsharpMask(radius=1.6, percent=70, threshold=2))
    out = np.dstack([np.asarray(rgb_im), np.asarray(im)[..., 3]])
    return out


def main():
    man = json.load(open(os.path.join(CUT, 'cut-manifest.json'), encoding='utf-8'))
    reg, qc = {}, ['# ERA asset QC', '', 'Generated by tools/build-era-assets.py. Visual check: contact sheets in reports/evidence/shots/G06-02-04/era-assets-*.png', '',
                   '| key | source rect | size (game) | cleaned | notes |', '|---|---|---|---|---|']
    for it in man['items']:
        src = Image.open(os.path.join(CUT, it['file'])).convert('RGBA')
        rgba = np.asarray(src).copy()
        rgba, gauge = clean(it['name'], rgba)
        bg = it['opaque']
        out = upscale(rgba, 3 if bg else 2)
        gdir = os.path.join(OUT, it['group'])
        os.makedirs(gdir, exist_ok=True)
        fn = f"{it['name']}.webp"
        Image.fromarray(out, 'RGBA').save(os.path.join(gdir, fn), 'WEBP', lossless=not bg, quality=90, method=5)
        key = f"{it['group'][3:]}/{it['name']}"
        reg[key] = {'src': f"assets/era/{it['group']}/{fn}", 'w': int(out.shape[1]), 'h': int(out.shape[0])}
        if gauge:
            reg[key]['dial'] = gauge
        qc.append(f"| {key} | {it['sheet']} {it['rect']} | {out.shape[1]}x{out.shape[0]} | {'yes' if gauge or it['name'] in ('dyn-tube', 'ruler') else '-'} | {'opaque background' if bg else 'alpha'} |")
    with open(os.path.join(GAME, 'game', 'era-assets.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* generated by tools/build-era-assets.py — do not edit */\n')
        f.write('(function (R) { R.ERA_ASSETS = ' + json.dumps(reg, ensure_ascii=False, indent=0) + '; })(typeof window !== "undefined" ? window : globalThis);\n')
    with open(os.path.join(CUT, 'QC.md'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(qc) + '\n')
    tot = sum(os.path.getsize(os.path.join(dp, x)) for dp, _, fs in os.walk(OUT) for x in fs)
    print(len(reg), 'assets,', round(tot / 1024), 'KB')


if __name__ == '__main__':
    main()
