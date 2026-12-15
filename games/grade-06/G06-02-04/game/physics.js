// Kuvvet Arenası — deney fiziği (KA-M3). Saf fonksiyonlar: görünüm, veri paneli, grafik ve testler aynı
// örnekleri kullanır; ekranda görünen hız/konum/grafik değerleri böylece birbiriyle tutarlıdır.
// Model (6. sınıf nitel düzeyi; sayılar ölçüm göstergesi): hız değişimi net kuvvetle aynı yönde.
//  - Net kuvvet 0 → hız değişmez (duran durur; hareketli aynı süratle sürer, "kendiliğinden durmaz").
//  - Harekete zıt net kuvvet → yavaşlar; aşama içinde hız sıfırı geçmez (anında ters dönme yok).
//  - 'stop' aşaması (fren/sürtünme): cisim durana kadar yavaşlar, durduktan sonra durur (geri gitmez).
(function (root) {
  const K = 0.15; // m/s artış / (N · s): 8 N, 2 s → 2,4 m/s
  const V0 = 1.5; // hareketli başlayan cisimlerin başlangıç sürati (m/s)
  const STAGE_S = 2.0; // her aşamanın süresi (s)
  const DT = 1 / 60;
  const sgn = (x) => (x > 0 ? 1 : x < 0 ? -1 : 0);
  const PUSHING = new Set(['startR', 'startL', 'faster', 'slower']);

  /** Aşama → o aşamadaki net kuvvet (işaretli, N). mag: kuvvet büyüklüğü (en az 2 N). */
  function stageNet(stage, v, mag) {
    switch (stage) {
      case 'startR': return mag;
      case 'startL': return -mag;
      case 'faster': return sgn(v || 1) * mag;
      case 'slower': return -sgn(v || 1) * mag;
      case 'stop': return v === 0 ? 0 : -sgn(v) * mag;
      default: return 0; // still, steady
    }
  }

  /**
   * Deneyi zaman adımlı integre eder.
   * @param {{v0dir?:number, stages?:string[], net?:number}} p v0dir: −1/0/+1; stages: kurallardaki sonuç kodları; net: N (işaretli)
   * @returns {{samples:{t:number,v:number,x:number,F:number,stage:string}[], dur:number, vEnd:number, xEnd:number, events:string[]}}
   */
  function simulate({ v0dir = 0, stages = ['still'], net = 0 } = {}) {
    const mag = Math.max(2, Math.abs(net));
    let v = v0dir * V0, x = 0, t = 0;
    const samples = [{ t: 0, v, x, F: 0, stage: stages[0] }];
    const events = [];
    stages.forEach((stage, si) => {
      const end = (si + 1) * STAGE_S;
      const vStart = v;
      // Tek aşamalı deneyde gerçek net kuvvet; çok aşamalıda aşamanın kuvvet yönü.
      const F0 = stages.length === 1 && net && PUSHING.has(stage) ? net : stageNet(stage, v, mag);
      // Yavaşlama aşamada sıfırı geçmesin; fren aşamanın ~%80'inde dursun (ivme bu aşama için ölçeklenir).
      let k = K;
      if (stage === 'slower' && vStart && F0) k = Math.min(K, (0.7 * Math.abs(vStart)) / (Math.abs(F0) * STAGE_S));
      if (stage === 'stop' && vStart && F0) k = (Math.abs(vStart) / 0.8) / (Math.abs(F0) * STAGE_S);
      while (t < end - 1e-9) {
        const F = stage === 'stop' && v === 0 ? 0 : F0;
        let nv = v + k * F * DT;
        if ((stage === 'stop' || stage === 'slower') && v !== 0 && sgn(nv) !== sgn(v)) { nv = 0; if (stage === 'stop') events.push('stopped'); }
        v = Math.abs(nv) < 1e-9 ? 0 : nv;
        x += v * DT; t += DT;
        samples.push({ t: +t.toFixed(4), v: +v.toFixed(4), x: +x.toFixed(4), F: stage === 'stop' && v === 0 ? 0 : F, stage });
      }
    });
    return { samples, dur: t, vEnd: v, xEnd: x, events };
  }

  /** t anındaki örnek. */
  function at(sim, t) {
    if (!sim) return { t: 0, v: 0, x: 0, F: 0, stage: 'still' };
    const i = Math.max(0, Math.min(sim.samples.length - 1, Math.round(t / DT)));
    return sim.samples[i];
  }

  root.KA_PHYSICS = { K, V0, STAGE_S, DT, simulate, at, stageNet, sgn };
})(typeof window !== 'undefined' ? window : globalThis);
