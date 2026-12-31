// L11 "Hızlı hücum: 3'e 2": find the extra player, pick three lanes, carry the ball until a rival commits, pass, finish.
// Positions and every judgement come from rules.js; this file only shows them.

const R = window.GAME_RULES;
export const FAST_STAGES = new Set(['fb-find', 'fb-lanes', 'fb-drive', 'fb-finish', 'fb-running', 'complete']);
const TASK_ID = 'G06-10-02-T11';
const ATTACKERS = {
  'player-1': { number: '4', name: 'Oyuncu 1' },
  'player-2': { number: '8', name: 'Oyuncu 2' },
  'player-4': { number: '6', name: 'Oyuncu 4' },
};
const RIVALS = { 'opponent-1': '2', 'opponent-2': '5' };

export function createFastBreak(ctx) {
  const { $, layout, svgNode } = ctx;
  let lanes = {}; // player id -> lane id
  let at = 0; // how far the ball has been carried
  let receiver = null;
  let picking = false;

  const shape = () => R.fbShape(ctx.variant(), ctx.phase());
  const team = () => R.fbTeam(shape());
  const guides = () => ctx.phase() === 'guided' || ctx.attempts().hadError;
  const number = (id) => ATTACKERS[id].number;
  const nextToPlace = () => [team().carrier, ...team().mates].find((id) => !lanes[id]);
  const tell = (text, tone, action) => ctx.announce(text, tone, action);
  const attempt = (step, correct, code, response) => ctx.emitAttempt(step, correct, correct ? null : code, response);
  const holderId = () => (receiver && ctx.stage() !== 'fb-drive' ? receiver : team().carrier);

  function place() {
    const stage = ctx.stage();
    let spots;
    let rivals;
    if (stage === 'fb-find') ({ attackers: spots, defenders: rivals } = R.fbFindSetup(shape()));
    else if (stage === 'fb-lanes') ({ attackers: spots, defenders: rivals } = R.fbLaneSetup(shape(), lanes));
    else ({ attackers: spots, defenders: rivals } = R.fbDrive(shape(), lanes, at));
    if (stage === 'complete' && receiver) spots = spots.map((p) => (p.id === receiver ? { ...p, ...R.FB_FINISH } : p));
    layout.players = spots.map((spot) => ({ ...spot, ...ATTACKERS[spot.id], name: ctx.nameOf(spot.id) || ATTACKERS[spot.id].name, short: ATTACKERS[spot.id].number, role: spot.id === holderId() ? 'holder' : undefined }));
    layout.defenders = rivals.map((rival) => ({ ...rival, number: RIVALS[rival.id], name: `Rakip ${rival.id.slice(-1)}` }));
    layout.zones = [];
  }

  // Court decoration drawn on top of the athletes: lane spots, the basket and, with guides, the rivals' reach.
  function overlay(layer) {
    const stage = ctx.stage();
    const hoop = svgNode('g', { class: 'fb-hoop', 'aria-hidden': 'true' });
    hoop.append(svgNode('rect', { x: R.FB_HOOP.x + 24, y: R.FB_HOOP.y - 34, width: 10, height: 68, rx: 3 }));
    hoop.append(svgNode('circle', { cx: R.FB_HOOP.x, cy: R.FB_HOOP.y, r: 22 }));
    layer.append(hoop);
    if (stage === 'fb-drive' && guides()) {
      for (const rival of layout.defenders) layer.append(svgNode('circle', { class: 'pressure-ring', cx: rival.x, cy: rival.y, r: R.FB_OPEN_GAP }));
    }
    if (stage !== 'fb-lanes') return;
    for (const lane of R.FB_LANES) {
      const group = svgNode('g', { class: 'screen-spot neutral fb-lane', role: 'button', tabindex: '0', 'aria-label': `${lane.label} koridoru`, 'data-lane': lane.id, 'data-ga-action': `fb-lane-${lane.id}` });
      group.append(svgNode('rect', { class: 'fb-lane-strip', x: 180, y: lane.y - 56, width: 330, height: 112, rx: 18 }));
      const text = svgNode('text', { x: 430, y: lane.y + 5 }); text.textContent = lane.label; group.append(text);
      group.addEventListener('click', () => chooseLane(lane.id));
      group.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseLane(lane.id); } });
      layer.prepend(group);
    }
  }

  function panel() {
    const stage = ctx.stage();
    const carrier = number(team().carrier);
    const guided = guides();
    const copy = {
      'fb-find': ['SORUNU BUL', 'Nerede bir kişi fazlayız?', 'Topu kazandınız! İki rakip geri döndü, siz üç kişisiniz. Yanında rakip olmayan takım arkadaşına dokun.'],
      'fb-lanes': ['PLANI KUR', 'Koridorları seç', nextToPlace() ? `${number(nextToPlace())} numara hangi koridordan koşsun? Koridora dokun.` : ''],
      'fb-drive': ['PLANI UYGULA', 'Rakip sana gelince pas ver', guided ? `Top ${carrier} numarada. Bir rakip sana doğru adım atana kadar ilerle. Adım attığı an boş kalan arkadaşına dokun.` : `Top ${carrier} numarada. Ne zaman ilerleyeceğine, kime pas vereceğine ve şut atıp atmayacağına sen karar ver.`],
      'fb-finish': ['BİTİR', 'Boştaki arkadaşın topu aldı', 'Pota önü açık. Hücumu bitir.'],
      'fb-running': ['SAHADA', 'Hamleyi izle', ''],
      complete: ['HÜCUM BİTTİ', 'Sayı!', 'Üç ayrı koridor, doğru anda pas ve boş oyuncu: hızlı hücum böyle biter.'],
    }[stage];
    $('task-title').textContent = 'Hızlı hücum: 3’e 2';
    $('step-tag').textContent = copy[0];
    $('instruction-title').textContent = copy[1];
    $('instruction').textContent = copy[2];
    $('rule-title').textContent = 'Fazla oyuncu';
    $('rule-copy').textContent = 'Üç kişi iki savunmacıya karşı yayılırsa biri mutlaka boş kalır. Top sende iken rakibi üstüne çek, sonra boş arkadaşına ver.';
    const help = { 'fb-find': 'Her rakip yalnız bir kişiyi tutabilir. Say: siz kaç kişisiniz, onlar kaç kişi?', 'fb-lanes': 'Koridorlar ayrı olursa tek rakip iki kişiyi birden tutamaz.' }[stage] ?? 'Halkalar rakibin yetişebileceği yeri gösterir.';
    $('coach-tip').innerHTML = `<span class="tip-kicker">${guided ? 'İPUCU' : 'KENDİN ÇÖZ'}</span><span>${guided ? help : 'Pas vermeden önce iki rakibin nereye gittiğine bak.'}</span>`;
    $('court-mode').textContent = guided ? 'HIZLI HÜCUM · REHBERLİ' : 'HIZLI HÜCUM · KENDİN ÇÖZ'; $('court-mode').dataset.mode = 'playing';
    $('court').setAttribute('aria-label', 'Hızlı hücum: üç hücumcu, iki savunmacı.');
    $('court').dataset.gaGoal = 'Boş oyuncuyu bul, üç koridora yayıl, savunmacı sana gelince pas ver ve sayıyı yap.';
    $('ball-label').textContent = `Top ${number(holderId())} numarada`;
    const progress = { 'fb-find': 0, 'fb-lanes': 1, 'fb-drive': 2, 'fb-finish': 3, 'fb-running': 2, complete: 4 }[stage];
    $('progress-label').textContent = `${progress} / 4`; $('progress-fill').style.width = `${progress * 25}%`;
    const box = $('fb-actions');
    box.hidden = !['fb-drive', 'fb-finish'].includes(stage);
    $('fb-advance').hidden = stage !== 'fb-drive';
    $('fb-shot').hidden = stage !== 'fb-drive';
    $('fb-finish').hidden = stage !== 'fb-finish';
    $('next').hidden = stage !== 'complete'; $('next').disabled = false; $('next').dataset.gaAction = 'finish'; $('next').textContent = 'Görevi tamamla ↗';
    $('reset').hidden = stage === 'complete'; $('reset').dataset.gaAction = 'reset';
    $('example').hidden = true;
  }

  function show(stage) {
    ctx.setStage(stage);
    place();
    ctx.redraw();
  }

  function start() {
    lanes = {}; at = 0; receiver = null; picking = false;
    show('fb-find');
    tell(guides() ? 'Say bakalım: kimin yanında rakip yok?' : 'Yeni dizilişte fazla oyuncuyu bul.', 'info', 'next-level');
    ctx.emitSave();
  }

  function tapPlayer(id) {
    const stage = ctx.stage();
    if (stage === 'fb-find') {
      const free = R.fbFindSetup(shape()).free;
      attempt('fb-find', id === free, 'E_FB_FREE_MISSED', number(id));
      if (id !== free) { tell('Bu oyuncunun hemen yanında bir rakip var. Kimsenin yaklaşmadığı oyuncuyu bul.', 'error', `fb-player-${id}`); return; }
      show('fb-lanes');
      tell(`Doğru: ${number(id)} numara boşta, bir kişi fazlasınız. Şimdi koridorları seçin.`, 'success', `fb-player-${id}`);
    } else if (stage === 'fb-drive' && id !== team().carrier) void pass(id);
    ctx.emitSave();
  }

  function chooseLane(lane) {
    if (ctx.stage() !== 'fb-lanes' || picking) return;
    const id = nextToPlace();
    lanes = { ...lanes, [id]: lane };
    if (Object.values(lanes).filter((value) => value === lane).length > 1) {
      attempt('fb-lanes', false, 'E_FB_SAME_LANE', lane);
      void showMistake([['opponent-1', R.fbLaneCrowd(lane)]], null, 'Aynı koridorda iki kişi oldunuz: tek savunmacı ikinizi birden tutar. Üç ayrı koridor seç.', () => { lanes = {}; show('fb-lanes'); });
      return;
    }
    if (nextToPlace()) { show('fb-lanes'); tell(`${number(id)} numara yerini aldı.`, 'info', `fb-lane-${lane}`); ctx.emitSave(); return; }
    attempt('fb-lanes', true, null, 'three-lanes');
    at = 0; show('fb-drive');
    tell('Sahaya yayıldınız. Topu sür; savunmayı izle.', 'success', `fb-lane-${lane}`);
    ctx.emitSave();
  }

  // The mistake is shown on the court, then the same play restarts with the reason on screen.
  async function showMistake(moves, ballTo, text, reset) {
    ctx.setStage('fb-running'); picking = true; ctx.refresh();
    tell(text, 'error', 'fb-mistake');
    await ctx.animateRivals(moves, ballTo, 650);
    picking = false;
    reset();
    tell(text, 'error', 'fb-mistake');
    ctx.emitSave();
  }
  const restartDrive = () => { at = 0; receiver = null; show('fb-drive'); };

  async function advance() {
    if (ctx.stage() !== 'fb-drive') return;
    if (at >= R.FB_CARRIER_X.length - 1) {
      attempt('fb-advance', false, 'E_FB_PASS_LATE', 'held');
      const carrier = layout.players.find((p) => p.id === team().carrier);
      const stopper = R.fbDrive(shape(), lanes, at).stopper;
      await showMistake([[stopper, { x: carrier.x + 62, y: carrier.y }]], { x: carrier.x + 62, y: carrier.y }, 'Geç kaldın: rakip topa yetişti ve topu aldı. Sana adım attığı anda pasını ver.', restartDrive);
      return;
    }
    at += 1;
    show('fb-drive');
    tell(at === R.FB_CARRIER_X.length - 1 ? (guides() ? 'Bir rakip sana adım attı! Kim boş kaldı?' : 'Savunma yer değiştirdi.') : 'İlerledin. Savunma henüz bekliyor.', 'info', 'fb-advance');
    ctx.emitSave();
  }

  async function shoot() {
    if (ctx.stage() !== 'fb-drive') return;
    attempt('fb-shot', false, 'E_FB_FORCED_SHOT', 'shot');
    const carrier = layout.players.find((p) => p.id === team().carrier);
    const block = { x: carrier.x + 80, y: carrier.y };
    await showMistake([[R.fbDrive(shape(), lanes, at).stopper, block]], block, 'Zorlama şut: önünde rakip var, şutun bloklandı. Boştaki arkadaşın daha iyi bir fırsat.', restartDrive);
  }

  async function pass(id) {
    const code = R.fbJudgePass(shape(), lanes, at, id);
    attempt('fb-pass', !code, code, number(id));
    const to = layout.players.find((p) => p.id === id);
    if (code) {
      const from = layout.players.find((p) => p.id === team().carrier);
      const cut = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
      const rival = R.fbNearest(layout.defenders, cut).id;
      const text = code === 'E_FB_PASS_EARLY'
        ? 'Erken pas: hiçbir rakip henüz sana gelmedi, ikisi de pas yoluna yetişti. Önce topu sür, biri üstüne gelsin.'
        : 'Bu arkadaşını geride kalan rakip tutuyor. Yanında kimse olmayan arkadaşını bul.';
      await showMistake([[rival, cut]], cut, text, restartDrive);
      return;
    }
    picking = true; ctx.setStage('fb-running'); ctx.refresh();
    await ctx.animateBall(to, 500);
    picking = false; receiver = id;
    show('fb-finish');
    tell(`Tam zamanında! ${number(id)} numara boşta topu aldı.`, 'success', `fb-player-${id}`);
    ctx.emitSave();
  }

  async function finish() {
    if (ctx.stage() !== 'fb-finish') return;
    attempt('fb-finish', true, null, number(receiver));
    picking = true; ctx.setStage('fb-running'); ctx.refresh();
    await ctx.animateBall(R.FB_HOOP, 700, true);
    picking = false;
    ctx.setDone(); show('complete');
    tell('Sayı! Fazla oyuncuyu kullandınız.', 'success', 'fb-finish');
    ctx.finishLevel(TASK_ID);
  }

  $('fb-advance').addEventListener('click', () => void advance());
  $('fb-shot').addEventListener('click', () => void shoot());
  $('fb-finish').addEventListener('click', () => void finish());

  return {
    TASK_ID, start, panel, overlay, tapPlayer,
    actions() {
      const stage = ctx.stage();
      if (stage === 'fb-find') return layout.players.map((p) => `fb-player-${p.id}`);
      if (stage === 'fb-lanes') return R.FB_LANES.map((lane) => `fb-lane-${lane.id}`);
      if (stage === 'fb-drive') return ['fb-advance', 'fb-shot', ...team().mates.map((id) => `fb-player-${id}`)];
      if (stage === 'fb-finish') return ['fb-finish'];
      return stage === 'complete' ? ['finish'] : [];
    },
    apply(action) {
      if (action.startsWith('fb-player-')) tapPlayer(action.slice('fb-player-'.length));
      else if (action.startsWith('fb-lane-')) chooseLane(action.slice('fb-lane-'.length));
      else if (action === 'fb-advance') void advance();
      else if (action === 'fb-shot') void shoot();
      else if (action === 'fb-finish') void finish();
    },
    // The next right action, for qa/smoke.mjs.
    right() {
      const stage = ctx.stage();
      if (stage === 'fb-find') return `fb-player-${R.fbFindSetup(shape()).free}`;
      if (stage === 'fb-lanes') return `fb-lane-${R.FB_LANES.find((lane) => !Object.values(lanes).includes(lane.id)).id}`;
      if (stage === 'fb-drive') return at < R.FB_CARRIER_X.length - 1 ? 'fb-advance' : `fb-player-${R.fbDrive(shape(), lanes, at).free}`;
      return stage === 'fb-finish' ? 'fb-finish' : 'finish';
    },
    snapshot: () => ({ lanes: { ...lanes }, at, receiver }),
    restore(saved) {
      const ids = Object.keys(ATTACKERS);
      lanes = Object.fromEntries(Object.entries(saved?.lanes || {}).filter(([id, lane]) => ids.includes(id) && R.FB_LANES.some((l) => l.id === lane)));
      at = Number.isSafeInteger(saved?.at) && saved.at >= 0 && saved.at < R.FB_CARRIER_X.length ? saved.at : 0;
      receiver = ids.includes(saved?.receiver) ? saved.receiver : null;
      picking = false;
      if (new Set(Object.values(lanes)).size < Object.keys(lanes).length) lanes = {};
      if (ctx.stage() === 'fb-running') ctx.setStage(receiver ? 'fb-finish' : Object.keys(lanes).length === 3 ? 'fb-drive' : 'fb-lanes');
      if (['fb-drive', 'fb-finish', 'complete'].includes(ctx.stage()) && Object.keys(lanes).length < 3) ctx.setStage('fb-find');
      if (ctx.stage() === 'fb-finish' && !receiver) ctx.setStage('fb-drive');
      place();
    },
  };
}
