// Dagens taktikgåta som man ser den (rapporten s204): knappen i salen under dagens gåva, rutan med dagens strid,
// resultatrutan med stjärnorna och delningsbilden. Reglerna och fröet ligger i gata.js, striden är den vanliga.
// Delningsbilden är 120×150 bildpunkter och förstoras åtta gånger utan utjämning: en pixelstorlek, ingen mjuk glöd.
import { V, PAL, rect, panel, text, textW, well } from './gfx.js';
import { para, LINE } from './font.js';
import { hit, button, modal, iconButton } from './ui.js';
import * as A from './art.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import { M } from './modals.js';
import { Form, ramp } from './form.js';
import { IKON } from './ikoner.js';
import { S, persist } from './state.js';
import { REGIONS, MONSTERS } from './data.js';
import { fit, clsName, heroBust } from './screens.js';
import { monSpr, monSize } from './monster.js';
import { play } from './sound.js';
import { puzzle, gata, gataOpen, gataBattle, gataCount, GATA_GOLD, GATA_WEEK } from './gata.js';

const GAME = 'Pixel Heroes: Guild Battles';
const NAME = ['Daily Tactics Puzzle', 'Dagens taktikgåta'];
const r5 = (c, o) => ramp(c, 5, { mid: 1, ...o }), r6 = (c, o) => ramp(c, 6, { mid: 2, ...o });
const GOLD = r6(0xe0b040), DIM = r5(0x4a4a6a), PARCH = r5(0xecd8a8), WOOD = r5(0x7a5030), RED = r6(0xc8463e);
const starPts = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return [cx + Math.cos(a) * q + 0.5, cy + Math.sin(a) * q + 0.5]; });

// ikonen: ett litet spelbräde på pergament med en röd pjäs och en guldstjärna
IKON.gata = (F) => {
  F.part(); F.rect(1, 2, 14, 13, WOOD, { l: 0.3, bev: 0.35 });
  F.part({ shadow: false });
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) F.px(3 + i * 2 + x, 4 + j * 2 + y, (i + j) % 2 ? WOOD[3] : PARCH[j > 2 ? 2 : 1]);
  F.part(); F.cap(9.5, 7.5, 9.5, 11, 1.8, 2.2, RED); F.ell(9.5, 5.6, 1.7, 1.7, RED, { dl: 0.1 });
  F.part(); F.poly(starPts(5, 6.5, 3.2, 1.4), GOLD, { l: 0.3, bev: 0.3 });
};
// stjärnorna i rutorna: 20×20, guld eller mörka
const bigStar = (on) => A.spr('gstar' + (on ? 1 : 0), 20, 20, (P) => { const F = Form(20, 20); F.part(); F.poly(starPts(9.5, 10, 8.6, 3.8), on ? GOLD : DIM, { l: 0.3, bev: 0.35 }); F.bake({ into: P }); });
function stars(c, cx, y, n) { for (let i = 0; i < 3; i++) c.drawImage(bigStar(i < n), Math.round(cx - 33 + i * 22), y); }
function smallStars(c, x, y, n) { for (let i = 0; i < n; i++) A.icon(c, 'star', x + i * 9, y); }

// ======================================================================= KNAPPEN I SALEN
function plate(c, x, y, w, h) { rect(c, x + 1, y, w - 2, h, PAL.kontur); rect(c, x, y + 1, w, h - 2, PAL.kontur); rect(c, x + 1, y + 1, w - 2, h - 2, PAL.gul2); rect(c, x + 1, y + 1, w - 2, 1, PAL.gul0); rect(c, x + 2, y + 2, w - 4, h - 4, PAL.nat3); rect(c, x + 2, y + 2, w - 4, 1, PAL.nat1); rect(c, x + 2, y + h - 4, w - 4, 2, PAL.nat4); }
G.hallExtra = (c, y0, gift) => {
  if (!gataOpen()) { delete G.rects.gata; return; }
  const x = V.cx + V.cw - 29, y = y0 + (gift ? 42 : 8), g = gata();
  plate(c, x, y, 28, 30);
  iconButton(c, x + 3, y + 4, 'gata', () => G.show('gata'), { size: 22, on: !g.tries, dot: !g.tries });
  G.rects.gata = { x: x + 3, y: y + 4, w: 22, h: 22 };
};

// ======================================================================= RÄKNA TURERNA, VISA RESULTATET
// main.js sätter G.onBattleCmd och tornvy.js G.onModeDone när de laddas. De lindas in när alla moduler har laddats.
setTimeout(() => {
  const cmd0 = G.onBattleCmd; G.onBattleCmd = (cmd) => { cmd0?.(cmd); gataCount(S.battle, cmd); };
  const done0 = G.onModeDone; G.onModeDone = (e) => {
    if (e.mode !== 'gata') { done0?.(e); return; }
    play(e.win ? 'chest' : 'fail');
    G.show('gatares', { e });
    G.st8('gata_slut'); G.st8(e.win ? 'gata_vinst' : e.fled ? 'gata_flykt' : 'gata_forlust');
    if (e.win) G.st8('gata_stjarnor_' + e.stars);
    if (e.potion) G.st8('gata_vecka');
  };
}, 0);
// i striden: vågen och turen i rubriken
G.waveTxt = (B, n) => (B.q.mode === 'gata' ? L(['Wave {0}/{1} · turn {2}', 'Våg {0}/{1} · tur {2}'], n, B.waves.length, (B.gn | 0) + (B.over ? 0 : 1)) : '');

function start() {
  if (S.battle) { say1(L(['Finish the battle first.', 'Gör klart striden först.']), 'bad'); return; }
  S.battle = gataBattle();
  persist(); play('depart');
  G.close(); G.go('battle');
  G.st8('gata_start');
}

// ======================================================================= RUTAN MED DAGENS GÅTA
const goalTxt = (P) => [L(['Win', 'Vinn']), L(['Win in {0} turns or fewer', 'Vinn på {0} turer eller färre'], P.par2), L(['Win in {0} turns or fewer', 'Vinn på {0} turer eller färre'], P.par3)];
M.gata = (c) => {
  const P = puzzle(), g = gata(), q = P.q;
  const W = Math.min(214, V.cw - 4), introH = 3 * LINE;
  const r = modal(c, W, 274 + introH, L(['Puzzle #{0}', 'Gåta #{0}'], P.no), () => G.close());
  let y = r.y + 2;
  y += para(c, L(['A small battle, the same for everyone today. Win in as few turns as you can.', 'En liten strid, samma för alla i dag. Vinn på så få turer som möjligt.']), r.x, y, r.w, { color: PAL.ink }) * LINE + 3;
  text(c, fit(L(REGIONS[q.r].name), r.w - 60), r.x, y, { color: PAL.tra3 });
  text(c, L(['Lv {0}', 'Nv {0}'], q.lv0), r.x + r.w, y, { align: 'r', color: PAL.ink2 });
  y += 12;
  // fienderna
  const foes = [...new Set(q.waves.flat())];
  panel(c, r.x, y, r.w, 58, 'dark');
  text(c, L(['{0} waves', '{0} vågor'], q.waves.length) + ' · ' + L(['{0} enemies', '{0} fiender'], q.waves.flat().length), r.x + 5, y + 4, { color: PAL.sten1 });
  const cw = Math.floor((r.w - 8) / Math.max(1, Math.min(4, foes.length)));
  foes.slice(0, 4).forEach((f, i) => {
    const im = monSpr(f, Math.floor(G.t * 2 + i) % 2), sz = monSize(f), cx = r.x + 4 + i * cw + cw / 2;
    c.save(); c.beginPath(); c.rect(r.x + 4 + i * cw, y + 13, cw, 32); c.clip();
    c.drawImage(im, Math.round(cx - sz.w / 2), Math.round(y + 45 - Math.min(sz.h, 32)));
    c.restore();
    text(c, fit(L(MONSTERS[f].n), cw - 2), cx, y + 45, { align: 'c', color: PAL.pap0 });
    hit(r.x + 4 + i * cw, y + 13, cw, 42, () => G.swap('foe', { type: f, lv: q.lv0 }), { quiet: false });
  });
  y += 62;
  // hjältarna: givna, alltid samma i dag
  text(c, L(['Your heroes today', 'Dina hjältar i dag']), r.x, y, { color: PAL.ink });
  y += 11;
  const sw = Math.floor((r.w - 8) / 3);
  P.heroes.forEach((h, i) => {
    const sx = r.x + i * (sw + 4);
    well(c, sx, y, sw, 44);
    heroBust(c, h, sx + 2, y + 2, 26, 26);
    text(c, fit(h.name, sw - 30), sx + 30, y + 4, { color: PAL.vit });
    text(c, L(['Lv {0}', 'Nv {0}'], h.lvl), sx + 30, y + 15, { color: PAL.vit2 });
    text(c, fit(clsName(h.cls), sw - 4), sx + sw / 2, y + 31, { align: 'c', color: PAL.gul1 });
  });
  y += 50;
  // stjärnorna
  goalTxt(P).forEach((s, i) => {
    panel(c, r.x, y, r.w, 16, 'note');
    smallStars(c, r.x + 2, y, i + 1);
    text(c, fit(s, r.w - 40), r.x + 38, y + 4, { color: PAL.ink });
    y += 18;
  });
  y += 2;
  // dagens bästa och belöningen
  const best = g.best ? L(['Your best today: {0} turns', 'Ditt bästa i dag: {0} turer'], g.best) : g.tries ? L(['Not solved yet today', 'Inte klarad än i dag']) : L(['Not played today', 'Inte spelad i dag']);
  text(c, fit(best, r.w - 34), r.x, y, { color: g.best ? PAL.gras3 : PAL.ink2 });
  if (g.stars) smallStars(c, r.x + r.w - 27, y - 4, g.stars);
  y += 12;
  const rew = g.won ? L(['Streak: {0} days in a row', 'Svit: {0} dagar i rad'], g.streak | 0) : L(['First win today: {0} gold', 'Första vinsten i dag: {0} guld'], GATA_GOLD);
  text(c, fit(rew, r.w), r.x, y, { color: PAL.tra3 });
  y += 11;
  text(c, fit(L(['{0} days in a row: a potion', '{0} dagar i rad: en dryck'], GATA_WEEK), r.w), r.x, y, { color: PAL.ink2 });
  // knapparna
  const by = r.y + r.h - 28;
  if (g.won) {
    const bw = Math.floor((r.w - 6) / 2);
    button(c, r.x, by, bw, 26, L(['Share', 'Dela']), () => share({ no: P.no, turns: g.best, stars: g.stars, dmg: g.dmg | 0, log: g.log || '' }), { kind: 'teal', icon: 'gift' });
    G.rects.gata_dela = { x: r.x, y: by, w: bw, h: 26 };
    button(c, r.x + bw + 6, by, r.w - bw - 6, 26, L(['Try again', 'Försök igen']), start, { kind: 'go', icon: 'sword' });
    G.rects.gata_go = { x: r.x + bw + 6, y: by, w: r.w - bw - 6, h: 26 };
  } else {
    button(c, r.x, by, r.w, 26, g.tries ? L(['Try again', 'Försök igen']) : L(['Start', 'Börja']), start, { kind: 'go', icon: 'sword' });
    G.rects.gata_go = { x: r.x, y: by, w: r.w, h: 26 };
    delete G.rects.gata_dela;
  }
  if (!S.seen.gata) { S.seen.gata = 1; persist(); G.st8('gata_visad'); }
};

// ======================================================================= RESULTATET
M.gatares = (c) => {
  const e = G.mdata.e;
  const r = modal(c, Math.min(214, V.cw - 4), 174 + (e.potion ? 12 : 0), L(['Puzzle #{0}', 'Gåta #{0}'], e.no), () => G.close());
  let y = r.y + 4;
  const cx = Math.round(r.x + r.w / 2);
  const head = e.win ? L(['Solved in {0} turns!', 'Klarad på {0} turer!'], e.turns) : e.fled ? L(['You ran away', 'Ni flydde']) : L(['Not this time', 'Inte den här gången']);
  const big = textW(head, 2) <= r.w;
  text(c, big ? head : fit(head, r.w), cx, y, { align: 'c', scale: big ? 2 : 1, color: e.win ? PAL.tra3 : PAL.rod2 });
  y += big ? 20 : 13;
  stars(c, cx, y, e.stars);
  y += 26;
  goalTxt(e).forEach((s, i) => {
    const ok = e.win && e.stars >= i + 1;
    smallStars(c, r.x + 2, y - 4, i + 1);
    text(c, fit(s, r.w - 40), r.x + 38, y, { color: ok ? PAL.ink : PAL.sten2 });
    y += 12;
  });
  y += 4;
  if (e.gold) { A.icon(c, 'coin', r.x, y - 4); text(c, L(['+{0} gold: first win today', '+{0} guld: dagens första vinst'], e.gold), r.x + 18, y, { color: PAL.ink }); y += 12; }
  if (e.potion) { A.icon(c, 'potion', r.x, y - 4); text(c, fit(L(['+1 potion: {0} days in a row!', '+1 dryck: {0} dagar i rad!'], e.streak), r.w - 18), r.x + 18, y, { color: PAL.ink }); y += 12; }
  if (e.best) text(c, fit(L(['Your best today: {0} turns', 'Ditt bästa i dag: {0} turer'], e.best) + (e.streak > 1 ? ' · ' + L(['{0} days in a row', '{0} dagar i rad'], e.streak) : ''), r.w), r.x, y, { color: PAL.ink2 });
  const by = r.y + r.h - 28, bw = Math.floor((r.w - 12) / 3);
  if (e.win) {
    button(c, r.x, by, bw, 26, L(['Share', 'Dela']), () => share({ no: e.no, turns: e.turns, stars: e.stars, dmg: e.dmg, log: e.log }), { kind: 'teal' });
    G.rects.gatares_dela = { x: r.x, y: by, w: bw, h: 26 };
  } else delete G.rects.gatares_dela;
  button(c, r.x + bw + 6, by, bw, 26, L(['Again', 'Igen']), start, { kind: 'wood' });
  G.rects.gatares_igen = { x: r.x + bw + 6, y: by, w: bw, h: 26 };
  button(c, r.x + 2 * (bw + 6), by, r.w - 2 * (bw + 6), 26, L(['OK', 'OK']), () => G.close(), { kind: 'go' });
  G.rects.gatares_ok = { x: r.x + 2 * (bw + 6), y: by, w: r.w - 2 * (bw + 6), h: 26 };
};

// ======================================================================= DELNINGSBILDEN
// Rutnätet: en ruta per tur, färgen säger vad hjälten gjorde (anfall, färdighet, försvar, genombrott, dryck). Inga namn.
const IW = 120, IH = 150, UP = 8;
const KIND = { a: ['#e0703c', '#f0a070'], s: ['#4f9d9a', '#8ad0c8'], d: ['#8c96a6', '#c0c8d4'], l: ['#f6d050', '#fff0a0'], i: ['#5c9a44', '#9cd070'] };
function starPx(c, x, y, on) {   // en stjärna på 11×11 bildpunkter, ritad punkt för punkt
  const rows = ['.....#.....', '....###....', '....###....', '###########', '.#########.', '..#######..', '...#####...', '..###.###..', '..##...##..', '.##.....##.', '.#.......#.'];
  rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') rect(c, x + i, y + j, 1, 1, on ? (j < 4 ? '#fff0a0' : '#f6d050') : '#3a3c64'); });
}
export function shareCanvas(d) {
  const sm = Object.assign(document.createElement('canvas'), { width: IW, height: IH }), c = sm.getContext('2d');
  c.imageSmoothingEnabled = false;
  rect(c, 0, 0, IW, IH, '#141830'); rect(c, 0, 44, IW, 70, '#1c2240'); rect(c, 0, 114, IW, IH - 114, '#262c52');
  rect(c, 2, 2, IW - 4, 2, '#f6d050'); rect(c, 2, IH - 4, IW - 4, 2, '#a87020'); rect(c, 2, 2, 2, IH - 4, '#f6d050'); rect(c, IW - 4, 2, 2, IH - 4, '#a87020');
  rect(c, 5, 5, IW - 10, 1, '#4a3a24'); rect(c, 5, IH - 6, IW - 10, 1, '#4a3a24'); rect(c, 5, 5, 1, IH - 10, '#4a3a24'); rect(c, IW - 6, 5, 1, IH - 10, '#4a3a24');
  text(c, 'Pixel Heroes', IW / 2, 9, { align: 'c', scale: 2, color: '#f6d050', shadow: '#2a1c1e', raw: true });
  text(c, fit(L(['Tactics Puzzle #{0}', 'Taktikgåta #{0}'], d.no), IW - 12), IW / 2, 27, { align: 'c', color: '#fff8ec', raw: true });
  for (let i = 0; i < 3; i++) starPx(c, IW / 2 - 19 + i * 13, 38, i < d.stars);
  // rutnätet: 12 rutor per rad, 6×6 med 1 bildpunkt mellan
  const log = (d.log || '').slice(0, 48), per = 12, n = log.length, rows = Math.max(1, Math.ceil(n / per));
  const gx = Math.round(IW / 2 - (Math.min(per, Math.max(1, n)) * 7 - 1) / 2), gy = Math.round(84 - (rows * 7 - 1) / 2);
  for (let i = 0; i < n; i++) { const x = gx + (i % per) * 7, y = gy + Math.floor(i / per) * 7; rect(c, x, y, 6, 6, '#0c0e20'); const k = KIND[log[i]] || KIND.a; rect(c, x, y, 5, 5, k[0]); rect(c, x, y, 5, 1, k[1]); rect(c, x, y, 1, 5, k[1]); }
  text(c, fit(L(['{0} turns · {1} damage', '{0} turer · {1} skada'], d.turns, d.dmg), IW - 12), IW / 2, 120, { align: 'c', color: '#fff0a0', raw: true });
  text(c, fit(L(['Same puzzle for everyone today', 'Samma gåta för alla i dag']), IW - 12), IW / 2, 133, { align: 'c', color: '#8c96c8', raw: true });
  const out = Object.assign(document.createElement('canvas'), { width: IW * UP, height: IH * UP }), o = out.getContext('2d');
  o.imageSmoothingEnabled = false; o.drawImage(sm, 0, 0, IW * UP, IH * UP);
  return out;
}
let busy = 0;
async function share(d) {
  if (busy) return; busy = 1; play('blip'); G.st8('gata_dela');
  const res = await shareImg(d); busy = 0;
  if (res === 'delad') G.st8('gata_dela_klar');
  else if (res === 'sparad') say1(L(['The picture is saved.', 'Bilden är sparad.']));
  else if (res === 'fel') say1(L(['Sharing did not work here.', 'Det gick inte att dela här.']), 'bad');
}
async function shareImg(d) {
  try {
    const cv = shareCanvas(d), txt = L(['I solved Tactics Puzzle #{0} in Pixel Heroes in {1} turns. Can you do better?', 'Jag klarade taktikgåta #{0} i Pixel Heroes på {1} turer. Klarar du det bättre?'], d.no, d.turns);
    if (window.__delaTest) { window.__delaTest({ url: cv.toDataURL('image/png'), text: txt }); return 'delad'; }   // proven
    const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
    const file = blob && typeof File === 'function' ? new File([blob], 'pixel-heroes-gata.png', { type: 'image/png' }) : null;
    if (file && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: GAME, text: txt }); return 'delad'; } catch (e) { if (e?.name === 'AbortError') return 'avbruten'; }
    }
    const Share = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.Share : null;
    if (Share?.share) { try { await Share.share({ title: GAME, text: txt }); return 'delad'; } catch { return 'avbruten'; } }
    if (blob) { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'pixel-heroes-gata.png' }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return 'sparad'; }
    return 'fel';
  } catch { return 'fel'; }
}
void NAME;
