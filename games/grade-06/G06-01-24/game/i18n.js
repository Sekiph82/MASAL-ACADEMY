// Yerel ayar yükleyici. MASAL öğrenci arayüzü yalnız Türkçedir.
(() => {
  document.documentElement.lang = 'tr';
  window.GAI18n = fetch(new URL('i18n/tr.json', document.currentScript.src))
    .then((r) => { if (!r.ok) throw new Error(`Dil tablosu yüklenemedi: HTTP ${r.status}`); return r.json(); })
    .then((table) => (key, vars = {}) => {
      if (!Object.hasOwn(table, key)) throw new Error(`Eksik çeviri: ${key}`);
      return table[key].replace(/\{(\w+)\}/g, (_, name) => String(vars[name]));
    });
})();
