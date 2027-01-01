import { useEffect, useRef, useState } from 'react';
import { GameHost, type MasalManifest } from '@masal/game-sdk';
import { toAttempt } from './attempts';
import { getStore } from './db';
import { pseudonym, uuid } from './storage';
import { givenNames, nickname, sessionId } from './session';

interface Props {
  game: MasalManifest;
  muted: boolean;
  startLevelId?: string | null;
  /** Öğrenci oyundan çıkınca (Geri) — ilerleme kaydedildikten sonra çağrılır. */
  onExit: () => void;
  /** Oyun bittiğinde (game_completed) — son kayıt yazıldıktan sonra çağrılır. Verilmezse onExit kullanılır. */
  onComplete?: () => void;
}

/** Geri'de oyunun kaydını bekleme üst sınırı (ms); oyun yanıt vermezse yine de çıkılır. */
const LEAVE_WAIT_MS = 1200;
/** Çıkışta bekleyen kayıt/deneme yazımları için en uzun bekleme (ms). */
const FLUSH_MAX_MS = 8000;
/** Açılış ekranı (logo): en az MIN görünür. 'ready' haberini geç veren oyunda sayfa yüklendikten LOADED sonra, her durumda en geç MAX sonunda kalkar. */
const SPLASH_MIN_MS = 1400;
const SPLASH_LOADED_MS = 2500;
const SPLASH_MAX_MS = 12000;
const SPLASH_FADE_MS = 350;

/** Oyunu izole iframe içinde çalıştırır; yalnız doğrulanmış SDK mesajlarını kabul eder. */
export function GamePlayer({ game, muted, startLevelId = null, onExit, onComplete }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const host = useRef<GameHost | null>(null);
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [splash, setSplash] = useState<'on' | 'fading' | 'off'>('on');
  const [loaded, setLoaded] = useState(false);
  const opened = useRef(Date.now());
  // Son kayıt yazımı (IndexedDB) ve bir sonraki 'save' olayını bekleyenler: çıkışta ilerleme kaybolmasın.
  const saving = useRef<Promise<void>>(Promise.resolve());
  const saveWaiters = useRef<Array<() => void>>([]);
  // Yazımı süren deneme kayıtları: sayfadan ayrılmadan önce tamamlanmaları beklenir (son adımlar kaybolmasın).
  const pending = useRef(new Set<Promise<unknown>>());
  // Üst sınır: normal oyunda bekleyen yazım ~0'dır; olağandışı yoğunlukta (ör. otomatik oynatma) çıkış yine de kilitlenmez.
  const flushed = () =>
    Promise.race([
      Promise.all([saving.current, ...pending.current]).then(() => undefined),
      new Promise<void>((res) => setTimeout(res, FLUSH_MAX_MS)),
    ]);
  const done = useRef(false);
  const exitRef = useRef({ onExit, onComplete });
  exitRef.current = { onExit, onComplete };

  useEffect(() => {
    const h = new GameHost({
      gameId: game.id,
      origin: window.location.origin,
      target: () => frame.current?.contentWindow ?? null,
      onReject: (r) => console.warn('[masal-sdk] reddedildi:', r),
    });
    let learnerId: string | null = null;
    // Kayıt oyuna verilmeden gelen 'save' boş açılış durumudur; yazılırsa gerçek ilerlemeyi siler.
    let restored = false;
    h.on('ready', () => {
      void (async () => {
        let savedSnapshot: unknown = null;
        let profile: { nickname: string; grade: number } | undefined;
        try {
          const db = await getStore();
          const p = await db.profile();
          learnerId = p.learnerId;
          profile = { nickname: (nickname(sessionId()) ?? givenNames(sessionId()) ?? p.nickname ?? pseudonym(p.learnerId)).slice(0, 24), grade: p.grade ?? 6 };
          savedSnapshot = await db.loadGame(game.id);
        } catch (e) {
          console.warn('[masal] yerel kayıt açılamadı; kayıtsız devam', e);
        }
        setReady(true);
        h.send('init', { locale: 'tr', muted, savedSnapshot, startLevelId: startLevelId && /^[\w-]{1,64}$/.test(startLevelId) ? startLevelId : null, ...(profile ? { profile } : {}) });
        restored = true;
      })();
    });
    // Çevrimdışı otomatik kayıt: oyun ilerlemesi ve denemeler cihazda (IndexedDB) tutulur.
    h.on('save', (p) => {
      if (restored) saving.current = getStore().then((db) => db.saveGame(game.id, p.snapshot)).catch((e) => console.warn('[masal] kayıt hatası', e));
      const waiters = saveWaiters.current.splice(0);
      waiters.forEach((fn) => fn());
    });
    // Oyun bitti: son kayıt yazılınca kabuk değerlendirme sayfasına geçer.
    h.on('game_completed', () => {
      if (done.current) return;
      done.current = true;
      void flushed().then(() => (exitRef.current.onComplete ?? exitRef.current.onExit)());
    });
    // Aynı görev sonra yeniden oynanırsa ayrı kanıttır: her açılış ve her seviye başlangıcı yeni oynanıştır.
    const play = uuid();
    let round = 0;
    h.on('level_started', () => { round += 1; });
    h.on('attempt', (p) => {
      const taskInstanceId = `${play}:${round}:${p.levelId}:${p.taskId}`;
      const at = new Date().toISOString();
      const w = getStore()
        .then(async (db) => {
          learnerId ??= (await db.profile()).learnerId;
          await db.addAttempt(toAttempt(game, learnerId, p, { attemptId: uuid(), at, taskInstanceId }));
        })
        .catch((e) => console.warn('[masal] deneme kaydı hatası', e))
        .finally(() => pending.current.delete(w));
      pending.current.add(w);
    });
    host.current = h;
    return () => h.dispose();
    // muted başlangıç değeri init'te gönderilir; sonraki değişiklikler set_muted ile.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.id]);

  useEffect(() => {
    if (ready) host.current?.send('set_muted', { muted });
  }, [muted, ready]);

  useEffect(() => {
    let fade = 0;
    const since = Date.now() - opened.current;
    const wait = ready ? Math.max(0, SPLASH_MIN_MS - since) : loaded ? SPLASH_LOADED_MS : Math.max(0, SPLASH_MAX_MS - since);
    const hide = window.setTimeout(() => {
      setSplash('fading');
      fade = window.setTimeout(() => setSplash('off'), SPLASH_FADE_MS);
    }, wait);
    return () => { clearTimeout(hide); clearTimeout(fade); };
  }, [ready, loaded]);

  /** Geri: oyundan güncel kaydı iste (pause → save), yazılmasını bekle, sonra çık. */
  const leave = () => {
    if (done.current) return;
    done.current = true;
    setLeaving(true);
    const gotSave = new Promise<void>((res) => {
      saveWaiters.current.push(res);
      setTimeout(res, LEAVE_WAIT_MS);
    });
    if (!host.current?.send('pause', {})) saveWaiters.current.splice(0).forEach((fn) => fn());
    void gotSave.then(flushed).then(() => exitRef.current.onExit());
  };

  const art = `${import.meta.env.BASE_URL}oyun-resim/${game.id}.webp`;
  const hideBroken = (e: { currentTarget: HTMLImageElement }) => { e.currentTarget.hidden = true; };

  return (
    <section className="player" aria-label={game.title}>
      <header className="player-bar">
        <button type="button" className="btn ghost" onClick={leave} disabled={leaving} aria-busy={leaving}>
          {leaving ? 'Kaydediliyor…' : '← Geri'}
        </button>
        <h2>{game.title}</h2>
      </header>
      <div className="game-stage">
        <iframe
          ref={frame}
          className="game-frame"
          title={game.title}
          src={`${import.meta.env.BASE_URL}${game.entry}`}
          sandbox="allow-scripts allow-same-origin"
          allow="fullscreen"
          onLoad={() => setLoaded(true)}
        />
        {splash !== 'off' && (
          <div className={`splash${splash === 'fading' ? ' splash-fading' : ''}`} role="status" aria-label={`${game.title} açılıyor`}>
            <img className="splash-back" src={art} alt="" onError={hideBroken} />
            <img className="splash-logo" src={`${import.meta.env.BASE_URL}brand/logo-era.webp`} alt="ERA Academy" width="256" height="308" />
            <img className="splash-art" src={art} alt="" onError={hideBroken} />
            <p className="splash-title">{game.title}</p>
            <span className="splash-bar" aria-hidden="true"><i /></span>
          </div>
        )}
      </div>
    </section>
  );
}
