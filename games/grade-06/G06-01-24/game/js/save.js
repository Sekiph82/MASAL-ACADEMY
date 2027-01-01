// Kahramanın görünüşü, mücevherler ve güçler. Tek oyuncu; ad burada tutulmaz. Kayıt, köprü üzerinden ana uygulamaya gider.
export const fresh = () => ({ look: { skin: '#e9b48c', hair: '#2b1a12', shirt: '#1f9e8f', hat: 'cap', long: false }, gems: 0, pw: {}, pets: {}, pet: null, seen: {}, prizes: 0, stat: { wild: 0, goals: 0, snails: 0, bosses: 0 }, set: { threat: 1, sfx: 1, music: 1, voice: 0 } });
let s = fresh(), sink = () => {};
export const cur = () => s;
export const loadWorld = (w) => { s = { ...fresh(), ...(w && typeof w === 'object' ? { gems: w.gems | 0, pw: { ...w.pw }, seen: { ...w.seen }, mute: !!w.mute, read: !!w.read } : {}) }; return s; };
export const worldSnapshot = () => ({ gems: s.gems, pw: s.pw || {}, seen: s.seen, mute: !!s.mute, read: !!s.read });
export const onSave = (fn) => { sink = fn; };
export const saveNow = () => sink();
