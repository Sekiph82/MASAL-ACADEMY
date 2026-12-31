import { describe, expect, it } from 'vitest';
// @ts-expect-error düz JS betiği
import { fixFontCss, missingExt } from '../../scripts/turkish-fonts.mjs';

const main = (range = '') => `@font-face { font-family: 'X'; src: url(a/display.woff2) format('woff2'); font-weight: 600;${range && ` unicode-range: ${range};`} }`;
const ext = (range = 'U+0100-024F') => `@font-face { font-family: 'X'; src: url(a/display-latin-ext.woff2) format('woff2'); font-weight: 600 800; unicode-range: ${range}; }`;

describe('Türkçe harfler oyunun kendi yazı tipinden gelir', () => {
  it('"ı" ve tırnaklar birinci dosyaya yönlenir', () => {
    expect(fixFontCss(`${main('U+0000-00FF')}\n${ext()}`)).toContain('U+0000-00FF, U+0131, U+2000-206F;');
  });
  it('ikinci dosya bağlanmamışsa eklenir (ğ ş İ)', () => {
    const out = fixFontCss(main());
    expect(out.match(/@font-face/g)).toHaveLength(2);
    expect(out).toContain('display-latin-ext.woff2');
  });
  it('yalnız ikinci dosya varsa birincisi aynı kalınlıkla eklenir', () => {
    const out = fixFontCss(ext());
    expect(out).toContain('url(a/display.woff2)');
    expect(out.match(/font-weight: 600 800/g)).toHaveLength(2);
  });
  it('dosya yoksa dokunmaz, ikinci kez çalışınca değişmez', () => {
    expect(fixFontCss(main(), () => false)).toBe(main());
    for (const css of [main(), ext(), `${main('U+0000-00FF')}\n${ext()}`]) expect(fixFontCss(fixFontCss(css))).toBe(fixFontCss(css));
  });
  it('yalnız latin dosyası olan yazı tipini bildirir', () => {
    expect(missingExt(['f/quicksand-latin-500.woff2', 'f/a-latin-400.woff2', 'f/a-latin-ext-400.woff2', 'f/display-latin-ext.woff2'])).toEqual(['f/quicksand-latin-500.woff2']);
  });
});
