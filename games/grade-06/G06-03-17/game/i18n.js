// Yalnız Türkçe metin tablosu.
(() => {
  window.GAI18n = fetch(new URL('i18n/tr.json', document.currentScript.src)).then((r) => r.json()).then((table) => {
    const t = (key, vars = {}) => {
      if (!Object.hasOwn(table, key)) throw new Error(`Eksik metin: ${key}`);
      return table[key].replace(/\{(\w+)\}/g, (_, n) => String(vars[n] ?? ''));
    };
    for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
    return t;
  });
})();
