// Yalnız görünüm: harita durakları ve canlanan nesnelerin resim üstündeki yerleri (yüzde).
window.IDIOM_VIEW = {
  places: [
    { at: [24, 72], stand: [41, 84] }, { at: [27, 44], stand: [38, 60] }, { at: [50, 45], stand: [65, 60] }, { at: [73, 40], stand: [65, 47] }, { at: [84, 20], stand: [89, 45] },
  ],
  // path: üç dokunuşun yeri; son nokta gerçek ile hayal arasındaki göz bebeğinin merkezidir.
  live: {
    pabuc: { img: 'pabuc', rain: 'pabuc', path: [[13, 32], [28, 30], [38, 17]] },
    damla: { img: 'damla', rain: 'damla', stay: true, path: [[31, 34], [81, 20], [69, 34]] },
    eller: { img: 'eller', rain: 'eller', stay: true, path: [[21, 55], [48, 55], [73, 55]] },
    kelebek: { img: 'kelebek', rain: 'kelebek', path: [[32, 22], [80, 20], [62, 33]] },
    goz: { img: 'goz', rain: 'goz', stay: true, path: [[54, 22], [66, 21], [78, 23]] },
    kil: { rain: 'pirilti', path: [[60, 36], [42, 24], [54, 24]] },
  },
  props: {
    'ipe un sermek': { img: 'un', anim: 'flour' }, 'çığır açmak': { img: 'kapi', anim: 'door' }, 'iz bırakmak': { img: 'iz', anim: 'steps' },
    'yerinde saymak': { img: 'heykel', anim: 'march' }, 'kulak asmamak': { img: 'kulak', anim: 'swing' }, 'havadan sudan konuşmak': { img: 'bulut', anim: 'chat' },
  },
};
