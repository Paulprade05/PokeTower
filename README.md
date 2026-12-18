# PokéTower v3

Fangame de defensa de torres: Pokémon contra los equipos villanos. Mapa 3D cenital (Three.js) con Pokémon en sprites 2D (PMD SpriteCollab).

## Ejecutar

```powershell
npm install
npm run dev        # http://localhost:5173
npm run build      # genera dist/ (estático, base relativa)
npm run preview    # sirve dist/ en :4173
```

## Estructura

| Archivo | Rol |
|---|---|
| `index.html` | Marcado de menús, HUD, tienda y modales |
| `src/main.js` | Entrada Vite |
| `src/data.js` | Enemigos, torres, héroes, conocimiento, modos, poderes, mapas (rutas suavizadas), rondas, dificultades |
| `src/game.js` | Simulación (paso fijo 1/60 s), colocación (tierra/agua), `snapshot()`/`restore()` |
| `src/scene3d.js` | `World3D`: escena Three.js del mapa (terreno, camino, agua/lava con shaders, decorado instanciado, sombras), `project()`/`unproject()`, miniaturas `mapThumb()` |
| `src/render.js` | `Overlay`: canvas 2D sobre el 3D con sprites, proyectiles y efectos proyectados |
| `src/ui.js` | Interfaz, entrada, sonido, progreso de entrenador, guardado y bucle; carga `scene3d.js` con `import()` dinámico |
| `src/sprites.js` + `src/anim.json` | Carga y animación de hojas de sprites PMD |

## Móvil / PWA

- Instalable: `public/manifest.webmanifest` (pantalla completa, horizontal) + iconos en `public/icons/`.
- `public/sw.js`: offline tras la primera visita (HTML red primero; JS/CSS e iconos caché primero; sprites y fuentes se guardan al usarse). Sólo se registra en producción (`npm run build` + servir `dist/` por HTTPS).
- Si cambian los archivos fijos del shell (iconos, manifest), sube `VERSION` en `sw.js`.
- Táctil: arrastra un Pokémon al mapa o tócalo y toca el sitio. En vertical aparece "Gira el móvil" y la partida se pausa; también se pausa al salir de la app.

## Novedades v3

- **Bundle dividido**: el menú carga con ~43 kB gzip; Three.js y la escena (~145 kB gzip) llegan en un chunk aparte en segundo plano.
- **Vista cenital** (cámara ortográfica desde arriba) y **14 mapas** con caminos curvos (Catmull-Rom centrípeta o esquinas redondeadas), cruces, varios caminos, puentes sobre agua y 13 temas (pradera, jardín, bosque, lago, playa, nieve, pantano, cueva, volcán, fantasma, ciudad, roca, desierto).
- **Héroes** (7): suben de nivel solos (1-20), ganan mejoras y habilidades por nivel y evolucionan. Se desbloquean con Pokémonedas.
- **Conocimiento Pokémon**: 5 ramas × 4 niveles; puntos por nivel de entrenador (EXP al terminar partidas).
- **Modos** por dificultad: Estándar, Sólo Ataque, Deflación, Inverso, Apocalipsis, Jefes Reforzados, Medio Dinero, Imparable y Reto Élite.
- **Poderes** de un solo uso comprados con Pokémonedas y usados en partida.
- Interfaz nueva de menú (hub con nivel, monedas, fondos 3D) y de partida.
- Progreso en `localStorage['poketower.v1']`.

## Novedades v2

- **Torres de agua**: Squirtle → Wartortle → Blastoise y Magikarp → Gyarados. Sólo se colocan en agua (lagos de Ruta 1, Lago Celeste, Monte Luna, Isla Volcán y Calle Victoria).
- **Guardado automático** al final de cada ronda, al mejorar/vender y al salir (`localStorage['poketower.save']`). Botón **Continuar** en el menú. Se borra al ganar o perder.
- **Mapas 3D** con relieve, árboles, rocas, cristales, lava animada, Centro Pokémon y colinas alrededor.
- **Interfaz** nueva: tienda Pokédex, botón de ronda Pokéball, panel de mejoras con vista previa de evolución.

Sprites: [PMD SpriteCollab](https://sprites.pmdcollab.org) (créditos a sus artistas). Pokémon © Nintendo / Game Freak / Creatures. Proyecto sin ánimo de lucro.
