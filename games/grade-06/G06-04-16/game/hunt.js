// L6–L10 «atmaca avda»: sincap yürürken avcı yaklaşır, durup okurken bekler. Yakalarsa yalnız yer başa döner.
import { groundZ } from './forest/world.js';

export const isHunt = (n) => n >= 6 && n <= 10;
const REACH = 12; // avcının yetişmesi için gereken yürüme süresi (sn)

export function createHunt({ el, chime, caught }) {
  let p = 0, turn = 0, cry = 0, seen = null;
  const bar = el.querySelector('i'), text = el.querySelector('span');
  const clear = (E) => { p = 0; el.hidden = true; if (E.kit.get('hawk')) E.kit.remove('hawk'); };
  return {
    get near() { return p; },
    reset: (E) => clear(E),
    /** `on`: av sürüyor; `night`: gece avcısı baykuş; `label`: ekrandaki söz. */
    update(E, real, { on, night, label, key }) {
      if (key !== seen) { seen = key; p = 0; }
      if (!on) { if (!el.hidden || E.kit.get('hawk')) clear(E); return; }
      const c = E.player.c, f = E.player.f, moving = (E.player.speed > .15 || !E.player.grounded) && !E.player.den;
      p = Math.max(0, Math.min(1, p + (moving ? real / REACH : E.player.den ? -real / 4 : 0)));
      turn += real * (1 + p);
      // kuş bakılan yönün ilerisinde döner, yaklaştıkça alçalır: gökte olduğu hep görülür
      const fl = Math.hypot(f.x, f.y) || 1, far = 1.5 - .6 * p, r = .45 - .3 * p;
      const x = c.x + f.x / fl * far + Math.cos(turn) * r, y = c.y + f.y / fl * far + Math.sin(turn) * r, z = groundZ(x, y) + .46 - .22 * p + Math.sin(turn * 5) * .012;
      if (!E.kit.get('hawk')) E.kit.add('hawk', 'hawk', [x, y, z], 0, { gloss: .25, blob: false });
      E.kit.pose('hawk', [x, y, z], turn + Math.PI / 2, .42);
      el.hidden = false; el.classList.toggle('night', night); el.style.setProperty('--near', p.toFixed(2));
      bar.style.width = `${Math.round(p * 100)}%`; if (text.textContent !== label) text.textContent = label;
      cry -= real; if (p > .4 && moving && cry <= 0) { cry = 2.4 - p; chime(night ? [330, 262] : [1200, 880]); }
      if (p >= 1) { clear(E); caught(night); }
    },
  };
}
