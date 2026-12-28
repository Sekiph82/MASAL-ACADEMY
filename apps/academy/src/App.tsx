import { useEffect, useState } from 'react';
import type { MasalManifest } from '@masal/game-sdk';
import { loadCatalog, type Catalog, type Subject } from './catalog';
import { GamePlayer } from './GamePlayer';
import { sessionId } from './session';

/** Tablette oyun açılınca tarayıcı çubuklarını gizle (kullanıcı dokunuşuyla; desteklenmezse sessizce geç). */
function enterFullscreen(): void {
  const d = document.documentElement;
  if (document.fullscreenElement || !d.requestFullscreen) return;
  d.requestFullscreen({ navigationUI: 'hide' })
    .then(() => (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape'))
    .catch(() => undefined);
}
function leaveFullscreen(): void {
  if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => undefined);
}

type View = { kind: 'home' } | { kind: 'subject'; subject: Subject } | { kind: 'game'; subject: Subject; game: MasalManifest; startLevelId?: string | null };

/** Öğrencinin Ayarlar ekranındaki ses tercihi (cihazda, oturuma göre). */
function savedMute(): boolean {
  try {
    return localStorage.getItem(`era.mute.${sessionId() ?? 'misafir'}`) === '1';
  } catch {
    return false;
  }
}

export function App() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>({ kind: 'home' });
  const [muted, setMuted] = useState(savedMute);

  useEffect(() => {
    loadCatalog().then((c) => {
      setCatalog(c);
      // Öğrenci Genel Bakış "Devam Et": ?oyun=<id> o oyunu doğrudan açar (bilinmeyen kimlik yok sayılır).
      const q = new URLSearchParams(window.location.search);
      const want = q.get('oyun');
      const slug = (value: string) => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      for (const s of want ? c.subjects : []) {
        const g = s.games.find((x) => x.id === want || slug(x.title) === want);
        // ?seviye=<levelId>: değerlendirme/görev ekranının önerdiği seviye (oyun yalnız açık seviyeye atlar)
        if (g) { setView({ kind: 'game', subject: s, game: g, startLevelId: q.get('seviye') }); break; }
      }
      // Derslerim: ?ders=<id> o dersin oyun listesini açar
      const ders = !want && c.subjects.find((s) => s.id === q.get('ders'));
      if (ders) setView({ kind: 'subject', subject: ders });
    }, (e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  if (view.kind === 'game') {
    // Oyun bitince ya da öğrenci yarıda bırakınca (Geri) — kayıt yazıldıktan sonra — o oyunun değerlendirme sayfasına
    // gidilir. replace: tarayıcının Geri tuşu değerlendirmeden tekrar oyuna (döngüye) dönmez.
    const exit = () => {
      leaveFullscreen();
      window.location.replace(`${import.meta.env.BASE_URL}giris/degerlendirme.html?oyun=${encodeURIComponent(view.game.id)}&bitti=0`);
    };
    const complete = () => {
      leaveFullscreen();
      window.location.replace(`${import.meta.env.BASE_URL}giris/degerlendirme.html?oyun=${encodeURIComponent(view.game.id)}&bitti=1`);
    };
    return <GamePlayer game={view.game} muted={muted} startLevelId={view.startLevelId ?? null} onExit={exit} onComplete={complete} />;
  }

  return (
    <div className="shell">
      <header className="topbar">
        <h1 className="brand"><img src="brand/logo-era.webp" alt="" width="56" height="56" />ERA Academy</h1>
        <button type="button" className="btn ghost" aria-pressed={muted} onClick={() => setMuted((m) => !m)}>
          {muted ? '🔇 Ses kapalı' : '🔊 Ses açık'}
        </button>
      </header>
      {error && <p role="alert" className="error">{error}</p>}
      {!catalog && !error && <p aria-live="polite">Yükleniyor…</p>}
      {catalog && view.kind === 'home' && (
        <main>
          <h2 className="section-title">Dersler</h2>
          <ul className="grid" aria-label="Dersler">
            {catalog.subjects.map((s) => (
              <li key={s.id}>
                <button type="button" className="card" onClick={() => setView({ kind: 'subject', subject: s })}>
                  <span className="card-title">{s.name}</span>
                  <span className="card-meta">{s.games.length} oyun hazır</span>
                </button>
              </li>
            ))}
          </ul>
        </main>
      )}
      {catalog && view.kind === 'subject' && (
        <main>
          <button type="button" className="btn ghost" onClick={() => setView({ kind: 'home' })}>
            ← Dersler
          </button>
          <h2 className="section-title">{view.subject.name}</h2>
          {view.subject.games.length === 0 && <p>Bu dersin oyunları hazırlanıyor.</p>}
          <ul className="grid" aria-label={`${view.subject.name} oyunları`}>
            {view.subject.games.map((g) => (
              <li key={g.id}>
                <button type="button" className="card" onClick={() => { enterFullscreen(); setView({ kind: 'game', subject: view.subject, game: g }); }}>
                  <span className="card-title">{g.title}</span>
                  <span className="card-meta">{g.topic}</span>
                </button>
              </li>
            ))}
          </ul>
        </main>
      )}
    </div>
  );
}
