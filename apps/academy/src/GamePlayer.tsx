import { useEffect, useRef, useState } from 'react';
import { GameHost, type MasalManifest } from '@masal/game-sdk';
import { toAttempt } from './attempts';
import { getStore } from './db';
import { pseudonym, uuid } from './storage';
import { displayName, nickname, sessionId } from './session';

interface Props {
  game: MasalManifest;
  muted: boolean;
  startLevelId?: string | null;
  onExit: () => void;
}

/** Oyunu izole iframe içinde çalıştırır; yalnız doğrulanmış SDK mesajlarını kabul eder. */
export function GamePlayer({ game, muted, startLevelId = null, onExit }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const host = useRef<GameHost | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const h = new GameHost({
      gameId: game.id,
      origin: window.location.origin,
      target: () => frame.current?.contentWindow ?? null,
      onReject: (r) => console.warn('[masal-sdk] reddedildi:', r),
    });
    let learnerId: string | null = null;
    h.on('ready', () => {
      void (async () => {
        let savedSnapshot: unknown = null;
        let profile: { nickname: string; grade: number } | undefined;
        try {
          const db = await getStore();
          const p = await db.profile();
          learnerId = p.learnerId;
          profile = { nickname: (nickname(sessionId()) ?? displayName(sessionId()) ?? p.nickname ?? pseudonym(p.learnerId)).slice(0, 24), grade: p.grade ?? 6 };
          savedSnapshot = await db.loadGame(game.id);
        } catch (e) {
          console.warn('[masal] yerel kayıt açılamadı; kayıtsız devam', e);
        }
        setReady(true);
        h.send('init', { locale: 'tr', muted, savedSnapshot, startLevelId: startLevelId && /^[\w-]{1,64}$/.test(startLevelId) ? startLevelId : null, ...(profile ? { profile } : {}) });
      })();
    });
    // Çevrimdışı otomatik kayıt: oyun ilerlemesi ve denemeler cihazda (IndexedDB) tutulur.
    h.on('save', (p) => {
      void getStore().then((db) => db.saveGame(game.id, p.snapshot)).catch((e) => console.warn('[masal] kayıt hatası', e));
    });
    h.on('attempt', (p) => {
      const at = new Date().toISOString();
      void getStore()
        .then(async (db) => {
          learnerId ??= (await db.profile()).learnerId;
          await db.addAttempt(toAttempt(game, learnerId, p, { attemptId: uuid(), at }));
        })
        .catch((e) => console.warn('[masal] deneme kaydı hatası', e));
    });
    host.current = h;
    return () => h.dispose();
    // muted başlangıç değeri init'te gönderilir; sonraki değişiklikler set_muted ile.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.id]);

  useEffect(() => {
    if (ready) host.current?.send('set_muted', { muted });
  }, [muted, ready]);

  return (
    <section className="player" aria-label={game.title}>
      <header className="player-bar">
        <button type="button" className="btn ghost" onClick={onExit}>
          ← Geri
        </button>
        <h2>{game.title}</h2>
      </header>
      <iframe
        ref={frame}
        className="game-frame"
        title={game.title}
        src={`${import.meta.env.BASE_URL}${game.entry}`}
        sandbox="allow-scripts allow-same-origin"
        allow="fullscreen"
      />
    </section>
  );
}
