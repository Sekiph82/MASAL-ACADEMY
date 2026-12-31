// Türkçe harfler oyunun kendi yazı tipiyle çizilsin.
// Google yazı tipleri iki dosyadır: "ı" ve “ ” ’ – … birinci (display) dosyada, ğ ş İ Ğ Ş ikinci (latin-ext) dosyadadır.
// Aralık yanlış yazılırsa ya da ikinci dosya hiç bağlanmazsa tarayıcı o harfi başka yazı tipinden alır ve harf garip durur.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const MAIN = 'U+0131, U+2000-206F', EXT = 'U+0100-0130, U+0132-02FF, U+1E00-1EFF';

/** Bir CSS metnini düzeltir. extExists(url): ikinci dosya o CSS'in yanında var mı? */
export function fixFontCss(css, extExists = () => true) {
  const faces = css.match(/@font-face\s*\{[^}]*\}/g) ?? [];
  const fam = (f) => f.match(/font-family:\s*["']?([^;"'}]+)/)?.[1].trim();
  const url = (f) => f.match(/url\(\s*["']?([^"')]+)/)?.[1] ?? '';
  for (const f of faces) {
    if (/(^|\/)display-latin-ext\.woff2$/.test(url(f))) {
      // Yalnız ikinci dosya bağlanmışsa (kalınlığı birinciden farklı olabilir) birinciyi de aynı kalınlıkla ekle.
      const main = url(f).replace('display-latin-ext.woff2', 'display.woff2');
      if (faces.some((o) => fam(o) === fam(f) && url(o) === main) || !extExists(main)) continue;
      const bare = f.replace(/unicode-range:[^;}]*;?/, '').replace(url(f), main);
      css = css.replace(f, `${f}\n${bare.replace(/\s*;?\s*\}$/, `; unicode-range: U+0000-00FF, ${MAIN}; }`)}`);
      continue;
    }
    if (!/(^|\/)display\.woff2$/.test(url(f))) continue;
    const range = f.match(/unicode-range:\s*([^;}]+)/)?.[1];
    if (range) {
      if (!/U\+0131\b/i.test(range)) css = css.replace(f, f.replace(range, `${range.trim()}, ${MAIN}`));
      continue;
    }
    const ext = url(f).replace('display.woff2', 'display-latin-ext.woff2');
    if (faces.some((o) => fam(o) === fam(f) && url(o) === ext) || !extExists(ext)) continue;
    css = css.replace(f, `${f}\n${f.replace(url(f), ext).replace(/\s*;?\s*\}$/, `; unicode-range: ${EXT}; }`)}`);
  }
  return css;
}

/** Klasördeki bütün CSS dosyalarını düzeltir; değişen dosyaların yollarını döner. */
export function fixFontsIn(dir, write = true) {
  const out = [];
  for (const e of readdirSync(dir, { recursive: true })) {
    const p = join(dir, String(e));
    if (!p.endsWith('.css') || p.includes('node_modules')) continue;
    const a = readFileSync(p, 'utf8'), b = fixFontCss(a, (u) => existsSync(join(dirname(p), u)));
    if (a !== b) { out.push(p); if (write) writeFileSync(p, b); }
  }
  return out;
}

/** Yalnız "latin" dosyası olan yazı tipleri: ğ ş İ Ğ Ş başka yazı tipinden gelir; latin-ext dosyası eklenmeli. */
export function missingExt(names) {
  const has = new Set(names);
  return names.filter((n) => /-latin(?!-ext)[-.].*\.woff2$/.test(n) && !has.has(n.replace('-latin-', '-latin-ext-')));
}
export const missingExtIn = (dir) => missingExt(readdirSync(dir, { recursive: true }).map((e) => String(e).replaceAll('\\', '/')).filter((e) => e.endsWith('.woff2') && !e.includes('node_modules')));

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) for (const d of process.argv.slice(2)) { console.log(d, fixFontsIn(d)); const m = missingExtIn(d); if (m.length) { console.error(`Türkçe harf dosyası eksik: ${m.join(", ")}`); process.exitCode = 1; } }
