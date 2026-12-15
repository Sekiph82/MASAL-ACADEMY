"""Slice the three approved ERA Academy sheets into individual transparent assets.

Usage: python tools/slice-era.py [--preview]
Inputs : art/source/era/sheet-01-10.png, sheet-11-20.png, sheet-21-31.png
Outputs: art/cut/<group>/<name>.png (RGBA, trimmed) and art/cut/cut-manifest.json

Method (deterministic, no AI service):
 1. Group frames are found as large hollow purple components (fill ratio < 0.09).
 2. Inside a frame, foreground = pixels far from white, minus the frame/title pill.
 3. Items are connected components after a small dilation (keeps limbs, ropes, sparks
    attached), with per-group expected counts; touching neighbours are split on the
    widest empty column.
 4. Alpha: flood fill from the crop border through near-white pixels only, so white
    robot bodies and lab coats enclosed by an outline stay opaque. Edge pixels are
    un-premultiplied against white (defringe) so no white halo remains.
"""
import json, sys, os
import numpy as np
import scipy.ndimage as nd
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.dirname(HERE)
SRC = os.path.join(GAME, 'art', 'source', 'era')
OUT = os.path.join(GAME, 'art', 'cut')

POSES = ['idle', 'walk', 'run', 'push', 'pull', 'lift', 'cheer', 'brake']
STUDENT = ['thumb', 'clipboard', 'point', 'think', 'flask', 'tablet', 'happy', 'clap']
STUDENT_B = ['thumb', 'clipboard', 'point', 'think', 'flask', 'tablet', 'happy', 'fist']

GROUPS = {
    'sheet-01-10.png': [
        ('01-arena', ['bg-arena']), ('02-lab', ['bg-lab']), ('03-depot', ['bg-depot']),
        ('04-robot-blue', POSES), ('05-robot-green', POSES), ('06-robot-orange', POSES),
        ('07-robot-pink', POSES), ('08-robot-yellow', POSES),
        ('09-student-girl', STUDENT), ('10-student-boy', STUDENT_B),
    ],
    'sheet-11-20.png': [
        ('11-crates', ['crate-wood', 'crate-cart', 'crate-hazard', 'toolbox', 'boxes-pallet']),
        ('12-vehicles', ['car-blue', 'car-race', 'kart', 'cart-shop', 'bicycle']),
        ('13-daily', ['door', 'drawer', 'ball', 'elevator', 'locker']),
        ('14-elastic', ['sponge', 'clay', 'spring', 'spring-press', 'spring-stretch', 'spring-slinky']),
        ('15-dynamometers', ['dyn-tube', 'dyn-digital', 'dyn-dial', 'dyn-stand-short', 'dyn-stand-long']),
        ('16-measure', ['ruler', 'thermometer', 'balance', 'stopwatch', 'compass', 'gauge']),
        ('17-lifting', ['crane', 'pulley', 'pulley-double', 'hook', 'scissor-lift']),
        ('18-ropes', ['rope-coil', 'rope-straight', 'rope-tug', 'rope-wave', 'rope-knot']),
        ('19-weights', ['weight-1', 'weight-2', 'weight-3', 'weight-4', 'weight-5']),
        ('20-track', ['surface-asphalt', 'surface-metal', 'surface-plate', 'surface-ice', 'surface-wood', 'surface-rollers']),
    ],
    'sheet-21-31.png': [
        ('21-arena-props', ['flag-finish', 'cone', 'barrier', 'target', 'finish-mat']),
        ('22-arrows', ['arrow-right', 'arrow-left', 'arrow-up', 'arrow-down', 'arrow-both-h', 'arrow-both-v']),
        ('23-effects', ['fx-speed', 'fx-dust', 'fx-impact', 'fx-ring', 'fx-swoosh']),
        ('24-top-menu', ['pill', 'badge-star', 'badge-heart', 'badge-coin', 'badge-gem', 'btn-settings', 'btn-pause']),
        ('25-qa-panels', ['panel-question', 'opt-a', 'opt-b', 'opt-c', 'opt-d', 'ans-right', 'ans-wrong', 'ans-empty']),
        ('26-control', ['meter', 'slider-h', 'slider-v', 'joystick']),
        ('27-buttons', ['btn-play', 'btn-stop', 'btn-pause', 'btn-reset', 'btn-ok', 'btn-wrong', 'btn-next']),
        ('28-data', ['panel-graph', 'panel-bars', 'panel-table', 'panel-pie']),
        ('29-research', ['card-notes', 'card-hypothesis', 'card-method', 'card-observe', 'card-flow']),
        ('30-rewards', ['star', 'stars-3', 'trophy', 'medal', 'rosette']),
        ('31-brand', ['logo-era', 'logo-kuvvet', 'cap', 'laurel-l', 'laurel-r', 'ribbon-purple', 'ribbon-gold', 'plate', 'gear']),
    ],
}


def frames(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    fr = (b > 180) & (b - g > 70) & (b - r > 20)
    lab, _ = nd.label(fr)
    out = []
    for i, s in enumerate(nd.find_objects(lab)):
        h = s[0].stop - s[0].start
        w = s[1].stop - s[1].start
        if w > 200 and h > 100:
            fill = (lab[s] == i + 1).sum() / (w * h)
            if fill < 0.09:
                out.append((s[1].start, s[0].start, w, h, lab == i + 1))
    out.sort(key=lambda t: (t[1] // 40, t[0]))
    return out


def whiteness(a):
    # distance from paper white; sheet paper is ~ (250..255)
    return 255 - a.min(axis=2)


def split_wide(boxes, mask, want):
    """Split merged components on the widest empty column until count == want."""
    boxes = list(boxes)
    guard = 0
    while want and len(boxes) < want and guard < 20:
        guard += 1
        boxes.sort(key=lambda b: -(b[2] - b[0]))
        x0, y0, x1, y1 = boxes[0]
        col = mask[y0:y1, x0:x1].sum(axis=0)
        mid = col[int(len(col) * .2):int(len(col) * .8)]
        if not len(mid):
            break
        cut = int(np.argmin(mid)) + int(len(col) * .2) + x0
        boxes = boxes[1:] + [(x0, y0, cut, y1), (cut, y0, x1, y1)]
    return boxes


def tighten(mask, b):
    x0, y0, x1, y1 = b
    sub = mask[y0:y1, x0:x1]
    ys, xs = np.nonzero(sub)
    if not len(xs):
        return b
    return (x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1)


def alpha_cut(rgb, opaque=False, protect=None):
    if opaque:
        return np.dstack([rgb, np.full(rgb.shape[:2], 255, np.uint8)])
    w = whiteness(rgb.astype(int))
    sat = rgb.max(axis=2).astype(int) - rgb.min(axis=2)
    near = (w < 34) & (sat < 26)
    lab, _ = nd.label(near)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    if protect is not None:  # enclosed white (bodies, coats, panel faces) stays opaque
        bg &= ~protect
    alpha = np.where(bg, 0, 255).astype(float)
    # soft edge: foreground pixels touching background get alpha from their whiteness
    edge = nd.binary_dilation(bg, iterations=2) & ~bg
    soft = np.clip(w / 60.0, 0, 1) * 255
    alpha[edge] = np.maximum(soft[edge], 0)
    # background pixels that still carry colour (shadows/anti-aliasing) keep weak alpha
    halo = bg & (w > 10) & nd.binary_dilation(~bg, iterations=1)
    alpha[halo] = np.clip(w[halo] / 60.0, 0, 1) * 160
    a = alpha / 255.0
    out = rgb.astype(float)
    m = a > 0.02
    # un-premultiply against white: c = (c - (1-a)*255) / a
    for c in range(3):
        ch = out[..., c]
        ch[m] = np.clip((ch[m] - (1 - a[m]) * 255) / a[m], 0, 255)
    out[~m] = 0
    return np.dstack([out.astype(np.uint8), alpha.astype(np.uint8)])


def pill_zone(fmask, sub):
    """Frame top line + title pill: rows above the line, and the pill's box (dilated)."""
    h, w = fmask.shape
    cnt = fmask[:60].sum(axis=1)
    line = int(np.argmax(cnt > 0.4 * w))
    z = np.zeros_like(fmask)
    z[:line + 4] = True
    s_ = sub[:60].astype(int)
    pill = (s_[..., 0] < 140) & (s_[..., 1] < 80) & (s_[..., 2] > 140)
    pill &= ~nd.binary_dilation(fmask[:60], iterations=2)
    pl, pn = nd.label(pill)
    if pn:
        big = 1 + int(np.argmax(nd.sum(pill, pl, range(1, pn + 1))))
        pill = pl == big
    ys, xs = np.nonzero(pill)
    if len(xs):
        z[:ys.max() + 10, max(0, xs.min() - 18):xs.max() + 19] = True
    return z


def cuts(occ, n, minrun=2):
    """Pick n-1 cut positions at the widest empty runs of a 1D occupancy profile."""
    L = len(occ)
    nz = np.nonzero(occ > 0)[0]
    if not len(nz):
        return []
    a, b = nz.min(), nz.max() + 1
    runs, s0 = [], None
    for i in range(a, b):
        if occ[i] == 0 and s0 is None:
            s0 = i
        if occ[i] > 0 and s0 is not None:
            if i - s0 >= minrun:
                runs.append((i - s0, s0, i))
            s0 = None
    runs.sort(reverse=True)
    pick = sorted(runs[:n - 1], key=lambda r: r[1])
    if len(pick) < n - 1:  # fall back to equal division
        step = (b - a) / n
        return [int(a + step * k) for k in range(1, n)]
    return [(r[1] + r[2]) // 2 for r in pick]


def spans(occ, n):
    c = cuts(occ, n)
    nz = np.nonzero(occ > 0)[0]
    edges = [int(nz.min())] + c + [int(nz.max()) + 1]
    return list(zip(edges[:-1], edges[1:]))


LAYOUT = {  # rows x cols per group (default 1 x len(names))
    '04-robot-blue': (2, 4), '05-robot-green': (2, 4), '06-robot-orange': (2, 4),
    '07-robot-pink': (2, 4), '08-robot-yellow': (2, 4), '09-student-girl': (2, 4), '10-student-boy': (2, 4),
}
CLOSE = {  # closing radius used to find enclosed white (outline gaps differ per art style)
    '09-student-girl': 4, '10-student-boy': 4, '13-daily': 4,
}
HOLE_CLEAR = {  # items with see-through openings drawn on paper white
    'crane', 'pulley-double', 'barrier', 'dyn-stand-short', 'dyn-stand-long', 'fx-swoosh', 'scissor-lift',
    'balance', 'cart-shop', 'bicycle', 'rope-knot', 'rope-coil', 'target', 'spring-slinky', 'fx-ring', 'laurel-l', 'laurel-r',
    'hook', 'pulley', 'trophy', 'medal', 'stars-3',
}
FGT = {  # foreground threshold (distance from paper white); lower = keeps faint light outlines
    '09-student-girl': 10, '10-student-boy': 10, '13-daily': 10,
}
COLUMNS = {  # column-major groups: list of item counts per column
    '25-qa-panels': [1, 4, 3],
}


def cluster(ccs, n, axis):
    """Group connected components into n items along an axis (0=y, 1=x).
    ccs: list of dicts {lo:(y0,x0), hi:(y1,x1), size, id}. Big components define blocks
    (overlapping extents merge); blocks merge across the smallest gaps until n remain;
    small components join the nearest block."""
    if not ccs:
        return []
    big_t = max(250, 0.04 * max(c['size'] for c in ccs))
    big = [c for c in ccs if c['size'] >= big_t]
    small = [c for c in ccs if c['size'] < big_t]
    big.sort(key=lambda c: c['lo'][axis])
    blocks = []
    for c in big:
        if blocks and c['lo'][axis] < blocks[-1]['hi'] - 2:
            blocks[-1]['m'].append(c)
            blocks[-1]['hi'] = max(blocks[-1]['hi'], c['hi'][axis])
        else:
            blocks.append({'lo': c['lo'][axis], 'hi': c['hi'][axis], 'm': [c]})
    while len(blocks) > n:
        gaps = [blocks[i + 1]['lo'] - blocks[i]['hi'] for i in range(len(blocks) - 1)]
        i = int(np.argmin(gaps))
        b = blocks.pop(i + 1)
        blocks[i]['m'] += b['m']
        blocks[i]['hi'] = max(blocks[i]['hi'], b['hi'])
    for c in small:
        mid = (c['lo'][axis] + c['hi'][axis]) / 2
        j = min(range(len(blocks)), key=lambda k: 0 if blocks[k]['lo'] <= mid <= blocks[k]['hi']
                else min(abs(mid - blocks[k]['lo']), abs(mid - blocks[k]['hi'])))
        blocks[j]['m'].append(c)
    return [b['m'] for b in blocks]


def group_items(name, a, fmask, box, names):
    """Returns list of (bbox, ownmask) in sheet coordinates."""
    x, y, w, h = box
    inset = 7
    sub = a[y:y + h, x:x + w]
    fm = nd.binary_dilation(fmask[y:y + h, x:x + w], iterations=3) | pill_zone(fmask[y:y + h, x:x + w], sub)
    fg = (whiteness(sub.astype(int)) > FGT.get(name, 16)) & ~fm
    fg[-inset:] = False
    fg[:, :inset] = fg[:, -inset:] = False
    fg = nd.binary_opening(fg, iterations=1)
    lab, n = nd.label(fg)
    sizes = nd.sum(fg, lab, range(1, n + 1))
    ccs = []
    for i, sl in enumerate(nd.find_objects(lab)):
        if sizes[i] < 25:
            continue
        if sl[0].stop < 70 and sizes[i] < 400:  # leftovers of the title band
            continue
        if sl[0].start < 40 and sizes[i] < 3000:
            pur = sub[sl][lab[sl] == i + 1].astype(int)
            if ((pur[:, 2] - pur[:, 1] > 60) & (pur[:, 0] < 200)).mean() > 0.5:
                continue
        ccs.append({'lo': (sl[0].start, sl[1].start), 'hi': (sl[0].stop, sl[1].stop),
                    'size': int(sizes[i]), 'id': i + 1})
    items = []
    if name in COLUMNS:
        for col, k in zip(cluster(ccs, len(COLUMNS[name]), 1), COLUMNS[name]):
            got = cluster(col, k, 0)
            if len(got) < k:  # touching stacked bars: split the tallest one by row profile
                got.sort(key=lambda m: -max(c['hi'][0] for c in m) + min(c['lo'][0] for c in m))
                m = got.pop(0)
                ids = [c['id'] for c in m]
                own = np.isin(lab, ids)
                need = k - len(got)
                for (r0, r1) in spans(own.sum(axis=1), need):
                    part = own.copy(); part[:r0] = False; part[r1:] = False
                    got.append([{'mask': part}])
                got.sort(key=lambda mm: (np.nonzero(mm[0]['mask'])[0].min() if 'mask' in mm[0]
                                         else min(c['lo'][0] for c in mm)))
            items += got
    elif name == '31-brand':
        items = cluster(ccs, 9, 1)
    else:
        rows, cols = LAYOUT.get(name, (1, len(names)))
        for row in cluster(ccs, rows, 0):
            items += cluster(row, cols, 1)
    out = []
    for members in items:
        own = members[0]['mask'] if 'mask' in members[0] else np.isin(lab, [c['id'] for c in members])
        ys, xs = np.nonzero(own)
        b = (x + xs.min(), y + ys.min(), x + xs.max() + 1, y + ys.max() + 1)
        full = np.zeros(a.shape[:2], bool)
        full[y:y + h, x:x + w] = own
        out.append((b, full))
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    manifest = []
    report = []
    for sheet, groups in GROUPS.items():
        img = Image.open(os.path.join(SRC, sheet)).convert('RGB')
        a = np.asarray(img)
        fr = frames(a.astype(int))
        if len(fr) != len(groups):
            raise SystemExit(f'{sheet}: {len(fr)} frames, expected {len(groups)}')
        for (gname, names), (x, y, w, h, fmask) in zip(groups, fr):
            want = len(names) if names else 0
            if gname in ('01-arena', '02-lab', '03-depot'):
                fg = whiteness(a[y:y + h, x:x + w].astype(int)) > 60
                fg &= ~nd.binary_dilation(fmask[y:y + h, x:x + w], iterations=3)
                fg[:40] = False
                b = tighten(fg, (0, 0, w, h))
                items = [((x + b[0], y + b[1], x + b[2], y + b[3]), None)]
            else:
                items = group_items(gname, a, fmask, (x, y, w, h), names)
            gdir = os.path.join(OUT, gname)
            os.makedirs(gdir, exist_ok=True)
            report.append((gname, len(items), want))
            for k, ((x0, y0, x1, y1), own) in enumerate(items):
                pad = 3
                X0, Y0 = max(0, x0 - pad), max(0, y0 - pad)
                X1, Y1 = min(a.shape[1], x1 + pad), min(a.shape[0], y1 + pad)
                crop = a[Y0:Y1, X0:X1]
                bgimg = gname in ('01-arena', '02-lab', '03-depot')
                if bgimg:  # backgrounds: inset past the rounded corners, opaque
                    c = 10
                    crop = a[y0 + c:y1 - c, x0 + c:x1 - c]
                nm = names[k] if names and k < len(names) else f'item-{k + 1:02d}'
                prot = None
                if own is not None:
                    o = own[Y0:Y1, X0:X1]
                    o = np.pad(o, 4)
                    if 'student' in gname:  # busts are cut flat at the bottom: close that edge
                        cols = np.nonzero(o[-12:].any(axis=0))[0]
                        if len(cols):
                            o[-5:, cols.min():cols.max() + 1] = True
                    it_ = CLOSE.get(gname, 3)
                    o = np.pad(o, it_)
                    o = nd.binary_closing(o, iterations=it_)[it_:-it_, it_:-it_]
                    prot = nd.binary_fill_holes(o)[4:-4, 4:-4]
                    if nm in HOLE_CLEAR:
                        # enclosed holes that are flat paper white (e.g. under a crane beam) are background
                        holes = prot & ~nd.binary_dilation(own[Y0:Y1, X0:X1], iterations=1)
                        hl, hn = nd.label(holes)
                        wcrop = whiteness(crop.astype(int))
                        for hi in range(1, hn + 1):
                            hm = hl == hi
                            if hm.sum() > 60 and np.median(wcrop[hm]) < 5:
                                prot &= ~nd.binary_dilation(hm, iterations=1)
                rgba = alpha_cut(crop, opaque=bgimg, protect=prot)
                if own is not None:  # keep only this item's pixels (+2px for anti-aliasing)
                    keep = nd.binary_dilation(own[Y0:Y1, X0:X1], iterations=2) | prot
                    rgba[~keep] = 0
                fn = f'{nm}.png'
                Image.fromarray(rgba, 'RGBA').save(os.path.join(gdir, fn), optimize=True)
                manifest.append({'group': gname, 'name': nm, 'file': f'{gname}/{fn}',
                                 'sheet': sheet, 'rect': [int(X0), int(Y0), int(X1 - X0), int(Y1 - Y0)],
                                 'size': [int(rgba.shape[1]), int(rgba.shape[0])], 'opaque': bgimg})
    with open(os.path.join(OUT, 'cut-manifest.json'), 'w', encoding='utf-8') as f:
        json.dump({'source': 'owner-approved ERA Academy sheets (2026-12-15)', 'tool': 'tools/slice-era.py',
                   'items': manifest}, f, ensure_ascii=False, indent=1)
    for g, n, wnt in report:
        flag = '' if (not wnt or n == wnt) else '  <-- MISMATCH'
        print(f'{g:18s} {n:2d} / {wnt or "?"}{flag}')
    print('total', len(manifest))


if __name__ == '__main__':
    main()
