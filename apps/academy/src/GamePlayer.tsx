import { useEffect, useRef, useState } from 'react';
import { GameHost, type MasalManifest } from '@masal/game-sdk';

interface Props {
  game: MasalManifest;
  muted: boolean;
  onExit: () => void;
}

/** Oyunu izole iframe içinde çalıştırır; yalnız doğrulanmış SDK mesajlarını kabul eder. */
export function GamePlayer({ game, muted, onExit }: Props) {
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
    h.on('ready', () => {
      setReady(true);
      h.send('init', { locale: 'tr', muted, savedSnapshot: null, startLevelId: null });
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
