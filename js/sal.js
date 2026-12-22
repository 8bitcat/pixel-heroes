// Gillesalen i Pixel Heroes-stilen (Carl 18 dec: «snygga till gillet och man ska se de olika delarna man har byggt som
// saker i gillet … en hylla med troféer … ett längre rum och tydligt att det går att scrolla åt sidorna», «när en hjälte
// återhämtar sig är det viktigt att den är i sjukstugan … animationerna ska passa med det som händer»).
// Salen är ett långt rum som dras i sidled. Varje del av rummet är en «station» i planen (plan()): sjukstugan,
// våningssängarna, spisen, uppdragstavlan, dörren med kuriosahyllan, troféskåpet, ett valv per träningsplats
// (PLACE_ORDER i traning.js, så en ny plats får sitt valv av sig själv), övningsgården och stallet.
// Det som är byggt (S.up) ritas in i bakgrunden per nivå. Det som inte är byggt står som en byggnadsställning med skylt.
// Genom träningsplatsernas valv ser man in i det riktiga rummet (G.trainPeek i traningsvy.js).
// Hjältarna gör det som händer: skadade ligger i sjukstugan, grupper som vilar sitter vid spisen, äter vid bordet eller
// sover i våningssängarna, och de som är hemma går omkring. Allt ritas i kod med form.js, som träningsrummen.
import { V, PAL, rect, shadow, blit, panel, text, textW } from './gfx.js';
import { wrap, LINE } from './font.js';
import { hit, iconButton, button, pointer } from './ui.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import * as A from './art.js';
import { Form, ramp, brus, strimma } from './form.js';
import { drawHeroAt, lying } from './stridshjalte.js';
import { TON } from './stridfx.js';
import { CURIOS } from './data.js';
import { S, persist, heroState, upCost, banner, pet, goldKey, giftReady, festActive } from './state.js';
import { play } from './sound.js';
import { PLACES, PLACE_ORDER, placeOf, placeUp, placeLevel, trainOpen, upList } from './traning.js';
import { specialNotes, openQuest, fit } from './screens.js';

const ARK = window.ARK, PI = Math.PI;
export const HH = 150, FL = 96;                 // salens höjd och golvlinjen
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
const lit = (P, x, y, col, k) => { const v = P.get(x, y); if (v >= 0) P.px(x, y, ARK.mix(v, col, k)); };

// ---------- ramperna (samma som träningsrummen) ----------
const WOOD = ramp(0x8e6038, 5), DARKW = ramp(0x4e3828, 5), GOLD = ramp(0xcda448, 5, { mid: 1, cool: 20, shift: 18 }), STRAW = ramp(0xd8b458, 5, { mid: 1, cool: 24, shift: 12 });
const STEEL = ramp(0x8c96a6, 6), CREAM = ramp(0xd8ceb6, 5, { mid: 1, cool: 280 }), WINE = ramp(0x8c3038, 5), TEAL = ramp(0x3d6a74, 5), LEATHER = ramp(0x7c5438, 5), ROPE = ramp(0x6a4a34, 4);
const PIL = ramp(0x8f98bc, 5, { cool: 250 }), SAND = ramp(0xb0a492, 5, { cool: 270 }), IRON = ramp(0x4c4a58, 5), BLADE = ramp(0xc4ccd8, 5, { mid: 1 });
const BONE = ramp(0xddd0b0, 5, { mid: 1, cool: 300 }), GREEN = ramp(0x5c8a44, 5), EMBER = ramp(0xe87a3c, 5, { mid: 1 }), PINK = ramp(0xd88a8a, 5, { mid: 1 }), GLASS = ramp(0x8cc8c0, 5, { mid: 1 });
const AMBER = ramp(0xd8a030, 5, { mid: 1 }), LILA = ramp(0x7a4ca8, 5), SKYB = ramp(0x5a90dc, 5, { mid: 1 }), INNE = ramp(0x33243a, 4), OLIVE = ramp(0x6a7040, 5);
const HW = [0x8690b8, 0x6f7ba6, 0x5c6894, 0x4a5480, 0x384068, 0x282e50];           // salens nattblå sten, ljus → mörk
const FLG = [0xd2c4aa, 0xbaac94, 0xa2947e, 0x887c6a, 0x6a6058, 0x4c4448];           // golvets sandsten
const SKY = [0x141c44, 0x1c2a5a, 0x283c74, 0x385690, 0x5074ac];
const fog = (x, y, bw = 12, bh = 7, s = 0.5) => (y % bh === bh - 1 || (x + (Math.floor(y / bh) % 2) * (bw >> 1)) % bw === bw - 1 ? -s : (ARK.hash(Math.floor((x + (Math.floor(y / bh) % 2) * (bw >> 1)) / bw), Math.floor(y / bh), 5) - 0.5) * 0.3);
const fogF = (bw, bh, s) => (x, y) => fog(x, y, bw, bh, s);
const plank = (n = 9, seed = 2) => (x, y) => (x % n === n - 1 ? -0.45 : x % n === 0 ? 0.18 : (ARK.hash(Math.floor(x / n), Math.floor(y / 5), seed) - 0.5) * 0.3);

// ======================================================================= PLANEN
// en station per del av rummet. up = uppgraderingen i S.up, lvl = dess nivå, pl = träningsplatsen
const plans = new Map();
function plan() {
  const lv = (k) => (k ? S.up[k] | 0 : 0);
  const key = 'sal:' + PLACE_ORDER.map((p) => p + placeLevel(p)).join(',') + ':' + ['infirmary', 'barracks', 'board', 'yard', 'stable'].map(lv).join('');
  let P0 = plans.get(key); if (P0) return P0;
  const st = []; let X = 0;
  const add = (kind, w, o = {}) => { const s = { kind, x: X, w, cx: X + (w >> 1), lvl: lv(o.up), ...o }; st.push(s); X += w; return s; };
  add('edge', 26);   // en bit bar vägg längst till vänster, så att de fasta knapparna inte täcker sjukstugan
  const inf = add('infirmary', 114, { up: 'infirmary' }), bar = add('barracks', 110, { up: 'barracks' }), fire = add('fire', 78), board = add('board', 112, { up: 'board' });
  const door = add('door', 80), tro = add('trophy', 92);
  const pls = PLACE_ORDER.map((pl) => add('place', 66, { pl, up: placeUp(pl), lvl: placeLevel(pl) }));
  const yard = add('yard', 68, { up: 'yard' }), stab = add('stable', 82, { up: 'stable' });
  P0 = { key, st, w: X, home: board.cx, fire, board, door, tro, inf, bar, yard, stab, pls };
  // sängarna i sjukstugan, halmmadrasserna, våningssängarna, platserna vid spisen och bordet
  const S0 = (kind, x, y, o = {}) => ({ kind, x, y, by: 0, fx: x, fy: y, ...o });
  P0.beds = []; for (let i = 0; i < inf.lvl; i++) P0.beds.push(S0('bed', inf.x + 7 + i * 53, 110, { fx: inf.x + 30 + i * 53, fy: 114 }));
  P0.mats = [[8, 122], [62, 128], [14, 140], [118, 124], [150, 138], [200, 126]].map(([x, y]) => S0('mat', inf.x + x, y, { fx: inf.x + x + 22, fy: y + 3 }));
  P0.bunks = [];
  const tiers = bar.lvl >= 3 ? 3 : bar.lvl ? 2 : 0;
  for (let b = 0; b < Math.min(2, bar.lvl); b++) for (let k = 0; k < tiers; k++) P0.bunks.push(S0('bunk', bar.x + 5 + b * 52, 107 - k * TIER, { fx: bar.x + 28 + b * 52, fy: 112 + b * 3, z: 97 }));
  P0.tiers = tiers;
  const stools = [S0('stool', fire.x + 5, 117, { flip: true }), S0('stool', fire.x + 73, 117), S0('stool', fire.x + 17, 128, { flip: true, low: 1 }), S0('stool', fire.x + 62, 130, { low: 1 })];
  P0.table = { x: tro.x + 22, y: 139 };
  const seats = [S0('table', tro.x + 34, 126, { flip: true }), S0('table', tro.x + 58, 126)];
  // de som vilar sover i britsarna först (a112), sedan pallarna vid brasan och bordet
  const pri = P0.bunks.slice(0, 6); for (let i = 0; i < 6; i++) { if (stools[i] && i < 2) pri.push(stools[i]); if (seats[i]) pri.push(seats[i]); }
  P0.rest = pri.concat(stools.slice(2), [[-14, 124, 1], [92, 122, 0], [30, 140, 1], [50, 141, 0], [-30, 136, 1], [104, 134, 0]].map(([x, y, f]) => S0('stool', fire.x + x, y, { flip: !!f, low: 1 })));
  // ställen där de som är hemma stannar till
  const Q = (x, y, flip, kind) => ({ x, y, flip, kind, by: 0 });
  P0.poi = [Q(fire.x + 24, 107, true, 'warm'), Q(fire.x + 56, 108, false, 'warm'), Q(board.cx - 30, 106, true, 'think'), Q(board.cx + 30, 106, false, 'think'), Q(board.cx, 122, false, 'idle'),
    Q(door.x + 10, 106, true, 'look'), Q(door.x + 70, 107, false, 'look'), Q(tro.x + 4, 105, true, 'look'), Q(tro.x + 88, 105, false, 'look')];
  if (yard.lvl) P0.poi.push(Q(yard.x + 46, 106, false, 'polish'));
  if (stab.lvl) P0.poi.push(Q(stab.x + 4, 108, true, 'look'));
  for (const s of pls) if (s.lvl) P0.poi.push(Q(s.x + 4, 107, true, 'look'));
  plans.set(key, P0);
  return P0;
}

// ======================================================================= BAKGRUNDEN
const inArch = (x, y, cx, top, hw, bot, g = 0) => { if (y > bot || y < top - g) return false; const dx = Math.abs(x - cx + 0.5); if (y >= top + hw) return dx <= hw + g; const dy = top + hw - y; return dx * dx + dy * dy <= (hw + g) * (hw + g) + 2; };
// stenomfattningen runt ett valv: ljusare sten i kilar
function ring(P, cx, top, hw, bot, g, C = [0xb4bcd8, 0x98a2c4, 0x7c86ac, 0x5c668e]) {
  for (let y = top - g - 1; y <= bot; y++) for (let x = cx - hw - g - 1; x <= cx + hw + g + 1; x++) {
    if (inArch(x, y, cx, top, hw, bot) || !inArch(x, y, cx, top, hw, bot, g)) continue;
    const curved = y < top + hw, a = curved ? Math.atan2(top + hw - y, x - cx + 0.5) / (PI / 9) : 0;
    const joint = curved ? a - Math.floor(a) < 0.16 : (y - top - hw) % 9 === 8;
    const outer = !inArch(x, y, cx, top, hw, bot, g - 1), inner = inArch(x, y, cx, top, hw, bot, 1);
    let i = x < cx - hw * 0.35 ? 0 : x < cx + hw * 0.45 ? 1 : 2;
    if (joint) i = 3; else if (outer && (x < cx || y < top)) i = Math.max(0, i - 1); else if (inner) i = Math.min(3, i + 1);
    P.px(x, y, C[i]);
  }
}
function windowAt(P, cx, top, hw, bot, moon) {
  for (let y = top - 3; y <= bot + 4; y++) for (let x = cx - hw - 4; x < cx + hw + 4; x++) {
    if (inArch(x, y, cx, top, hw, bot)) { const v = (y - top) / (bot - top) * 4, i = Math.floor(v), fr = v - i; P.px(x, y, SKY[Math.min(4, fr > 0.55 && (x + y) % 2 ? i + 1 : i)]); }
    else if (inArch(x, y, cx, top, hw, bot, 2)) P.px(x, y, x < cx - 3 ? 0xb4bcd8 : x < cx + 5 ? 0x98a2c4 : 0x7c86ac);
  }
  if (moon) { P.ellips(cx + 2, top + 10, 3, 3, 0xf4ecd0); P.ellips(cx + 4, top + 9, 2, 2, SKY[1]); }
  for (const [dx, dy] of [[-5, 7], [-3, 18], [4, 22], [-6, 27], [2, 30], [5, 5]]) if (inArch(cx + dx, top + dy, cx, top, hw, bot)) P.px(cx + dx, top + dy, 0xd8e4f4);
  for (let y = top; y <= bot; y++) if (inArch(cx, y, cx, top, hw, bot)) { P.px(cx - 1, y, 0x2a2444); P.px(cx, y, 0x1c1830); }
  for (const yy of [top + hw + 2, top + hw + 16]) if (yy < bot) for (let x = cx - hw; x < cx + hw; x++) P.px(x, yy, 0x2a2444);
  P.rect(cx - hw - 3, bot + 1, hw * 2 + 6, 2, 0x98a2c4); P.rect(cx - hw - 3, bot + 1, hw * 2 + 6, 1, 0xc4cce4); P.rect(cx - hw - 2, bot + 3, hw * 2 + 4, 1, HW[5]);
  // månljuset faller in snett över golvet
  for (let y = FL + 1; y < HH; y++) for (let x = cx - hw; x < cx + hw + 80; x++) { const k = (y - FL) * 0.9, a = cx - hw + 3 + k, b = cx + hw + 6 + k * 1.5; if (x > a && x < b && ARK.bayer(x, y) < 0.42) lit(P, x, y, 0xa8c0f0, 0.3); }
  for (let y = bot + 5; y < FL; y++) for (let x = cx - hw; x < cx + hw + 20; x++) { const k = (y - bot) * 0.25; if (x > cx - hw + k && x < cx + hw + k * 1.6 && ARK.bayer(x, y) < 0.22) lit(P, x, y, 0xa8c0f0, 0.22); }
}
function wallFloor(P, W) {
  for (let y = 0; y < FL; y++) for (let x = 0; x < W; x++) {
    const dado = y >= 74, bh = dado ? 11 : 8, bw = dado ? 22 : 16, yy = dado ? y - 74 : y, row = Math.floor(yy / bh), xx = x + (row % 2) * (bw >> 1), n = ARK.hash(Math.floor(xx / bw), row + (dado ? 40 : 0), 3), d = yy % bh, e = xx % bw;
    let i = d === bh - 1 || e === bw - 1 ? 4 : d === 0 ? 1 : n < 0.25 ? 3 : n > 0.8 ? 1 : 2;
    if (dado) i = Math.min(5, i + 1);
    if (y < 30 && ARK.bayer(x, y) > y / 30) i = Math.min(5, i + 1);
    P.px(x, y, HW[i]);
    if (i < 4 && ARK.hash(Math.floor(x / 3), Math.floor(y / 2), 9) < 0.04) P.px(x, y, HW[i + 1]);
  }
  P.rect(0, 72, W, 1, HW[0]); P.rect(0, 73, W, 1, HW[2]); P.rect(0, 74, W, 1, HW[5]);
  // golvet: stora sandstensplattor i rader som blir bredare mot betraktaren
  const ROWS = [FL, 102, 110, 120, 133, HH];
  for (let r = 0; r < 5; r++) {
    const y0 = ROWS[r], h = ROWS[r + 1] - y0, sw0 = 20 + r * 6; let x = -Math.floor(ARK.hash(r, 0, 13) * sw0);
    while (x < W) {
      const sw = sw0 + Math.floor(ARK.hash(r, x, 14) * 10), n = ARK.hash(r, x, 15), b = n < 0.5 ? 1 : n < 0.85 ? 2 : 0;
      for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < sw; xx++) {
        let i = yy === 0 ? Math.max(0, b - 1) : yy === h - 1 || xx === sw - 1 ? 4 : xx === 0 ? Math.max(0, b - 1) : b;
        if (i < 4 && ARK.hash(Math.floor((x + xx) / 4), Math.floor((y0 + yy) / 2), 17) < 0.07) i = Math.min(3, i + 1);
        P.px(x + xx, y0 + yy, FLG[i]);
      }
      x += sw;
    }
  }
  P.rect(0, FL, W, 1, 0x1c1830);
  for (let x = 0; x < W; x++) { lit(P, x, FL + 1, 0x1c1830, 0.45); if (x % 2) lit(P, x, FL + 2, 0x1c1830, 0.3); }
}
// valvet över en del av rummet: mörkt ovanför en ljus båge
function vault(P, x0, x1) {
  const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
  for (let x = x0; x < x1; x++) {
    const ya = 19 - 13 * Math.sqrt(Math.max(0, 1 - ((x + 0.5 - cx) / hw) ** 2));
    for (let y = 0; y < ya + 3; y++) P.px(x, y, y > ya + 1.2 ? HW[4] : y > ya ? HW[5] : y > ya - 2 ? (x < cx ? 0xa8b0d0 : 0x8690b8) : y > ya - 3 ? HW[3] : ARK.bayer(x, y) < 0.3 ? 0x1c2040 : 0x141834);
  }
}
const TIER = 21;                                  // höjden mellan våningarna i en våningssäng
const mk = (s) => { const F = Form(s.w + 28, HH + 4); F.ox = 14; return F; };
const done = (F, P, s, o = {}) => F.bake({ into: P, dx: s.x - 14, ...o });
// inte byggt än: en skuggad tom plats, en byggnadsställning, murbruk och en skylt (hammaren ritas ovanpå)
function scaffold(P, s, x0, x1) {
  for (let y = 30; y < FL; y++) for (let x = x0; x < x1; x++) if (ARK.bayer(x, y) < 0.5) lit(P, s.x + x, y, 0x161a34, 0.4);
  const F = mk(s), cx = (x0 + x1) >> 1;
  F.part(); F.cap(x0 + 3, FL + 2, x0 + 4, 30, 1.2, 1.1, WOOD, { f: strimma(0.3, 3, 4, true) }); F.cap(x1 - 4, FL + 3, x1 - 5, 26, 1.2, 1.1, WOOD, { dl: -0.2, f: strimma(0.3, 4, 4, true) });
  F.part(); F.cap(x0 + 4, 78, x1 - 5, 50, 0.8, 0.8, DARKW);
  F.part(); F.rect(x0, 46, x1 - x0, 3, WOOD, { l: 0.5, f: strimma(0.3, 5, 6) }); F.rect(x0 + 1, 76, x1 - x0 - 2, 3, WOOD, { l: 0.4, f: strimma(0.3, 7, 6) });
  for (const [x, y] of [[x0 + 3, 46], [x1 - 5, 46], [x0 + 3, 76], [x1 - 5, 76]]) { F.part({ shadow: false }); F.rect(x - 1, y - 1, 4, 5, ROPE, { l: 0.2, bev: 0.2 }); }
  F.part(); F.rect(cx - 12, 51, 1, 5, ROPE, { l: 0 }); F.rect(cx + 11, 51, 1, 5, ROPE, { l: 0 });
  F.part(); F.rect(cx - 13, 55, 26, 20, WOOD, { l: 0.3, bev: 0.35 }); F.rect(cx - 11, 57, 22, 16, CREAM, { l: 0.5, bev: 0.12, f: brus(0.1, 6, 3, 2) });
  F.part(); F.rect(x0 + 8, FL - 4, 9, 5, SAND, { l: 0.4, bev: 0.3 }); F.rect(x0 + 13, FL + 1, 10, 5, SAND, { l: 0.3, bev: 0.3 }); F.rect(x0 + 4, FL + 2, 8, 4, SAND, { l: 0.2, bev: 0.3 });
  F.part(); F.rect(x1 - 17, FL - 1, 8, 8, WOOD, { rund: 'x', f: strimma(0.25, 2, 6, true) }); F.rect(x1 - 17, FL + 1, 8, 1, STEEL, { l: 0 }); F.ell(x1 - 13, FL - 1, 3.6, 1.2, CREAM, { dl: 0.1 });
  done(F, P, s);
  s.sign = { x: cx - 8, y: 57 };
}
// säng från sidan: huvudänden till vänster. (bx, by) = där benen står. Madrassens ovansida ligger på by − 10
function bed(F, bx, by, col = TEAL, frame = WOOD) {
  F.part(); F.rect(bx - 1, by - 21, 3, 21, frame, { l: 0.35, bev: 0.3 }); F.rect(bx + 48, by - 14, 3, 14, frame, { l: 0.15, bev: 0.3 }); F.rect(bx - 1, by - 22, 3, 2, frame, { l: 0.7 });
  F.part(); F.rect(bx + 2, by - 6, 46, 3, frame, { l: 0.45, bev: 0.25, f: strimma(0.3, 3, 5) });
  F.part(); F.rect(bx + 2, by - 10, 46, 4, CREAM, { l: 0.5, bev: 0.2 });
  F.part(); F.ell(bx + 10, by - 11.5, 7, 2.4, CREAM, { dl: 0.25 });
  F.part({ shadow: false }); F.rect(bx + 22, by - 11, 26, 2, col, { l: 0.45, bev: 0.2 }); F.rect(bx + 23, by - 9, 25, 4, col, { l: 0.1, bev: 0.15, f: (x) => (x % 5 === 0 ? 0.5 : 0) });
}
function horse(F, x, y, coat) {   // huvud och hals över boxens halvdörr, tittar åt vänster. (x, y) = där halsen går ner bakom dörren
  const C = ramp(coat, 5), M = ramp(ARK.mul(coat, 0.45), 4);
  F.part(); F.cap(x + 5, y + 2, x - 1, y - 13, 5, 3.6, C);
  F.part(); F.cap(x - 1, y - 14, x - 8, y - 7, 3.5, 2.4, C); F.ell(x - 8.5, y - 6.5, 2.3, 2.1, C, { dl: -0.25 });
  F.part({ shadow: false }); F.poly([[x, y - 21], [x + 2.5, y - 16], [x - 0.5, y - 16]], C, { l: 0.2, bev: 0.3 });
  F.part({ shadow: false }); F.kedja([[x + 1, y - 18, 1.2], [x + 5, y - 12, 1.7], [x + 8, y - 4, 1.6], [x + 9, y + 1, 1.2]], M); F.cap(x - 1, y - 17, x - 3, y - 13, 1, 0.6, M);
  F.px(x - 3, y - 13, 0x1c1218); F.px(x - 2, y - 13, 0xf6eedc); F.px(x - 10, y - 6, 0x1c1218);
  F.part({ shadow: false }); F.line(x - 6, y - 10, x - 5, y - 5, LEATHER, 0.3); F.line(x - 3, y - 11, x - 6, y - 10, LEATHER, 0.3);
}

const STN = {
  edge() {},
  infirmary(P, s) {
    windowAt(P, s.x + 22, 16, 9, 50, true);
    if (!s.lvl) { scaffold(P, s, 44, 100); return; }
    const F0 = mk(s), two = s.lvl >= 2, F = F0; F.ox += 22;
    // hyllan med drycker och örter
    const pot = (x, y, col, tall) => { F.part(); F.rect(x, y - (tall ? 7 : 5), 4, tall ? 7 : 5, ramp(col, 5, { mid: 1 }), { rund: 'x' }); F.rect(x + 1, y - (tall ? 10 : 7), 2, 3, GLASS, { l: 0.6, bev: 0 }); F.px(x + 1, y - (tall ? 11 : 8), 0x8e6038); F.px(x + 1, y - (tall ? 6 : 4), 0xfff8ec); };
    F.part(); F.rect(42, 44, 38, 2, WOOD, { l: 0.55 }); F.rect(44, 46, 2, 3, DARKW, { l: 0.1 }); F.rect(76, 46, 2, 3, DARKW, { l: -0.1 });
    pot(45, 44, 0xc23e3a, true); pot(51, 44, 0x4f9d9a); pot(57, 44, 0x86c04a, true);
    if (two) {
      pot(64, 44, 0x7a4ca8); pot(70, 44, 0xd8a030, true); pot(75, 44, 0xc23e3a);
      F.part(); F.rect(42, 28, 38, 2, WOOD, { l: 0.55 }); F.rect(44, 30, 2, 3, DARKW, { l: 0.1 }); F.rect(76, 30, 2, 3, DARKW, { l: -0.1 });
      pot(46, 28, 0x4f9d9a, true); pot(53, 28, 0xd8a030); F.part(); F.rect(60, 23, 8, 5, CREAM, { l: 0.5, bev: 0.2 }); F.rect(60, 25, 8, 1, WINE, { l: 0.3, bev: 0 }); F.part(); F.rect(70, 21, 7, 7, WOOD, { l: 0.4, bev: 0.3 }); F.rect(72, 23, 3, 3, GREEN, { l: 0.5, bev: 0 });
      for (const hx of [50, 58, 66]) { F.part({ shadow: false }); F.rect(hx, 46, 1, 3, ROPE, { l: 0 }); F.cap(hx, 50, hx, 55, 1.6, 0.8, hx === 58 ? ramp(0x8a6a8c, 4) : GREEN); }
    } else { F.part({ shadow: false }); F.rect(66, 46, 1, 3, ROPE, { l: 0 }); F.cap(66, 50, 66, 55, 1.6, 0.8, GREEN); }
    // sängarna, pallen med förband och skålen
    F.ox -= 22;
    bed(F, 7, 110, TEAL); if (two) bed(F, 60, 110, TEAL);
    if (!two) { F.part(); F.rect(70, 100, 8, 2, WOOD, { l: 0.5 }); F.rect(71, 102, 1, 6, DARKW, { l: 0 }); F.rect(76, 102, 1, 6, DARKW, { l: 0 }); F.part(); F.cap(72.5, 98.5, 75.5, 98.5, 1.5, 1.5, CREAM); F.px(76, 98, 0xa89878); }
    done(F, P, s);
  },
  barracks(P, s) {
    if (!s.lvl) { scaffold(P, s, 24, 86); return; }
    const F = mk(s), tiers = s.lvl >= 3 ? 3 : 2, n = Math.min(2, s.lvl), by = 107;
    for (let b = 0; b < n; b++) {
      const bx = 5 + b * 52, top = by - 10 - (tiers - 1) * TIER - 13;
      F.part(); F.rect(bx - 2, top, 3, by - top, WOOD, { l: 0.35, bev: 0.3, f: strimma(0.25, 3, 5, true) }); F.rect(bx + 46, top, 3, by - top, WOOD, { l: 0.15, bev: 0.3, f: strimma(0.25, 5, 5, true) });
      F.rect(bx - 2, top - 1, 3, 1, WOOD, { l: 0.8, bev: 0 }); F.rect(bx + 46, top - 1, 3, 1, WOOD, { l: 0.8, bev: 0 });
      for (let k = tiers - 1; k >= 0; k--) {
        const yb = by - k * TIER, col = (k + b) % 2 ? WINE : OLIVE;
        F.part(); F.rect(bx + 1, yb - 6, 45, 3, WOOD, { l: 0.45, bev: 0.25, f: strimma(0.3, 3 + k, 5) });
        F.part(); F.rect(bx + 1, yb - 10, 45, 4, CREAM, { l: 0.5, bev: 0.2 });
        F.part(); F.ell(bx + 9, yb - 11.5, 7, 2.4, CREAM, { dl: 0.25 });
        F.part({ shadow: false }); F.rect(bx + 21, yb - 11, 25, 2, col, { l: 0.45, bev: 0.2 }); F.rect(bx + 22, yb - 9, 24, 4, col, { l: 0.1, bev: 0.15, f: (x) => (x % 5 === 0 ? 0.5 : 0) });
      }
      for (let y = top + 6; y < by - 3; y += 5) { F.part({ shadow: false }); F.rect(bx + 49, y, 3, 1, DARKW, { l: 0.3, bev: 0 }); }   // stegen vid fotänden
      F.part({ shadow: false }); F.rect(bx + 52, top + 3, 1, by - top - 3, DARKW, { l: 0.2, bev: 0 });
    }
    if (n === 1) {   // en kista och en pall där nästa säng ska stå
      F.part(); F.rect(70, 96, 22, 11, WOOD, { l: 0.3, bev: 0.3, f: plank(7, 3) }); F.rect(70, 96, 22, 2, DARKW, { l: 0.3 }); F.rect(73, 96, 2, 11, STEEL, { l: 0.1 }); F.rect(87, 96, 2, 11, STEEL, { l: 0.1 }); F.rect(80, 99, 3, 3, GOLD, { l: 0.5 });
    }
    if (s.lvl >= 3) { F.part(); F.rect(102, 60, 6, 2, IRON, { l: 0.3 }); F.rect(103, 62, 4, 6, GOLD, { l: 0.6, bev: 0.2 }); F.rect(102, 68, 6, 1, IRON, { l: 0.1 }); s.lamp = [105, 64]; }
    done(F, P, s);
  },
  fire(P, s) {
    const F = mk(s), cx = 39;
    // skorstensmuren, spiskappan och spisen i varm sandsten
    F.part(); F.poly([[18, 4], [60, 4], [64, 45], [14, 45]], SAND, { l: 0.2, bev: 0.25, f: fogF(12, 7, 0.45) });
    F.part(); F.rect(8, 50, 62, 47, SAND, { l: 0.3, bev: 0.3, f: fogF(14, 8, 0.5) });
    F.part(); F.rect(5, 44, 68, 4, SAND, { l: 0.65, bev: 0.25 }); F.rect(8, 48, 62, 2, SAND, { l: -0.1, bev: 0 });
    F.part(); F.rect(4, 95, 70, 4, SAND, { l: 0.55, bev: 0.3 });
    F.part({ shadow: false }); F.rect(22, 6, 34, 2, DARKW, { l: 0.3 }); F.rect(20, 5, 3, 4, GOLD, { l: 0.5 }); F.rect(55, 5, 3, 4, GOLD, { l: 0.3 });
    // ljusstakarna och muggen på kappan
    for (const x of [13, 64]) { F.part(); F.rect(x - 2, 42, 5, 2, GOLD, { l: 0.5 }); F.rect(x, 37, 1, 5, GOLD, { l: 0.3, bev: 0 }); F.rect(x - 1, 33, 3, 5, CREAM, { l: 0.6, bev: 0.2 }); }
    F.part(); F.rect(20, 40, 4, 4, STEEL, { rund: 'x' }); F.px(24, 41, 0x8c96a6); F.px(24, 42, 0x8c96a6);
    F.part(); F.rect(52, 41, 7, 3, WINE, { l: 0.3 }); F.rect(53, 39, 6, 2, TEAL, { l: 0.4 }); F.px(54, 42, 0xcda448);
    done(F, P, s);
    // eldstaden: mörk, sotig, med glöd nertill
    for (let y = 54; y <= 95; y++) for (let x = cx - 22; x <= cx + 22; x++) {
      const X = s.x + x;
      if (inArch(x, y, cx, 58, 17, 95)) { const brick = y % 6 === 0 || (x + (Math.floor(y / 6) % 2) * 5) % 10 === 0; let c = brick ? 0x1c0e14 : 0x2e161a; if (y > 78 && ARK.bayer(x, y) < (y - 78) / 30) c = ARK.mix(c, 0xe06020, 0.35); P.px(X, y, c); }
      else if (inArch(x, y, cx, 58, 17, 95, 3)) { const a = Math.atan2(75 - y, x - cx + 0.5) / (PI / 9); P.px(X, y, y < 75 && a - Math.floor(a) < 0.16 ? 0x6e6660 : x < cx - 6 ? 0xd8ccb8 : x < cx + 9 ? 0xc0b4a0 : 0x9c9082); }
    }
    P.rect(s.x + cx - 2, 53, 5, 5, 0xd8ccb8); P.rect(s.x + cx - 2, 57, 5, 1, 0x8c8274); P.px(s.x + cx, 55, 0xcda448); P.px(s.x + cx, 54, 0xf6d050);
    const F2 = mk(s);
    F2.part(); F2.cap(cx - 10, 93, cx + 9, 93, 2.2, 2.2, DARKW, { f: strimma(0.3, 3, 4) }); F2.part(); F2.cap(cx - 7, 90, cx + 11, 91, 2, 2, WOOD, { f: strimma(0.3, 5, 4) }); F2.part(); F2.cap(cx - 12, 91, cx - 2, 88, 1.8, 1.8, DARKW);
    F2.pxs(0xffa838, cx - 4, 92, cx + 5, 92, cx - 8, 94); F2.pxs(0xe85a24, cx + 1, 94, cx - 11, 93);
    F2.part(); F2.rect(cx - 15, 86, 1, 9, IRON, { l: 0.2, bev: 0 }); F2.rect(cx + 15, 86, 1, 9, IRON, { l: 0, bev: 0 }); F2.px(cx - 15, 85, 0xcda448); F2.px(cx + 15, 85, 0xcda448);
    done(F2, P, s);
    // eldens fasta sken på golvet
    for (let y = FL + 1; y < FL + 30; y++) for (let x = -20; x < s.w + 20; x++) { const d = Math.hypot((x - cx) / 52, (y - FL) / 30); if (d < 1 && ARK.bayer(x, y) < (1 - d) * 0.8) lit(P, s.x + x, y, 0xffa850, 0.3); }
    for (let y = 20; y < FL; y++) for (const sx of [-1, 1]) for (let k = 0; k < 16; k++) { const x = cx + sx * (36 + k); if (ARK.bayer(x, y) < (1 - k / 16) * (1 - Math.abs(y - 70) / 50) * 0.6) lit(P, s.x + x, y, 0xffb868, 0.25); }
  },
  board(P, s) {
    const lv = s.lvl, bw = [76, 92, 100][lv], bh = [48, 52, 56][lv], cx = 56, bx = cx - (bw >> 1), by = 22, F = mk(s), FR = lv ? DARKW : WOOD;
    s.B = { x: bx, y: by, w: bw, h: bh };
    if (lv >= 2) { F.part(); F.poly([[bx - 9, by - 2], [cx, by - 14], [bx + bw + 9, by - 2], [bx + bw + 9, by + 1], [cx, by - 10], [bx - 9, by + 1]], WINE, { l: 0.3, bev: 0.3, f: (x) => (x % 6 === 0 ? -0.4 : 0) }); }
    F.part(); F.rect(bx - 3, by - 3, bw + 6, bh + 6, FR, { l: 0.3, bev: 0.4, f: strimma(0.25, 4, 6) });
    F.part({ line: false, shadow: false }); F.rect(bx, by, bw, bh, lv ? ramp(0xa87c4c, 5) : ramp(0x9a6c40, 5), { l: 0.32, bev: -0.3, f: plank(10, 4) });
    F.adds(-0.5, bx + 2, by + 2, bx + bw - 3, by + 2, bx + 2, by + bh - 3, bx + bw - 3, by + bh - 3);
    if (lv) for (const [x, y, dx, dy] of [[bx - 3, by - 3, 1, 1], [bx + bw + 2, by - 3, -1, 1], [bx - 3, by + bh + 2, 1, -1], [bx + bw + 2, by + bh + 2, -1, -1]]) { F.part({ shadow: false }); for (let i = 0; i < 6; i++) { F.t(x + dx * i, y, GOLD, i < 3 ? 0 : 1); F.t(x, y + dy * i, GOLD, i < 3 ? 1 : 2); } F.t(x + dx, y + dy, GOLD, 1); F.t(x + dx * 2, y + dy * 2, GOLD, 3); }
    // skylten
    F.part(); F.rect(cx - 24, by - 13, 48, 11, GOLD, { l: 0.4, bev: 0.35 }); F.rect(cx - 22, by - 11, 44, 7, ramp(0x2a3358, 4), { l: 0.2, bev: -0.2 });
    // lyktorna bredvid tavlan
    s.lamps = [];
    for (const lx of lv ? [bx - 9, bx + bw + 8] : [cx - 31, cx + 30]) { const ly = lv ? by + 8 : by - 12; F.part(); if (lv) F.rect(lx - 1, ly - 4, lx < cx ? 6 : 3, 1, IRON, { l: 0.2, bev: 0 }); F.rect(lx - 2, ly - 3, 5, 2, IRON, { l: 0.3 }); F.rect(lx - 2, ly - 1, 5, 6, GOLD, { l: 0.6, bev: 0.25 }); F.rect(lx - 2, ly + 5, 5, 1, IRON, { l: 0 }); s.lamps.push([lx, ly + 2]); }
    if (lv) {   // en liten hylla med bläck, fjäder och rullar under tavlan
      const y = by + bh + 8; F.part(); F.rect(cx - 22, y, 44, 2, WOOD, { l: 0.55 }); F.rect(cx - 19, y + 2, 2, 3, DARKW, { l: 0 }); F.rect(cx + 17, y + 2, 2, 3, DARKW, { l: 0 });
      F.part(); F.rect(cx - 17, y - 4, 4, 4, IRON, { rund: 'x' }); F.part({ shadow: false }); F.cap(cx - 15, y - 4, cx - 11, y - 11, 0.5, 0.9, CREAM);
      F.part(); F.cap(cx - 4, y - 2, cx + 6, y - 2, 1.6, 1.6, CREAM); F.rect(cx, y - 4, 2, 4, WINE, { l: 0.3 }); F.px(cx - 4, y - 2, 0xa89878);
      if (lv >= 2) { F.part(); F.rect(cx + 10, y - 5, 7, 5, WINE, { l: 0.3, bev: 0.3 }); F.rect(cx + 12, y - 7, 3, 2, GOLD, { l: 0.5 }); }
    }
    done(F, P, s);
  },
  door(P, s) {
    const cx = 40, top = 50, hw = 17, F = mk(s);
    // kuriosahyllan: två hyllplan i ett mörkt skåp utan dörrar
    F.part(); F.rect(1, 9, 78, 37, WOOD, { l: 0.3, bev: 0.35, f: strimma(0.25, 4, 6) }); F.part({ line: false, shadow: false }); F.rect(3, 11, 74, 33, INNE, { l: 0.05, bev: -0.3, f: plank(12, 7) });
    F.part(); F.rect(3, 26, 74, 2, WOOD, { l: 0.6, bev: 0.2 }); F.rect(3, 42, 74, 2, WOOD, { l: 0.6, bev: 0.2 });
    F.part(); F.rect(0, 6, 80, 3, WOOD, { l: 0.65, bev: 0.3 }); F.pxs(0xcda448, 39, 7, 40, 7, 30, 7, 49, 7);
    done(F, P, s);
    s.curio = (i) => [4 + (i % 5) * 15, (i < 5 ? 26 : 42) - 14];
    // dörren ut: plankor med järnband, ett runt fönster mot natten och en lykta bredvid
    ring(P, s.x + cx, top, hw, FL - 1, 4);
    for (let y = top; y < FL; y++) for (let x = cx - hw; x < cx + hw; x++) if (inArch(x, y, cx, top, hw, FL)) {
      const e = (x - cx + hw) % 7; let c = e === 6 ? 0x56341e : e === 0 ? 0xb07a46 : ARK.hash(Math.floor((x - cx + hw) / 7), Math.floor(y / 6), 4) < 0.4 ? 0x8e6038 : 0x7c5230;
      if (x >= cx + 10) c = ARK.mul(c, 0.82); if (!inArch(x, y, cx, top, hw - 1, FL)) c = 0x3a2418;
      P.px(s.x + x, y, c);
    }
    for (const y of [70, 87]) for (let x = cx - hw; x < cx + hw; x++) { P.px(s.x + x, y, 0x6c6a78); P.px(s.x + x, y + 1, 0x3c3a48); P.px(s.x + x, y + 2, 0x2a2834); if ((x - cx + hw) % 7 === 3) P.px(s.x + x, y, 0xb0b0c0); }
    { const wx = s.x + cx, wy = 60; P.ellips(wx, wy, 6, 6, 0x2a2834); for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) if (x * x + y * y <= 26) P.px(wx + x, wy + y, SKY[cl(Math.floor((y + 5) / 2.6), 0, 4)]); P.px(wx - 2, wy - 3, 0xf4ecd0); P.px(wx + 2, wy + 1, 0xd8e4f4); P.rect(wx, wy - 5, 1, 11, 0x2a2834); P.rect(wx - 5, wy, 11, 1, 0x2a2834); }
    P.ellips(s.x + cx + 11, 79, 2, 2, 0xa87020); P.px(s.x + cx + 10, 78, 0xf6d050); P.px(s.x + cx + 11, 79, 0x3a2418);
    P.rect(s.x + cx - hw - 5, FL - 1, hw * 2 + 10, 2, 0x98a2c4); P.rect(s.x + cx - hw - 5, FL - 1, hw * 2 + 10, 1, 0xc4cce4);
    const F2 = mk(s); F2.part(); F2.rect(66, 56, 5, 1, IRON, { l: 0.2, bev: 0 }); F2.rect(68, 57, 5, 2, IRON, { l: 0.3 }); F2.rect(68, 59, 5, 6, GOLD, { l: 0.6, bev: 0.25 }); F2.rect(68, 65, 5, 1, IRON, { l: 0 }); done(F2, P, s);
    s.lamps = [[70, 62]];
  },
  trophy(P, s) {
    const F = mk(s);
    F.part(); F.rect(7, 89, 3, 8, DARKW, { l: 0.2 }); F.rect(82, 89, 3, 8, DARKW, { l: 0 });
    F.part(); F.rect(5, 14, 82, 74, WOOD, { l: 0.3, bev: 0.4, f: strimma(0.25, 4, 6) });
    F.part({ line: false, shadow: false }); F.rect(8, 17, 76, 66, INNE, { l: 0.05, bev: -0.3, f: plank(13, 7) });
    for (let r = 0; r < 4; r++) { F.part(); F.rect(8, 33 + r * 16, 76, 2, WOOD, { l: 0.62, bev: 0.2 }); }
    F.part(); F.rect(3, 10, 86, 4, WOOD, { l: 0.65, bev: 0.3 }); F.rect(3, 86, 86, 3, WOOD, { l: 0.5, bev: 0.3 });
    F.part({ shadow: false }); F.poly([[36, 10], [46, 4], [56, 10]], WOOD, { l: 0.4, bev: 0.3 }); F.ell(46, 8.5, 2, 2, GOLD);
    for (let x = 8; x < 86; x += 6) F.t(x, 15, GOLD, x % 12 ? 1 : 3);
    done(F, P, s);
    s.slot = (i) => [9 + Math.round((i % 6) * 12.7), 33 + Math.floor(i / 6) * 16 - 13];
    for (let i = 0; i < 24; i++) { const [x, y] = s.slot(i); P.px(s.x + x + 4, y + 12, 0x5a4660); P.px(s.x + x + 5, y + 12, 0x5a4660); P.px(s.x + x + 6, y + 12, 0x5a4660); P.px(s.x + x + 5, y + 11, 0x4a3850); }
  },
  place(P, s) {
    const cx = 33, top = 30, hw = 27;
    s.arch = { x: cx - hw, y: top, w: hw * 2, h: FL - 2 - top };
    ring(P, s.x + cx, top, hw, FL - 1, 4);
    P.rect(s.x + cx - hw - 5, FL - 2, hw * 2 + 10, 3, 0x98a2c4); P.rect(s.x + cx - hw - 5, FL - 2, hw * 2 + 10, 1, 0xc4cce4); P.rect(s.x + cx - hw - 5, FL + 1, hw * 2 + 10, 1, 0x5c668e);
    const F = mk(s);
    // skylten över valvet och lyktan som lyser när någon tränar där
    F.part(); F.rect(cx - 12, 7, 24, 21, WOOD, { l: 0.3, bev: 0.4 }); F.rect(cx - 10, 9, 20, 17, CREAM, { l: 0.5, bev: 0.12, f: brus(0.1, 6, 3, 2) });
    F.part(); F.rect(cx + 15, 14, 6, 1, IRON, { l: 0.2, bev: 0 }); F.rect(cx + 18, 15, 5, 2, IRON, { l: 0.3 }); F.rect(cx + 18, 17, 5, 6, s.lvl ? ramp(0x5a5460, 4) : IRON, { l: 0.2, bev: 0.25 }); F.rect(cx + 18, 23, 5, 1, IRON, { l: 0 });
    s.sign = { x: cx - 8, y: 9 }; s.lamp = [cx + 20, 20];
    if (s.lvl) { done(F, P, s); for (let y = top; y < FL - 2; y++) for (let x = cx - hw; x < cx + hw; x++) if (inArch(x, y, cx, top, hw, FL)) { const i = y * P.w + s.x + x; P.d[i] = -1; } return; }
    // inte byggt: mörk öppning, igenbommad med plankor
    for (let y = top; y < FL - 2; y++) for (let x = cx - hw; x < cx + hw; x++) if (inArch(x, y, cx, top, hw, FL)) P.px(s.x + x, y, ARK.bayer(x, y) < 0.3 ? 0x1c1830 : 0x141024);
    F.part(); F.poly([[cx - hw - 2, 50], [cx + hw + 3, 42], [cx + hw + 3, 47], [cx - hw - 2, 55]], WOOD, { l: 0.35, bev: 0.3, f: strimma(0.3, 3, 7) });
    F.part(); F.poly([[cx - hw - 3, 64], [cx + hw + 2, 70], [cx + hw + 2, 75], [cx - hw - 3, 69]], WOOD, { l: 0.3, bev: 0.3, f: strimma(0.3, 5, 7) });
    F.part(); F.rect(cx - hw - 1, 82, hw * 2 + 2, 5, DARKW, { l: 0.3, bev: 0.3, f: strimma(0.3, 6, 7) });
    F.pxs(0xb0b0c0, cx - hw + 1, 52, cx + hw - 1, 45, cx - hw + 1, 66, cx + hw - 1, 72, cx - hw + 2, 84, cx + hw - 3, 84);
    F.part(); F.rect(cx - 20, FL - 3, 9, 5, SAND, { l: 0.4, bev: 0.3 }); F.rect(cx - 14, FL + 2, 10, 5, SAND, { l: 0.3, bev: 0.3 });
    F.part(); F.rect(cx + 10, FL - 2, 8, 8, WOOD, { rund: 'x', f: strimma(0.25, 2, 6, true) }); F.rect(cx + 10, FL, 8, 1, STEEL, { l: 0 }); F.ell(cx + 14, FL - 2, 3.6, 1.2, CREAM, { dl: 0.1 });
    done(F, P, s);
  },
  yard(P, s) {
    windowAt(P, s.x + 15, 14, 8, 42, false);
    if (!s.lvl) { scaffold(P, s, 22, 58); return; }
    const F = mk(s), lv = s.lvl, y = FL + 2;
    // vapenstället
    F.part(); F.cap(3, y - 2, 3, y - 32, 1.3, 1.3, WOOD); F.cap(37, y - 2, 37, y - 32, 1.3, 1.3, WOOD, { dl: -0.2 }); F.cap(2, y - 30, 38, y - 30, 1, 1, DARKW); F.cap(2, y - 12, 38, y - 12, 1, 1, DARKW);
    F.part(); F.cap(9, y - 5, 10, y - 14, 0.8, 0.8, DARKW); F.rect(7, y - 16, 6, 2, GOLD, { l: 0.4 }); F.poly([[9, y - 16], [12, y - 16], [12, y - 38], [10.5, y - 41], [9, y - 38]], BLADE, { l: 0.45, bev: 0, f: (x) => (x > 10 ? -0.35 : 0.3) });
    F.part(); F.cap(18, y - 4, 18, y - 42, 0.8, 0.8, WOOD); F.poly([[17, y - 42], [20, y - 42], [19, y - 50]], BLADE, { l: 0.4 });
    if (lv >= 2) {
      F.part(); F.cap(26, y - 4, 26, y - 36, 0.9, 0.9, WOOD); F.poly([[27, y - 38], [33, y - 41], [34, y - 33], [27, y - 31]], STEEL, { l: 0.3, bev: 0.3 }); F.addLine(32, y - 40, 33, y - 34, 0.5);
      F.part(); F.cap(34, y - 4, 34, y - 28, 0.9, 0.9, DARKW); F.ell(34, y - 31, 3, 3, ramp(0x6a6068, 5)); F.pxs(0xd8d0c0, 32, y - 33, 36, y - 29);
      F.part(); F.ell(40, 36, 7, 7, WOOD, { flat: 0.5 }); F.ell(40, 36, 5, 5, TEAL, { flat: 0.6 }); F.ell(40, 36, 1.8, 1.8, GOLD, { flat: 0.3 });
    }
    // övningsdockan: en stolpe lindad med halm
    F.part(); F.ell(50, y + 2, 6, 2, DARKW); F.cap(50, y + 1, 50, y - 30, 1.6, 1.4, WOOD, { f: strimma(0.3, 2, 4, true) });
    F.part(); F.ell(50, y - 20, 5, 8, STRAW, { f: strimma(0.6, 5, 2, true) }); F.rect(45, y - 24, 11, 1, ROPE, { l: 0 }); F.rect(45, y - 15, 11, 1, ROPE, { l: 0 });
    F.part(); F.cap(42, y - 27, 58, y - 27, 1.3, 1.3, WOOD);
    if (lv >= 3) {
      F.part(); F.ell(50, y - 34, 4.6, 4.4, STEEL); F.rect(45, y - 31, 10, 2, STEEL, { l: 0.5 }); F.rect(47, y - 35, 6, 1, ramp(0x2a2630, 4), { l: -0.6, bev: 0 }); F.part({ shadow: false }); F.kedja([[50, y - 39, 1.1], [53, y - 42, 1.4], [56, y - 40, 0.7]], WINE);
      F.part(); F.ell(42.5, y - 27, 3, 3.4, WOOD, { flat: 0.5 }); F.ell(42.5, y - 27, 1.4, 1.6, WINE, { flat: 0.5 });
      F.part(); F.ell(52, 26, 6, 6, STRAW, { flat: 0.6 }); F.ell(52, 26, 4, 4, CREAM, { flat: 0.7 }); F.ell(52, 26, 2, 2, WINE, { flat: 0.5 }); F.px(52, 26, 0xf6d050);
    } else { F.part(); F.ell(50, y - 33, 4, 4, ramp(0xb09468, 5, { cool: 300 }), { f: brus(0.2, 4) }); F.rect(47, y - 29, 7, 1, ROPE, { l: 0 }); }
    done(F, P, s);
  },
  stable(P, s) {
    const cx = 41, top = 34, hw = 31, lv = s.lvl;
    ring(P, s.x + cx, top, hw, FL - 1, 4);
    P.rect(s.x + cx - hw - 5, FL - 1, hw * 2 + 10, 2, 0x98a2c4); P.rect(s.x + cx - hw - 5, FL - 1, hw * 2 + 10, 1, 0xc4cce4);
    const F = mk(s);
    if (lv) { F.part(); F.rect(cx - 12, 9, 24, 21, WOOD, { l: 0.3, bev: 0.4 }); F.rect(cx - 10, 11, 20, 17, CREAM, { l: 0.5, bev: 0.12, f: brus(0.1, 6, 3, 2) }); }
    s.sign = { x: cx - 8, y: 11 };
    const IN = (x, y) => inArch(x, y, cx, top, hw, FL);
    if (!lv) {   // porten är stängd
      for (let y = top; y < FL; y++) for (let x = cx - hw; x < cx + hw; x++) if (IN(x, y)) { const e = (x - cx + hw) % 8; let c = e === 7 || x === cx - 1 || x === cx ? 0x3a2418 : e === 0 ? 0x8e6038 : ARK.hash(Math.floor((x - cx + hw) / 8), Math.floor(y / 6), 4) < 0.4 ? 0x6c4428 : 0x5c3a24; if (ARK.bayer(x, y) < 0.35) c = ARK.mix(c, 0x161a34, 0.45); P.px(s.x + x, y, c); }
      for (const y of [58, 84]) for (let x = cx - hw; x < cx + hw; x++) if (IN(x, y)) { P.px(s.x + x, y, 0x5c5a68); P.px(s.x + x, y + 1, 0x2a2834); }
      done(F, P, s); scaffold(P, s, 14, 70); s.sign = { x: 42 - 8, y: 57 }; return;
    }
    // stallet innanför: mörka plankor, en bjälke, hö och boxarnas halvdörrar
    for (let y = top; y < FL; y++) for (let x = cx - hw; x < cx + hw; x++) if (IN(x, y)) { const e = (x - cx + hw) % 9; let c = e === 8 ? 0x241420 : ARK.hash(Math.floor((x - cx + hw) / 9), Math.floor(y / 7), 6) < 0.4 ? 0x4a3024 : 0x3e2820; if (y < 50) c = ARK.mul(c, 0.8); if (y > 90) c = ARK.bayer(x, y) < 0.5 ? 0x8a7040 : 0x6c5634; P.px(s.x + x, y, c); }
    for (let x = cx - hw; x < cx + hw; x++) if (IN(x, 47)) { P.px(s.x + x, 46, 0x8e6038); P.px(s.x + x, 47, 0x6c4428); P.px(s.x + x, 48, 0x34201a); }
    F.clip = (x, y) => IN(x, y);
    const coats = [0x8a5a36, 0xb4aca0, 0x4e3a30], sw = 20;
    for (let i = 0; i < 3; i++) {
      const dx = cx - 30 + i * sw;
      F.part({ shadow: false }); F.rect(dx + sw - 1, 50, 2, 46, DARKW, { l: 0.3, bev: 0.2 });
      if (i < lv) horse(F, dx + 11, 78, coats[i]);
      else { F.part(); F.ell(dx + 10, 92, 9, 6, STRAW, { f: strimma(0.6, 5 + i, 3) }); F.part({ shadow: false }); F.cap(dx + 3, 90, dx + 16, 64, 0.6, 0.6, WOOD); F.rect(dx + 14, 62, 5, 1, STEEL, { l: 0.3, bev: 0 }); F.rect(dx + 14, 64, 5, 1, STEEL, { l: 0.1, bev: 0 }); F.rect(dx + 14, 66, 5, 1, STEEL, { l: 0.1, bev: 0 }); }
      F.part(); F.rect(dx, 77, sw - 1, 19, WOOD, { l: 0.3, bev: 0.3, f: plank(5, 3 + i) }); F.rect(dx, 77, sw - 1, 2, DARKW, { l: 0.4, bev: 0.2 }); F.addLine(dx + 1, 80, dx + sw - 3, 94, -0.4); F.addLine(dx + sw - 3, 80, dx + 1, 94, -0.4);
      if (i < lv && lv >= 2 && i !== 1) { F.part(); F.ell(dx + 9, 77, 5, 2.6, LEATHER); F.rect(dx + 5, 78, 2, 5, LEATHER, { l: 0 }); F.px(dx + 6, 83, 0x8c96a6); }
    }
    if (lv >= 3) { F.part({ shadow: false }); for (let k = 0; k < 4; k++) F.rect(cx - 26 + k * 3, 40 + k, 9 - k, 6, STRAW, { l: 0.3, bev: 0.3, f: strimma(0.5, k, 4) }); }
    F.part(); F.rect(cx - 1, 49, 1, 5, IRON, { l: 0, bev: 0 }); F.rect(cx - 3, 54, 5, 2, IRON, { l: 0.3 }); F.rect(cx - 3, 56, 5, 6, GOLD, { l: 0.6, bev: 0.25 }); F.rect(cx - 3, 62, 5, 1, IRON, { l: 0 });
    F.clip = null;
    done(F, P, s);
    s.lamps = [[cx - 1, 59]];
    for (let y = top; y < FL; y++) for (let x = cx - hw; x < cx + hw; x++) if (IN(x, y)) { const d = Math.hypot(x - cx, (y - 60) * 1.1); if (d < 22 && d > 4 && ARK.bayer(x, y) < (1 - d / 22) * 0.6) lit(P, s.x + x, y, 0xffb868, 0.3); else if (!IN(x - 2, y - 2)) lit(P, s.x + x, y, 0x141024, 0.5); }
  },
};
function pillars(P, lay) {
  const F = Form(lay.w, HH), xs = lay.st.map((s) => s.x).concat(lay.w);
  lay.torch = [];
  xs.forEach((bx, i) => {
    F.part(); F.rect(bx - 4, 20, 8, FL - 20, PIL, { rund: 'x', f: (x, y) => (y % 13 === 12 ? -0.35 : (ARK.hash(x >> 1, Math.floor(y / 13), 3) - 0.5) * 0.15) });
    F.part(); F.rect(bx - 6, 17, 12, 4, PIL, { l: 0.6, bev: 0.3 }); F.rect(bx - 5, 21, 10, 2, PIL, { l: 0.1, bev: 0.2 });
    F.part(); F.rect(bx - 6, FL - 5, 12, 6, PIL, { l: 0.45, bev: 0.3 }); F.rect(bx - 5, FL - 7, 10, 2, PIL, { l: 0.5, bev: 0.2 });
    if (i > 0 && i < xs.length - 1) { F.part(); F.rect(bx - 1, 51, 2, 9, DARKW, { l: 0.2, bev: 0.2 }); F.rect(bx - 2, 49, 4, 3, IRON, { l: 0.3 }); F.rect(bx - 3, 57, 6, 2, IRON, { l: 0.2 }); lay.torch.push(bx); }
  });
  for (const bx of xs) for (let y = 22; y < FL; y++) for (let k = 0; k < 4; k++) if (ARK.bayer(bx + 4 + k, y) < 0.7 - k * 0.18) lit(P, bx + 4 + k, y, 0x161a34, 0.5);
  F.bake({ into: P });
  // facklornas sken på väggen
  for (const bx of lay.torch) for (let y = 26; y < 72; y++) for (let x = bx - 20; x < bx + 21; x++) { const d = Math.hypot(x - bx, (y - 46) * 1.05); if (d < 20 && d > 3 && ARK.bayer(x, y) < (1 - d / 20) * 0.7) lit(P, x, y, 0xffb868, 0.28); }
}
function carpet(P, x0, x1, y0, y1, a = 0x9a3c44, b = 0x7a2c34) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const e = y === y0 || y === y1 || x === x0 || x === x1, e2 = y === y0 + 2 || y === y1 - 2 || x === x0 + 3 || x === x1 - 3, in2 = y > y0 + 2 && y < y1 - 2 && x > x0 + 3 && x < x1 - 3;
    const dm = in2 && (Math.abs(((x - x0) % 16) - 8) + Math.abs(y - (y0 + y1) / 2) * 1.5) < 5;
    P.px(x, y, e ? ARK.mul(b, 0.6) : e2 ? 0xcda448 : dm ? ARK.mul(b, 0.75) : y < y0 + 4 ? a : b);
  }
  for (let y = y0 + 1; y < y1; y += 2) { P.px(x0 - 1, y, 0xd8ceb6); P.px(x1 + 1, y, 0xd8ceb6); }
}
function bgRoom(lay) {
  return A.spr(lay.key, lay.w, HH, (P) => {
    wallFloor(P, lay.w);
    for (const s of lay.st) vault(P, s.x, s.x + s.w);
    carpet(P, lay.fire.x + 84, lay.door.x + 66, 112, 130);
    carpet(P, lay.pls[0].x + 6, lay.pls[lay.pls.length - 1].x + 60, 116, 128, 0x3d6a74, 0x2c5560);
    for (const s of lay.st) STN[s.kind](P, s, lay);
    pillars(P, lay);
    // skuggan under bordet
    const T = lay.table; for (let y = T.y - 6; y < T.y + 2; y++) for (let x = T.x + 2; x < T.x + 50; x++) if (ARK.bayer(x, y) < 0.6) lit(P, x, y, 0x1c1830, 0.4);
  }, false);
}

// ======================================================================= SAKERNA SOM RITAS OVANPÅ
const spr = (key, w, h, fn) => A.spr('sal:' + key, w, h, (P) => { const F = Form(w, h); fn(F, P); F.bake({ into: P }); }, false);
// elden i spisen: sex bilder där tungorna stiger
const fireSpr = (fr) => A.spr('sal:eld:' + fr, 34, 30, (P) => {
  const C = [0xfff8d0, 0xffe070, 0xffa838, 0xe85a24, 0xa02c1c];
  for (let y = 0; y < 30; y++) for (let x = 0; x < 34; x++) {
    const u = (x - 16.5) / 15, h = 29 - y, v = Math.max(0, 1 - u * u) * (1 - h / 25) + 0.2 * Math.sin(h * 0.52 - fr * PI / 3 + x * 0.9) + 0.11 * Math.sin(h * 0.9 - fr * 2 * PI / 3 - x * 0.5) - (h < 2 ? 0 : 0.05);
    if (v > 0.16) P.px(x, y, C[v > 0.8 ? 0 : v > 0.62 ? 1 : v > 0.42 ? 2 : v > 0.27 ? 3 : 4]);
  }
}, false);
const glowSpr = (k) => A.spr('sal:sken:' + k, 110, 34, (P) => { for (let y = 0; y < 34; y++) for (let x = 0; x < 110; x++) { const d = Math.hypot((x - 55) / 55, y / 34); if (d < 1 && ARK.bayer(x + k, y) < (1 - d) * (k ? 0.5 : 0.34)) P.px(x, y, 0xffb050, 0.22); } }, false);
const haloSpr = () => A.spr('sal:gloria', 25, 25, (P) => { for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) { const d = Math.hypot(x - 12, y - 12) / 12; if (d < 1 && ARK.bayer(x, y) < (1 - d) * 0.8) P.px(x, y, 0xffc868, 0.3); } }, false);
function flame(c, x, y, t, s = 0) {
  const fr = Math.floor(t * 9 + s * 1.7) % 3, T = TON.fire;
  R(c, x - 1, y - 3 - (fr === 1 ? 1 : 0), 3, 4, T[3]); R(c, x, y - 4 - (fr === 1 ? 1 : 0), 1, 4 + (fr === 1 ? 1 : 0), T[2]); R(c, x, y - 2, 1, 2, T[0]); if (fr === 2) R(c, x + 1, y - 5, 1, 1, T[2]); if (fr === 0) R(c, x - 1, y - 4, 1, 1, T[3]);
}
function torchFlame(c, x, y, t, s) {
  const fr = Math.floor(t * 8 + s * 2.3) % 4, T = TON.fire, w = [0, 1, 0, -1][fr];
  R(c, x - 2, y - 4, 5, 5, T[4]); R(c, x - 2 + w, y - 7, 4, 4, T[3]); R(c, x - 1, y - 5, 3, 5, T[2]); R(c, x - 1 + w, y - 9 - (fr & 1), 2, 4, T[3]); R(c, x, y - 3, 1, 3, T[0]); R(c, x - 1, y - 2, 3, 2, T[1]); R(c, x + w, y - 11 - (fr & 1), 1, 2, T[4]);
  const p = (t * 0.9 + s * 0.37) % 1; R(c, x + Math.round(Math.sin(p * 9 + s) * 3), y - 12 - p * 12, 1, 1, p < 0.6 ? T[2] : T[4]);
}
// gillets fana över spisen (26×32), en per utseende
const BANNER = {
  teal: [0x3d6a74, (F) => { F.rect(11, 8, 4, 2, GOLD, { l: 0.3 }); F.rect(10, 10, 6, 8, GOLD, { l: 0.6, bev: 0.25 }); F.rect(10, 18, 6, 1, GOLD, { l: 0 }); F.pxs(0xfff8ec, 12, 12, 12, 13, 13, 14); }],
  crimson: [0x8c3038, (F) => { F.ell(10.5, 12, 2.6, 2.6, LILA); F.ell(15.5, 13, 2.6, 2.6, LILA); F.ell(13, 16.5, 2.6, 2.6, LILA); F.pxs(0x86c04a, 12, 8, 13, 8, 14, 9, 13, 7); }],
  frost: [0x6c9cc8, (F) => { const c = 0xfff8ec; for (let i = -5; i <= 5; i++) F.pxs(c, 13, 13 + i, 13 + i, 13); for (let i = -3; i <= 3; i++) F.pxs(c, 13 + i, 13 + i, 13 + i, 13 - i); }],
  lantern: [0x54405a, (F) => { F.rect(10, 7, 6, 2, WINE, { l: 0.3 }); F.rect(9, 9, 8, 9, GOLD, { l: 0.6, bev: 0.25 }); F.rect(9, 18, 8, 2, WINE, { l: 0 }); F.pxs(0xfff8ec, 12, 12, 12, 13, 13, 14); }],
  star: [0x284a88, (F) => { F.ell(15, 10, 3.6, 3.6, GOLD, { flat: 0.5 }); F.ell(16.6, 9, 3, 3, ramp(0x284a88, 5), { flat: 1, dl: -0.1 }); F.pxs(0xfff0a0, 8, 9, 10, 16, 14, 19, 18, 16, 8, 20); }],
  scroll: [0x7a52a8, (F) => { F.rect(8, 7, 10, 2, GOLD, { l: 0.5 }); F.rect(9, 9, 8, 8, ramp(0xf2e0b8, 5), { l: 0.5, bev: 0.2 }); F.rect(8, 17, 10, 2, GOLD, { l: 0.1 }); F.pxs(0x5e3a8a, 11, 11, 12, 11, 13, 11, 14, 11, 11, 13, 12, 13, 11, 15, 12, 15, 13, 15, 14, 15); }],   // Rullmästaren (rullalbumet, js/rullar.js)
  gold: [0xcda448, (F) => { F.poly([[8, 7], [18, 7], [18, 14], [13, 19], [8, 14]], WINE, { l: 0.3, bev: 0.3 }); F.pxs(0xfff0a0, 13, 9, 13, 10, 13, 11, 13, 12, 13, 13, 11, 11, 12, 11, 14, 11, 15, 11); }],
};
export const HALL_BANNER = BANNER;   // fler fanor läggs till från egna filer (smedja.js, bestiarium.js): id: [färg, (F) => emblem]
const bannerSpr = (id) => spr('fana:' + id, 26, 34, (F) => {
  const [col, em] = BANNER[id] || G.festBanners?.[id] || BANNER.teal, C = ramp(col, 5);   // festernas fanor (js/festvy.js)
  F.part(); F.poly([[1, 0], [25, 0], [25, 26], [13, 33], [1, 26]], C, { l: 0.3, bev: 0.25, f: (x) => [0.18, 0, -0.22, 0.04, 0.1, -0.1][(x + 2) % 6] });
  for (let y = 2; y < 25; y++) { F.t(3, y, GOLD, 1); F.t(22, y, GOLD, 3); } for (let x = 3; x < 23; x++) F.t(x, 2, GOLD, 1);
  for (let i = 0; i <= 10; i++) { F.t(3 + i, 25 + Math.round(i * 0.55), GOLD, 2); F.t(22 - i, 25 + Math.round(i * 0.55), GOLD, 3); }
  F.part({ shadow: false, line: false }); em(F);
});
// troféerna i stilen (12×13), en per uppdragstyp
const sockel = (F) => { F.rect(2, 11, 8, 2, DARKW, { l: 0.35, bev: 0.25 }); F.part(); };
const TROPHY = {
  beast(F) { F.ell(6, 10, 3.4, 2.6, WOOD, { flat: 0.4 }); F.part(); F.kedja([[5, 9, 0.8], [3, 5, 0.7], [2, 1, 0.4]], BONE); F.kedja([[7, 9, 0.8], [9, 5, 0.7], [10, 1, 0.4]], BONE); F.cap(3, 5, 1, 4, 0.5, 0.3, BONE); F.cap(9, 5, 11, 4, 0.5, 0.3, BONE); },
  ghost(F) { sockel(F); F.rect(4, 1, 4, 1, IRON, { l: 0.3 }); F.rect(3, 2, 6, 8, GOLD, { l: 0.55, bev: 0.3 }); F.rect(3, 10, 6, 1, IRON, { l: 0.1 }); F.pxs(0xfff8d0, 5, 4, 5, 5, 6, 6, 5, 6); F.pxs(0x9ad4cc, 6, 4, 6, 5); },
  sneak(F) { sockel(F); F.ell(4, 4, 2.8, 2.8, GOLD); F.px(4, 4, 0x33243a); F.px(3, 4, 0x33243a); F.cap(6, 5, 10, 9, 0.7, 0.7, GOLD); F.pxs(0xa87020, 9, 6, 10, 7, 7, 8); },
  hunt(F) { sockel(F); F.cap(3, 10, 9, 2, 0.6, 0.6, WOOD); F.pxs(0xc4ccd8, 9, 1, 10, 1, 10, 2, 9, 2); F.pxs(0xc23e3a, 2, 9, 3, 8, 4, 10, 2, 10); },
  sea(F) { sockel(F); F.ell(6, 6.5, 4.4, 4, PINK, { f: (x, y, u) => (Math.round(u) % 2 ? -0.3 : 0.1) }); F.ell(6, 9.5, 2, 1.4, PINK, { dl: -0.3 }); },
  fire(F) { sockel(F); F.ell(6, 7, 3, 3.6, EMBER); F.poly([[4, 6], [6, 0], [8, 6]], EMBER, { l: 0.5, bev: 0.2 }); F.pxs(0xfff8d0, 6, 6, 6, 7, 5, 8); },
  escort(F) { F.rect(3, 11, 6, 2, DARKW, { l: 0.3 }); F.part(); F.poly([[2, 1], [10, 1], [8, 7], [4, 7]], GOLD, { l: 0.45, bev: 0.3, f: (x) => (x < 5 ? 0.3 : x > 7 ? -0.3 : 0) }); F.rect(5, 7, 2, 3, GOLD, { l: 0.2 }); F.rect(4, 10, 4, 1, GOLD, { l: 0.5 }); F.pxs(0xcda448, 1, 2, 1, 3, 10, 2, 10, 3); },
  fetch(F) { sockel(F); F.ell(6, 7, 3.6, 3.6, GOLD); F.ell(6, 7, 1.8, 1.8, INNE, { flat: 1 }); F.part(); F.ell(6, 2.5, 1.8, 1.8, GLASS); },
  slime(F) { sockel(F); F.rect(3, 3, 6, 8, GLASS, { rund: 'x' }); F.rect(3, 6, 6, 5, GREEN, { rund: 'x', dl: 0.2 }); F.rect(3, 2, 6, 1, WOOD, { l: 0.4 }); F.pxs(0xfff8ec, 4, 4, 4, 5); F.pxs(0x1c1218, 5, 8, 7, 8); },
  goblin(F) { sockel(F); F.ell(6, 6, 3.4, 4, GREEN); F.poly([[1, 3], [3, 5], [3, 7]], GREEN, { l: 0.4 }); F.poly([[11, 3], [9, 5], [9, 7]], GREEN, { l: 0 }); F.pxs(0xf6d050, 4, 5, 7, 5); F.pxs(0x1c1218, 5, 8, 6, 8, 7, 8); },
  bug(F) { sockel(F); F.ell(6, 6, 3.4, 4.2, ramp(0x3a3050, 5)); F.rect(6, 2, 1, 8, INNE, { l: -0.5, bev: 0 }); F.pxs(0x9ad4cc, 4, 4, 5, 3); F.part({ shadow: false }); F.line(4, 2, 2, 0, IRON, 0.2); F.line(8, 2, 10, 0, IRON, 0.2); },
  golem(F) { sockel(F); F.poly([[2, 11], [4, 4], [6, 11]], AMBER, { l: 0.5, bev: 0.3 }); F.part(); F.poly([[5, 11], [7, 1], [10, 11]], AMBER, { l: 0.3, bev: 0.35 }); F.pxs(0xfff0a0, 7, 3, 7, 4, 4, 6); },
  plant(F) { sockel(F); F.rect(5, 6, 2, 5, CREAM, { rund: 'x' }); F.part(); F.ell(6, 4.5, 4.6, 3, WINE); F.pxs(0xfff8ec, 4, 3, 7, 2, 8, 5); },
  crab(F) { sockel(F); F.kedja([[6, 10, 1.4], [4, 6, 1.6], [5, 3, 1.2]], EMBER); F.part(); F.cap(6, 4, 9, 2, 1.6, 0.9, EMBER); F.cap(6, 6, 9, 6, 1.2, 0.7, EMBER, { dl: -0.2 }); },
  bird(F) { sockel(F); F.kedja([[3, 10, 0.5], [6, 5, 1.8], [9, 1, 0.8]], CREAM, { f: (x, y) => ((x + y) % 2 ? -0.2 : 0.1) }); F.line(3, 10, 9, 1, IRON, 0.2); },
  machine(F) { sockel(F); for (let i = 0; i < 8; i++) { const a = i * PI / 4; F.rect(Math.round(5.5 + Math.cos(a) * 4.2), Math.round(5.5 + Math.sin(a) * 4.2), 2, 2, GOLD, { l: 0.3, bev: 0 }); } F.ell(6, 6, 3.6, 3.6, GOLD, { flat: 0.4 }); F.ell(6, 6, 1.4, 1.4, GLASS); },
  star(F) { sockel(F); F.poly([[6, 0], [7.6, 4], [12, 4.4], [8.6, 7], [9.8, 11], [6, 8.6], [2.2, 11], [3.4, 7], [0, 4.4], [4.4, 4]], GOLD, { l: 0.45, bev: 0.3 }); F.px(5, 4, 0xfff8d0); },
};
export const trophySpr = (kind) => spr('trofe:' + kind, 12, 13, (F) => { F.part(); (TROPHY[kind] || TROPHY.star)(F); });
// bordet med mat och muggar (ritas framför dem som sitter bakom det)
const tableSpr = () => spr('bord', 54, 26, (F) => {
  F.part(); F.rect(5, 12, 3, 13, DARKW, { l: 0.2 }); F.rect(46, 12, 3, 13, DARKW, { l: 0 }); F.cap(8, 20, 46, 20, 0.8, 0.8, DARKW);
  F.part(); F.rect(1, 7, 52, 4, WOOD, { l: 0.55, bev: 0.25, f: strimma(0.3, 3, 7) }); F.rect(2, 11, 50, 2, WOOD, { l: -0.05, bev: 0.1 });
  F.part(); F.ell(12, 7.5, 4, 1.4, CREAM); F.ell(12, 6.5, 2.4, 1.2, ramp(0xb87c40, 5));
  F.part(); F.rect(22, 2, 4, 6, STEEL, { rund: 'x' }); F.px(26, 4, 0x8c96a6); F.px(26, 5, 0x8c96a6); F.px(23, 2, 0xfff8ec);
  F.part(); F.cap(31, 6, 37, 6, 1.8, 1.8, ramp(0xc89858, 5), { f: (x) => (x % 3 === 0 ? -0.3 : 0) });
  F.part(); F.rect(43, 5, 5, 2, GOLD, { l: 0.5 }); F.rect(45, 0, 1, 5, CREAM, { l: 0.6, bev: 0 });
});
// knäna under en filt, på en pall (den som sitter tittar åt vänster)
const WOOL = [WINE, TEAL, OLIVE, ramp(0x6a4a7a, 5), ramp(0xa8783c, 5)];
const lapSpr = (k, low) => spr('kna:' + k + ':' + (low ? 1 : 0), 24, 18, (F) => {
  const W = WOOL[k % WOOL.length], dy = low ? 4 : 0;
  if (!low) { F.part(); F.rect(11, 9, 10, 2, WOOD, { l: 0.5 }); F.rect(12, 11, 1, 6, DARKW, { l: 0.1 }); F.rect(19, 11, 1, 6, DARKW, { l: -0.1 }); }
  else { F.part(); F.ell(15, 15, 7, 2, ramp(0x8a6a4a, 4), { flat: 0.3 }); }
  F.part(); F.cap(16, 6 + dy, 7, 6 + dy, 3.6, 3.2, W, { f: (x) => (x % 4 === 0 ? 0.35 : 0) });
  F.part({ line: false }); F.poly([[3, 5 + dy], [10, 5 + dy], [11, 16], [3, 16]], W, { l: 0.15, bev: 0.25, f: (x, y) => (y % 4 === 1 ? 0.4 : 0) });
  F.part(); F.rect(1, 15, 5, 2, DARKW, { l: 0.2, bev: 0.2 });
});
const mugSpr = () => spr('mugg', 6, 6, (F) => { F.part(); F.rect(0, 1, 4, 5, WOOD, { rund: 'x' }); F.rect(0, 2, 4, 1, STEEL, { l: 0.3, bev: 0 }); F.px(4, 2, 0x8e6038); F.px(5, 3, 0x8e6038); F.px(4, 4, 0x8e6038); F.rect(0, 0, 4, 1, CREAM, { l: 0.7, bev: 0 }); });
// täcket över den som ligger: en kulle från bröstet till fötterna
const quiltSpr = (k) => spr('tacke:' + k, 24, 12, (F) => {
  const W = k < 0 ? ramp(0x8fb8ac, 5) : WOOL[k % WOOL.length];
  F.part(); F.cap(4, 6, 18, 7.5, 4.2, 3, W, { f: (x) => (x % 5 === 0 ? 0.35 : 0) }); F.ell(20, 6.5, 2.4, 3.4, W); F.rect(1, 9, 22, 3, W, { l: 0, bev: 0.15, f: (x) => (x % 5 === 0 ? 0.4 : 0) });
  F.part({ shadow: false }); F.rect(0, 4, 3, 8, CREAM, { l: 0.55, bev: 0.2 });
});
const matSpr = () => spr('halm', 54, 9, (F) => { F.part(); F.rect(1, 3, 52, 5, STRAW, { l: 0.3, bev: 0.3, f: strimma(0.6, 4, 4) }); F.part({ shadow: false }); for (let i = 0; i < 12; i++) F.cap(2 + i * 4.4, 3, 1 + i * 4.6, 1 + (i % 2), 0.6, 0.3, STRAW); F.ell(10, 2.5, 7, 2, ramp(0xb09468, 5, { cool: 300 })); });
// en hjälte som ligger har en egen figur (stridshjalte.js lying): huvudet på kudden och förband om pannan när hon är skadad (a112)
const heartSpr = () => A.spr('sal:hjarta', 7, 6, (P) => { P.rect(0, 1, 3, 3, 0xe8604c); P.rect(4, 1, 3, 3, 0xe8604c); P.rect(1, 0, 1, 1, 0xe8604c); P.rect(5, 0, 1, 1, 0xe8604c); P.rect(1, 3, 5, 2, 0xe8604c); P.rect(2, 5, 3, 1, 0xc23e3a); P.px(3, 5, 0xc23e3a); P.px(1, 1, 0xff9a84); P.rect(5, 2, 1, 2, 0xc23e3a); P.px(3, 1, -1); }, true);
function zzz(c, x, y, t, s = 0) { for (let i = 0; i < 3; i++) { const p = (t * 0.45 + i / 3 + s) % 1; if (p > 0.85) continue; text(c, i === 2 ? 'Z' : 'z', Math.round(x + p * 9 + Math.sin(p * 6) * 2), Math.round(y - p * 16), { color: p < 0.5 ? '#fff8ec' : '#b8d8ff', outline: '#2a1c1e' }); } }

// ======================================================================= HJÄLTARNA I SALEN
const AC = new Map();
const free = (a) => { if (a.slot && a.slot.by === a.id) a.slot.by = 0; a.slot = null; if (a.poi && a.poi.by === a.id) a.poi.by = 0; a.poi = null; };
const take = (list, a, from = 0) => { for (let i = 0; i < list.length; i++) { const s = list[(i + from) % list.length]; if (!s.by || !AC.has(s.by) || AC.get(s.by).slot !== s) { s.by = a.id; return s; } } return null; };
function stepActors(lay, dt) {
  const ids = new Set();
  S.heroes.forEach((h, i) => {
    ids.add(h.id);
    let a = AC.get(h.id);
    if (!a) { a = { id: h.id, x: lay.home + ((i * 71) % 230) - 115, y: 106 + ((i * 13) % 24), st: '', mode: 'idle', wait: 0.5 + Math.random() * 3, blink: Math.random() * 4, seed: (i * 0.37) % 1, flip: i % 2 === 0, step: 0 }; AC.set(h.id, a); }
    a.h = h; a.blink -= dt; if (a.blink < -0.15) a.blink = 2 + Math.random() * 4;
    if (a.lay !== lay) { free(a); a.lay = lay; a.st = a.st === 'home' ? 'home' : ''; if (a.mode === 'poi' || a.mode === 'walk') { a.mode = 'idle'; a.wait = 1; } }
    const st = heroState(h);
    if (st !== a.st) {
      const was = a.st; free(a); a.st = st;
      if (st === 'hurt') { a.slot = take(lay.beds, a) || take(lay.mats, a, i) || lay.mats[0]; a.mode = 'bed'; }
      else if (st === 'out') { a.slot = take(lay.rest, a) || lay.rest[0]; a.mode = a.slot.kind; }
      else if (st === 'home') { if (was === 'out' || was === 'hurt') { a.mode = 'rise'; a.wait = 1.1; } else { a.mode = 'idle'; a.wait = Math.random() * 2; } }
      else a.mode = 'gone';
      if (a.slot) { a.x = a.slot.fx; a.y = a.slot.fy; a.flip = !!a.slot.flip; }
    }
    if (st !== 'home') return;
    a.step = 0;
    if (a.mode === 'rise') { a.wait -= dt; if (a.wait <= 0) { a.mode = 'idle'; a.wait = 0.2; } return; }
    if (a.mode === 'walk') {
      const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy), sp = 17 * dt;
      if (d <= sp) { a.x = a.tx; a.y = a.ty; a.mode = a.poi ? 'poi' : 'idle'; a.wait = a.poi ? 4 + Math.random() * 6 : 1.5 + Math.random() * 4; if (a.poi) a.flip = a.poi.flip; }
      else { a.x += dx / d * sp; a.y += dy / d * sp; a.flip = dx > 0; a.step = 1 + (Math.floor(G.t * 6 + a.seed * 4) % 2); }
      return;
    }
    a.wait -= dt;
    if (a.wait > 0) return;
    if (a.poi) { a.poi.by = 0; a.poi = null; }
    const near = lay.poi.filter((p) => !p.by && Math.abs(p.x - a.x) < 300 && Math.abs(p.x - a.x) > 12);
    if (near.length && Math.random() < 0.6) { const p = near[Math.floor(Math.random() * near.length)]; p.by = a.id; a.poi = p; a.tx = p.x; a.ty = p.y; }
    else { const mid = a.x + (lay.home - a.x) * 0.25; a.tx = cl(mid + (Math.random() - 0.5) * 240, 34, lay.w - 34); a.ty = 107 + Math.random() * 23; }
    a.mode = 'walk';
  });
  for (const [id, a] of AC) if (!ids.has(id)) { free(a); AC.delete(id); }
}
const blinkOf = (a) => a.blink < 0;
// den som sitter: överkroppen över en pall med en filt om knäna och en mugg i handen
function drawSit(c, a, x, y, t) {
  const h = a.h, s = a.slot, flip = !!s.flip, sip = (t * 0.22 + a.seed) % 1 > 0.86, d = flip ? -1 : 1, low = s.low ? 4 : 0;
  shadow(c, x, y + 1, 9, 2);
  c.save(); c.beginPath(); c.rect(x - 30, y - 80, 60, 80 - 9 + low); c.clip();
  drawHeroAt(c, h, x + d * 4, y + 5 + low, { pose: sip ? 4 : 0, flip, blink: blinkOf(a) });
  c.restore();
  const lap = lapSpr(h.id, s.low);
  if (flip) { c.save(); c.translate(x * 2, 0); c.scale(-1, 1); c.drawImage(lap, x - 12, y - 16); c.restore(); } else c.drawImage(lap, x - 12, y - 16);
  const g = h.cls === 'guardian', mx = sip ? x + d * (g ? 7 : -8) + d * 4 : x - d * 5, my = sip ? y + 5 + low - (g ? 30 : 28) : y - 16 + low;
  c.drawImage(mugSpr(), mx - 2, my);
  if (!sip) for (let i = 0; i < 2; i++) { const p = (t * 0.7 + i * 0.5 + a.seed) % 1; if (p < 0.7) R(c, mx + i + Math.round(Math.sin(p * 7 + i) * 1.2), my - 2 - p * 7, 1, 1, p < 0.35 ? '#fff8ec' : '#b8c4d8'); }
}
function drawLie(c, a, x, y, t, kind) {   // (x, y) = sängens huvudände och där benen står
  const hurt = a.st === 'hurt';
  if (kind === 'mat') { c.drawImage(matSpr(), x - 3, y - 7); y += 6; }
  const br = (t * 0.55 + a.seed) % 1 < 0.45 ? 1 : 0;   // täcket häver sig när hon andas
  c.drawImage(lying(a.h, hurt), x, y - 27);
  c.drawImage(quiltSpr(kind === 'bed' ? -1 : a.h.id), x + 25, y - 22 - br);
  if (hurt) { const b = Math.round(Math.sin(t * 3 + a.seed * 6)); c.drawImage(heartSpr(), x + 33, y - 33 + b); zzz(c, x + 17, y - 31, t, a.seed); }
  else zzz(c, x + 17, y - 31, t, a.seed);
}
function drawActor(c, a, X, Y, t) {
  const h = a.h, x = Math.round(X), y = Math.round(Y);
  if (a.mode === 'bed' || a.mode === 'bunk' || a.mode === 'mat') return drawLie(c, a, x, y, t, a.slot.kind);
  if (a.mode === 'stool') return drawSit(c, a, x, y, t);
  if (a.mode === 'table') {
    const sip = (t * 0.2 + a.seed) % 1 > 0.82, bob = (t * 1.3 + a.seed * 5) % 2.4 < 0.2 ? 1 : 0;
    c.save(); c.beginPath(); c.rect(x - 30, y - 70, 60, 70 - 8); c.clip();
    drawHeroAt(c, h, x, y + 5 + bob, { pose: sip ? 4 : 0, flip: !!a.slot.flip, blink: blinkOf(a) });
    c.restore(); return;
  }
  let pose = a.step, hop = 0;
  if (a.mode === 'rise') { pose = a.wait > 0.35 ? 8 : 0; hop = a.wait > 0.35 ? Math.round(Math.abs(Math.sin((1.1 - a.wait) * 7)) * 3) : 0; }
  else if (a.mode === 'poi') {
    const k = (t * 0.3 + a.seed) % 1, pk = a.poi.kind;
    if (pk === 'warm') pose = k < 0.55 ? 4 : 0; else if (pk === 'think') pose = k < 0.4 ? 15 : 0; else if (pk === 'look') pose = k > 0.8 ? 4 : 0;
    else if (pk === 'polish') { pose = k < 0.7 ? 7 : 0; if (pose === 7) { const p = (t * 1.6) % 1, d = a.flip ? 1 : -1; if (p < 0.5) { R(c, x + d * 12, y - 22 - p * 6, 1, 3, '#fff8ec'); R(c, x + d * 12 - 1, y - 21 - p * 6, 3, 1, '#fff8ec'); } } }
  }
  shadow(c, x, y + 1, 9, 2);
  drawHeroAt(c, h, x, y - hop, { pose, flip: a.flip, blink: blinkOf(a) });
}

// ======================================================================= SCROLLNINGEN
const SC = { x: null, v: 0, press: -1, drag: false, lx: 0, t: 0, nudged: false };
export const salTill = (x) => { SC.x = x; SC.v = 0; SC.to = null; SC.nudged = true; };   // för bildverktygen (tools/omritning.mjs)
function stepScroll(y0, vw, RW, lay, dt) {
  const max = Math.max(0, RW - vw), P = pointer;
  if (SC.x == null) SC.x = cl(lay.home - vw / 2, 0, max);
  if (P.down) {
    if (P.pressN !== SC.press) { SC.press = P.pressN; SC.drag = !G.modal && P.sy >= y0 && P.sy < y0 + HH; SC.lx = P.x; if (SC.drag) SC.v = 0; }
    if (SC.drag && P.moved) SC.to = null;
    if (SC.drag && P.moved) { const dx = P.x - SC.lx; SC.x -= dx; SC.v = -dx; if (!S.seen.hallDrag) { S.seen.hallDrag = 1; persist(); } }
    SC.lx = P.x;
  } else if (dt > 0) {
    if (SC.to != null) { SC.x += (SC.to - SC.x) * Math.min(1, dt * 7); if (Math.abs(SC.to - SC.x) < 1) { SC.x = SC.to; SC.to = null; } }
    else { SC.x += SC.v; SC.v *= 0.92; if (Math.abs(SC.v) < 0.1) SC.v = 0; }
  }
  SC.x = cl(SC.x, 0, max);
  // en mjuk knuff första gången, så att man ser att rummet fortsätter åt sidorna
  let nudge = 0;
  const tip = S.seen.buildTip === 1 || S.seen.buildTip === 2;   // tipset om hammaren pekar just nu: knuffa inte då
  if (!S.seen.hallDrag && !SC.nudged && (S.seen.guide | 0) >= 99 && !tip && !G.modal && max > 0) {
    if (dt > 0) SC.t += dt;
    const k = (SC.t - 1.2) / 1.5; if (k > 1) SC.nudged = true; else if (k > 0) nudge = Math.sin(k * PI) * Math.sin(k * PI) * 26 * (SC.x + 30 > max ? -1 : 1);
  }
  return cl(Math.round(SC.x + nudge), 0, max);
}
function arrow(c, x, y, dir, t) {   // pulserande pil i kanten: dir −1 = vänster
  const b = Math.round(Math.abs(Math.sin(t * 3.2)) * 3) * dir, on = Math.floor(t * 3.2 / PI) % 2;
  for (let i = 0; i < 6; i++) { const xx = x + b + (dir > 0 ? i : -i), hh = 11 - i * 2; R(c, xx - (dir > 0 ? 1 : 0), y - Math.floor(hh / 2) - 1, 2, hh + 2, '#2a1c1e'); }
  for (let i = 0; i < 5; i++) { const xx = x + b + (dir > 0 ? i : -i), hh = 9 - i * 2; R(c, xx, y - Math.floor(hh / 2), 1, hh, i === 0 ? PAL.gul2 : on ? PAL.gul0 : PAL.gul1); }
}

// ======================================================================= SALEN
function sign(c, x, y, icon, dim) { if (dim) { c.save(); c.globalAlpha = 0.55; A.icon(c, icon, x, y); c.restore(); } else A.icon(c, icon, x, y); }
// ritar rummet: (vx, y0) = vyns övre vänstra hörn, vw = vyns bredd, ox = hur långt rummet är draget. live = tryckytor
function drawRoom(c, lay, vx, y0, vw, ox, dt, live) {
  const t = G.t, X = (x) => vx + x - ox, vis = (x0, x1) => x1 - ox > -4 && x0 - ox < vw + 4;
  c.save(); c.beginPath(); c.rect(vx, y0, vw, HH); c.clip();
  // bakgrunden byggs först: den sätter valvens öppning (s.arch). Efter ett köp i Bygg får salen en ny plan, och då
  // fanns öppningen inte än när valven ritades, så spelet frös (rapporten 18 dec, u101)
  const bg = bgRoom(lay);
  // genom valven ser man in i träningsplatserna (ritas före väggen, som har hål där)
  for (const s of lay.pls) {
    if (!s.lvl || !s.arch || !vis(s.x, s.x + s.w)) { s.n = 0; continue; }
    s.n = G.trainPeek ? G.trainPeek(c, X(s.x + s.arch.x), y0 + s.arch.y, s.arch.w, s.arch.h, s.pl) : 0;
  }
  c.drawImage(bg, vx - ox, y0);
  const tap = (s, x, y, w, h, fn) => { if (live) hit(X(s.x + x), y0 + y, w, h, fn); };
  if (live) for (const s of lay.pls) { if (X(s.x + 4) >= vx && X(s.x + s.w - 4) <= vx + vw) G.rects['vault_' + s.pl] = { x: X(s.x + 4), y: y0 + 26, w: s.w - 8, h: FL - 26 }; else delete G.rects['vault_' + s.pl]; }
  const build = () => G.show('upgrades');
  for (const s of lay.st) {
    if (!vis(s.x, s.x + s.w)) continue;
    const sx = X(s.x);
    if (s.up && !s.lvl) { tap(s, 4, 26, s.w - 8, FL - 20, s.kind === 'place' ? () => G.show('place', { pl: s.pl }) : build); if (s.sign) { const b = Math.floor(t * 2) % 2; if (s.kind === 'place') { sign(c, sx + s.sign.x, y0 + s.sign.y, PLACES[s.pl].icon, true); A.icon(c, 'hammer', sx + 25, y0 + 53 + b); } else A.icon(c, 'hammer', sx + s.sign.x, y0 + s.sign.y - 1 + b); } if (s.kind === 'infirmary' || s.kind === 'yard' || s.kind === 'barracks') continue; }
    if (s.kind === 'fire') {
      const fx = sx + 39;
      c.drawImage(fireSpr(Math.floor(t * 9) % 6), fx - 17, y0 + 66);
      for (let i = 0; i < 5; i++) { const p = (t * 0.6 + i * 0.21) % 1; if (p < 0.8) R(c, fx - 8 + i * 4 + Math.round(Math.sin(p * 8 + i) * 2), y0 + 80 - p * 22, 1, 1, p < 0.4 ? TON.fire[1] : TON.fire[3]); }
      c.drawImage(glowSpr(Math.floor(t * 7 + Math.sin(t * 3)) % 2), fx - 55, y0 + FL + 1);
      flame(c, sx + 13, y0 + 33, t, 1); flame(c, sx + 64, y0 + 33, t, 2);
      c.drawImage(bannerSpr(banner()), sx + 26, y0 + 8);
    } else if (s.kind === 'board') {
      const B = s.B, notes = specialNotes().concat(S.board.notes), cols = Math.floor((B.w - 6) / 16);
      text(c, L(['QUESTS', 'UPPDRAG']), sx + 56, y0 + B.y - 11, { align: 'c', color: PAL.gul0 });
      // lapparna sitter i två rader, och varje lapp har hela sin ruta som tryckyta (minst 44 pt hög, u104)
      const shown = notes.slice(0, Math.max(2, cols * 2)), nc = Math.max(1, Math.ceil(shown.length / 2)), cw = Math.floor(B.w / nc), rh = B.h >> 1;
      shown.forEach((q, i) => {
        const col = i % nc, row = Math.floor(i / nc), cx0 = sx + B.x + col * cw, nx = cx0 + ((cw - 14) >> 1) + ((i * 7) % 3) - 1, ny = y0 + B.y + row * rh + ((rh - 14) >> 1) + ((i * 5) % 3) - 1;
        blit(c, A.noteSpr(+q.id || i, !!(q.chain || q.fest)), nx, ny);
        if (live) hit(cx0, y0 + B.y + row * rh - (row ? 0 : 5), cw, rh + 5, () => openQuest(q));
        if (live && i === 0) G.rects.boardnote0 = { x: cx0, y: y0 + B.y - 5, w: cw, h: rh + 5 };
      });
    } else if (s.kind === 'door') {
      CURIOS.forEach((cu, i) => { const [x, y] = s.curio(i), has = !!S.curios[cu.id]; if (has) blit(c, A.curioSpr(cu.id), sx + x, y0 + y); else { c.save(); c.globalAlpha = 0.28; blit(c, A.curioSpr(cu.id, true), sx + x, y0 + y); c.restore(); } });
      tap(s, 1, 8, 78, 38, () => G.show('curios'));
      G.bookOnShelf?.(c, sx, y0, live);   // bestiariet står på hyllan (bestiarium.js, s206)
      if (goldKey()) A.icon(c, 'crown', sx + 32, y0 + 44);
    } else if (s.kind === 'trophy') {
      S.trophies.slice(-24).forEach((k, i) => { const [x, y] = s.slot(i); c.drawImage(trophySpr(k), sx + x, y0 + y); });
      tap(s, 4, 10, 84, 80, () => say1(L(['The trophy cabinet: {0} of {1} trophies.', 'Troféskåpet: {0} av {1} troféer.'], Math.min(24, S.trophies.length), 24)));
      flame(c, sx + lay.table.x - s.x + 45, y0 + lay.table.y - 26, t, 3);
    } else if (s.kind === 'place') {
      const n = s.n | 0, cx = sx + 33;
      if (s.lvl) {
        sign(c, sx + s.sign.x, y0 + s.sign.y, PLACES[s.pl].icon);
        if (n) { c.drawImage(haloSpr(), sx + s.lamp[0] - 12, y0 + s.lamp[1] - 13); R(c, sx + s.lamp[0] - 2, y0 + s.lamp[1] - 3, 5, 6, PAL.gul1); R(c, sx + s.lamp[0] - 2, y0 + s.lamp[1] - 3, 2, 3, PAL.gul0); flame(c, sx + s.lamp[0], y0 + s.lamp[1] + 2, t, s.x); }
        // skuggan innanför valvets vänstra kant ger djup
        for (let y = s.arch.y + 27; y < FL - 2; y++) { R(c, cx - 27, y0 + y, 1, 1, 'rgba(20,16,36,0.55)'); if (y % 2) R(c, cx - 26, y0 + y, 1, 1, 'rgba(20,16,36,0.4)'); }
        tap(s, 4, 6, 58, FL - 4, () => G.show('place', { pl: s.pl }));   // valvet öppnar alltid platsens kort (u103)
      }
    } else if (s.kind === 'stable') {
      if (s.lvl) { sign(c, sx + s.sign.x, y0 + s.sign.y, 'horse'); tap(s, 6, 8, 70, FL - 8, build); }
    } else if (s.up && s.lvl) tap(s, 4, 26, s.w - 8, FL - 26, build);
    for (const [lx, ly] of s.lamps || []) flame(c, sx + lx, y0 + ly + 2, t, lx);
    if (s.kind === 'barracks' && s.lamp) flame(c, sx + s.lamp[0], y0 + s.lamp[1] + 3, t, 4);
  }
  lay.torch.forEach((bx, i) => { if (vis(bx - 6, bx + 6)) torchFlame(c, X(bx), y0 + 49, t, i); });
  // allt som står på golvet, längst bort först
  const list = [];
  for (const a of AC.values()) { if (a.mode === 'gone' || !a.h) continue; const s = a.slot, x = s ? s.x : a.x, y = s ? s.y : a.y; if (!vis(x - 40, x + 60)) continue; list.push({ z: s ? s.z ?? s.y : a.y, a, x, y }); }
  const T = lay.table; if (vis(T.x, T.x + 54)) list.push({ z: T.y - 1, table: 1 });
  const pt = pet(), px0 = lay.fire.x + 32, py0 = 103;
  if (pt && vis(px0, px0 + 20)) list.push({ z: py0 + 12, pet: pt });
  list.sort((p, q) => p.z - q.z);
  for (const o of list) {
    if (o.table) { c.drawImage(tableSpr(), X(T.x), y0 + T.y - 26); continue; }
    if (o.pet) {
      const px = X(px0), py = y0 + py0, bl = Math.floor(t * 0.7) % 6 === 0 ? 1 : 0;
      shadow(c, px + 8, py + 13, 7, 1); blit(c, A.petSpr(o.pet, bl), px, py);
      if (live) hit(px - 2, py - 2, 20, 16, () => { G.petT = G.t; play('tap', 0.5, 1.6); }, { quiet: true });
      if (G.petT && t - G.petT < 1.2) A.icon(c, 'heart', px + 4, py - 12 - (t - G.petT) * 8, { alpha: 1 - (t - G.petT) / 1.2 });
      continue;
    }
    const a = o.a, x = X(o.x), y = y0 + o.y;
    drawActor(c, a, x, y, t);
    if (live) { const lie = a.mode === 'bed' || a.mode === 'bunk' || a.mode === 'mat'; if (lie) hit(x - 6, y - 26, 56, 26, () => G.show('hero', { id: a.id }), { quiet: false }); else hit(x - 13, y - 42, 26, 44, () => G.show('hero', { id: a.id }), { quiet: false }); }
  }
  c.restore();
}
// fasta knappar ovanpå rummet: en platta av nattblå sten med guldkant bakom pergamentknapparna
function plate(c, x, y, w, h) { R(c, x + 1, y, w - 2, h, PAL.kontur); R(c, x, y + 1, w, h - 2, PAL.kontur); R(c, x + 1, y + 1, w - 2, h - 2, PAL.gul2); R(c, x + 1, y + 1, w - 2, 1, PAL.gul0); R(c, x + 2, y + 2, w - 4, h - 4, PAL.nat3); R(c, x + 2, y + 2, w - 4, 1, PAL.nat1); R(c, x + 2, y + h - 4, w - 4, 2, PAL.nat4); }
G.hall = (c, y0, dt) => {
  const lay = plan(), vw = V.W;
  stepActors(lay, dt);
  const ox = stepScroll(y0, vw, lay.w, lay, dt), max = Math.max(0, lay.w - vw);
  drawRoom(c, lay, 0, y0, vw, ox, dt, true);
  // girlangen hänger bakom tavlans skylt
  const skx = lay.board ? Math.round(lay.board.cx - ox) : -999;
  if (festActive()) { c.save(); c.beginPath(); c.rect(0, y0, vw, 30); c.rect(skx - 28, y0, 56, 30); c.clip('evenodd'); blit(c, G.festGarland?.(vw, Math.floor(G.t * 1.5) % 4) || A.garlandSpr(vw, Math.floor(G.t * 1.5) % 4), 0, y0 + 2); c.restore(); }   // varje fest har sin girlang (js/festvy.js)
  // pratbubblan från en hjälte som kommit hem
  if (G.bark && !G.modal && G.t >= G.bark.t && G.t - G.bark.t < 3.5) {
    const a = AC.get(G.bark.id);
    if (a && a.mode !== 'gone') { const s = a.slot, bx = (s ? s.x : a.x) - ox, by = y0 + (s ? s.y : a.y) - 44; const ln = wrap(G.bark.msg, 110), bw = Math.max(...ln.map((l) => textW(l))) + 8, bh = ln.length * LINE + 4; const px = Math.max(V.cx + 2, Math.min(V.cx + V.cw - bw - 2, bx - bw / 2)); panel(c, px, Math.max(y0 + 2, by - bh), bw, bh, 'pap'); ln.forEach((l, i) => text(c, l, px + 4, Math.max(y0 + 2, by - bh) + 3 + i * LINE, { color: PAL.ink })); }
  }
  // pilarna i kanterna säger vad som ligger åt det hållet («◀ Sjukstugan», «Träning ▶»), och ett tryck drar salen dit (u104)
  const marks = [[lay.inf, ['The infirmary', 'Sjukstugan']], [lay.board, ['The board', 'Tavlan']], [lay.pls[0] && { cx: (lay.pls[0].x + lay.pls[lay.pls.length - 1].x + lay.pls[0].w) / 2, x0: lay.pls[0].x, x1: lay.pls[lay.pls.length - 1].x + lay.pls[0].w }, ['Training', 'Träning']], [lay.stab, ['The stable', 'Stallet']]].filter((m) => m[0]);
  const lm = marks.filter((m) => (m[0].x1 ?? m[0].cx + 10) < ox + 30).pop(), rm = marks.find((m) => (m[0].x0 ?? m[0].cx - 10) > ox + vw - 30);
  const edge = (m, dir) => {
    const nm = L(m[1]), tw = textW(nm), w = tw + 17, x = dir < 0 ? 0 : vw - w, y = y0 + 96;   // ovanför listen (u207)
    plate(c, x + (dir < 0 ? -3 : 0), y, w + 3, 17);
    arrow(c, dir < 0 ? x + 8 : x + w - 9, y + 8, dir, G.t);
    text(c, nm, dir < 0 ? x + 13 : x + 4, y + 4, { color: PAL.gul0, raw: true });
    hit(x, y - 7, w + 2, 31, () => goTo(m[0].cx, vw, max), { quiet: false });
    G.rects[dir < 0 ? 'hall_left' : 'hall_right'] = { x, y: y - 7, w: w + 2, h: 31 };
  };
  delete G.rects.hall_left; delete G.rects.hall_right;
  if (ox > 2 && lm) edge(lm, -1);
  if (ox < max - 2 && rm) edge(rm, 1);
  // listen: en ikon per del av rummet. Det som syns just nu står i guld, det som inte är byggt är svagt. Ett tryck drar salen dit.
  // Rutorna är 44 punkter höga (30 bildpunkter), och under ikonerna står namnet på det som syns mitt i salen (rapporten u207).
  if (max > 0) {
    const sts = lay.st.filter((s) => s.kind !== 'edge'), n = sts.length, cw = Math.min(17, Math.floor((vw - 6) / n)), tw = cw * n, tx = Math.round((vw - tw) / 2), SH2 = 29, ty = y0 + HH - SH2 - 1;
    R(c, tx - 2, ty - 1, tw + 4, SH2 + 2, PAL.kontur); R(c, tx - 1, ty, tw + 2, SH2, PAL.nat4); R(c, tx - 1, ty, tw + 2, 1, PAL.nat2);
    const v0 = tx + Math.round(ox / lay.w * tw), v1 = tx + Math.round((ox + vw) / lay.w * tw);
    R(c, v0, ty, v1 - v0, 17, PAL.nat3); R(c, v0, ty, v1 - v0, 1, PAL.gul2); R(c, v0, ty + 16, v1 - v0, 1, PAL.gul2); R(c, v0, ty, 1, 17, PAL.gul2); R(c, v1 - 1, ty, 1, 17, PAL.gul2);
    const mid = ox + vw / 2, here = sts.reduce((b0, s) => (Math.abs(s.cx - mid) < Math.abs(b0.cx - mid) ? s : b0), sts[0]);
    const nm = fit(stName(here), tw - 4), nw = textW(nm), nx = Math.round(cl((v0 + v1) / 2 - nw / 2, tx + 1, tx + tw - nw - 1));
    text(c, nm, nx, ty + 18, { color: PAL.gul0, raw: true });
    sts.forEach((s, i) => {
      const ix = tx + i * cw + ((cw - 16) >> 1), ic = STICON[s.kind] || PLACES[s.pl]?.icon || 'star';
      A.icon(c, ic, ix, ty + 1, s.up && !s.lvl ? { alpha: 0.35 } : {});
      hit(tx + i * cw, ty - 1, cw, SH2 + 2, () => goTo(s.cx, vw, max), { quiet: false });
      G.rects['hallmap_' + (s.pl || s.kind)] = { x: tx + i * cw, y: ty - 1, w: cw, h: SH2 + 2 };
    });
  }
  G.rects.hall = { x: 0, y: y0, w: vw, h: HH };
  // knapparna: Bygg och Träna med text (loggen ligger under Mer), och dagens gåva. Röd prick bara när något nytt går att bygga
  const exo = !!G.expOpen?.(), exl = exo ? G.expLabel() : '';   // Utforska: expeditionerna (js/expvy.js, rapporten s203)
  const bx = V.cx + 3, tro = trainOpen(), labs = [L(['Build', 'Bygg']), L(['Train', 'Träna'])], bw = Math.max(textW(labs[0]), tro ? textW(labs[1]) : 0, textW(exl)) + 26;
  const aff = S.stats.quests > 0 ? upList().filter((k) => upCost(k) != null && S.gold >= upCost(k)) : [], seenUp = (S.seen.upSeen || '').split(',');
  plate(c, bx - 2, y0 + 5, bw + 4, ((tro ? 2 : 1) + (exo ? 1 : 0)) * 29 + 3);
  if (exo) G.expBtn(c, bx, y0 + 8 + (tro ? 2 : 1) * 29, bw);
  button(c, bx, y0 + 8, bw, 26, labs[0], () => { S.seen.upSeen = aff.join(','); persist(); G.show('upgrades'); }, { kind: 'wood', icon: 'hammer', dot: aff.some((k) => !seenUp.includes(k)) });
  G.rects.hammer = { x: bx, y: y0 + 8, w: bw, h: 26 };
  if (tro) G.trainBtn?.(c, bx, y0 + 37, bw, labs[1]); else delete G.rects.train;
  if (giftReady() && S.stats.quests > 0) { plate(c, V.cx + V.cw - 29, y0 + 8, 28, 30); iconButton(c, V.cx + V.cw - 26, y0 + 12, 'gift', () => G.show('gift'), { size: 22, on: true, dot: true }); }
  G.hallExtra?.(c, y0, giftReady() && S.stats.quests > 0);   // dagens taktikgåta under gåvan (js/gatavy.js, rapporten s204)
};
const STNAME = { infirmary: ['The infirmary', 'Sjukstugan'], barracks: ['The barracks', 'Sovsalen'], fire: ['The fire', 'Brasan'], board: ['The board', 'Tavlan'], door: ['The door', 'Dörren'], trophy: ['Trophies', 'Troféerna'], yard: ['Training Yard', 'Övningsgård'], stable: ['The stable', 'Stallet'] };
const stName = (s) => L(s.pl ? PLACES[s.pl].name : STNAME[s.kind] || ['Training', 'Träning']);
const STICON = { infirmary: 'potion', barracks: 'bed', fire: 'lantern', board: 'note', door: 'curio', trophy: 'trophy', yard: 'star', stable: 'horse' };
const goTo = (cx, vw, max) => { SC.to = cl(cx - vw / 2, 0, max); SC.v = 0; if (!S.seen.hallDrag) { S.seen.hallDrag = 1; persist(); } };
// för proven och bilderna: hela rummet som en remsa, och var en station ligger
G.hallStrip = () => { const lay = plan(); stepActors(lay, 0); const cv = Object.assign(document.createElement('canvas'), { width: lay.w, height: HH }); const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; drawRoom(x, lay, 0, 0, lay.w, 0, 0, false); return cv; };
G.hallTo = (kind, pl) => { const lay = plan(), s = lay.st.find((q) => q.kind === kind && (!pl || q.pl === pl)); if (s) { SC.x = cl(s.cx - V.W / 2, 0, Math.max(0, lay.w - V.W)); SC.v = 0; SC.to = null; } return s ? { x: s.x, w: s.w, cx: s.cx, lvl: s.lvl } : null; };
G.hallInfo = () => { const lay = plan(); return { w: lay.w, x: SC.x, st: lay.st.map((s) => ({ kind: s.kind, pl: s.pl, x: s.x, w: s.w, lvl: s.lvl })), heroes: [...AC.values()].map((a) => ({ id: a.id, mode: a.mode, st: a.st, x: Math.round(a.slot ? a.slot.x : a.x), y: Math.round(a.slot ? a.slot.y : a.y) })) }; };
