import './styles/style.css';
import './styles/theme.css';
import { UI } from './ui.js';
import { startPixel } from './pixel.js';

startPixel();

UI.init();

// sin menús ni gestos del navegador (mantener pulsado, zoom con dos dedos, doble toque): sólo mensajes del juego
addEventListener('contextmenu', ev => ev.preventDefault());
addEventListener('gesturestart', ev => ev.preventDefault());
addEventListener('dblclick', ev => ev.preventDefault());

// PWA: sólo en producción (en desarrollo la caché taparía los cambios de Vite)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(err => console.warn('Service worker no registrado:', err));
  });
}
