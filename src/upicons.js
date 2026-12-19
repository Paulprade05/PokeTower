// ====== Iconos de mejora en pixel art: hoja de sprites upgrades.png ======
// Casillas de 32x32: una fila por Pokémon y 15 columnas (3 rutas x 5 niveles).
import SHEET from './upgrades.png';
const ROWS = ['pidgey', 'cubone', 'geodude', 'shellder', 'swinub', 'grimer', 'horsea', 'squirtle', 'magikarp', 'magnemite', 'abra', 'froakie', 'bulbasaur', 'dratini', 'meowth', 'ferroseed', 'natu'];
new Image().src = SHEET; // precarga: que no parpadee al abrir el primer panel
// icono completo de la mejora (key, ruta 0-2, nivel 0-4)
export function upgradeIcon(key, p, i) {
  const x = (p * 5 + i) / 14 * 100, y = ROWS.indexOf(key) / (ROWS.length - 1) * 100;
  return `<i class="upi" style="background:url(${SHEET}) ${x}% ${y}% / 1500% ${ROWS.length * 100}%"></i>`;
}
