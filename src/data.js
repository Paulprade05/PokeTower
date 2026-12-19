// ====== Datos del juego: enemigos, torres, mapas, rondas ======
export const W = 1000, H = 640;
// margen decorado máximo alrededor del área jugable (pantallas más anchas o altas)
export const VIEW_MX = 240, VIEW_MY = 200, VIEW_MAX = 750; // margen dibujado alrededor del mapa (VIEW_MAX: pantallas muy alargadas)
export const SPD_UNIT = 55;

// Enemigos (capas). ch = hijos al ser derrotado
export const ENEMIES = {
  r: { n: 'Rattata', dex: 19, team: 'Team Rocket', hp: 1, spd: 1, ch: [], sc: 1.0, col: '#9b6fc4' },
  b: { n: 'Zubat', dex: 41, team: 'Team Rocket', hp: 1, spd: 1.4, ch: ['r'], sc: 1.0, col: '#4a7fd8' },
  g: { n: 'Ekans', dex: 23, team: 'Team Rocket', hp: 1, spd: 1.8, ch: ['b'], sc: 1.0, col: '#8a5cb0' },
  y: { n: 'Poochyena', dex: 261, team: 'Team Magma', hp: 1, spd: 3.2, ch: ['g'], sc: 1.0, col: '#666' },
  p: { n: 'Glameow', dex: 431, team: 'Team Galaxia', hp: 1, spd: 3.5, ch: ['y'], sc: 1.0, col: '#aaa' },
  k: { n: 'Murkrow', dex: 198, team: 'Team Rocket', hp: 1, spd: 1.8, ch: ['p', 'p'], sc: 1.0, imm: ['explosive'], col: '#223' },
  w: { n: 'Numel', dex: 322, team: 'Team Magma', hp: 1, spd: 2.0, ch: ['p', 'p'], sc: 1.0, imm: ['cold'], col: '#e8c070' },
  u: { n: 'Stunky', dex: 434, team: 'Team Galaxia', hp: 1, spd: 3.0, ch: ['p', 'p'], sc: 1.0, imm: ['magic', 'energy'], col: '#7a3fa0' },
  l: { n: 'Bronzor', dex: 436, team: 'Team Galaxia', hp: 1, spd: 1.0, ch: ['k', 'k'], sc: 1.1, imm: ['sharp', 'cold'], col: '#3a7a8a' },
  z: { n: 'Mightyena', dex: 262, team: 'Team Magma', hp: 1, spd: 1.8, ch: ['k', 'w'], sc: 1.1, imm: ['explosive', 'cold'], col: '#444' },
  R: { n: 'Golbat', dex: 42, team: 'Team Rocket', hp: 1, spd: 2.2, ch: ['z', 'z'], sc: 1.15, col: '#5577dd' },
  c: { n: 'Weezing', dex: 110, team: 'Team Rocket', hp: 10, spd: 2.5, ch: ['R', 'R'], sc: 1.2, col: '#8a6ab0' },
  M: { n: 'Camerupt', dex: 323, team: 'Team Magma', hp: 200, spd: 0.85, ch: ['c', 'c', 'c', 'c'], sc: 2.0, blimp: 1, col: '#c04030' },
  F: { n: 'Nidoking', dex: 34, team: 'Giovanni', hp: 700, spd: 0.25, ch: ['M', 'M', 'M', 'M'], sc: 2.4, blimp: 1, col: '#8040a0' },
  Z: { n: 'Hydreigon', dex: 635, team: 'Team Plasma', hp: 4000, spd: 0.18, ch: ['F', 'F', 'F', 'F'], sc: 2.8, blimp: 1, col: '#303060' },
  D: { n: 'Honchkrow', dex: 430, team: 'Team Galaxia', hp: 400, spd: 2.75, ch: ['c', 'c', 'c', 'c', 'c', 'c'], sc: 1.9, blimp: 1, imm: ['sharp', 'explosive'], camo: 1, col: '#202030' },
  B: { n: 'Mewtwo', dex: 150, team: 'Team Rocket', hp: 20000, spd: 0.18, ch: ['Z', 'Z', 'D', 'D', 'D'], sc: 3.2, blimp: 1, noStatus: 1, col: '#b090c0' },
};
export const ENEMY_ORDER = ['r', 'b', 'g', 'y', 'p', 'k', 'w', 'u', 'l', 'z', 'R', 'c', 'M', 'D', 'F', 'Z', 'B'];
export const ENEMY_INFO = {
  r: 'El más débil. 1 capa.', b: 'Al ser derrotado se convierte en Rattata.', g: 'Esconde un Zubat.',
  y: 'Muy rápido. Esconde un Ekans.', p: 'Rapidísimo. Esconde un Poochyena.',
  k: 'Inmune a explosiones. Suelta 2 Glameow.', w: 'Inmune al hielo. Suelta 2 Glameow.',
  u: 'Inmune a ataques psíquicos y de energía.', l: 'Coraza de acero: inmune a ataques afilados y al hielo.',
  z: 'Inmune a explosiones y al hielo.', R: 'Suelta 2 Mightyena.', c: 'Resistente: 10 de vida antes de soltar 2 Golbat.',
  M: 'JEFE: 200 de vida. Suelta 4 Weezing.', F: 'JEFE: 700 de vida, lento. Suelta 4 Camerupt.',
  Z: 'JEFE: 4000 de vida. Suelta 4 Nidoking.', D: 'JEFE rápido, siempre camuflado, inmune a afilado y explosiones.',
  B: 'JEFE FINAL: 20000 de vida. Inmune a efectos.',
};
export const DTYPE_NAMES = { sharp: 'Afilado', explosive: 'Explosivo', cold: 'Hielo', magic: 'Psíquico', energy: 'Energía', normal: 'Normal' };

// Torres. Upgrade: [nombre, coste, descripción, efectos]
// Efectos: dmg,pierce,range,count,blast,bpierce,moab,cer,chain,income,frags,fragDmg,flameDmg,spread,life,bPierce,bDmg,bMoab,bPop,incMul,bDisc,heal se suman;
// rate y pspd se multiplican; el resto se asigna.
export const TOWERS = {
  pidgey: {
    name: 'Pidgey', evo: [16, 17, 18], names: ['Pidgey', 'Pidgeotto', 'Pidgeot'], cost: 200, kind: 'proj', proj: 'feather',
    desc: 'Lanza plumas cortantes. Barato y versátil.',
    base: { range: 115, rate: 0.95, dmg: 1, pierce: 2, pspd: 620, dtype: 'sharp' },
    paths: [
      { name: 'Plumas', up: [
        ['Plumas Afiladas', 140, '+1 de penetración.', { pierce: 1 }],
        ['Pluma Acero', 220, '+2 penetración y +1 daño a Weezing.', { pierce: 2, cer: 1 }],
        ['Ataque Ala', 380, 'Evoluciona a Pidgeotto. Plumas gigantes: +8 penetración, +1 daño.', { pierce: 8, dmg: 1, psize: 1.6 }],
        ['Pájaro Osado', 1800, 'Evoluciona a Pidgeot. +3 daño, daña a Bronzor.', { dmg: 3, pierce: 6, dtype: 'normal', cer: 3 }],
        ['Ave Legendaria', 16000, 'Plumas colosales: +12 daño, +40 penetración, +20 a jefes.', { dmg: 12, pierce: 40, moab: 20, psize: 2.4 }],
      ] },
      { name: 'Velocidad', up: [
        ['Agilidad', 100, 'Ataca un 15% más rápido.', { rate: 0.85 }],
        ['Viento Afín', 190, 'Ataca un 20% más rápido.', { rate: 0.8 }],
        ['Tornado Triple', 500, 'Evoluciona. Lanza 3 plumas en abanico.', { count: 2, spread: 20 }],
        ['Vendaval', 2000, 'Muy rápido. Habilidad: Huracán (x3 velocidad 8s).', { rate: 0.55, ability: { n: 'Huracán', cd: 40, t: 'frenzy', x: 0.33, d: 8 } }],
        ['Tormenta Eterna', 40000, '5 plumas, x2 velocidad, +3 daño.', { count: 2, rate: 0.5, dmg: 3, spread: 10 }],
      ] },
      { name: 'Vista', up: [
        ['Vista Aguda', 90, '+25 alcance.', { range: 25 }],
        ['Ojo Certero', 200, '+25 alcance y detecta camuflados.', { range: 25, camo: true }],
        ['Ave de Caza', 550, 'Evoluciona. +1 daño, +2 penetración, +40 alcance.', { dmg: 1, pierce: 2, range: 40, pspd: 1.6 }],
        ['Picado', 1500, '+3 daño y +3 a jefes.', { dmg: 3, moab: 3 }],
        ['Ojo del Cielo', 14000, '+10 daño, +15 a Weezing y jefes, alcance enorme.', { dmg: 10, cer: 15, moab: 15, range: 80 }],
      ] },
    ],
  },
  cubone: {
    name: 'Cubone', evo: [104, 105], names: ['Cubone', 'Marowak'], cost: 325, kind: 'proj', proj: 'bone',
    desc: 'Lanza su hueso como un bumerán: va y vuelve atravesando enemigos.',
    base: { range: 130, rate: 1.25, dmg: 1, pierce: 4, pspd: 430, dtype: 'sharp', boomer: true },
    paths: [
      { name: 'Hueso', up: [
        ['Hueso Duro', 200, '+3 penetración.', { pierce: 3 }],
        ['Hueso Grueso', 300, '+4 penetración, +1 daño a Weezing.', { pierce: 4, cer: 1 }],
        ['Huesomerang', 1300, 'Evoluciona a Marowak. El hueso rebota entre enemigos (+30 penetración).', { bounce: true, boomer: false, pierce: 30 }],
        ['Hueso Furia', 3000, '+1 daño, x2 velocidad.', { dmg: 1, rate: 0.5 }],
        ['Marowak Ancestral', 32000, '+5 daño, +60 penetración, x2 velocidad.', { dmg: 5, pierce: 60, rate: 0.5 }],
      ] },
      { name: 'Ritmo', up: [
        ['Golpe Rápido', 175, 'Ataca 20% más rápido.', { rate: 0.8 }],
        ['Doble Golpe', 250, 'Ataca 20% más rápido.', { rate: 0.8 }],
        ['Doble Hueso', 1400, 'Evoluciona. Lanza 2 huesos.', { count: 1, spread: 14 }],
        ['Danza Ósea', 4000, 'Habilidad: Danza Ósea (x3 velocidad 10s).', { rate: 0.7, ability: { n: 'Danza Ósea', cd: 45, t: 'frenzy', x: 0.33, d: 10 } }],
        ['Señor de los Huesos', 30000, '4 huesos, +4 daño.', { count: 2, dmg: 4 }],
      ] },
      { name: 'Tierra', up: [
        ['Hueso Largo', 100, '+30 alcance.', { range: 30 }],
        ['Hueso Macizo', 300, 'Golpe contundente: daña a Bronzor.', { dtype: 'normal' }],
        ['Hueso Pesado', 1300, 'Evoluciona. +4 daño a jefes y aturde a los débiles.', { moab: 4, stunT: 0.3 }],
        ['Ataque Óseo', 2800, '+10 daño a jefes, +3 a Weezing.', { moab: 10, cer: 3 }],
        ['Ira de Marowak', 45000, '+45 daño a jefes, +4 daño.', { moab: 45, dmg: 4 }],
      ] },
    ],
  },
  geodude: {
    name: 'Geodude', evo: [74, 75, 76], names: ['Geodude', 'Graveler', 'Golem'], cost: 525, kind: 'proj', proj: 'rock',
    desc: 'Lanza rocas que explotan dañando en área. No daña a Murkrow.',
    base: { range: 140, rate: 1.5, dmg: 1, pierce: 1, pspd: 450, dtype: 'explosive', blast: 28, bpierce: 14 },
    paths: [
      { name: 'Explosión', up: [
        ['Mayor Radio', 350, '+12 radio de explosión.', { blast: 12, bpierce: 10 }],
        ['Roca Pesada', 650, '+1 daño.', { dmg: 1, blast: 5 }],
        ['Autodestrucción', 1200, 'Evoluciona a Graveler. Gran explosión: +6 a jefes.', { blast: 20, bpierce: 20, moab: 6 }],
        ['Explosión', 3400, 'Evoluciona a Golem. +18 a jefes, +2 daño.', { moab: 18, dmg: 2, blast: 10 }],
        ['Golem Detonador', 55000, '+150 a jefes, explosiones colosales.', { moab: 150, dmg: 5, blast: 25, bpierce: 40 }],
      ] },
      { name: 'Avalancha', up: [
        ['Lanzamiento Rápido', 250, '25% más rápido.', { rate: 0.75 }],
        ['Lanzarrocas', 400, '+20 alcance y 15% más rápido.', { range: 20, rate: 0.85 }],
        ['Avalancha', 1100, 'Evoluciona. Cada roca suelta 6 fragmentos afilados.', { frags: 6, fragDmg: 1 }],
        ['Desprendimiento', 2800, 'Doble de fragmentos y +1 daño.', { frags: 6, dmg: 1, fragDmg: 1 }],
        ['Terremoto Infinito', 35000, 'x2 velocidad, fragmentos +2, +3 daño.', { rate: 0.5, dmg: 3, fragDmg: 2 }],
      ] },
      { name: 'Impacto', up: [
        ['Más Alcance', 200, '+20 alcance.', { range: 20 }],
        ['Rodar', 300, 'Rocas más rápidas; detecta camuflados.', { pspd: 1.5, camo: true }],
        ['Roca Aturdidora', 1100, 'Evoluciona. Aturde enemigos 1s.', { stunT: 1 }],
        ['Lanzadera', 2500, 'Aturde también a jefes 0.5s; +1 daño.', { stunMoab: 0.5, dmg: 1 }],
        ['Mega Puño', 25000, 'Aturde 2s, +8 daño, +10 a jefes.', { stunT: 2, stunMoab: 1, dmg: 8, moab: 10 }],
      ] },
    ],
  },
  shellder: {
    name: 'Shellder', evo: [90, 91], names: ['Shellder', 'Cloyster'], cost: 280, kind: 'radial', proj: 'spike',
    desc: 'Dispara púas en todas direcciones. Ideal en curvas.',
    base: { range: 80, rate: 1.4, dmg: 1, pierce: 1, pspd: 380, dtype: 'sharp', count: 8 },
    paths: [
      { name: 'Púas', up: [
        ['Púas Extra', 150, '+2 púas.', { count: 2 }],
        ['Más Púas', 300, '+2 púas.', { count: 2 }],
        ['Púas Ígneas', 600, 'Evoluciona a Cloyster. Púas ardientes: dañan todo tipo, +1 daño.', { dtype: 'normal', dmg: 1, pierce: 1 }],
        ['Anillo de Púas', 2800, 'Anillo continuo que daña a todo en alcance.', { ring: true, rate: 0.4, pierce: 20 }],
        ['Concha Infernal', 45000, 'Anillo devastador: +10 daño, +15 a jefes.', { dmg: 10, moab: 15, rate: 0.6 }],
      ] },
      { name: 'Ritmo', up: [
        ['Disparo Rápido', 100, '25% más rápido.', { rate: 0.75 }],
        ['Ráfaga', 225, '25% más rápido.', { rate: 0.75 }],
        ['Clavo Cañón', 650, 'Evoluciona. +1 daño y +2 penetración.', { dmg: 1, pierce: 2 }],
        ['Tormenta de Púas', 2700, 'x2 velocidad. Habilidad: Tormenta (2 de daño a 200 enemigos).', { rate: 0.5, ability: { n: 'Tormenta de Púas', cd: 40, t: 'storm', dmg: 2, max: 200 } }],
        ['Cloyster Maestro', 18000, 'x2 velocidad, +3 daño.', { rate: 0.5, dmg: 3 }],
      ] },
      { name: 'Alcance', up: [
        ['Púas Largas', 100, '+12 alcance.', { range: 12 }],
        ['Púas Aún Más Largas', 225, '+12 alcance.', { range: 12 }],
        ['Rompecorazas', 680, 'Evoluciona. +3 a Weezing y jefes, detecta camuflados.', { cer: 3, moab: 3, camo: true }],
        ['Cañón Carámbano', 3000, '+1 daño, +4 penetración, +10 alcance.', { dmg: 1, pierce: 4, range: 10 }],
        ['Lluvia de Carámbanos', 22000, '+8 púas, +4 daño, +20 a jefes.', { count: 8, dmg: 4, moab: 20 }],
      ] },
    ],
  },
  swinub: {
    name: 'Swinub', evo: [220, 221, 473], names: ['Swinub', 'Piloswine', 'Mamoswine'], cost: 500, kind: 'pulse', proj: 'ice',
    desc: 'Pulso helado que congela a los enemigos cercanos. No afecta a Numel.',
    base: { range: 75, rate: 2.4, dmg: 1, pierce: 40, dtype: 'cold', freeze: 1.5 },
    paths: [
      { name: 'Ventisca', up: [
        ['Escarcha', 175, 'Los congelados quedan ralentizados al salir.', { slowF: 0.75, slowT: 1.5 }],
        ['Aliento Gélido', 225, 'Congela +0.5s y +10 alcance.', { freeze: 2, range: 10 }],
        ['Nieve Polvo', 1800, 'Evoluciona a Piloswine. +1 daño y pulso más rápido.', { dmg: 1, rate: 0.7 }],
        ['Glaciación', 2800, 'Evoluciona a Mamoswine. Habilidad: congela todo el mapa 6s.', { ability: { n: 'Glaciación', cd: 50, t: 'freezeAll', d: 6 } }],
        ['Edad de Hielo', 28000, '+10 daño, congela también a jefes.', { dmg: 10, freezeMoab: true, moab: 10 }],
      ] },
      { name: 'Permafrost', up: [
        ['Permafrost', 100, 'Ralentiza tras descongelar.', { slowF: 0.6, slowT: 3 }],
        ['Nieve Profunda', 350, 'Ralentiza también a jefes.', { slowMoab: true }],
        ['Granizo', 1500, 'Evoluciona. Carámbanos que dañan a Numel y Bronzor.', { dtype: 'normal' }],
        ['Hielo Cortante', 2200, '+2 daño, +1 a Weezing.', { dmg: 2, cer: 1 }],
        ['Era Glacial', 20000, 'Alcance enorme, +3 daño.', { range: 60, dmg: 3 }],
      ] },
      { name: 'Alcance', up: [
        ['Alcance Ártico', 100, '+18 alcance.', { range: 18 }],
        ['Hielo Fino', 200, 'Detecta camuflados.', { camo: true }],
        ['Fragmento Helado', 1400, 'Evoluciona. +20 objetivos por pulso y más rápido.', { pierce: 20, rate: 0.75 }],
        ['Ventisca', 3500, 'Pulso x2 más rápido.', { rate: 0.5 }],
        ['Colmillo Hielo', 22000, '+6 daño, +20 a jefes, ralentiza jefes.', { dmg: 6, moab: 20, slowMoab: true }],
      ] },
    ],
  },
  grimer: {
    name: 'Grimer', evo: [88, 89], names: ['Grimer', 'Muk'], cost: 275, kind: 'proj', proj: 'sludge',
    desc: 'Lanza lodo que ralentiza a los enemigos. No daña sin mejoras.',
    base: { range: 120, rate: 1.0, dmg: 0, pierce: 1, pspd: 420, dtype: 'normal', slowF: 0.5, slowT: 11, glue: true },
    paths: [
      { name: 'Corrosión', up: [
        ['Lodo Ácido', 200, 'El lodo daña 1 capa por segundo.', { dot: 1 }],
        ['Lodo Corrosivo', 300, 'El lodo afecta y daña a los jefes.', { dotMoab: true, slowMoab: true, slowMoabF: 0.85, dot: 1 }],
        ['Bomba Lodo', 2500, 'Evoluciona a Muk. +2 daño/s y el lodo salpica.', { dot: 2, blast: 25, bpierce: 6 }],
        ['Lodo Disolvente', 5000, '+6 daño/s.', { dot: 6 }],
        ['Muk Tóxico', 22000, 'Lodo letal: +30 daño/s.', { dot: 30 }],
      ] },
      { name: 'Pegajoso', up: [
        ['Lodo Firme', 120, 'El lodo atraviesa +1 enemigo.', { pierce: 1 }],
        ['Lodo Duradero', 340, 'Ralentiza más.', { slowF: 0.4 }],
        ['Lodazal', 1300, 'Evoluciona. Salpica a varios enemigos.', { blast: 30, bpierce: 8 }],
        ['Charca Viscosa', 2200, 'Ralentiza a los jefes.', { slowMoab: true, slowMoabF: 0.7 }],
        ['Mar de Lodo', 30000, 'Casi detiene a todo, incluso jefes.', { slowF: 0.2, slowMoabF: 0.5, blast: 20, bpierce: 20 }],
      ] },
      { name: 'Velocidad', up: [
        ['Lodo Veloz', 100, 'Dispara 30% más rápido.', { rate: 0.7 }],
        ['Ráfaga de Lodo', 250, 'Dispara 2 proyectiles.', { count: 1, spread: 8 }],
        ['Lanzalodo', 1400, 'Evoluciona. +2 proyectiles, detecta camuflados.', { count: 2, camo: true }],
        ['Diluvio', 3000, 'Dispara muchísimo más rápido.', { rate: 0.4 }],
        ['Ola de Lodo', 15000, 'El lodo empuja hacia atrás y aturde.', { knock: 40, stunT: 0.4, dot: 3 }],
      ] },
    ],
  },
  horsea: {
    name: 'Horsea', evo: [116, 117, 230], names: ['Horsea', 'Seadra', 'Kingdra'], cost: 350, kind: 'hitscan', proj: 'water',
    desc: 'Francotirador: dispara agua a cualquier punto del mapa.',
    base: { range: 9999, rate: 1.6, dmg: 2, pierce: 1, dtype: 'sharp' },
    paths: [
      { name: 'Potencia', up: [
        ['Hidrobomba', 350, '+2 daño. Daña a Bronzor.', { dmg: 2, dtype: 'normal' }],
        ['Agua Pesada', 1300, '+3 daño.', { dmg: 3 }],
        ['Hidrocañón', 2500, 'Evoluciona a Seadra. +8 daño y +10 a Weezing.', { dmg: 8, cer: 10 }],
        ['Danza Dragón', 6000, 'Evoluciona a Kingdra. +20 daño, +30 a jefes.', { dmg: 20, moab: 30 }],
        ['Kingdra Supremo', 32000, '+40 daño, +150 a jefes.', { dmg: 40, moab: 150 }],
      ] },
      { name: 'Puntería', up: [
        ['Ojo Nocturno', 300, 'Detecta camuflados.', { camo: true }],
        ['Ráfaga', 450, 'Dispara 30% más rápido.', { rate: 0.7 }],
        ['Metralla', 3000, 'Evoluciona. El impacto suelta metralla.', { frags: 5, fragDmg: 1 }],
        ['Tirador Élite', 5000, 'x2 velocidad.', { rate: 0.5 }],
        ['Kingdra Élite', 14000, 'x2 velocidad, +4 daño. Habilidad: Bomba Agua (1000 al jefe más fuerte).', { rate: 0.5, dmg: 4, ability: { n: 'Bomba Agua', cd: 45, t: 'smite', dmg: 1000 } }],
      ] },
      { name: 'Apoyo', up: [
        ['Tinta', 250, 'Aturde enemigos 0.3s.', { stunT: 0.3 }],
        ['Chorro Rápido', 400, 'Dispara 20% más rápido.', { rate: 0.8 }],
        ['Pistola Agua', 2400, 'Evoluciona. Aturde también a jefes 1s.', { stunMoab: 1 }],
        ['Tsunami', 7000, '+4 daño. Habilidad: Tsunami (50 de daño a todos).', { dmg: 4, ability: { n: 'Tsunami', cd: 50, t: 'storm', dmg: 50, max: 999 } }],
        ['Rey del Océano', 24000, '+10 daño. Ralentiza para siempre a lo que golpea.', { slowMoab: true, slowMoabF: 0.6, slowF: 0.6, slowT: 999, dmg: 10 }],
      ] },
    ],
  },
  abra: {
    name: 'Abra', evo: [63, 64, 65], names: ['Abra', 'Kadabra', 'Alakazam'], cost: 375, kind: 'proj', proj: 'psy',
    desc: 'Ondas psíquicas que dañan a Bronzor. No afectan a Stunky.',
    base: { range: 130, rate: 1.1, dmg: 1, pierce: 2, pspd: 380, dtype: 'magic' },
    paths: [
      { name: 'Psíquico', up: [
        ['Bola Sombra', 150, '+2 penetración, +10 alcance.', { pierce: 2, range: 10 }],
        ['Psicorrayo', 600, '+1 daño y 15% más rápido.', { dmg: 1, rate: 0.85 }],
        ['Psicocarga', 1300, 'Evoluciona a Kadabra. Los rayos rebotan entre enemigos.', { bounce: true, pierce: 6 }],
        ['Psicoataque', 10000, 'Evoluciona a Alakazam. +3 daño, +10 penetración.', { dmg: 3, pierce: 10 }],
        ['Alakazam Supremo', 32000, '+5 daño. Habilidad: Premonición (200 de daño a todos).', { dmg: 5, ability: { n: 'Premonición', cd: 60, t: 'storm', dmg: 200, max: 999 } }],
      ] },
      { name: 'Fuego', up: [
        ['Fuego Fatuo', 300, 'Añade una llamarada que quema enemigos cercanos.', { flame: true, flameDmg: 1 }],
        ['Lanzallamas', 900, 'Llamarada más potente (+1).', { flameDmg: 1 }],
        ['Teletransporte', 3000, 'Evoluciona. Detecta camuflados, +1 daño.', { camo: true, dmg: 1 }],
        ['Bola Fuego', 4000, 'Llamarada +3.', { flameDmg: 3 }],
        ['Inferno', 40000, 'Llamarada colosal +12, +40 alcance.', { flameDmg: 12, range: 40 }],
      ] },
      { name: 'Mente', up: [
        ['Visión Mental', 150, '+20 alcance.', { range: 20 }],
        ['Ojo Mental', 300, 'Detecta camuflados.', { camo: true }],
        ['Cambio de Banda', 2000, 'Evoluciona. Ataque doble más rápido.', { count: 1, rate: 0.7, spread: 10 }],
        ['Psíquico Total', 4000, '+2 daño, +2 penetración, x1.5 velocidad.', { dmg: 2, pierce: 2, rate: 0.66 }],
        ['Mente Maestra', 26000, '+6 daño, +20 a jefes.', { dmg: 6, moab: 20 }],
      ] },
    ],
  },
  froakie: {
    name: 'Froakie', evo: [656, 657, 658], names: ['Froakie', 'Frogadier', 'Greninja'], cost: 400, kind: 'proj', proj: 'shuriken',
    desc: 'Ninja rápido que detecta camuflados de serie.',
    base: { range: 125, rate: 0.65, dmg: 1, pierce: 2, pspd: 560, dtype: 'sharp', camo: true },
    paths: [
      { name: 'Shuriken', up: [
        ['Shuriken Afilado', 300, '+2 penetración.', { pierce: 2 }],
        ['Shuriken de Agua', 350, 'Ataca 40% más rápido.', { rate: 0.6 }],
        ['Doble Shuriken', 850, 'Evoluciona a Frogadier. 2 shurikens.', { count: 1, spread: 10 }],
        ['Shuriken Gigante', 2750, 'Evoluciona a Greninja. 4 shurikens, +1 daño.', { count: 2, dmg: 1 }],
        ['Gran Maestro Ninja', 35000, '8 shurikens, +4 daño, x2 velocidad.', { count: 4, dmg: 4, rate: 0.5 }],
      ] },
      { name: 'Sigilo', up: [
        ['Distracción', 350, 'Empuja a los enemigos hacia atrás.', { knock: 25 }],
        ['Contraataque', 500, 'Shurikens que persiguen. +2 penetración.', { homing: true, pierce: 2 }],
        ['Bomba Humo', 900, 'Evoluciona. Ralentiza y aturde un instante.', { slowF: 0.7, slowT: 1, stunT: 0.2 }],
        ['Doble Equipo', 5000, 'Habilidad: Doble Equipo (x3 velocidad 10s).', { rate: 0.75, ability: { n: 'Doble Equipo', cd: 40, t: 'frenzy', x: 0.33, d: 10 } }],
        ['Ninja Fantasma', 25000, '+2 daño, +10 a Weezing y jefes.', { moab: 10, cer: 10, dmg: 2 }],
      ] },
      { name: 'Explosivos', up: [
        ['Mayor Alcance', 200, '+20 alcance.', { range: 20 }],
        ['Bomba Sigilosa', 500, '+4 daño a jefes.', { moab: 4 }],
        ['Bomba Pegajosa', 1500, 'Evoluciona. +12 a jefes.', { moab: 12 }],
        ['Bomba Ninja', 4000, '+30 a jefes, +1 daño.', { moab: 30, dmg: 1 }],
        ['Shuriken Supremo', 40000, '+300 a jefes.', { moab: 300 }],
      ] },
    ],
  },
  bulbasaur: {
    name: 'Bulbasaur', evo: [1, 2, 3], names: ['Bulbasaur', 'Ivysaur', 'Venusaur'], cost: 400, kind: 'proj', proj: 'leaf',
    desc: 'Lanza 3 hojas afiladas en abanico.',
    base: { range: 125, rate: 1.1, dmg: 1, pierce: 1, pspd: 480, dtype: 'sharp', count: 3, spread: 16 },
    paths: [
      { name: 'Hojas', up: [
        ['Hoja Afilada', 250, '+1 hoja.', { count: 1 }],
        ['Hoja Mágica', 450, 'Hojas que persiguen y atraviesan +1.', { homing: true, pierce: 1 }],
        ['Látigo Cepa', 1100, 'Evoluciona a Ivysaur. Daña a Bronzor, +2 a Weezing.', { cer: 2, dtype: 'normal' }],
        ['Planta Feroz', 4500, 'Evoluciona a Venusaur. +2 daño y +2 hojas.', { dmg: 2, count: 2 }],
        ['Planta Maestra', 30000, 'Hojas +8 daño, +12 a jefes.', { dmg: 8, moab: 12 }],
      ] },
      { name: 'Clima', up: [
        ['Día Soleado', 250, 'Ataca 20% más rápido.', { rate: 0.8 }],
        ['Viento Cortante', 350, 'Ataca 20% más rápido.', { rate: 0.8 }],
        ['Rayo Solar', 1650, 'Evoluciona. +10 penetración, +2 daño.', { pierce: 10, dmg: 2 }],
        ['Tormenta Solar', 3500, 'Habilidad: Rayo Solar (30 de daño a todos).', { ability: { n: 'Rayo Solar', cd: 45, t: 'storm', dmg: 30, max: 999 } }],
        ['Gaia', 38000, 'x2 velocidad, +6 daño.', { rate: 0.5, dmg: 6 }],
      ] },
      { name: 'Naturaleza', up: [
        ['Hierba Lazo', 150, '+15 alcance.', { range: 15 }],
        ['Polvo Veneno', 300, 'Envenena: 1 daño/s.', { dot: 1 }],
        ['Somnífero', 1500, 'Evoluciona. Ralentiza a los golpeados.', { slowF: 0.6, slowT: 2 }],
        ['Drenadoras', 3000, 'Detecta camuflados y gana +1$ extra por cada derrota.', { camo: true, bounty: 1 }],
        ['Esporas Vitales', 24000, 'Veneno +5/s que afecta a jefes.', { dot: 5, dotMoab: true }],
      ] },
    ],
  },
  dratini: {
    name: 'Dratini', evo: [147, 148, 149], names: ['Dratini', 'Dragonair', 'Dragonite'], cost: 2500, kind: 'proj', proj: 'dragon',
    desc: 'Dragón de cadencia altísima. Caro pero letal.',
    base: { range: 160, rate: 0.065, dmg: 1, pierce: 1, pspd: 800, dtype: 'sharp' },
    paths: [
      { name: 'Láser', up: [
        ['Rayo Dragón', 2500, '+1 penetración, ataque de energía.', { pierce: 1, dtype: 'energy' }],
        ['Pulso Dragón', 4500, '+2 penetración, +1 daño.', { pierce: 2, dmg: 1 }],
        ['Ciclón Dragón', 22000, 'Evoluciona a Dragonair. Daña todo tipo, +2 daño, +3 penetración.', { pierce: 3, dmg: 2, dtype: 'normal' }],
        ['Hiperrayo', 95000, 'Evoluciona a Dragonite. +12 daño, +20 a jefes.', { dmg: 12, moab: 20, pierce: 5 }],
        ['Dragonite Supremo', 400000, '+60 daño, +200 a jefes.', { dmg: 60, moab: 200 }],
      ] },
      { name: 'Vuelo', up: [
        ['Golpe Aéreo', 1000, '+1 a jefes, +10 alcance.', { moab: 1, range: 10 }],
        ['Danza Dragón', 1500, 'Ataques 25% más rápidos.', { rate: 0.75 }],
        ['Garra Dragón', 9000, 'Evoluciona. Ataque doble, +1 daño.', { count: 1, spread: 6, dmg: 1 }],
        ['Enfado', 20000, '+3 daño. Habilidad: Enfado (x3 velocidad 12s).', { dmg: 3, ability: { n: 'Enfado', cd: 60, t: 'frenzy', x: 0.33, d: 12 } }],
        ['Dragón Ancestral', 100000, 'x2 velocidad, +8 daño.', { rate: 0.5, dmg: 8 }],
      ] },
      { name: 'Visión', up: [
        ['Ojo Dragón', 3000, 'Detecta camuflados, +30 alcance.', { camo: true, range: 30 }],
        ['Escamas', 1200, '+1 a Weezing.', { cer: 1 }],
        ['Ráfaga Dragón', 10000, 'Evoluciona. Proyectiles que persiguen, +2 penetración.', { homing: true, pierce: 2 }],
        ['Cometa Draco', 25000, '+5 daño.', { dmg: 5 }],
        ['Meteoro Draco', 90000, '+50 a jefes, +5 daño. Habilidad: Cometa (3000 al jefe más fuerte).', { moab: 50, dmg: 5, ability: { n: 'Cometa Draco', cd: 40, t: 'smite', dmg: 3000 } }],
      ] },
    ],
  },
  meowth: {
    name: 'Meowth', evo: [52, 53], names: ['Meowth', 'Persian'], cost: 1150, kind: 'farm', proj: 'coin',
    desc: 'Día de Pago: genera dinero cada ronda.',
    base: { range: 60, rate: 1, income: 80 },
    paths: [
      { name: 'Paga Extra', up: [
        ['Moneda Extra', 500, '+40$ por ronda.', { income: 40 }],
        ['Bolsa de Monedas', 600, '+60$ por ronda.', { income: 60 }],
        ['Día de Pago', 3000, 'Evoluciona a Persian. +200$ por ronda.', { income: 200 }],
        ['Mina de Oro', 19000, '+600$ por ronda.', { income: 600 }],
        ['Rey Midas', 115000, '+3500$ por ronda.', { income: 3500 }],
      ] },
      { name: 'Banco', up: [
        ['Ahorro', 300, '+15% de ingresos.', { incMul: 0.15 }],
        ['Inversión', 800, '+25% de ingresos.', { incMul: 0.25 }],
        ['Banco Persian', 3500, 'Evoluciona. +60$/ronda. Habilidad: Retiro (+1500$).', { income: 60, ability: { n: 'Retiro', cd: 60, t: 'cash', amt: 1500 } }],
        ['Banco Central', 7500, '+50% ingresos. Retiro de 3000$.', { incMul: 0.5, ability: { n: 'Retiro', cd: 60, t: 'cash', amt: 3000 } }],
        ['Imperio', 100000, '+100% ingresos. Retiro de 12000$.', { incMul: 1, ability: { n: 'Retiro Imperial', cd: 60, t: 'cash', amt: 12000 } }],
      ] },
      { name: 'Amuleto', up: [
        ['Amuleto Moneda', 250, '+5% dinero por derrotar enemigos (global).', { bPop: 0.05 }],
        ['Cara Simpática', 400, '+5% dinero por derrotas.', { bPop: 0.05 }],
        ['Paga Global', 2700, 'Evoluciona. +10% por derrotas, +80$ ronda.', { bPop: 0.1, income: 80 }],
        ['Mercado Negro', 8000, '+15% por derrotas.', { bPop: 0.15 }],
        ['Gato de la Fortuna', 45000, '+30% por derrotas, +1000$ ronda.', { bPop: 0.3, income: 1000 }],
      ] },
    ],
  },
  ferroseed: {
    name: 'Ferroseed', evo: [597, 598], names: ['Ferroseed', 'Ferrothorn'], cost: 1000, kind: 'spikes', proj: 'spikes',
    desc: 'Coloca montones de púas sobre el camino. Golpean camuflados.',
    base: { range: 95, rate: 1.6, dmg: 1, pierce: 5, dtype: 'sharp', life: 30, count: 1 },
    paths: [
      { name: 'Púas', up: [
        ['Púas Afiladas', 400, '+2 penetración por montón.', { pierce: 2 }],
        ['Púas Acero', 500, '+3 penetración, dañan a Bronzor.', { pierce: 3, dtype: 'normal' }],
        ['Cabeza de Hierro', 2500, 'Evoluciona a Ferrothorn. +1 daño, +3 a jefes.', { dmg: 1, moab: 3 }],
        ['Púas Tóxicas', 5500, '+2 daño, +4 a jefes.', { dmg: 2, moab: 4 }],
        ['Ferrothorn Supremo', 40000, '+10 daño, +20 a jefes.', { dmg: 10, moab: 20 }],
      ] },
      { name: 'Producción', up: [
        ['Producción Rápida', 600, '20% más rápido.', { rate: 0.8 }],
        ['Más Rápido', 800, '25% más rápido.', { rate: 0.75 }],
        ['Púas Dobles', 2500, 'Evoluciona. 2 montones a la vez.', { count: 1 }],
        ['Lluvia de Púas', 5000, '25% más rápido. Habilidad: cubre todo el camino de púas.', { rate: 0.75, ability: { n: 'Lluvia de Púas', cd: 40, t: 'spikeAll' } }],
        ['Fábrica Infinita', 30000, 'x2 velocidad, +5 penetración.', { rate: 0.5, pierce: 5 }],
      ] },
      { name: 'Duración', up: [
        ['Púas Duraderas', 150, 'Duran 20s más.', { life: 20 }],
        ['Púas Densas', 350, '+2 penetración.', { pierce: 2 }],
        ['Púas Largas', 1200, 'Evoluciona. +30 alcance, +3 penetración.', { range: 30, pierce: 3 }],
        ['Púas Permanentes', 2000, 'Duran 40s más.', { life: 40 }],
        ['Mina de Púas', 30000, 'Cada montón explota al agotarse (300 de daño en área).', { mine: 300 }],
      ] },
    ],
  },
  magnemite: {
    name: 'Magnemite', evo: [81, 82, 462], names: ['Magnemite', 'Magneton', 'Magnezone'], cost: 400, kind: 'proj', proj: 'spark',
    desc: 'Dispara chispas eléctricas rápidas. No afectan a Stunky.',
    base: { range: 135, rate: 0.55, dmg: 1, pierce: 2, pspd: 650, dtype: 'energy' },
    paths: [
      { name: 'Eléctrico', up: [
        ['Chispa', 250, '+1 penetración y +10 alcance.', { pierce: 1, range: 10 }],
        ['Onda Trueno', 400, 'Paraliza 0.25s.', { stunT: 0.25 }],
        ['Rayo en Cadena', 1300, 'Evoluciona a Magneton. Rayos en cadena (+4 saltos).', { chain: 4 }],
        ['Electrocañón', 4500, 'Evoluciona a Magnezone. +2 daño, +4 saltos, aturde jefes.', { dmg: 2, chain: 4, stunMoab: 0.3 }],
        ['Magnezone Supremo', 35000, '+8 daño, +10 saltos, +10 a jefes.', { dmg: 8, chain: 10, moab: 10 }],
      ] },
      { name: 'Magnetismo', up: [
        ['Imán', 300, '20% más rápido.', { rate: 0.8 }],
        ['Levitón', 500, 'Detecta camuflados.', { camo: true }],
        ['Magnetismo', 1600, 'Evoluciona. Ralentiza a lo que golpea, incluso jefes.', { slowMoab: true, slowMoabF: 0.7, slowF: 0.7, slowT: 1 }],
        ['Bomba Imán', 5000, '+20 a jefes.', { moab: 20 }],
        ['Tormenta Magnética', 30000, '+3 daño. Habilidad: Pulso EM (100 de daño y aturde a todos 3s).', { dmg: 3, ability: { n: 'Pulso EM', cd: 60, t: 'storm', dmg: 100, max: 999, stun: 3 } }],
      ] },
      { name: 'Fijación', up: [
        ['Fijar Blanco', 200, '+20 alcance.', { range: 20 }],
        ['Cañón Rápido', 500, '25% más rápido.', { rate: 0.75 }],
        ['Electrocañón Z', 2500, 'Evoluciona. Disparo explosivo de energía.', { blast: 30, bpierce: 15, dmg: 1 }],
        ['Hiperrayo', 6000, '+3 daño, +5 a jefes.', { dmg: 3, moab: 5 }],
        ['Cañón Gauss', 40000, '+15 daño, +40 a jefes.', { dmg: 15, moab: 40 }],
      ] },
    ],
  },
  natu: {
    name: 'Natu', evo: [177, 178], names: ['Natu', 'Xatu'], cost: 1000, kind: 'support', proj: 'psy',
    desc: 'Apoyo: mejora a las torres de su alrededor (+10% alcance).',
    base: { range: 120, rate: 0.6, dmg: 2, pierce: 3, pspd: 420, dtype: 'magic', bRange: 0.1 },
    paths: [
      { name: 'Visión', up: [
        ['Previsión', 400, '+15% alcance a las torres cercanas.', { bRange: 0.15 }],
        ['Ojo Místico', 800, 'Las torres cercanas detectan camuflados.', { bCamo: true }],
        ['Premonición', 2500, 'Evoluciona a Xatu. Torres cercanas 15% más rápidas.', { bRate: 0.85 }],
        ['Teletransporte', 6000, 'Torres cercanas: +1 penetración, 10% más rápidas.', { bPierce: 1, bRate: 0.9 }],
        ['Xatu Oráculo', 25000, 'Torres cercanas: +2 daño.', { bDmg: 2 }],
      ] },
      { name: 'Mercado', up: [
        ['Trueque', 300, 'Torres y mejoras cercanas 10% más baratas.', { bDisc: 0.1 }],
        ['Mercadillo', 1000, '+10% más de descuento.', { bDisc: 0.1 }],
        ['Mercado Psíquico', 4000, 'Evoluciona. +300$ por ronda.', { income: 300 }],
        ['Gran Bazar', 8000, '+1000$ por ronda.', { income: 1000 }],
        ['Centro Pokémon', 35000, '+2000$ y recupera 25 vidas por ronda.', { income: 2000, heal: 25 }],
      ] },
      { name: 'Energía', up: [
        ['Fuerza Mental', 500, 'Torres cercanas pueden dañar a todo tipo.', { bNormal: true }],
        ['Radar', 600, '+20 alcance de aura.', { range: 20 }],
        ['Psicoonda', 2500, 'Evoluciona. Xatu ataca con ondas psíquicas.', { attack: true }],
        ['Ondas Mentales', 6000, 'Torres cercanas: +5 daño a jefes.', { bMoab: 5 }],
        ['Mente Colmena', 30000, 'Torres cercanas: +15 a jefes, +1 daño.', { bMoab: 15, bDmg: 1 }],
      ] },
    ],
  },
  squirtle: {
    name: 'Squirtle', evo: [7, 8, 9], names: ['Squirtle', 'Wartortle', 'Blastoise'], cost: 325, kind: 'proj', proj: 'bubble', water: true,
    desc: 'ACUÁTICO: sólo se coloca en agua. Burbujas que persiguen a su objetivo.',
    base: { range: 120, rate: 0.8, dmg: 1, pierce: 2, pspd: 480, dtype: 'sharp', homing: true },
    paths: [
      { name: 'Hidro', up: [
        ['Burbuja', 150, '+1 penetración.', { pierce: 1 }],
        ['Radar Acuático', 300, 'Detecta camuflados y +20 alcance.', { camo: true, range: 20 }],
        ['Hidrobomba', 1000, 'Evoluciona a Wartortle. +1 daño, +4 penetración, daña todo tipo.', { dmg: 1, pierce: 4, dtype: 'normal' }],
        ['Cañones Gemelos', 3500, 'Evoluciona a Blastoise. 2 chorros, +2 daño, +5 a jefes.', { count: 1, spread: 8, dmg: 2, moab: 5 }],
        ['Blastoise Leviatán', 30000, '+6 daño, +20 a jefes. Habilidad: Hidrocañón (300 de daño a todos).', { dmg: 6, moab: 20, ability: { n: 'Hidrocañón', cd: 50, t: 'storm', dmg: 300, max: 999 } }],
      ] },
      { name: 'Torbellino', up: [
        ['Remolino', 200, 'Ataca 20% más rápido.', { rate: 0.8 }],
        ['Corriente', 350, 'Ataca 20% más rápido.', { rate: 0.8 }],
        ['Torbellino', 1400, 'Evoluciona. Las burbujas estallan en área.', { blast: 26, bpierce: 8, dtype: 'normal' }],
        ['Maremoto', 4000, 'Empuja y aturde; 30% más rápido.', { knock: 30, stunT: 0.3, rate: 0.7 }],
        ['Diluvio Eterno', 25000, 'x2.5 velocidad, +4 daño.', { rate: 0.4, dmg: 4 }],
      ] },
      { name: 'Concha', up: [
        ['Concha Dura', 100, '+20 alcance.', { range: 20 }],
        ['Acua Jet', 250, 'Burbujas veloces, +2 penetración.', { pspd: 1.5, pierce: 2 }],
        ['Acua Cola', 1200, 'Evoluciona. +4 a Weezing y jefes.', { cer: 4, moab: 4 }],
        ['Rompecoraza', 3000, '+3 daño, +10 a Weezing y jefes.', { dmg: 3, cer: 10, moab: 10 }],
        ['Cañón Supremo', 32000, '+8 daño, +60 a jefes. Habilidad: Cañón (2000 al jefe más fuerte).', { dmg: 8, moab: 60, ability: { n: 'Cañón Hidro', cd: 35, t: 'smite', dmg: 2000 } }],
      ] },
    ],
  },
  magikarp: {
    name: 'Magikarp', evo: [129, 130], names: ['Magikarp', 'Gyarados'], cost: 450, kind: 'proj', proj: 'splash', water: true,
    desc: 'ACUÁTICO: sólo se coloca en agua. Parece inútil… hasta que evoluciona.',
    base: { range: 130, rate: 1.0, dmg: 1, pierce: 3, pspd: 500, dtype: 'sharp', count: 2, spread: 12 },
    paths: [
      { name: 'Furia', up: [
        ['Placaje', 250, '+2 penetración.', { pierce: 2 }],
        ['Azote', 400, '+1 daño.', { dmg: 1 }],
        ['Hiperrayo', 1600, 'Evoluciona a Gyarados. Rayos explosivos que dañan todo tipo.', { dmg: 2, dtype: 'normal', blast: 25, bpierce: 12 }],
        ['Furia Dragón', 5000, '+2 daño, +15 a jefes.', { dmg: 2, moab: 15 }],
        ['Gyarados Furioso', 45000, '+10 daño, +40 a jefes. Habilidad: Hiperrayo Final (300 a todos).', { dmg: 10, moab: 40, ability: { n: 'Hiperrayo Final', cd: 45, t: 'storm', dmg: 300, max: 999 } }],
      ] },
      { name: 'Tesoro', up: [
        ['Escamas Doradas', 500, '+60$ por ronda.', { income: 60 }],
        ['Mercader del Mar', 1200, '+150$ por ronda.', { income: 150 }],
        ['Gyarados Mercante', 3000, 'Evoluciona. +400$ por ronda.', { income: 400 }],
        ['Flota Dorada', 9000, '+1000$ por ronda.', { income: 1000 }],
        ['Rey de los Mares', 40000, '+3000$ por ronda y +10% por derrotas.', { income: 3000, bPop: 0.1 }],
      ] },
      { name: 'Cascada', up: [
        ['Más Agua', 200, 'Ataca 20% más rápido.', { rate: 0.8 }],
        ['Doble Chorro', 350, '+1 chorro.', { count: 1 }],
        ['Cascada', 1500, 'Evoluciona. Daña todo tipo, +1 daño, 30% más rápido.', { dtype: 'normal', dmg: 1, rate: 0.7 }],
        ['Garfio Marino', 4500, 'Habilidad: Garfio (1500 al jefe más fuerte).', { ability: { n: 'Garfio Marino', cd: 20, t: 'smite', dmg: 1500 } }],
        ['Torbellino Marino', 28000, 'x2 velocidad, +4 daño, +30 a jefes.', { rate: 0.5, dmg: 4, moab: 30 }],
      ] },
    ],
  },
};
export const TOWER_ORDER = ['pidgey', 'cubone', 'geodude', 'shellder', 'swinub', 'grimer', 'horsea', 'squirtle', 'magikarp', 'magnemite', 'abra', 'froakie', 'bulbasaur', 'dratini', 'meowth', 'ferroseed', 'natu'];
// Clases de Pokémon (como las familias de torres de los TD clásicos)
export const CLASSES = {
  basic: { n: 'Básicos', d: 'Ataques directos, baratos y fiables.', col: '#e3350d', icon: '⚔️' },
  tactic: { n: 'Tácticos', d: 'Francotiradores, agua y artillería.', col: '#2f9e44', icon: '🎯' },
  mystic: { n: 'Místicos', d: 'Poderes psíquicos, naturaleza y dragones.', col: '#8a5ad6', icon: '🔮' },
  support: { n: 'Apoyo', d: 'Dinero, púas y mejoras para el equipo.', col: '#e8a50f', icon: '🛡️' },
};
export const CLASS_ORDER = Object.keys(CLASSES);
export const TOWER_CLASS = { pidgey: 'basic', cubone: 'basic', geodude: 'basic', shellder: 'basic', swinub: 'basic', grimer: 'basic', horsea: 'tactic', squirtle: 'tactic', magikarp: 'tactic', magnemite: 'tactic', abra: 'mystic', froakie: 'mystic', bulbasaur: 'mystic', dratini: 'mystic', meowth: 'support', ferroseed: 'support', natu: 'support' };
// nivel de entrenador necesario para desbloquear cada Pokémon
export const TOWER_UNLOCK = { pidgey: 1, cubone: 1, geodude: 2, shellder: 2, horsea: 3, grimer: 3, abra: 4, squirtle: 4, swinub: 5, magikarp: 5, bulbasaur: 6, magnemite: 7, froakie: 8, meowth: 9, ferroseed: 10, natu: 11, dratini: 13 };
// XP de Pokémon para desbloquear cada nivel de mejora (el nivel 1 de cada ruta viene desbloqueado)
const UPG_XP = [0, 90, 300, 1000, 3200];
export function upgradeXp(key, tier) { const f = Math.min(2.2, Math.max(0.7, TOWERS[key].cost / 400)); return Math.round(UPG_XP[tier] * f / 10) * 10; }
export const TOWER_CAT = { pidgey: 'Ataque', cubone: 'Ataque', geodude: 'Ataque', shellder: 'Ataque', swinub: 'Control', grimer: 'Control', horsea: 'Precisión', abra: 'Psíquico', froakie: 'Ataque', bulbasaur: 'Planta', magnemite: 'Eléctrico', dratini: 'Élite', meowth: 'Apoyo', ferroseed: 'Apoyo', natu: 'Apoyo', squirtle: 'Acuático', magikarp: 'Acuático' };

// ====== Héroes (suben de nivel solos, 1 por partida) ======
// lv[i] = [texto, efectos] para el nivel i (1..20). Efectos como las mejoras; ability añade/reemplaza habilidad.
export const HEROES = {
  pikachu: {
    id: 'pikachu', name: 'Pikachu', evo: [25, 26], names: ['Pikachu', 'Raichu'], evoAt: [20], cost: 600, unlock: 0, kind: 'zap', proj: 'zap', col: '#f2c230', role: 'Equilibrado',
    desc: 'Rayos en cadena que saltan entre enemigos. Fácil de usar y bueno en cualquier mapa.',
    base: { range: 130, rate: 0.85, dmg: 1, pierce: 1, chain: 3, dtype: 'energy' },
    lv: [null,
      ['Impactrueno: rayo que salta entre 3 enemigos.', {}],
      ['+1 salto.', { chain: 1 }],
      ['Habilidad: Chispazo (10 de daño a 40 enemigos).', { ability: { n: 'Chispazo', cd: 35, t: 'storm', dmg: 10, max: 40 } }],
      ['+10 alcance, más rápido.', { range: 10, rate: 0.85 }],
      ['+1 daño.', { dmg: 1 }],
      ['Detecta camuflados.', { camo: true }],
      ['+2 saltos.', { chain: 2 }],
      ['+1 daño, más rápido.', { dmg: 1, rate: 0.85 }],
      ['Aturde a los débiles.', { stunT: 0.3 }],
      ['Habilidad: Trueno (80 de daño a todos y aturde 2 s).', { ability: { n: 'Trueno', cd: 60, t: 'storm', dmg: 80, max: 999, stun: 2 } }],
      ['+2 saltos.', { chain: 2 }],
      ['+2 daño a jefes.', { moab: 2 }],
      ['+1 daño.', { dmg: 1 }],
      ['Más rápido.', { rate: 0.8 }],
      ['+3 saltos.', { chain: 3 }],
      ['+5 a jefes.', { moab: 5 }],
      ['+2 daño.', { dmg: 2 }],
      ['Chispazo potente (40 de daño).', { ability: { n: 'Chispazo', cd: 35, t: 'storm', dmg: 40, max: 40 } }],
      ['Más rápido, +10 a jefes.', { rate: 0.8, moab: 10 }],
      ['Evoluciona a Raichu: +5 daño, +10 saltos.', { dmg: 5, chain: 10 }],
    ],
  },
  charmander: {
    id: 'charmander', name: 'Charmander', evo: [4, 5, 6], names: ['Charmander', 'Charmeleon', 'Charizard'], evoAt: [10, 20], cost: 750, unlock: 1500, kind: 'proj', proj: 'fire', col: '#ff7a2a', role: 'Fuego',
    desc: 'Ascuas que queman a lo largo del tiempo. Arrasa grupos y se vuelve un dragón temible.',
    base: { range: 120, rate: 0.7, dmg: 1, pierce: 3, pspd: 520, dtype: 'normal', dot: 1, psize: 1 },
    lv: [null,
      ['Ascuas: quema a los enemigos (1/s).', {}],
      ['+1 penetración.', { pierce: 1 }],
      ['Habilidad: Lanzallamas (30 de daño a 30 enemigos).', { ability: { n: 'Lanzallamas', cd: 40, t: 'storm', dmg: 30, max: 30 } }],
      ['Más rápido.', { rate: 0.85 }],
      ['+1 quemadura.', { dot: 1 }],
      ['+15 alcance.', { range: 15 }],
      ['+2 penetración, ascuas grandes.', { pierce: 2, psize: 1.3 }],
      ['+1 daño.', { dmg: 1 }],
      ['La quemadura afecta a jefes.', { dotMoab: true }],
      ['Evoluciona a Charmeleon: +1 daño, más rápido.', { dmg: 1, rate: 0.85 }],
      ['Habilidad: Llamarada (2.500 de daño al más fuerte).', { ability: { n: 'Llamarada', cd: 45, t: 'smite', dmg: 2500 } }],
      ['+2 quemadura.', { dot: 2 }],
      ['Disparo doble.', { count: 1, spread: 8 }],
      ['+4 a jefes.', { moab: 4 }],
      ['Más rápido.', { rate: 0.8 }],
      ['+3 penetración, +1 daño.', { pierce: 3, dmg: 1 }],
      ['Detecta camuflados.', { camo: true }],
      ['+4 quemadura.', { dot: 4 }],
      ['Lanzallamas infernal (150 de daño).', { ability: { n: 'Lanzallamas', cd: 40, t: 'storm', dmg: 150, max: 30 } }],
      ['Evoluciona a Charizard: +4 daño, +10 a jefes.', { dmg: 4, moab: 10, psize: 1.8 }],
    ],
  },
  riolu: {
    id: 'riolu', name: 'Riolu', evo: [447, 448], names: ['Riolu', 'Lucario'], evoAt: [8], cost: 800, unlock: 2000, kind: 'proj', proj: 'aura', col: '#3f7fe0', role: 'Antijefes',
    desc: 'Esferas aurales teledirigidas que nunca fallan. Ve a los camuflados y destroza jefes.',
    base: { range: 150, rate: 1.0, dmg: 2, pierce: 1, pspd: 600, dtype: 'normal', homing: true, camo: true, moab: 2 },
    lv: [null,
      ['Esfera Aural: proyectil teledirigido. Detecta camuflados.', {}],
      ['+1 daño a jefes.', { moab: 1 }],
      ['Habilidad: Palmeo (1.000 de daño al más fuerte).', { ability: { n: 'Palmeo', cd: 30, t: 'smite', dmg: 1000 } }],
      ['+20 alcance.', { range: 20 }],
      ['Más rápido.', { rate: 0.8 }],
      ['+2 daño.', { dmg: 2 }],
      ['+3 a jefes.', { moab: 3 }],
      ['Evoluciona a Lucario: +2 daño, +1 penetración.', { dmg: 2, pierce: 1 }],
      ['Más rápido.', { rate: 0.8 }],
      ['Habilidad: Velocidad Extrema (ataca x3 durante 8 s).', { ability: { n: 'Velocidad Extrema', cd: 50, t: 'frenzy', d: 8, x: 0.33 } }],
      ['+5 a jefes.', { moab: 5 }],
      ['+2 daño.', { dmg: 2 }],
      ['Aturde a los jefes 0,3 s.', { stunMoab: 0.3 }],
      ['Más rápido.', { rate: 0.8 }],
      ['Palmeo potente (6.000 de daño).', { ability: { n: 'Palmeo', cd: 30, t: 'smite', dmg: 6000 } }],
      ['+10 a jefes.', { moab: 10 }],
      ['+30 alcance.', { range: 30 }],
      ['+4 daño.', { dmg: 4 }],
      ['Más rápido.', { rate: 0.75 }],
      ['Aura máxima: +20 a jefes, +5 daño.', { moab: 20, dmg: 5 }],
    ],
  },
  gastly: {
    id: 'gastly', name: 'Gastly', evo: [92, 93, 94], names: ['Gastly', 'Haunter', 'Gengar'], evoAt: [7, 15], cost: 700, unlock: 2500, kind: 'proj', proj: 'shadow', col: '#8a5ad6', role: 'Maldiciones',
    desc: 'Bolas sombrías que atraviesan filas enteras y maldicen a los jefes con daño continuo.',
    base: { range: 125, rate: 1.1, dmg: 1, pierce: 6, pspd: 420, dtype: 'magic', psize: 1.2 },
    lv: [null,
      ['Bola Sombra: atraviesa 6 enemigos.', {}],
      ['+2 penetración.', { pierce: 2 }],
      ['Habilidad: Maldición (los jefes sufren 40/s durante 6 s).', { ability: { n: 'Maldición', cd: 40, t: 'curse', dot: 40 } }],
      ['Más rápido.', { rate: 0.85 }],
      ['Detecta camuflados.', { camo: true }],
      ['+4 penetración.', { pierce: 4 }],
      ['Evoluciona a Haunter: +1 daño.', { dmg: 1 }],
      ['Maldice al golpear (2/s).', { dot: 2, dotMoab: true }],
      ['+15 alcance.', { range: 15 }],
      ['Habilidad: Tinieblas (ralentiza a todos 5 s).', { ability: { n: 'Tinieblas', cd: 55, t: 'freezeAll', d: 5 } }],
      ['+8 penetración.', { pierce: 8 }],
      ['Más rápido.', { rate: 0.8 }],
      ['+4 maldición.', { dot: 4 }],
      ['+1 daño.', { dmg: 1 }],
      ['Evoluciona a Gengar: +2 daño, bolas enormes.', { dmg: 2, psize: 1.8 }],
      ['Maldición potente (250/s).', { ability: { n: 'Maldición', cd: 40, t: 'curse', dot: 250 } }],
      ['+10 penetración.', { pierce: 10 }],
      ['+8 maldición.', { dot: 8 }],
      ['Más rápido.', { rate: 0.75 }],
      ['Pesadilla: +4 daño, +20 maldición.', { dmg: 4, dot: 20 }],
    ],
  },
  chansey: {
    id: 'chansey', name: 'Happiny', evo: [440, 113, 242], names: ['Happiny', 'Chansey', 'Blissey'], evoAt: [6, 14], cost: 650, unlock: 2000, kind: 'proj', proj: 'egg', col: '#ff8ab8', role: 'Apoyo',
    desc: 'Genera dinero cada ronda, cura vidas y abarata a los Pokémon cercanos. Ataque flojo.',
    base: { range: 120, rate: 1.3, dmg: 1, pierce: 2, pspd: 380, dtype: 'normal', income: 60 },
    lv: [null,
      ['Huevos: +₽60 por ronda.', {}],
      ['+₽40 por ronda.', { income: 40 }],
      ['Habilidad: Huevo Suerte (+₽600).', { ability: { n: 'Huevo Suerte', cd: 45, t: 'cash', amt: 600 } }],
      ['Cura 1 vida por ronda.', { heal: 1 }],
      ['+₽80 por ronda.', { income: 80 }],
      ['Evoluciona a Chansey: los Pokémon cercanos cuestan un 5% menos.', { bDisc: 0.05 }],
      ['+1 daño.', { dmg: 1 }],
      ['+₽100 por ronda.', { income: 100 }],
      ['Habilidad: Deseo (+25 vidas).', { ability: { n: 'Deseo', cd: 90, t: 'lives', amt: 25 } }],
      ['Cura 2 vidas más por ronda.', { heal: 2 }],
      ['+10% de dinero por enemigo.', { bPop: 0.1 }],
      ['+₽150 por ronda.', { income: 150 }],
      ['Huevo Suerte: +₽1.500.', { ability: { n: 'Huevo Suerte', cd: 45, t: 'cash', amt: 1500 } }],
      ['Evoluciona a Blissey: descuento del 10%.', { bDisc: 0.05 }],
      ['+₽250 por ronda.', { income: 250 }],
      ['Cura 3 vidas más por ronda.', { heal: 3 }],
      ['+10% de dinero por enemigo.', { bPop: 0.1 }],
      ['+₽400 por ronda.', { income: 400 }],
      ['Huevo Suerte: +₽4.000.', { ability: { n: 'Huevo Suerte', cd: 45, t: 'cash', amt: 4000 } }],
      ['Gran Corazón: +₽800 por ronda.', { income: 800 }],
    ],
  },
  snorunt: {
    id: 'snorunt', name: 'Snorunt', evo: [361, 362], names: ['Snorunt', 'Glalie'], evoAt: [12], cost: 700, unlock: 2500, kind: 'pulse', proj: 'ice', col: '#7fd3ff', role: 'Control',
    desc: 'Vaho gélido en área: congela y ralentiza. Controla rondas enteras.',
    base: { range: 85, rate: 1.4, dmg: 1, pierce: 20, dtype: 'cold', freeze: 0.8, slowT: 1.5, slowF: 0.6 },
    lv: [null,
      ['Vaho Gélido: congela a los enemigos cercanos.', {}],
      ['+10 alcance.', { range: 10 }],
      ['Habilidad: Ventisca (congela a todos 3 s).', { ability: { n: 'Ventisca', cd: 45, t: 'freezeAll', d: 3 } }],
      ['+10 objetivos.', { pierce: 10 }],
      ['Más rápido.', { rate: 0.85 }],
      ['Ralentiza a los jefes.', { slowMoab: true, slowMoabF: 0.75 }],
      ['+1 daño.', { dmg: 1 }],
      ['Detecta camuflados.', { camo: true }],
      ['+15 alcance.', { range: 15 }],
      ['Congela más tiempo.', { freeze: 1.2 }],
      ['+2 a jefes.', { moab: 2 }],
      ['Evoluciona a Glalie: +2 daño, más rápido.', { dmg: 2, rate: 0.8 }],
      ['Habilidad: Frío Polar (3.000 de daño al más fuerte).', { ability: { n: 'Frío Polar', cd: 50, t: 'smite', dmg: 3000 } }],
      ['+20 objetivos.', { pierce: 20 }],
      ['Congela a los jefes un instante.', { freezeMoab: true }],
      ['Ventisca larga (6 s).', { ability: { n: 'Ventisca', cd: 45, t: 'freezeAll', d: 6 } }],
      ['+3 daño.', { dmg: 3 }],
      ['+20 alcance.', { range: 20 }],
      ['+8 a jefes.', { moab: 8 }],
      ['Era Glacial: +5 daño, más rápido.', { dmg: 5, rate: 0.75 }],
    ],
  },
  mew: {
    id: 'mew', name: 'Mew', evo: [151, 151], names: ['Mew', 'Mew Ascendido'], evoAt: [20], cost: 1100, unlock: 5000, kind: 'proj', proj: 'psy', col: '#ff9ed8', role: 'Legendario',
    desc: 'Rayos psíquicos que crecen sin límite. Caro, pero al nivel 20 es devastador.',
    base: { range: 145, rate: 0.9, dmg: 2, pierce: 3, pspd: 700, dtype: 'magic', homing: true },
    lv: [null,
      ['Psicorrayo teledirigido.', {}],
      ['+1 daño.', { dmg: 1 }],
      ['Habilidad: Psíquico (50 de daño a 60 enemigos).', { ability: { n: 'Psíquico', cd: 35, t: 'storm', dmg: 50, max: 60 } }],
      ['Más rápido.', { rate: 0.85 }],
      ['Detecta camuflados.', { camo: true }],
      ['+2 penetración.', { pierce: 2 }],
      ['+2 daño.', { dmg: 2 }],
      ['Daño Normal (afecta a todos).', { dtype: 'normal' }],
      ['+5 a jefes.', { moab: 5 }],
      ['Habilidad: Transformación (dispara x4 durante 10 s).', { ability: { n: 'Transformación', cd: 60, t: 'frenzy', d: 10, x: 0.25 } }],
      ['+3 daño.', { dmg: 3 }],
      ['Más rápido.', { rate: 0.8 }],
      ['+10 a jefes.', { moab: 10 }],
      ['+4 penetración.', { pierce: 4 }],
      ['Psíquico máximo (400 de daño).', { ability: { n: 'Psíquico', cd: 35, t: 'storm', dmg: 400, max: 60 } }],
      ['+5 daño.', { dmg: 5 }],
      ['Más rápido.', { rate: 0.8 }],
      ['+20 a jefes.', { moab: 20 }],
      ['+30 alcance.', { range: 30 }],
      ['Ascensión: +15 daño, +40 a jefes.', { dmg: 15, moab: 40, psize: 1.6 }],
    ],
  },
};
export const HERO_ORDER = ['pikachu', 'charmander', 'riolu', 'gastly', 'chansey', 'snorunt', 'mew'];
export const HERO = HEROES.pikachu;
export const HERO_XP = L => Math.round(150 * Math.pow(L, 1.45));
export function heroStage(id, L) { const at = HEROES[id].evoAt; return at.filter(l => L >= l).length; }

// ====== Conocimiento Pokémon: mapa de nodos enlazados ======
// req: basta con tener UNO de los nodos (reqAll: hacen falta TODOS). t = coste en puntos. x,y = posición en el mapa.
export const KNOW_BRANCHES = [
  { id: 'root', n: 'Inicio', col: '#ffffff' },
  { id: 'atk', n: 'Combate', col: '#e3350d' },
  { id: 'elem', n: 'Elementos', col: '#2f8fe0' },
  { id: 'eco', n: 'Economía', col: '#f2b51c' },
  { id: 'hero', n: 'Héroes', col: '#8a5ad6' },
  { id: 'def', n: 'Defensa', col: '#3fae4a' },
  { id: 'mix', n: 'Enlace', col: '#ff8ec4' },
];
export const KNOW_SIZE = { w: 1120, h: 640 };
export const KNOWLEDGE = [
  { id: 'r0', b: 'root', t: 1, x: 560, y: 300, req: [], n: 'Primeros Pasos', d: 'Empiezas cada partida con ₽100 más.' },
  { id: 'a1', b: 'atk', t: 1, x: 440, y: 220, req: ['r0'], n: 'Plumas Afiladas', d: 'Pokémon de proyectiles: +1 penetración.' },
  { id: 'a2', b: 'atk', t: 2, x: 320, y: 150, req: ['a1'], n: 'Visión Lejana', d: 'Todos los Pokémon: +8% de alcance.' },
  { id: 'a3', b: 'atk', t: 3, x: 190, y: 95, req: ['a2'], n: 'Ritmo de Combate', d: 'Todos los Pokémon atacan un 6% más rápido.' },
  { id: 'a4', b: 'atk', t: 4, x: 70, y: 175, req: ['a3', 'x1'], n: 'Golpe Crítico', d: 'Todos los ataques: +2 de daño a jefes.' },
  { id: 'c1', b: 'elem', t: 1, x: 430, y: 350, req: ['r0'], n: 'Frío Intenso', d: 'Congelación y ralentización duran un 25% más.' },
  { id: 'c2', b: 'elem', t: 2, x: 300, y: 400, req: ['c1'], n: 'Púas Resistentes', d: 'Púas: +1 penetración y duran un 25% más.' },
  { id: 'c3', b: 'elem', t: 3, x: 170, y: 455, req: ['c2'], n: 'Aguas Profundas', d: 'Pokémon de agua: +12% alcance y +1 penetración.' },
  { id: 'c4', b: 'elem', t: 4, x: 65, y: 365, req: ['c3', 'x1'], n: 'Ojo Agudo', d: 'Pokémon de Precisión y Psíquicos detectan camuflados.' },
  { id: 'x1', b: 'mix', t: 2, x: 195, y: 275, req: ['a2', 'c2'], n: 'Tácticas de Campo', d: 'Pokémon Tácticos: +10% de alcance.' },
  { id: 'e1', b: 'eco', t: 1, x: 680, y: 220, req: ['r0'], n: 'Ahorros', d: 'Empiezas con ₽200 más.' },
  { id: 'e2', b: 'eco', t: 2, x: 800, y: 150, req: ['e1'], n: 'Premio de Ronda', d: '+15% de dinero al terminar cada ronda.' },
  { id: 'e3', b: 'eco', t: 3, x: 930, y: 95, req: ['e2'], n: 'Inversiones', d: 'Ingresos de Meowth y Happiny: +10%.' },
  { id: 'e4', b: 'eco', t: 4, x: 1050, y: 175, req: ['e3', 'x2'], n: 'Buen Vendedor', d: 'Vendes al 80% en vez del 70%.' },
  { id: 'h1', b: 'hero', t: 1, x: 690, y: 350, req: ['r0'], n: 'Entrenamiento', d: 'Los héroes ganan un 15% más de experiencia.' },
  { id: 'h2', b: 'hero', t: 2, x: 820, y: 400, req: ['h1'], n: 'Rebaja de Héroe', d: 'Los héroes cuestan un 10% menos.' },
  { id: 'h3', b: 'hero', t: 3, x: 950, y: 455, req: ['h2'], n: 'Veterano', d: 'Los héroes empiezan en nivel 3.' },
  { id: 'h4', b: 'hero', t: 4, x: 1055, y: 365, req: ['h3', 'x2'], n: 'Recarga Rápida', d: 'Todas las habilidades se recargan un 10% antes.' },
  { id: 'x2', b: 'mix', t: 2, x: 925, y: 275, req: ['e2', 'h2'], n: 'Patrocinio', d: 'Pokémon de Apoyo: cuestan un 10% menos.' },
  { id: 'd1', b: 'def', t: 1, x: 560, y: 420, req: ['r0'], n: 'Vidas Extra', d: '+15 vidas al empezar.' },
  { id: 'd2', b: 'def', t: 2, x: 445, y: 500, req: ['d1', 'c2'], n: 'Pidgey Gratis', d: 'El primer Pidgey de cada partida es gratis.' },
  { id: 'd3', b: 'def', t: 3, x: 675, y: 500, req: ['d1', 'h2'], n: 'Regeneración', d: 'Recuperas 1 vida por ronda (hasta el máximo inicial).' },
  { id: 'd4', b: 'def', t: 4, x: 560, y: 585, req: ['d2', 'd3'], reqAll: true, n: 'Recompensa', d: '+5% de dinero por cada enemigo derrotado.' },
  { id: 'x3', b: 'mix', t: 3, x: 300, y: 560, req: ['c3', 'd2'], n: 'Mística Ancestral', d: 'Pokémon Místicos: atacan un 8% más rápido.' },
  { id: 'x4', b: 'mix', t: 3, x: 820, y: 560, req: ['h3', 'd3'], n: 'Cantera', d: 'Pokémon Básicos: cuestan un 8% menos.' },
  { id: 'x5', b: 'mix', t: 5, x: 560, y: 60, req: ['a3', 'e3'], reqAll: true, n: 'Maestría Total', d: 'Todos los Pokémon: +1 penetración y +5% de alcance.' },
];
export const knowReady = (k, owned) => !k.req.length || (k.reqAll ? k.req.every(r => owned.includes(r)) : k.req.some(r => owned.includes(r)));

// ====== Modos (dependen de la dificultad, como en los TD clásicos) ======
export const MODES = {
  standard: { n: 'Estándar', d: 'Partida normal.', diffs: ['easy', 'medium', 'hard', 'expert'] },
  primary: { n: 'Sólo Básicos', d: 'Sólo Pokémon Básicos y el héroe.', diffs: ['easy'], classes: ['basic'] },
  deflation: { n: 'Deflación', d: 'Empiezas en la ronda 31 con ₽20.000 y no ganas dinero.', diffs: ['easy'], money: 20000, startRound: 30, rounds: 60, noIncome: true },
  reverse: { n: 'Inverso', d: 'Los enemigos recorren el camino al revés.', diffs: ['medium'], reverse: true },
  apoc: { n: 'Apocalipsis', d: 'Las rondas empiezan solas y no se pueden detener.', diffs: ['medium'], apoc: true },
  double: { n: 'Jefes Reforzados', d: 'Los jefes tienen el doble de vida.', diffs: ['hard'], blimpHp: 2 },
  half: { n: 'Medio Dinero', d: 'Ganas la mitad de dinero.', diffs: ['hard'], cash: 0.5 },
  impop: { n: 'Imparable', d: '1 vida y precios un 20% más caros.', diffs: ['expert'], lives: 1, cost: 1.2 },
  chimps: { n: 'Reto Élite', d: '1 vida, sin vender, sin ingresos extra, sin Conocimiento ni Poderes.', diffs: ['expert'], lives: 1, noSell: true, noFarm: true, noKnow: true, noPowers: true },
};
export const MODE_ORDER = Object.keys(MODES);

// ====== Poderes (consumibles comprados con Pokémonedas) ======
export const POWERS = {
  spikes: { n: 'Púas Gigantes', d: 'Cubre el final de cada camino con púas.', price: 80, icon: '🔺' },
  boost: { n: 'Proteína', d: 'Todos tus Pokémon atacan el doble de rápido 15 s.', price: 120, icon: '💪' },
  freeze: { n: 'Rayo Hielo Total', d: 'Congela a todos los enemigos 4 s.', price: 100, icon: '❄️' },
  cash: { n: 'Pepita', d: '+₽1.000 al instante.', price: 100, icon: '💰' },
  lives: { n: 'Poción Máxima', d: '+30 vidas.', price: 150, icon: '❤️' },
  storm: { n: 'Meteorito', d: '500 de daño a todos los enemigos.', price: 250, icon: '☄️' },
};
export const POWER_ORDER = Object.keys(POWERS);

// recompensas de Pokémonedas al ganar
export const DIFF_COINS = { easy: 40, medium: 80, hard: 130, expert: 200 };
export const PLAYER_XP = L => 300 + L * 120;

// Dificultades
export const DIFFS = {
  easy: { n: 'Fácil', rounds: 40, lives: 200, cost: 0.85, start: 750, col: '#5cc46b' },
  medium: { n: 'Normal', rounds: 60, lives: 150, cost: 1, start: 700, col: '#f2c230' },
  hard: { n: 'Difícil', rounds: 80, lives: 100, cost: 1.08, start: 650, col: '#ee7a2f' },
  expert: { n: 'Maestro', rounds: 100, lives: 50, cost: 1.2, start: 650, col: '#d23c3c' },
};

// ====== Mapas ======
// route: puntos de control; smooth 'spline' (curvas Catmull-Rom centrípetas) o 'fillet' (rectas con esquinas redondeadas).
// obst: [tipo, x, y, rx, ry] elipses que bloquean. water/pond admiten Pokémon de agua; el camino puede cruzarlos con puente.
const MAP_DEFS = [
  { id: 'ruta1', n: 'Ruta 1', lvl: 'Principiante', theme: 'grass',
    routes: [[[-40, 100], [150, 95], [260, 150], [290, 260], [220, 360], [160, 460], [230, 560], [380, 585], [480, 500], [470, 380], [520, 270], [640, 200], [760, 190], [860, 250], [880, 360], [820, 460], [700, 505]]],
    obst: [['center', 690, 510, 46, 36], ['pond', 380, 320, 55, 40], ['tree', 60, 300, 26, 26], ['tree', 600, 600, 30, 30], ['tree', 950, 560, 28, 28], ['tree', 960, 90, 26, 26], ['tree', 650, 360, 24, 24], ['tree', 400, 70, 24, 24], ['tree', 90, 600, 24, 24], ['rock', 960, 330, 20, 16]] },
  { id: 'bosque', n: 'Bosque Verde', lvl: 'Principiante', theme: 'forest',
    routes: [[[500, -40], [500, 80], [380, 135], [200, 110], [90, 200], [120, 320], [260, 345], [400, 300], [540, 320], [620, 420], [740, 500], [880, 470], [920, 360], [860, 240], [740, 200], [690, 110], [770, 40], [900, 60], [1040, 120]]],
    obst: [['tree', 300, 220, 30, 30], ['tree', 760, 330, 30, 30], ['tree', 420, 450, 28, 28], ['tree', 150, 500, 30, 30], ['tree', 600, 200, 26, 26], ['tree', 950, 590, 30, 30], ['tree', 50, 50, 24, 24], ['tree', 830, 600, 24, 24], ['tree', 600, 590, 26, 26], ['pond', 290, 480, 55, 38], ['rock', 960, 230, 20, 16]] },
  { id: 'playa', n: 'Playa Arena', lvl: 'Principiante', theme: 'beach',
    routes: [[[-40, 560], [140, 560], [240, 480], [260, 360], [200, 240], [260, 120], [400, 80], [520, 140], [540, 260], [480, 380], [520, 500], [640, 560], [740, 480], [760, 360], [720, 240], [740, 120], [800, 40], [850, -40]]],
    obst: [['water', 1010, 330, 170, 390], ['palm', 110, 330, 22, 22], ['palm', 380, 240, 22, 22], ['palm', 640, 380, 22, 22], ['palm', 330, 600, 22, 22], ['palm', 60, 80, 22, 22], ['pond', 380, 470, 40, 28], ['rock', 600, 40, 20, 16], ['palm', 640, 230, 20, 20]] },
  { id: 'jardin', n: 'Jardín Floral', lvl: 'Principiante', theme: 'garden',
    routes: [[[-40, 170], [180, 170], [330, 230], [470, 330], [620, 450], [780, 505], [900, 400], [880, 230], [760, 140], [610, 170], [480, 290], [340, 420], [200, 500], [60, 470], [-40, 560]]],
    obst: [['pond', 770, 320, 60, 45], ['tree', 470, 570, 30, 30], ['bush', 170, 335, 30, 30], ['tree', 470, 70, 26, 26], ['tree', 950, 600, 28, 28], ['bush', 60, 40, 24, 24], ['tree', 960, 70, 26, 26], ['bush', 640, 300, 22, 22], ['bush', 300, 600, 24, 24]] },
  { id: 'lago', n: 'Lago Celeste', lvl: 'Intermedio', theme: 'lake',
    routes: [[[-40, 500], [90, 520], [200, 440], [200, 300], [260, 170], [400, 95], [580, 85], [740, 120], [860, 220], [870, 360], [780, 400], [640, 330], [500, 300], [360, 330], [330, 450], [420, 560], [600, 575], [800, 560], [1040, 580]]],
    obst: [['water', 500, 320, 200, 120], ['tree', 950, 450, 28, 28], ['tree', 80, 300, 26, 26], ['tree', 900, 60, 26, 26], ['tree', 90, 80, 26, 26], ['tree', 640, 490, 20, 20], ['rock', 960, 220, 20, 16]] },
  { id: 'monte', n: 'Monte Luna', lvl: 'Intermedio', theme: 'cave',
    routes: [
      [[-40, 140], [150, 130], [280, 200], [330, 320], [450, 280], [580, 330], [640, 450], [760, 500], [880, 430], [900, 300], [850, 180], [1040, 140]],
      [[-40, 520], [140, 520], [260, 430], [330, 320], [450, 280], [580, 330], [640, 450], [760, 500], [880, 430], [900, 300], [850, 180], [1040, 140]],
    ],
    obst: [['rock', 520, 150, 45, 35], ['crystal', 480, 470, 26, 26], ['water', 760, 330, 60, 45], ['rock', 120, 330, 34, 28], ['crystal', 880, 590, 24, 24], ['rock', 300, 600, 30, 22], ['crystal', 200, 40, 20, 20], ['rock', 700, 60, 30, 24]] },
  { id: 'nieve', n: 'Ruta Nevada', lvl: 'Intermedio', theme: 'snow',
    routes: [[[120, -40], [130, 100], [260, 170], [420, 120], [580, 90], [740, 140], [850, 240], [760, 330], [580, 330], [400, 300], [230, 330], [150, 440], [250, 540], [440, 560], [620, 520], [800, 560], [1040, 520]]],
    obst: [['ice', 420, 215, 60, 32], ['ice', 560, 440, 70, 40], ['water', 935, 395, 50, 62], ['pine', 60, 250, 26, 26], ['pine', 60, 600, 26, 26], ['pine', 680, 230, 22, 22], ['pine', 320, 440, 22, 22], ['pine', 960, 80, 26, 26], ['rock', 700, 620, 22, 16]] },
  { id: 'pantano', n: 'Pantano Niebla', lvl: 'Intermedio', theme: 'swamp',
    routes: [[[-40, 120], [200, 120], [360, 200], [440, 330], [520, 460], [680, 520], [820, 440], [840, 300], [760, 180], [620, 130], [560, 40], [560, -40]]],
    obst: [['water', 420, 420, 110, 70], ['water', 170, 440, 85, 80], ['deadtree', 690, 320, 26, 26], ['deadtree', 900, 600, 24, 24], ['deadtree', 60, 600, 24, 24], ['deadtree', 940, 100, 24, 24], ['deadtree', 330, 580, 22, 22], ['pond', 920, 400, 40, 50], ['rock', 760, 620, 22, 16]] },
  { id: 'volcan', n: 'Isla Volcán', lvl: 'Avanzado', theme: 'volcano',
    routes: [[[500, -40], [480, 90], [330, 150], [200, 250], [230, 380], [360, 420], [500, 360], [640, 300], [780, 340], [820, 470], [700, 560], [540, 600], [420, 680]]],
    obst: [['lava', 560, 480, 70, 40], ['lava', 130, 90, 70, 50], ['lava', 880, 160, 80, 55], ['rock', 320, 560, 30, 26], ['water', 660, 130, 70, 45], ['lava', 80, 520, 55, 40], ['rock', 940, 600, 30, 24]] },
  { id: 'lavanda', n: 'Torre Lavanda', lvl: 'Avanzado', theme: 'ghost',
    routes: [
      [[-40, 140], [160, 150], [300, 240], [440, 250], [560, 180], [700, 200], [800, 320], [860, 320]],
      [[-40, 500], [160, 480], [300, 400], [440, 390], [560, 460], [700, 440], [800, 320], [860, 320]],
    ],
    obst: [['center', 880, 320, 50, 40], ['grave', 400, 320, 14, 10], ['grave', 470, 320, 14, 10], ['grave', 540, 320, 14, 10], ['grave', 230, 320, 14, 10], ['grave', 610, 320, 14, 10], ['grave', 120, 60, 14, 10], ['grave', 300, 80, 14, 10], ['grave', 120, 600, 14, 10], ['grave', 600, 600, 14, 10], ['grave', 600, 60, 14, 10], ['deadtree', 690, 320, 24, 24], ['deadtree', 960, 80, 26, 26], ['deadtree', 960, 560, 26, 26], ['pond', 380, 580, 50, 30]] },
  { id: 'ciudad', n: 'Ciudad Azulona', lvl: 'Avanzado', theme: 'city', smooth: 'fillet', r: 55,
    routes: [[[-40, 110], [330, 110], [330, 300], [120, 300], [120, 520], [520, 520], [520, 230], [700, 230], [700, 420], [880, 420], [880, -40]]],
    obst: [['building', 210, 205, 60, 40], ['building', 260, 410, 60, 42], ['building', 610, 380, 45, 55], ['building', 790, 130, 55, 55], ['building', 430, 40, 60, 28], ['building', 960, 560, 40, 60], ['water', 430, 410, 48, 42], ['building', 690, 600, 90, 30], ['tree', 960, 300, 22, 22], ['tree', 40, 410, 22, 22]] },
  { id: 'victoria', n: 'Calle Victoria', lvl: 'Experto', theme: 'rock', smooth: 'fillet', r: 60,
    routes: [[[-40, 320], [260, 320], [260, 140], [560, 140], [560, 470], [860, 470], [860, 230], [1040, 230]]],
    obst: [['rock', 120, 150, 70, 60], ['rock', 410, 320, 70, 70], ['rock', 130, 520, 80, 60], ['rock', 710, 300, 60, 70], ['rock', 710, 600, 70, 30], ['rock', 400, 560, 70, 40], ['water', 970, 580, 60, 40], ['rock', 960, 80, 40, 40], ['rock', 440, 40, 70, 25]] },
  { id: 'desierto', n: 'Desierto Espejismo', lvl: 'Experto', theme: 'desert',
    routes: [
      [[-40, 150], [200, 160], [400, 260], [600, 400], [800, 480], [1040, 500]],
      [[-40, 500], [200, 480], [400, 380], [600, 240], [800, 160], [1040, 150]],
    ],
    obst: [['cactus', 500, 120, 22, 22], ['cactus', 500, 540, 22, 22], ['cactus', 150, 320, 22, 22], ['cactus', 880, 320, 22, 22], ['water', 700, 600, 80, 35], ['rock', 100, 40, 40, 25], ['rock', 900, 40, 40, 25], ['cactus', 300, 600, 20, 20], ['cactus', 320, 40, 20, 20]] },
  { id: 'abismo', n: 'Cueva Celeste', lvl: 'Experto', theme: 'cave',
    routes: [
      [[-40, 190], [220, 215], [400, 320], [560, 250], [760, 300], [900, 420], [1040, 440]],
      [[-40, 470], [220, 440], [400, 320], [560, 250], [760, 300], [900, 420], [1040, 440]],
    ],
    obst: [['crystal', 230, 330, 30, 30], ['crystal', 560, 420, 34, 34], ['crystal', 640, 100, 30, 30], ['rock', 900, 180, 50, 40], ['water', 380, 560, 80, 45], ['rock', 120, 600, 40, 26], ['crystal', 920, 600, 26, 26], ['rock', 360, 80, 40, 30], ['crystal', 60, 330, 22, 22]] },
];

function centripetal(pts, step = 7) {
  const out = [], n = pts.length;
  const tj = (ti, a, b) => ti + Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.5) || ti + 1e-4;
  for (let i = 0; i < n - 1; i++) {
    const p0 = i ? pts[i - 1] : [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]];
    const p1 = pts[i], p2 = pts[i + 1];
    const p3 = i + 2 < n ? pts[i + 2] : [2 * p2[0] - p1[0], 2 * p2[1] - p1[1]];
    const t0 = 0, t1 = tj(t0, p0, p1), t2 = tj(t1, p1, p2), t3 = tj(t2, p2, p3);
    const k = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let j = 0; j < k; j++) {
      const t = t1 + (t2 - t1) * j / k;
      const L = (a, b, ta, tb) => [0, 1].map(d => (tb - t) / (tb - ta) * a[d] + (t - ta) / (tb - ta) * b[d]);
      const A1 = L(p0, p1, t0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3);
      const B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3);
      const C = L(B1, B2, t1, t2);
      out.push([Math.round(C[0] * 10) / 10, Math.round(C[1] * 10) / 10]);
    }
  }
  out.push(pts[n - 1].slice());
  return out;
}
function fillet(pts, r) {
  const out = [pts[0].slice()];
  for (let i = 1; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], [cx, cy] = pts[i + 1];
    const l1 = Math.hypot(bx - ax, by - ay), l2 = Math.hypot(cx - bx, cy - by);
    const rr = Math.min(r, l1 / 2, l2 / 2);
    const s = [bx - (bx - ax) / l1 * rr, by - (by - ay) / l1 * rr], e = [bx + (cx - bx) / l2 * rr, by + (cy - by) / l2 * rr];
    for (let j = 0; j <= 10; j++) {
      const t = j / 10, u = 1 - t;
      out.push([u * u * s[0] + 2 * u * t * bx + t * t * e[0], u * u * s[1] + 2 * u * t * by + t * t * e[1]]);
    }
  }
  out.push(pts[pts.length - 1].slice());
  return out;
}
export const MAPS = MAP_DEFS.map(m => ({ ...m, paths: m.routes.map(r => m.smooth === 'fillet' ? fillet(r, m.r || 50) : centripetal(r)) }));
export const MAP_LEVELS = ['Principiante', 'Intermedio', 'Avanzado', 'Experto'];

// ====== Rondas ======
// formato: "N tipo[*mods] @hueco +inicio"  mods: c=camuflado g=regenera f=fortificado
export const ROUND_STR = [
  '20r@0.9',
  '30r@0.7',
  '20r@0.6 8b@0.9+6',
  '30r@0.5 15b@0.8+4',
  '10r@0.6 25b@0.6+2',
  '15g@0.8 20r@0.5 10b@0.7+5',
  '20b@0.5 12g@0.8+4',
  '10r@0.4 20b@0.5+2 14g@0.6+6',
  '30g@0.5',
  '100b@0.2',
  '10y@1 15g@0.5 10b@0.4+5',
  '15b@0.4 10g@0.5+3 8y@0.8+7',
  '50b@0.3 25g@0.4+5',
  '40r@0.25 20b@0.4+3 15g@0.5+6 8y@0.7+10',
  '20g@0.4 12y@0.6+5 5p@1+10',
  '40g@0.3 10y@0.6+8',
  '8y*g@0.8',
  '70g@0.25',
  '10g@0.5 8y@0.6+3 8p@0.7+7 6y*g@0.8+10',
  '8k@1',
  '40y@0.3 14p@0.5+6',
  '16w@0.7',
  '7k@0.8 7w@0.8+3',
  '1g*c@0 20b@0.4+2 6g*c@1+6',
  '25y*g@0.4 10u@0.8+6',
  '20p@0.3 6z@1+5',
  '60r@0.15 40b@0.18+3 30g@0.2+6 30y@0.22+10',
  '6l@1.2',
  '50y@0.25 20p@0.3+8 10y*g@0.5+12',
  '9l@1',
  '8k@0.6 8w@0.6+2 8z@0.8+6 4z*g@1+10',
  '25k@0.4 20w@0.4+4 10u@0.5+8',
  '20y*c@0.4 13p@0.4+5',
  '140y@0.15 6z@0.8+10',
  '35p@0.3 30k@0.35+4 25w@0.35+8 5R@1+12',
  '80p@0.15',
  '20k@0.3 20w@0.3+3 7l*c@0.6+8 15z@0.4+10',
  '30p@0.25 12w@0.4+3 8l@0.6+8 3c@1.5+12',
  '8k@0.4 8w@0.4 14R@0.6+4 12z@0.5+8',
  '6c@1 1M@0+8',
];
export function parseRound(str) {
  return str.trim().split(/\s+/).map(tok => {
    const m = tok.match(/^(\d+)([a-zA-Z])(\*[cgf]+)?@([\d.]+)(\+[\d.]+)?$/);
    const mods = m[3] || '';
    return { n: +m[1], t: m[2], camo: mods.includes('c'), regrow: mods.includes('g'), fort: mods.includes('f'), gap: +m[4], start: m[5] ? +m[5].slice(1) : 0 };
  });
}
export function seededRand(seed) {
  let s = seed * 9301 + 49297;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}
export function proceduralRound(r) {
  const rnd = seededRand(r * 7 + 3);
  const g = [];
  const add = (n, t, gap, start, mods = '') => g.push({ n, t, gap, start, camo: mods.includes('c'), regrow: mods.includes('g'), fort: mods.includes('f') });
  const fortChance = r > 60 ? Math.min(0.6, (r - 60) / 40) : 0;
  const fm = () => (rnd() < fortChance ? 'f' : '');
  // capas medias
  add(Math.floor(10 + r * 0.6), rnd() < 0.5 ? 'R' : 'z', 0.25, 0, r > 50 ? 'g' : '');
  add(Math.floor(6 + (r - 40) * 0.8), 'c', Math.max(0.15, 0.8 - r * 0.007), 3, (rnd() < 0.4 ? 'g' : '') + (r > 55 && rnd() < 0.3 ? 'c' : '') + fm());
  if (r % 3 === 0) add(20 + r, 'l', 0.2, 6, r > 70 ? 'c' + fm() : '');
  if (r % 4 === 1) add(30 + r, 'u', 0.12, 8);
  // jefes
  if (r === 60) { add(1, 'F', 0, 12); }
  else if (r === 80) { add(1, 'Z', 0, 14); }
  else if (r === 100) { add(1, 'B', 0, 10); add(2, 'D', 2, 25); }
  else {
    if (r >= 42) add(Math.max(1, Math.floor((r - 38) / 4)), 'M', Math.max(0.6, 3 - r * 0.025), 10, fm());
    if (r >= 62) add(Math.floor((r - 56) / 6), 'F', 4, 16, fm());
    if (r >= 82) add(Math.floor((r - 78) / 5), 'Z', 6, 20, fm());
    if (r >= 90 && r % 2 === 0) add(Math.floor((r - 86) / 2), 'D', 1.2, 24);
  }
  return g;
}
export function getRound(r) {
  return r <= ROUND_STR.length ? parseRound(ROUND_STR[r - 1]) : proceduralRound(r);
}
// escalado de vida de jefes en rondas altas
export function blimpHpMul(r) { return r <= 80 ? 1 : r <= 100 ? 1 + (r - 80) * 0.02 : 1.4 + (r - 100) * 0.05; }
export function popCashMul(r) { return r <= 30 ? 1.25 : r <= 50 ? 1 : r <= 60 ? 0.5 : r <= 85 ? 0.2 : r <= 100 ? 0.1 : 0.05; }
