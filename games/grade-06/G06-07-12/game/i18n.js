// Yerel ayar yükleyici. MASAL öğrenci arayüzü yalnız Türkçedir.
(() => {
  const lang = 'tr';
  document.documentElement.lang = lang;
  window.GAI18n = fetch(new URL(`i18n/${lang}.json`, document.currentScript.src))
    .then((response) => {
      if (!response.ok) throw new Error(`Dil tablosu yüklenemedi: ${lang} HTTP ${response.status}`);
      return response.json();
    })
    .then((table) => {
      function t(key, vars = {}) {
        if (!Object.hasOwn(table, key)) throw new Error(`Eksik çeviri: ${key}`);
        return table[key].replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`));
      }
      t.has = (key) => Object.hasOwn(table, key);
      for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
      for (const el of document.querySelectorAll('[data-i18n-label]')) el.setAttribute('aria-label', t(el.dataset.i18nLabel));
      return t;
    });
})();
