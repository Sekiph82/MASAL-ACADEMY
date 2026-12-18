import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';

// Uygulamanın ilk ekranı sahibin giriş görseli (giris/index.html). Kabuk yalnız oyun açmak (?oyun=),
// ders listesi (?ders=) ve geliştirici/test görünümü (?kabuk) için kullanılır.
const q = new URLSearchParams(window.location.search);
if (!q.has('oyun') && !q.has('ders') && !q.has('kabuk')) window.location.replace(`${import.meta.env.BASE_URL}giris/index.html`);

const el = document.getElementById('root');
if (!el) throw new Error('#root yok');
createRoot(el).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
