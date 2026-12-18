import './styles/style.css';
import { UI } from './ui.js';

UI.init();

// PWA: sólo en producción (en desarrollo la caché taparía los cambios de Vite)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(err => console.warn('Service worker no registrado:', err));
  });
}
