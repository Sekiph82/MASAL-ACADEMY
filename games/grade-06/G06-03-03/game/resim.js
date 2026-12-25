// Sahne salonunun küçük resimleri (özgün, elde çizilmiş SVG). durum: 0 = açık/yanık/dolu/aydınlık/uzun/büyük/gergin, 1 = karşıtı.
(() => {
  'use strict';
  const frame = '<path d="M14 58V8h36v50" fill="#3b2414" stroke="#8b5a2a" stroke-width="4"/>';
  const ART = {
    kapi: (s) => (s ? `${frame}<rect x="17" y="10" width="30" height="48" fill="#b8763c"/><path d="M22 16h20v14H22zM22 36h20v16H22z" fill="none" stroke="#7d4c22" stroke-width="2"/><circle cx="41" cy="34" r="3" fill="#ffe08a"/>`
      : `${frame}<rect x="17" y="10" width="30" height="48" fill="#ffe9a8"/><path d="M17 10l14 7v48l-14-7z" fill="#b8763c" stroke="#7d4c22" stroke-width="2"/><circle cx="27" cy="38" r="2.5" fill="#ffe08a"/>`),
    lamba: (s) => `${s ? '' : '<circle cx="32" cy="24" r="23" fill="#ffd54a" opacity=".35"/><path d="M32 2v6M9 24H3M61 24h-6M15 7l5 5M49 7l-5 5" stroke="#f2a900" stroke-width="3"/>'}<path d="M32 10a15 15 0 0 1 9 27v7H23v-7a15 15 0 0 1 9-27z" fill="${s ? '#8d94a8' : '#ffd54a'}" stroke="#5a4320" stroke-width="2.5"/><path d="M24 48h16M26 54h12" stroke="#5a4320" stroke-width="4"/>`,
    bardak: (s) => `${s ? '' : '<path d="M19 16h26l-4 38H23z" fill="#3d9be0"/>'}<path d="M15 8h34l-5 50H20z" fill="none" stroke="#2c4a66" stroke-width="3.5"/><path d="M22 14l2 34" stroke="#fff" stroke-width="3" opacity=".8"/>`,
    gok: (s) => (s ? '<rect x="4" y="8" width="56" height="48" rx="8" fill="#14203f"/><path d="M40 16a13 13 0 1 0 10 20 11 11 0 0 1-10-20z" fill="#f4eeb8"/><g fill="#fff"><circle cx="14" cy="18" r="1.8"/><circle cx="24" cy="34" r="1.5"/><circle cx="17" cy="46" r="1.8"/><circle cx="46" cy="48" r="1.5"/></g>'
      : '<rect x="4" y="8" width="56" height="48" rx="8" fill="#8fd0ff"/><circle cx="42" cy="24" r="10" fill="#ffcf2e"/><path d="M42 9v-1M42 40v1M27 24h-1M57 24h1" stroke="#ffcf2e" stroke-width="3" stroke-linecap="round"/><path d="M10 46a7 7 0 0 1 9-7 9 9 0 0 1 16 2 6 6 0 0 1 1 11H13a5 5 0 0 1-3-6z" fill="#fff"/>'),
    agac: (s) => { const top = s ? 34 : 6; return `<path d="M4 58h56" stroke="#5c7a2c" stroke-width="4"/><rect x="28" y="${top + 16}" width="8" height="${42 - top}" fill="#7d4c22"/><circle cx="32" cy="${top + 12}" r="12" fill="#4f9a3c"/><circle cx="23" cy="${top + 17}" r="8" fill="#5cae46"/><circle cx="41" cy="${top + 17}" r="8" fill="#5cae46"/>`; },
    kutu: (s) => { const a = s ? 20 : 46, x = 32 - a / 2, y = 56 - a; return `<path d="M4 58h56" stroke="#8b5a2a" stroke-width="3"/><rect x="${x}" y="${y}" width="${a}" height="${a}" rx="3" fill="#d9a65c" stroke="#7d4c22" stroke-width="2.5"/><path d="M32 ${y}v${a}M${x} ${y + a / 3}h${a}" stroke="#c0392b" stroke-width="${s ? 3 : 5}"/>`; },
    ip: (s) => `<path d="M7 14v44M57 14v44" stroke="#7d4c22" stroke-width="6" stroke-linecap="round"/><path d="${s ? 'M7 22C18 60 46 60 57 22' : 'M7 24H57'}" fill="none" stroke="#c98f4a" stroke-width="4.5" stroke-linecap="round"/>`,
    pencere: (s) => (s ? '<rect x="8" y="8" width="48" height="48" fill="#bfe4ff" stroke="#8b5a2a" stroke-width="5"/><path d="M32 8v48M8 32h48" stroke="#8b5a2a" stroke-width="4"/>'
      : '<rect x="16" y="8" width="32" height="48" fill="#bfe4ff" stroke="#8b5a2a" stroke-width="4"/><path d="M16 8L4 16v40l12-8zM48 8l12 8v40l-12-8z" fill="#e9f6ff" stroke="#8b5a2a" stroke-width="3"/>'),
  };
  window.KE_RESIM = (obj, state) => `<svg viewBox="0 0 64 64" aria-hidden="true">${ART[obj](state)}</svg>`;
})();
