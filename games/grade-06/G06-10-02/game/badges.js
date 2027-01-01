// Where the number badges stand: never on each other, never under a word card or the help buttons, always on screen.
// Pure and bounded: each badge tries a fixed list of places around where it wants to be; nothing is ever restarted.
export const BADGE = { w: 38, h: 30, gapX: 40, gapY: 32 };
const STEPS_Y = [0, -34, 34, -68, 68, -102, 102, -136, 136, -170, 170, -204, 204];
const STEPS_X = [0, -44, 44, -88, 88, -132, 132];
// nearest places first
const AROUND = STEPS_Y.flatMap((dy) => STEPS_X.map((dx) => [dx, dy])).sort((a, b) => Math.abs(a[0]) + Math.abs(a[1]) - Math.abs(b[0]) - Math.abs(b[1]));

// tags: [{ x (centre), y (top) }], moved in place. cards: [{ x, y (centres), w, h }].
export function layoutBadges(tags, cards, width, height) {
  const inX = (x) => Math.min(width - 22, Math.max(22, x)), inY = (y) => Math.min(height - 32, Math.max(2, y));
  const onCard = (x, y) => cards.find((c) => Math.abs(c.x - x) < c.w / 2 + 20 && y + BADGE.h > c.y - c.h / 2 && y < c.y + c.h / 2);
  const underTools = (x, y) => x > width - 340 && y < 76;
  const placed = [];
  const meets = (x, y) => placed.some((p) => Math.abs(p.x - x) < BADGE.gapX && Math.abs(p.y - y) < BADGE.gapY);
  const anywhere = (x, y, fits) => {
    let best = null, far = Infinity;
    for (let u = 22; u <= width - 22; u += 10) for (let v = 2; v <= height - 32; v += 8) {
      const d = Math.abs(u - x) + Math.abs(v - y);
      if (d < far && fits([u, v])) { best = [u, v]; far = d; }
    }
    return best;
  };
  // the lower badge keeps its place, the higher one steps further up
  for (const tag of [...tags].sort((a, b) => b.y - a.y)) {
    let x = inX(tag.x), y = inY(tag.y);
    const card = onCard(x, y);
    if (card) y = inY(card.y - card.h / 2 - 33);
    if (underTools(x, y)) y = 78;
    const open = ([u, v]) => u === inX(u) && v === inY(v) && !meets(u, v);
    const clear = (p) => open(p) && !onCard(...p) && !underTools(...p);
    // On a very low screen: the nearest open place of the whole picture, and at worst one over a card.
    const free = AROUND.map(([dx, dy]) => [x + dx, y + dy]).find(clear) || anywhere(x, y, clear) || anywhere(x, y, open);
    if (free) [x, y] = free;
    Object.assign(tag, { x, y });
    placed.push(tag);
  }
  return tags;
}
