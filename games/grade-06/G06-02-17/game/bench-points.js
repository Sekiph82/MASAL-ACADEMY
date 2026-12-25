// L08–L11 tezgâhında nesnelerin ve onların düğmelerinin yeri. İlk üç sayı 3B nokta, son ikisi WebGL yoksa ekrandaki oran.
(() => {
  const P = {};
  for (let n = 1; n < 10; n++) P['mark' + n] = [-4 + n * .42, 1.82, 0, .06 + n * .095, .38];
  for (let i = 0; i < 3; i++) {
    P['parcel' + i] = [-3.3 + i * 1.4, .86, 1.02, .2 + i * .25, .72];
    P['cup' + i] = [-4 + i * 1.12, .76, 1.05, .16 + i * .2, .74];
    P['slot' + i] = [1.02, 2.92 - i * .8, -.2, .82, .2 + i * .18];
  }
  for (let i = 0; i < 4; i++) {
    P['bin' + i] = [-3.75 + i * 1.3, 1.86, -.95, .14 + i * .21, .28];
    P['rest' + i] = [1.55, 3.42 - i * .83, -.2, .74, .16 + i * .17];
  }
  for (let i = 0; i < 5; i++) P['sample' + i] = [-3.9 + i * .96, .72, 1.02, .12 + i * .18, .74];
  window.SINK_BENCH = P;
})();
