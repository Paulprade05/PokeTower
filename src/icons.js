// ====== Iconos de interfaz en pixel art ======
// Cada icono es una cuadrícula de 14x14 dibujada a mano; el contorno de 1 píxel se añade al pintarla (16x16).
const PAL = {
  k: '#1a1206', w: '#ffffff', s: '#c3cfe2', g: '#8792a8', d: '#4a5670',
  r: '#e8402a', R: '#a31f16', p: '#ffa497', y: '#ffd34a', Y: '#fff2a8', o: '#e8962a', O: '#a35a0a',
  b: '#4f9bff', B: '#2a5fc0', c: '#b4e6ff', e: '#58cc46', E: '#2c8a36', l: '#c6f58c',
  v: '#a866dc', V: '#6a349c', q: '#e2c0ff', m: '#ff7ad9', M: '#b83e9a',
  t: '#a8703c', T: '#6a4020', f: '#ffd2a4', F: '#d08c5a',
};
const re = (g, a, b) => [...g].map(ch => { const i = a.indexOf(ch); return i < 0 ? ch : b[i]; }).join('');
const flip = g => g.trim().split('\n').map(r => [...r.padEnd(14, '.')].reverse().join('')).join('\n');

const G = {
  sword: `
...........www
..........wssg
.........wssg.
........wssg..
.......wssg...
......wssg....
.y...wssg.....
.yy.wssg......
..yysgg.......
...yyy........
..tOyyy.......
.ttT..yy......
ytT....y......
yy............`,
  shield: `
......ww......
...wwwbbBBB...
.wwbbbbbBBBBB.
.wbbbbbbBBBBB.
.wbbbbbbBBBBB.
.wbbbbbbBBBBB.
.wbbbbbbBBBBB.
.wbbbbbbBBBBB.
..wbbbbbBBBB..
..wbbbbbBBBB..
...wbbbbBBB...
....wbbbBB....
.....wbbB.....
......bB......`,
  sprout: `
..............
.eee.....eeee.
.elee...elleee
.ellee.eelleeE
.eelleeelleeE.
..eelleleeEE..
...eeeeEEE....
.....EeE......
......eE......
......eE......
......eE......
...ttttTTT....
..tttttTTTTT..
.ttttttTTTTTT.`,
  flame: `
......r.......
......rr......
..r..rrr..r...
..rr.rrrr.rr..
..rrrrorrrrr..
.rrrrooorrrR..
.rrroooorrrR..
.rrooyyoorrrR.
.rrooyyyoorrR.
.rroyyyyyoorR.
.rroyyYYyyorR.
..rooyYYyyoR..
..rrooyyyoRR..
....rrRRRR....`,
  skull: `
....wwwwww....
..wwwwwwwwss..
.wwwwwwwwwwss.
.wwwwwwwwwwss.
.wkkkwwwkkkws.
.wkkkwwwkkkws.
.wkkkwwwkkkws.
.wwwwwkkwwwws.
..wwwwkkwwss..
...wwwwwwss...
...wkwkwkws...
...wkwkwkws...
...wwwwwsss...
..............`,
  crown: `
..............
......yy......
r.....yy.....r
y....yYyy....y
yy...yYyy...yo
yyy.yyYyyo.yyo
yYyyyYYyyyyyoo
yYyyyYyyyyyyoo
yYyyyyyyyyyyoo
yYyryyrryyryoo
.yyyyyrryyyyo.
.oooooooooooo.
.YYyyyyyyyyoO.
..............`,
  ball: `
....rrrrrr....
..rrrrrrrrRR..
.rrpprrrrrrRR.
.rpprrrrrrrRR.
rrprrrkkrrrrRR
rrrrrkwwkrrRRR
kkkkkwwwwkkkkk
kkkkkwwwwkkkkk
wwwwwkwwkwwwss
wwwwwwkkwwwwss
.wwwwwwwwwwss.
.wwwwwwwwwsss.
..wwwwwwssss..
....ssssss....`,
  reverse: `
.....bbbb...b.
...bbbbbbbb.bb
..bbbb..bbbbbb
.bbb......bbbb
.bb......bbbbb
..............
..............
..............
..............
ooooo......oo.
oooo......ooo.
oooooo..oooo..
oo.oooooooo...
.o...oooo.....`,
  meteor: `
o...o.........
yo...o........
.yo..yo..o....
..yo..yo..o...
o..yyttttt....
yo.yttttttTt..
.yyttfttttTTT.
..ytfttTTttTT.
..yttttTTtttTT
...tttttttttTT
...ttTtttTTtTT
...tttttTTtTT.
....ttttttTTT.
......TTTTT...`,
  bolt: `
.......YYyy...
......YYyy....
.....YYyy.....
....YYyy......
...YYyy.......
..YYyyyyyy....
.YYyyyyyyo....
.....yyyo.....
....yyyo......
....yyo.......
...yyo........
...yo.........
..yo..........
..o...........`,
  coin: `
....yyyyyy....
..yyYYYYyyyy..
.yYYyyyyyyyoo.
.yYyyOOOOyyyo.
yYyyyOyyyOyyoo
yYyyyOyyyOyyoo
yyyyyOyyyOyyoo
yyyyyOOOOyyyoo
yyyyOOOOyyyyoo
yyyyyOyyyyyooo
.yyyyOyyyyyoo.
.yoyyyyyyyooo.
..oooyyooooo..
....oooooo....`,
  halfcoin: `
....yyyk......
..yyYYyk.ddd..
.yYYyyyk.dddd.
.yYyyOOk.dddd.
yYyyyOyk.ddddd
yYyyyOyk.ddddd
yyyyyOyk.ddddd
yyyyyOOk.ddddd
yyyyOOOk.ddddd
yyyyyOyk.ddddd
.yyyyOyk.dddd.
.yoyyyyk.dddd.
..oooyyk.ddd..
....oook......`,
  deflate: `
.....yyyy.....
...yyYYyyyy...
..yYyyyyyyoo..
..yYyOOOOyoo..
.yYyyOyyOyyoo.
.yyyyOOOOyyoo.
..yyyOyyyyoo..
..yyyOyyyooo..
....oooooo....
..............
.....rrrR.....
...rrrrrRRR...
....rrrRRR....
......rR......`,
  heart: `
..............
..rrrr..rrrr..
.rpprrrrrrrrR.
rppprrrrrrrrRR
rpprrrrrrrrrRR
rprrrrrrrrrrRR
rrrrrrrrrrrrRR
.rrrrrrrrrrRR.
..rrrrrrrrRR..
...rrrrrrRR...
....rrrrRR....
.....rrRR.....
......rR......
..............`,
  boss: `
V............V
VV..........VV
VvV.vvvvvv.VvV
.VvvqqvvvvvvV.
..vqqvvvvvvv..
.vqvvvvvvvvvV.
.vkkvvvvvvkkV.
.vykkvvvvkkyV.
.vyyyvvvvyyyV.
.vvvvvvvvvvvV.
.vvwkwkwkwkvV.
..vkkkkkkkkV..
..vvwkwkwkVV..
....VVVVVV....`,
  trophy: `
..yyyyyyyyyy..
yyyYyyyyyyoyyy
y.yYyyyyyyoo.y
y.yYyyyyyyoo.y
yyyYyyyyyyoyyy
..yYyyyyyyoo..
...yYyyyyoo...
....yYyyoo....
.....yyoo.....
......yo......
.....yyoo.....
...ttttttTT...
..tttttttTTT..
..TTTTTTTTTT..`,
  target: `
....rrrrrr....
..rrrrrrrrrr..
.rrwwwwwwwwrr.
.rwwwwwwwwwwr.
rrwwrrrrrrwwrR
rrwwrrrrrrwwrR
rrwwrrwwrrwwrR
rrwwrrwwrrwwrR
rrwwrrrrrrwwrR
rrwwrrrrrrwwRR
.rwwwwwwwwwwR.
.rrwwwwwwwwRR.
..rrrrrrRRRR..
....RRRRRR....`,
  pierce: `
...rr.........
..rprr........
..rrrR..w.....
...rR...wws...
........wwws..
wwwwwwwwwwwws.
wssssssssswwws
gggggggggssssg
........sssg..
..rr....ssg...
.rprr...sg....
.rrrR...g.....
..rR..........
..............`,
  range: `
....w.ww.w....
..w........w..
.w..........w.
....bbbbbb....
w..bccbbbbB..w
...bcbbbbBB...
w..bbbwwbBB..w
w..bbbwwbBB..w
...bbbbbbBB...
w..bbbbBBBB..w
....BBBBBB....
.w..........w.
..w........w..
....w.ww.w....`,
  speed: `
.....gggg.....
......gg....g.
....wwwwww.g..
..wwwwwwwwww..
.wwwwwkkwwwws.
.wwwwwkkwwwws.
wwwwwwkkwwwwss
wwwwwwkkwwwwss
wwwwwwrrrrwwss
wwwwwwrrrrwwss
.wwwwwwwwwwss.
.wwwwwwwwwwss.
..wwwwwwssss..
....ssssss....`,
  fist: `
..............
..ff.ff.ff....
.fFffFffFfff..
.fFffFffFffFf.
.fFffFffFffFf.
.fFffFffFffFf.
ffffffffffFFf.
fffFFFFFfffff.
ffffffffFffff.
.fffffffffffF.
.ffffffffffFF.
..ffffffffFF..
...ffffffFF...
...ffffffFF...`,
  eye: `
..............
..............
....wwwwww....
..wwwEEEEwww..
.wwwEeeeeEwww.
wwwEeekkeeEwww
wwwEekwkkeEwws
wwwEekkkkeEwws
.wwEeekkeeEss.
..wwEeeeeEss..
....wEEEEs....
..............
..............
..............`,
  snow: `
......cc......
...c..cc..c...
....c.cc.c....
.c...cwwc...c.
..c...ww...c..
...cc.ww.cc...
cccwwwwwwwwccc
cccwwwwwwwwccc
...cc.ww.cc...
..c...ww...c..
.c...cwwc...c.
....c.cc.c....
...c..cc..c...
......cc......`,
  drop: `
......bb......
......bb......
.....bbbb.....
.....bbbb.....
....bbbbbb....
...bcbbbbbB...
...bcbbbbbB...
..bccbbbbbbB..
..bcbbbbbbbB..
..bcbbbbbbbB..
..bccbbbbbBB..
..bbcbbbbBBB..
...bbbbBBBB...
.....BBBB.....`,
  boom: `
......o.......
..o...oo...o..
..oo.oooo.oo..
...oooyyoooo..
....oyyyyoo...
oooooyYYyyoooo
.oooyyYYYyyoo.
..ooyYwwYyyo..
.oooyYYYYyyoo.
oooooyYYyyoooo
....ooyyyoo...
...ooooyoooo..
..oo..oo..oo..
..o....o...o..`,
  psy: `
....mmmmmm....
..mmmmmmmmmm..
.mmwwwwwwmmmM.
.mwwmmmmwwmmM.
mmwmmmmmmwwmMM
mwwmmwwmmmwmMM
mwmmwwwwmmwmMM
mwmmwwmwmmwmMM
mwwmmmwwmwwmMM
mmwwmmmmwwmmMM
.mmwwwwwwmmMM.
.mmmmmmmmmMMM.
..mmmmmmMMMM..
....MMMMMM....`,
  leaf: `
..........eee.
.......eeeeee.
.....eelleeeE.
....elleeeeEE.
...elleeeEeE..
..elleeeEeeE..
..eleeeEeeeE..
.eleeeEeeeEE..
.eleeEeeeeE...
.eeeEeeeEEE...
.eeEeeeEEE....
.eEEEEEE......
.E............
E.............`,
  star: `
......yy......
......YY......
.....yYYy.....
.....yYyy.....
yyyyyYYyyyyyyo
yYYYYYyyyyyyyo
.yYYyyyyyyyoo.
..yyyyyyyyoo..
...yyyyyyyo...
...yyyyyyyo...
..yyyyyoyyyo..
..yyyoo.ooyo..
.yyoo.....ooo.
.oo.........o.`,
  evo: `
......YY......
......YY......
......YY......
.....YwwY.....
.....YwwY.....
...YYwwwwYY...
YYYwwwccwwwYYY
yyywwwccwwwyyy
...yywwwwyy...
.....ywwy.....
.....ywwy.....
......yy......
......yy......
......yy......`,
  dragon: `
..o........o..
..oo......oo..
...oo....oo...
...oooooooo...
..oyyooooooO..
..oyoooooooO..
.ookkooookkOO.
.oowkoooowkOO.
.ooooooooooOO.
..ooyyyyyyOO..
..oyykyykyyO..
...oyyyyyyO...
...ow....wO...
..............`,
  info: `
....bbbbbb....
..bbccbbbbbb..
.bccbbwwbbbbB.
.bcbbbwwbbbbB.
bbbbbbbbbbbbBB
bbbbbwwwbbbbBB
bbbbbbwwbbbbBB
bbbbbbwwbbbbBB
bbbbbbwwbbbBBB
bbbbbbwwbbbBBB
.bbbbwwwwbbBB.
.bbbbbbbbbBBB.
..bbbbbbBBBB..
....BBBBBB....`,
  lock: `
....ssssss....
...ss....gg...
..ss......gg..
..ss......gg..
..ss......gg..
.yyyyyyyyyyyy.
yYYYYYYYYYYyyo
yYyyykkkkyyyoo
yYyyykkkkyyyoo
yYyyyykkyyyyoo
yYyyyykkyyyyoo
yyyyyyyyyyyyoo
.yooooooooooo.
..............`,
  unlock: `
.......sssss..
......ss...gg.
......ss...gg.
......ss...gg.
......ss......
.eeeeeeeeeeee.
ellllllllleeeE
eleeekkkkeeeEE
eleeekkkkeeeEE
eleeeekkeeeeEE
eleeeekkeeeeEE
eeeeeeeeeeeeEE
.eEEEEEEEEEEE.
..............`,
  gear: `
.....wwww.....
.ww..wwww..ss.
.wwwwwwwwwwss.
..wwwwwwwwss..
..wwwddddsss..
wwwwddddddssss
wwwwddkkddssss
wwwwddkkddssss
wwwwddddddssss
..wwwddddsss..
..wwwwwwssss..
.wwwwwwssssss.
.ww..wwss..ss.
.....wsss.....`,
  sound: `
.....ww.......
....www....w..
...wwww.....w.
wwwwwww..w..ww
wwwwwww...w..w
wwwwwww...ww.w
wwwwwws...ww.w
wwwwwws...ww.w
wwwwwss...ww.w
wwwwsss...w..w
wwwssss..w..ww
...wsss.....w.
....sss....w..
.....ss.......`,
  mute: `
.....ww.......
....www.......
...wwww.......
wwwwwww.rr..rr
wwwwwww.rrrrrr
wwwwwww..rrrr.
wwwwwws..rrrr.
wwwwwws.rrrrrr
wwwwwss.rr..rr
wwwwsss.......
wwwssss.......
...wsss.......
....sss.......
.....ss.......`,
  full: `
wwwww....wwwww
wwwww....wwwww
ww..........ww
ww..........ww
ww..........ww
..............
..............
..............
..............
ww..........ss
ww..........ss
ww..........ss
wwwww....sssss
wwwww....sssss`,
  prev: `
..........ww..
........wwww..
.......wwwww..
.....wwwwwww..
....wwwwwwww..
..wwwwwwwwww..
.wwwwwwwwwww..
.wwwwwwwwwss..
..wwwwwwwsss..
....wwwwssss..
.....wwwssss..
.......wssss..
........ssss..
..........ss..`,
  fast: `
..............
ww.....ww.....
wwww...wwww...
wwwww..wwwww..
wwwwwwkwwwwww.
wwwwwwkwwwwwww
wwwwwwkwwwwwww
wwwwwskwwwwwss
wwwwsskwwwwss.
wwwss..wwwss..
wwss...wwss...
ss.....ss.....
..............
..............`,
  book: `
..............
.wwwww..wwwww.
wwwwwwkkwwwwww
wwwwwwkkwwwwww
wddddwkkwddddw
wwwwwwkkwwwwww
wddddwkkwddddw
wwwwwwkkwwwwww
wddddwkkwddwww
wwwwwwkkwwwwww
wwwwwwkkwwwwww
ssssswkkwsssss
......ss......
..............`,
  help: `
....wwwwww....
...wwwwwwww...
..wwww..wwww..
..www....www..
..www....www..
.........www..
.......wwww...
......wwww....
.....wwww.....
.....www......
..............
.....www......
.....www......
.....sss......`,
  potion: `
.....ssss.....
.....sggs.....
.....ssss.....
......ww......
.....wwww.....
....mmmmmm....
...mqmmmmmm...
..mqmmwwmmmM..
..mqmmwwmmmM..
..mmwwwwwwmM..
..mmwwwwwwmM..
..mmmmwwmmMM..
..mmmmwwmMMM..
...MMMMMMMM...`,
  ban: `
....rrrrrr....
..rrrrrrrrrr..
.rrr......rrr.
.rr......rrrr.
rr......rrr.rr
rr.....rrr..rr
rr....rrr...rr
rr...rrr....rr
rr..rrr.....rr
rr.rrr......rr
.rrrr......rr.
.rrr......rrr.
..RRRRRRRRRR..
....RRRRRR....`,
  check: `
..............
............ee
...........eee
..........eeeE
.........eeeE.
ee......eeeE..
eee....eeeE...
leee..eeeE....
.leeeeeeE.....
..leeeeE......
...leeE.......
....eE........
..............
..............`,
  sell: `
....yyyyyy....
..yyYYYYyyyy..
.yYYyyyyyyyoo.
.yYyyyyOyyyyo.
yYyyyyyOOyyyoo
yYyOOOOOOOyyoo
yyyOOOOOOOOyoo
yyyOOOOOOOyyoo
yyyyyyyOOyyyoo
yyyyyyyOyyyooo
.yyyyyyyyyyoo.
.yoyyyyyyyooo.
..oooyyooooo..
....oooooo....`,
  spikes: `
......s.......
......s.......
.....ssg......
.....ssg......
..s..ssg...s..
..s..ssg...s..
.ssg.ssgg.ssg.
.ssg.ssgg.ssg.
.ssg.ssgg.ssg.
sssgsssggsssgg
sssgsssggsssgg
sssgsssggsssgg
ttttttttttttTT
.TTTTTTTTTTTT.`,
  support: `
....eeeeee....
..eelleeeeee..
.elleewweeeeE.
.eleeewweeeeE.
eeeeeewweeeeEE
eeeeeewweeeeEE
eewwwwwwwwwwEE
eewwwwwwwwwwEE
eeeeeewweeeeEE
eeeeeewweeeEEE
.eeeeewweeeEE.
.eeeeewweeEEE.
..eeeeeeEEEE..
....EEEEEE....`,
  mystic: `
......qq......
.....qqvv.....
....qqvvvv....
...qqvvvvvv...
..qqqvvvvvvV..
..qqqqvvvVVV..
..wqqvvvvVVV..
..qqqvvvvVVV..
...qqvvvVVV...
...qqvvvVVV...
....qvvvVV....
....qvvVVV....
.....vvVV.....
......vV......`,
  water: `
..............
...ccc.....ccc
..cbbbc...cbbb
cccbbbbcccbbbb
bbbb.bbbbbb.bb
BBB...BBBB....
..............
..............
...ccc.....ccc
..cbbbc...cbbb
cccbbbbcccbbbb
bbbb.bbbbbb.bb
BBB...BBBB....
..............`,
  medal: `
.bbB......rrR.
.bbbB....rrrR.
..bbbB..rrrR..
...bbbBrrrR...
....bbBrrR....
....yyyyyy....
...yYYyyyyo...
..yYYyyyyyoo..
..yYyyOOyyoo..
..yyyOOOOyoo..
..yyyyOOyyoo..
..yyyyyyyooo..
...yyyyyooo...
....oooooo....`,
  close: `
.ww........ww.
wwww......wwww
.wwww....wwww.
..wwww..wwww..
...wwwwwwww...
....wwwwww....
.....wwww.....
.....wwww.....
....wwwwss....
...wwwwssss...
..wwss..ssss..
.wwss....ssss.
wwss......ssss
.ss........ss.`,
};
G.poison = re(G.drop, 'bcB', 'vqV');
G.next = flip(G.prev);

// cuadrícula -> imagen con contorno; se genera una vez por icono
const URLS = {};
function url(name) {
  if (URLS[name]) return URLS[name];
  const rows = (G[name] || G.star).trim().split('\n');
  const at = (x, y) => { const ch = rows[y]?.[x]; return ch && ch !== '.' ? ch : ''; };
  const cv = document.createElement('canvas'); cv.width = cv.height = 16;
  const c = cv.getContext('2d');
  for (let y = -1; y < 15; y++) for (let x = -1; x < 15; x++) {
    const ch = at(x, y) || (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ? 'k' : '');
    if (ch) { c.fillStyle = PAL[ch]; c.fillRect(x + 1, y + 1, 1, 1); }
  }
  return (URLS[name] = cv.toDataURL());
}
export const ic = (name, cls = '') => `<img class="ic px ${cls}" src="${url(name)}" alt="" aria-hidden="true" draggable="false">`;
