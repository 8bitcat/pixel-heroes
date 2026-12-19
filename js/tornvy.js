// Det ändlösa tornet och veckans boss som man ser dem (rapporten s114, s115): tornet och bossens fana på kartan,
// rutorna där man ger sig av och rutorna efter striden. Reglerna ligger i torn.js och lagen.js. Gruppen väljs i den
// vanliga uppdragsrutan (modals.js M.quest), som frågar här efter det som skiljer (G.modeSub, G.modeWaves).
import { V, PAL, rect, panel, meter, blit, text, textW, well } from './gfx.js';
import { para, wrap, LINE } from './font.js';
import { hit, button, modal } from './ui.js';
import * as A from './art.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import { M } from './modals.js';
import { S, now, heroById, bumpStreak, markDay, persist, goldKey } from './state.js';
import { MONSTERS, ELEMENTS, REGIONS } from './data.js';
import { monSpr, monSize, MON } from './monster.js';
import { Form } from './form.js';
import { recLevel } from './battle.js';
import { fit, fmtN, fmtTime } from './screens.js';
import { play } from './sound.js';
import { gcAvailable, gcShow, gcWeeklyScore, gcRank, gcCheck } from './gamecenter.js';
import { TOWER_NAME, WEEKLY_NAME, CHEST_EVERY, WEEKLY_TURNS } from './lagen.js';
import {
  TOWER_OPEN, WEEKLY_OPEN, WEEKLY_TRIES, TOWER_CHESTS, GC_WEEKLY, gcTowerWeek, towerWeekMod, tower, towerOpen, towerCheckpoint, towerChestsLeft, towerNew,
  weeklyOpen, weeklyLeft, weeklyInfo, weeklyNew, claimByRank, gcWeekly, modeBlock,
} from './torn.js';

const close = () => G.close();
const ELCOL = { fire: PAL.glod2, ice: PAL.vat3, bolt: PAL.gul3, holy: PAL.kri3 };
// tal med mellanrum från tusen (1 315), som i rutorna efter striden
export const fmtG = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// ---------- elementen som små ikoner (rapporten u206): ordet behöver inte stå ensamt ----------
const EL_ICON = {
  fire: (P) => { const R = [0xfff0a0, 0xf6d050, 0xf0843c, 0xd9532b, 0x8a2c24]; P.rect(3, 6, 4, 3, R[2]); P.rect(2, 5, 1, 3, R[3]); P.rect(7, 4, 1, 4, R[3]); P.rect(4, 3, 2, 3, R[2]); P.rect(5, 1, 1, 2, R[3]); P.rect(4, 5, 2, 3, R[1]); P.px(4, 6, R[0]); P.px(3, 2, R[3]); P.rect(3, 8, 4, 1, R[4]); },
  ice: (P) => { const c = 0x9ad8f0, d = 0x4c8ac8, w = 0xfff8ec; P.rect(4, 0, 1, 9, c); P.rect(0, 4, 9, 1, c); for (let i = 1; i < 8; i++) { P.px(i, i, d); P.px(8 - i, i, d); } P.px(4, 4, w); P.px(3, 1, c); P.px(5, 1, c); P.px(3, 7, c); P.px(5, 7, c); P.px(1, 3, c); P.px(1, 5, c); P.px(7, 3, c); P.px(7, 5, c); },
  bolt: (P) => { const c = 0xf6d050, d = 0xc8901c, w = 0xfff0a0; P.rect(4, 0, 3, 1, c); P.rect(3, 1, 3, 1, c); P.rect(2, 2, 3, 1, c); P.rect(2, 3, 5, 1, w); P.rect(4, 4, 2, 1, c); P.rect(3, 5, 2, 1, c); P.rect(3, 6, 1, 1, c); P.rect(2, 7, 1, 2, d); P.px(5, 1, d); P.px(6, 3, d); },
  holy: (P) => { const c = 0xfff0a0, d = 0xf6d050, e = 0xc8901c; P.rect(3, 3, 3, 3, c); P.px(4, 4, 0xfff8ec); P.rect(4, 0, 1, 2, d); P.rect(4, 7, 1, 2, d); P.rect(0, 4, 2, 1, d); P.rect(7, 4, 2, 1, d); P.px(1, 1, e); P.px(7, 1, e); P.px(1, 7, e); P.px(7, 7, e); P.rect(3, 3, 3, 1, d); },
};
const elIcon = (el) => A.spr('elik:' + el, 9, 9, (P) => (EL_ICON[el] || EL_ICON.holy)(P));
// elementet som ikon och ord, i elementets färg → bredden
export function elTag(c, el, x, y) {
  blit(c, elIcon(el), x, y - 1); const s = L(ELEMENTS[el]); text(c, s, x + 11, y, { color: ELCOL[el] || PAL.ink });
  return 11 + textW(s);
}
// ---------- hela bossen i mindre skala (u206): samma ritning med halva måtten, inte en förminskad bild ----------
// Formen ritas om med koordinater och radier × k, så att varje bildpunkt fortfarande är en spelpixel.
const minis = new Map();
export function miniMon(type, k = 0.5) {
  const key = type + ':' + k; if (minis.has(key)) return minis.get(key);
  const m = MON[type], s = monSize(type);
  if (!m || !m.form) { minis.set(key, null); return null; }
  const w = Math.ceil(s.w * k) + 2, h = Math.ceil(s.h * k) + 2, F = Form(w, h), Q = (v) => v * k, R1 = (r) => Math.max(0.35, r * k);
  F.ox = 1; F.oy = 1;
  const wf = (o) => (o && o.f ? { ...o, f: (x, y, ...a) => o.f(x / k, y / k, ...a) } : o);
  const P = {
    get w() { return F.w / k; }, get h() { return F.h / k; }, LV: F.LV, ox: 0, oy: 0,
    set clip(fn) { F.clip = fn ? (x, y) => fn(x / k, y / k) : null; }, get clip() { return F.clip; },
    part: (o) => (F.part(o), P),
    ell: (cx, cy, rx, ry, R, o) => (F.ell(Q(cx), Q(cy), R1(rx), R1(ry), R, wf(o)), P),
    cap: (x0, y0, x1, y1, r0, r1, R, o) => (F.cap(Q(x0), Q(y0), Q(x1), Q(y1), R1(r0), R1(r1), R, wf(o)), P),
    kedja: (pts, R, o) => (F.kedja(pts.map(([x, y, r]) => [Q(x), Q(y), R1(r)]), R, wf(o)), P),
    poly: (pts, R, o) => (F.poly(pts.map(([x, y]) => [Q(x), Q(y)]), R, wf(o)), P),
    rect: (x, y, rw, rh, R, o) => (F.rect(Math.round(Q(x)), Math.round(Q(y)), Math.max(1, Math.round(Q(rw))), Math.max(1, Math.round(Q(rh))), R, wf(o)), P),
    line: (x0, y0, x1, y1, R, l) => (F.line(Q(x0), Q(y0), Q(x1), Q(y1), R, l), P),
    px: (x, y, c) => (F.px(Q(x), Q(y), c), P),
    t: (x, y, R, i) => (F.t(Q(x), Q(y), R, i), P),
    pxs: (c, ...pts) => (F.pxs(c, ...pts.map(Q)), P),
    add: (x, y, d) => (F.add(Q(x), Q(y), d), P),
    adds: (d, ...pts) => (F.adds(d, ...pts.map(Q)), P),
    addLine: (x0, y0, x1, y1, d) => (F.addLine(Q(x0), Q(y0), Q(x1), Q(y1), d), P),
    has: (x, y) => F.has(Q(x), Q(y)),
  };
  let im = null;
  try { m.draw(P, 0); im = F.bake().canvas(); } catch (e) { console.warn('miniMon', type, e?.message); im = null; }
  minis.set(key, im); return im;
}

// ---------- bilderna på kartan: ett stentorn som försvinner upp i ett moln, och bossens röda fana ----------
const ST = [0xd8d4e4, 0xb4b0c8, 0x8c8aa4, 0x66647e, 0x46445c, 0x2e2c40];
// lit = det finns tornkistor kvar i dag: fönstren lyser (två bildrutor som fladdrar) och vimpeln vajar (f 0–2);
// annars är fönstren släckta och vimpeln hänger stilla (a212). dim = tornet är låst (grått).
const VIMPEL = [['LRRR', 'RRRD', 'DD'], ['LRR', 'RRRR', 'DD.D'], ['LRRRR', 'RRRD', 'D']];
function towerSpr(dim, lit = !dim, f = 0) {
  return A.spr('torn:' + (dim ? 1 : 0) + (lit ? 1 : 0) + f, 20, 36, (P) => {
    const T = dim ? [0x9a98aa, 0x82809a, 0x6a6884, 0x54526c, 0x403e56, 0x2e2c40] : ST;
    // kroppen: ljus från vänster, tre toner över bredden och en mörk fot
    for (let y = 9; y <= 34; y++) for (let x = 6; x <= 13; x++) P.px(x, y, x <= 7 ? T[1] : x <= 10 ? T[2] : x <= 12 ? T[3] : T[4]);
    P.rect(6, 9, 1, 26, T[0]);
    for (const [x, y] of [[8, 13], [11, 16], [9, 20], [7, 24], [11, 26], [8, 30], [10, 11]]) { P.px(x, y, T[3]); P.px(x + 1, y, T[3]); }
    P.rect(5, 33, 10, 2, T[3]); P.rect(5, 33, 2, 2, T[2]); P.rect(13, 33, 2, 2, T[4]);
    // krönet med tinnar
    P.rect(4, 6, 12, 3, T[2]); P.rect(4, 6, 12, 1, T[0]); P.rect(4, 6, 2, 3, T[1]); P.rect(13, 7, 3, 2, T[4]); P.rect(5, 9, 10, 1, T[4]);
    for (const x of [4, 8, 12]) { P.rect(x, 4, 3, 2, T[1]); P.px(x, 4, T[0]); P.px(x + 2, 5, T[3]); }
    // gluggar: tända och fladdrande, eller släckta
    for (const wy of [14, 23]) {
      if (lit) { const fl = (f + (wy === 23 ? 1 : 0)) % 2; P.rect(9, wy, 2, 3, fl ? 0xf6d050 : 0xe8a83c); P.px(9, wy, 0xfff0a0); if (fl) P.px(10, wy + 1, 0xfff0a0); P.px(10, wy + 2, 0xc8783a); }
      else { P.rect(9, wy, 2, 3, T[5]); P.px(9, wy, T[4]); }
    }
    P.rect(8, 30, 4, 5, 0x3a2620); P.rect(9, 29, 2, 1, 0x3a2620); P.rect(8, 31, 1, 4, 0x6e4418);
    // vimpeln
    P.rect(10, 0, 1, 4, 0x6e4418);
    if (!dim) {
      const C = { L: 0xff9a84, R: 0xe8604c, D: 0xc23e3a };
      const rows = lit ? VIMPEL[f % 3] : ['L', 'R', 'RD', 'D'];   // stilla: hänger längs stången
      rows.forEach((r, y) => [...r].forEach((ch, x) => { if (C[ch]) P.px(11 + x, y, C[ch]); }));
    }
  });
}
// f 0–3 = fanan vajar (det finns försök kvar), f -1 = slak och blek (veckans tre försök är gjorda), dim = låst (a212)
function bannerSpr(dim, f = 0) {
  return A.spr('bossfana:' + (dim ? 1 : 0) + f, 20, 26, (P) => {
    const slak = !dim && f < 0, mx = (c) => (slak ? window.ARK.mix(c, 0x8a8494, 0.5) : c);
    const R = (dim ? [0x8a8a9c, 0x6e6e84, 0x56566c, 0x403e56] : [0xff9a84, 0xe8604c, 0xc23e3a, 0x8c2636]).map(mx);
    P.rect(3, 1, 2, 24, 0x7c4a2a); P.rect(3, 1, 1, 24, 0xa87848); P.rect(2, 0, 4, 2, dim || slak ? 0x9a98aa : 0xf6d050); P.px(2, 0, dim || slak ? 0xb4b0c8 : 0xfff0a0);
    // vågen: varje kolumn förskjuts av en sinus som vandrar utåt; slak = tyget hänger nedåt mot spetsen
    const off = (x) => (x <= 6 ? 0 : slak ? Math.floor((x - 5) / 4) : dim ? 0 : Math.round(Math.sin(x * 0.7 - f * 1.57) * (x - 5) / 7));
    for (let y = 3; y <= 16; y++) for (let x = 5; x <= 16; x++) {
      const yy = y + off(x); if (yy > 18) continue;
      if (y >= 14 && Math.abs(x - 10.5) < (y - 13) * 1.5) continue;   // svalstjärt nertill
      P.px(x, yy, x <= 6 ? R[0] : x <= 12 ? R[1] : x <= 15 ? R[2] : R[3]);
    }
    for (let x = 5; x <= 16; x++) P.px(x, 3 + off(x), R[0]);
    // skallen i grädde
    const B0 = mx(dim ? 0xb4b0c8 : 0xfff8ec), B1 = mx(dim ? 0x82809a : 0xe0c890), K = 0x2a1c1e, o = off(10);
    P.rect(8, 5 + o, 6, 4, B0); P.rect(9, 9 + o, 4, 2, B0); P.rect(12, 6 + o, 2, 3, B1); P.px(12, 10 + o, B1);
    P.px(9, 7 + o, K); P.px(12, 7 + o, K); P.px(10, 9 + o, K); P.px(11, 9 + o, K); P.px(9, 10 + o, K); P.px(11, 10 + o, K);
    // benen vid foten
    P.rect(6, 23, 5, 1, B0); P.px(6, 22, B0); P.px(10, 24, B1); P.rect(8, 24, 2, 1, B1);
  });
}
const TOWER_AT = [0.115, 0.625], BOSS_AT = [0.455, 0.945];
// screens.js ropar hit när kartan är ritad: o = { X, Y, plaque }
G.mapExtras = (c, o) => {
  const sign = (x, y, lab, badge, dim, left) => {
    const tw = textW(lab) + (badge ? textW(badge) + 17 : 10), x0 = Math.round(Math.max(V.cx + 3, Math.min(V.cx + V.cw - tw - 3, left ? x : x - tw / 2)));
    o.plaque(c, x0, y, tw, 13, dim);
    text(c, lab, x0 + 5, y + 3, { color: dim ? PAL.nat0 : PAL.pap0, shadow: PAL.nat4 });
    if (badge) { const bw = textW(badge) + 7; rect(c, x0 + tw - bw - 1, y + 1, bw, 10, PAL.kontur); rect(c, x0 + tw - bw, y + 1, bw - 1, 10, PAL.gul1); rect(c, x0 + tw - bw, y + 1, bw - 1, 1, PAL.gul0); rect(c, x0 + tw - bw, y + 10, bw - 1, 1, PAL.gul2); text(c, badge, x0 + tw - 4, y + 3, { align: 'r', color: PAL.ink, raw: true }); }
    return { x: x0, w: tw };
  };
  // tornet
  {
    const x = o.X(TOWER_AT[0]), y = o.Y(TOWER_AT[1]), open = towerOpen(), t = tower(), lit = open && towerChestsLeft() > 0;
    rect(c, x - 7, y, 15, 2, 'rgba(20,24,48,0.35)');
    blit(c, towerSpr(!open, lit, lit ? Math.floor(G.t * 5) % 6 : 0), x - 10, y - 35);
    if (lit) {   // fönstrens sken ut i kvällen: en ring som andas runt varje glugg
      const a = 0.22 + 0.12 * Math.sin(G.t * 2.4);
      for (const wy of [14, 23]) { rect(c, x - 2, y - 35 + wy - 1, 4, 1, `rgba(246,208,80,${a})`); rect(c, x - 2, y - 35 + wy + 3, 4, 1, `rgba(246,208,80,${a})`); rect(c, x - 2, y - 35 + wy, 1, 3, `rgba(246,208,80,${a})`); rect(c, x + 1, y - 35 + wy, 1, 3, `rgba(246,208,80,${a})`); }
    }
    if (open) { const d = Math.round(Math.sin(G.t * 0.7) * 2); rect(c, x - 9 + d, y - 31, 9, 2, '#f0f4f6'); rect(c, x - 7 + d, y - 32, 5, 1, '#ffffff'); rect(c, x + 2 - d, y - 27, 8, 2, '#d8e4ee'); }
    const s = sign(x + 4, y + 3, L(['Tower', 'Tornet']), open && t.best ? String(t.best) : '', !open);
    const R = { x: Math.min(s.x, x - 12) - 2, y: y - 37, w: Math.max(s.w, 26) + 4, h: 56 };
    hit(R.x, R.y, R.w, R.h, () => (open ? G.show('torn') : say1(L(['The Endless Tower opens after {0} quests ({1} of {0} done).', 'Det ändlösa tornet öppnas efter {0} uppdrag ({1} av {0} klara).'], TOWER_OPEN, Math.min(TOWER_OPEN, S.stats.quests | 0)), 'bad')));
    G.rects.map_torn = R;
  }
  // veckans boss
  {
    const x = o.X(BOSS_AT[0]), y = o.Y(BOSS_AT[1]), open = weeklyOpen(), left = open ? weeklyLeft() : 0;
    rect(c, x - 8, y, 13, 2, 'rgba(20,24,48,0.35)');
    blit(c, bannerSpr(!open, !open ? 0 : left ? Math.floor(G.t * 6) % 4 : -1), x - 10, y - 25);
    const s = sign(x + 9, y - 13, L(['Week boss', 'Veckoboss']), open && left ? String(left) : '', !open, true);
    const R = { x: x - 12, y: y - 28, w: s.x + s.w - (x - 12) + 2, h: 32 };
    hit(R.x, R.y, R.w, R.h, () => (open ? G.show('veckoboss') : say1(L(['The Boss of the Week comes after {0} quests ({1} of {0} done).', 'Veckans boss kommer efter {0} uppdrag ({1} av {0} klara).'], WEEKLY_OPEN, Math.min(WEEKLY_OPEN, S.stats.quests | 0)), 'bad')));
    G.rects.map_boss = R;
  }
};

// ---------- uppdragsrutan frågar: raden under rubriken och raden om vågorna ----------
G.modeSub = (q) => (q.mode === 'tower' ? L(['Swarm after swarm until the party falls', 'Svärm efter svärm tills gruppen faller']) : L(['Three attempts a week. The damage counts.', 'Tre försök i veckan. Skadan räknas.']));
G.modeWaves = (q) => (q.mode === 'tower' ? L(['From floor {0}', 'Från våning {0}'], q.from) : L(['{0} turns', '{0} turer'], WEEKLY_TURNS));
// lappens andra rad: nivån och var. Veckans boss visar bossens egen nivå, samma som rutan och monstrets kort (m209).
export const weeklyLv = (lv) => (lv | 0) + 1;
G.modeLine = (q) => (q.mode === 'weekly' ? L(['Lv {0}', 'Nv {0}'], weeklyLv(q.lv0)) + ' · ' + L(REGIONS[q.r].name) : L(['Lv {0}', 'Nv {0}'], recLevel(q)) + ' · ' + L(TOWER_NAME));
// «Fly?» i de två lägena: man behåller det man har vunnit
G.modeFlee = (q) => (q.mode === 'tower' ? L(['The climb ends here. The party keeps everything it has won so far.', 'Klättringen slutar här. Gruppen behåller allt den har vunnit hittills.']) : L(['The attempt ends here, and the damage so far counts.', 'Försöket slutar här, och skadan hittills räknas.']));
function go(q) {
  const b = modeBlock(q.mode);
  if (b === 'battle') { say1(L(['Finish the battle that is waiting first.', 'Gör klart striden som väntar först.']), 'bad'); return; }
  G.close(); play('note_tear', 0.7);
  G.show('quest', { q, ids: [], guest: null });
}

// ---------- tornets ruta ----------
M.torn = (c) => {
  const t = tower(), cp = towerCheckpoint(), left = towerChestsLeft(), md = towerWeekMod(), gc = gcAvailable();
  const body = L(['Swarm after swarm, and they grow stronger for every floor. Every fifth floor a boss guards a chest, with a better chance of a scroll than the quest board gives.', 'Svärm efter svärm, och de blir starkare för varje våning. Var femte våning vaktar en boss en kista, med bättre chans till en rulle än uppdragstavlan ger.']);
  // veckans särdrag (s207): samma för alla den veckan, som veckobossens
  const modTxt = L(['Trait of the week: {0}', 'Veckans särdrag: {0}'], L(md.n)) + '. ' + L(md.d);
  const mw = Math.min(226, V.cw - 8) - 16, bh = wrap(body, mw).length * LINE, dh = wrap(modTxt, mw).length * LINE;
  const r = modal(c, 226, 128 + bh + dh + 4 + (cp > 1 ? 30 : 0) + (gc ? 28 : 0), L(TOWER_NAME), close);
  let y = r.y + 2;
  well(c, r.x, y, 44, 48, { gold: true }); blit(c, towerSpr(false, left > 0, left > 0 ? Math.floor(G.t * 5) % 6 : 0), r.x + 12, y + 7);
  text(c, L(['Best floor', 'Bästa våningen']), r.x + 52, y + 4, { color: PAL.ink2 });
  const bs = String(t.best | 0);
  text(c, bs, r.x + 52, y + 16, { color: PAL.gul0, scale: 2, shadow: PAL.kontur });
  text(c, fit(L(['This week: {0}', 'I veckan: {0}'], t.wk.best | 0), r.w - 62 - textW(bs, 2)), r.x + 60 + textW(bs, 2), y + 21, { color: PAL.ink2 });
  text(c, fit(L(['Chests today: {0} of {1} left', 'Kistor i dag: {0} av {1} kvar'], left, TOWER_CHESTS), r.w - 54), r.x + 52, y + 37, { color: left ? PAL.gras4 : PAL.ink2 });
  y += 54;
  y += para(c, body, r.x, y, r.w, { color: PAL.ink }) * LINE + 4;
  y += para(c, modTxt, r.x, y, r.w, { color: PAL.rod0 }) * LINE + 4;
  text(c, fit(L(['The party keeps what it has won when it falls.', 'Gruppen behåller det den vunnit när den faller.']), r.w), r.x, y, { color: PAL.kri3 });
  y += 14;
  button(c, r.x, y, r.w, 26, L(['Climb from floor 1', 'Klättra från våning 1']), () => go(towerNew(1)), { kind: cp > 1 ? 'wood' : 'go', icon: 'sword' });
  G.rects.torn_1 = { x: r.x, y, w: r.w, h: 26 };
  y += 30;
  if (cp > 1) { button(c, r.x, y, r.w, 26, L(['Climb from floor {0}', 'Klättra från våning {0}'], cp), () => go(towerNew(cp)), { kind: 'go', icon: 'sword' }); G.rects.torn_cp = { x: r.x, y, w: r.w, h: 26 }; y += 30; }
  if (gc) button(c, r.x, y, r.w, 24, L(['Leaderboard', 'Topplista']), async () => { await gcWeeklyScore(gcTowerWeek()); const res = await gcShow(); if (res === 'login') say1(L(['Sign in to Game Center in Settings.', 'Logga in i Game Center under Inställningar.']), 'bad'); }, { kind: 'teal', icon: 'medal' });
};

// ---------- veckans boss ----------
function rankLine(rk) { return rk ? L(['Your place: {0} of {1}', 'Din plats: {0} av {1}'], rk.rank, rk.total) : ''; }
// frågar Game Center efter platsen. När alla försök är gjorda och platsen ligger i övre halvan kommer rullen.
async function askRank(d) {
  if (d.asked) return; d.asked = 1;
  await gcWeeklyScore(gcWeekly());
  const rk = await gcRank(GC_WEEKLY); d.rk = rk;
  if (!rk || weeklyLeft() > 0) return;
  const sc = claimByRank(rk.rank, rk.total);
  if (sc) { play('gift'); G.st8('veckoboss_rulle_plats'); if (sc.id) { if (G.modal === 'veckoboss') G.close(); G.show('bossres', { e: { mode: 'weekly', rankWin: 1, scroll: sc, ...weeklyTotals() } }); G.scrollFound?.(sc); } }
}
const weeklyTotals = () => { const v = weeklyInfo(); return { dmg: v.best, total: v.dmg, goal: v.goal, tries: v.tries, left: weeklyLeft(), gold: 0, xp: 0, ups: [], won: true, heroes: [] }; };
M.veckoboss = (c) => {
  const v = weeklyInfo(), d = G.mdata || (G.mdata = {}), m = MONSTERS[v.type], left = weeklyLeft(), gc = gcAvailable();
  if (gc && v.tries > 0) askRank(d);
  const goalTxt = v.won ? L(['This week’s scroll is yours. Well fought!', 'Veckans rulle är din. Bra kämpat!']) : L(['Reach the goal, or the top half of the leaderboard, and a Very rare scroll is yours.', 'Nå målet, eller den övre halvan av topplistan, så får du en mycket sällsynt rulle.']);
  const mw = Math.min(226, V.cw - 8) - 16, gh = wrap(goalTxt, mw).length * LINE, modTxt = L(v.mod.n) + ': ' + L(v.mod.d), dh = wrap(modTxt, mw).length * LINE;
  // hela bossen i mindre skala i en bred ruta (rapporten u206); utan miniatyr: ansiktet som förut
  const mini = miniMon(v.type), wellH = mini ? Math.min(84, mini.height + 8) : 52;
  const r = modal(c, 226, wellH + 4 + 13 + dh + 2 + (m.weak.length ? 13 : 0) + 6 + 13 + 12 + 13 + (d.rk ? 12 : 0) + gh + 6 + 30 + (gc ? 28 : 0), L(WEEKLY_NAME), close);
  let y = r.y + 2;
  well(c, r.x, y, r.w, wellH, { gold: true });
  if (mini) {
    const bob = Math.floor(G.t * 1.6) % 2, bx = Math.round(r.x + r.w / 2 - mini.width / 2), by = y + wellH - 4 - mini.height + bob;
    rect(c, r.x + r.w / 2 - mini.width * 0.3, y + wellH - 6, mini.width * 0.6, 2, 'rgba(42,28,30,0.35)');
    c.save(); c.beginPath(); c.rect(r.x + 2, y + 2, r.w - 4, wellH - 4); c.clip(); c.drawImage(mini, bx, by); c.restore();
  } else { const im = monSpr(v.type, Math.floor(G.t * 2.5) % 2), s = monSize(v.type), fc = MON[v.type]?.face || [s.w / 2, s.h / 2]; c.save(); c.beginPath(); c.rect(r.x + 2, y + 2, r.w - 4, 48); c.clip(); c.drawImage(im, Math.round(r.x + r.w / 2 - fc[0]), Math.round(y + 26 - fc[1])); c.restore(); }
  y += wellH + 4;
  // namnet och nivån, särdraget och svagheten (elementet med ikon, så att ordet inte står ensamt)
  const lv = L(['Lv {0}', 'Nv {0}'], weeklyLv(v.lv));
  text(c, fit(L(m.n), r.w - textW(lv) - 8), r.x, y, { color: PAL.gul0, shadow: PAL.kontur });
  text(c, lv, r.x + r.w, y, { align: 'r', color: PAL.ink2 });
  y += 13;
  y += para(c, modTxt, r.x, y, r.w, { color: PAL.rod0 }) * LINE + 2;
  if (m.weak.length) { let wx = r.x; const lab = L(['Weak to:', 'Svaga mot:']); text(c, lab, wx, y, { color: PAL.ink }); wx += textW(lab) + 5; for (const el of m.weak) wx += elTag(c, el, wx, y) + 7; y += 13; }
  rect(c, r.x, y + 1, r.w, 1, PAL.pap3); y += 6;
  // försöken och skadan mot målet
  text(c, L(['Attempts', 'Försök']), r.x, y + 1, { color: PAL.ink });
  for (let i = 0; i < WEEKLY_TRIES; i++) { const px = r.x + textW(L(['Attempts', 'Försök'])) + 6 + i * 10, on = i < left; rect(c, px, y, 8, 8, PAL.kontur); rect(c, px + 1, y + 1, 6, 6, on ? PAL.gul1 : PAL.nat3); if (on) rect(c, px + 1, y + 1, 3, 2, PAL.gul0); }
  text(c, fit(L(['New boss on Monday', 'Ny boss på måndag']), r.w - textW(L(['Attempts', 'Försök'])) - 6 - WEEKLY_TRIES * 10 - 6), r.x + r.w, y + 1, { align: 'r', color: PAL.ink2 });
  y += 13;
  meter(c, r.x, y, r.w, 9, Math.min(1, v.dmg / Math.max(1, v.goal)), v.won ? 'gul' : 'kri');
  y += 12;
  text(c, fit(L(['This week: {0} of {1} damage', 'Veckans skada: {0} av {1}'], fmtG(v.dmg), fmtG(v.goal)), r.w), r.x + r.w / 2, y, { align: 'c', color: v.dmg >= v.goal ? PAL.gras4 : PAL.ink });
  y += 13;
  if (d.rk) { text(c, fit(rankLine(d.rk), r.w), r.x + r.w / 2, y, { align: 'c', color: PAL.kri3 }); y += 12; }
  y += para(c, goalTxt, r.x, y, r.w, { color: v.won ? PAL.gras4 : PAL.ink2, align: 'c' }) * LINE + 6;
  button(c, r.x, y, r.w, 26, left ? L(['Choose the party', 'Välj gruppen']) : L(['No attempts left this week', 'Inga försök kvar i veckan']), () => go(weeklyNew()), { kind: 'go', icon: 'sword', disabled: !left, onDisabled: () => say1(L(['A new boss comes on Monday.', 'En ny boss kommer på måndag.']), 'bad') });
  G.rects.boss_go = { x: r.x, y, w: r.w, h: 26 };
  y += 30;
  if (gc) button(c, r.x, y, r.w, 24, L(['Leaderboard', 'Topplista']), async () => { const res = await gcShow(); if (res === 'login') say1(L(['Sign in to Game Center in Settings.', 'Logga in i Game Center under Inställningar.']), 'bad'); }, { kind: 'teal', icon: 'medal' });
};

// ---------- efter striden ----------
function tiles(c, r, y, list) {
  const tw = Math.floor((r.w - (list.length - 1) * 4) / list.length);
  list.forEach(([ic, v, lab], i) => {
    const tx = r.x + i * (tw + 4);
    panel(c, tx, y - 2, tw, 28, 'note');
    const s2 = `+${fmtN(v)}`, sw = 18 + textW(s2, 2), sx = Math.round(tx + tw / 2 - sw / 2);
    A.icon(c, ic, sx, y + 1); text(c, s2, sx + 18, y + 1, { color: PAL.ink, scale: 2 });
    text(c, lab, tx + tw / 2, y + 16, { align: 'c', color: PAL.tra3 });
  });
  return 32;
}
const goldLab = () => (goldKey() ? L(['+ double gold', '+ dubbelt guld']) : L(['gold', 'guld']));   // Hjältekronan (p103)
function upsRows(c, r, y, e) {
  let h = 0;
  for (const id of e.ups || []) { const hh = heroById(id); if (hh) { A.icon(c, 'up', r.x, y + h - 3); text(c, fit(L(['{0} reached level {1}!', '{0} nådde nivå {1}!'], hh.name, hh.lvl), r.w - 20), r.x + 18, y + h + 1, { color: PAL.gras4 }); h += 14; } }
  return h;
}
const okBtn = (c, r, e) => { const by = r.y + r.h - 26; button(c, r.x + 20, by, r.w - 40, 24, L(['Well done!', 'Bra jobbat!']), () => { G.close(); G.afterMode?.(e); }, { kind: 'go' }); G.rects.result_ok = { x: r.x + 20, y: by, w: r.w - 40, h: 24 }; };
M.tornres = (c) => {
  const e = G.mdata.e, scr = e.chests.filter((ch) => ch.scroll).length;
  const restP = S.parties.find((p) => p.q.mode === 'tower' && p.t1 > now()), rest = restP ? restP.t1 - now() : 0;
  const hgt = 16 + 40 + 34 + e.chests.length * 14 + scr * 30 + (e.ups || []).length * 14 + (e.chests.length ? 0 : 14) + 14 + 34;
  const r = modal(c, 226, hgt, L(TOWER_NAME), null);
  let y = r.y + 2;
  const head = e.cleared ? L(['Floor {0} cleared', 'Våning {0} klarad'], e.top) : L(['The first floor was too much', 'Första våningen blev för svår']);
  text(c, head, r.x + r.w / 2, y, { align: 'c', color: PAL.gul0, scale: textW(head, 2) <= r.w ? 2 : 1, shadow: PAL.kontur });
  y += 22;
  text(c, e.newBest ? L(['A new record!', 'Nytt rekord!']) : e.wkBest ? L(['Best floor this week!', 'Veckans bästa våning!']) : L(['Best floor: {0}', 'Bästa våningen: {0}'], e.best), r.x + r.w / 2, y, { align: 'c', color: e.newBest || e.wkBest ? PAL.glod2 : PAL.ink2 });
  y += 18;
  y += tiles(c, r, y, [['coin', e.gold, goldLab()], ['up', e.xp, L(['experience', 'erfarenhet'])]]);
  for (const ch of e.chests) {
    blit(c, A.chestSpr(true), r.x - 2, y - 6);
    text(c, fit(L(['Chest on floor {0}: +{1} gold', 'Kistan på våning {0}: +{1} guld'], ch.floor, fmtN(ch.gold)), r.w - 24), r.x + 22, y + 1, { color: PAL.ink });
    y += 14;
    if (ch.scroll && G.resultScroll) y += G.resultScroll(c, r, y + 4, { scroll: ch.scroll });
  }
  if (!e.chests.length) { text(c, fit(e.left ? L(['The next chest waits on floor {0}.', 'Nästa kista väntar på våning {0}.'], Math.max(CHEST_EVERY, (Math.floor(e.top / CHEST_EVERY) + 1) * CHEST_EVERY)) : L(['Today’s tower chests are opened. New ones tomorrow.', 'Dagens tornkistor är öppnade. Nya i morgon.']), r.w), r.x + r.w / 2, y + 1, { align: 'c', color: PAL.ink2 }); y += 14; }
  y += upsRows(c, r, y, e);
  if (rest > 0) text(c, fit(L(['The party rests {0}.', 'Gruppen vilar {0}.'], fmtTime(rest)), r.w), r.x + r.w / 2, y + 1, { align: 'c', color: PAL.ink2 });
  okBtn(c, r, e);
};
M.bossres = (c) => {
  const e = G.mdata.e, won = !!e.scroll;
  const hint = e.won ? (won ? (e.rankWin ? L(['You are in the top half of the leaderboard!', 'Du ligger i den övre halvan av topplistan!']) : L(['The goal is reached: the week’s scroll is yours!', 'Målet är nått: veckans rulle är din!'])) : L(['This week’s scroll is already yours.', 'Veckans rulle är redan din.']))
    : e.left ? L(['{0} attempts left. {1} more damage for the scroll.', '{0} försök kvar. {1} skada till för rullen.'], e.left, fmtG(Math.max(0, e.goal - e.total))) : L(['No attempts left. The top half of the leaderboard still gets the scroll.', 'Inga försök kvar. Den övre halvan av topplistan får ändå rullen.']);
  const mw = Math.min(226, V.cw - 8) - 16, hh = wrap(hint, mw).length * LINE;
  const r = modal(c, 226, 16 + 40 + 26 + hh + 6 + (won ? 30 : 0) + (e.gold ? 34 : 0) + (e.ups || []).length * 14 + 34, L(WEEKLY_NAME), null);
  let y = r.y + 2;
  const head = L(['{0} damage', '{0} i skada'], fmtG(e.dmg));
  text(c, head, r.x + r.w / 2, y, { align: 'c', color: PAL.gul0, scale: textW(head, 2) <= r.w ? 2 : 1, shadow: PAL.kontur });
  y += 24;
  meter(c, r.x, y, r.w, 9, Math.min(1, e.total / Math.max(1, e.goal)), e.total >= e.goal ? 'gul' : 'kri');
  y += 12;
  text(c, fit(L(['This week: {0} of {1}', 'Veckan: {0} av {1}'], fmtG(e.total), fmtG(e.goal)), r.w), r.x + r.w / 2, y, { align: 'c', color: PAL.ink });
  y += 16;
  y += para(c, hint, r.x, y, r.w, { color: won ? PAL.gras4 : PAL.ink2, align: 'c' }) * LINE + 6;
  if (won && G.resultScroll) y += G.resultScroll(c, r, y + 4, { scroll: e.scroll });
  if (e.gold) y += tiles(c, r, y + 2, [['coin', e.gold, goldLab()], ['up', e.xp, L(['experience', 'erfarenhet'])]]) + 2;
  y += upsRows(c, r, y, e);
  okBtn(c, r, e);
};

// ---------- under striden mot veckans boss: skadan mot veckans mål (rapporten m210, a206) ----------
// En rad i panelens remsa: «Veckans skada 236 av 1 315» och en mätare som fylls med varje träff (den synliga skadan, så
// att den följer siffrorna). Det som gjordes i tidigare försök är mörkare. När målet passeras blinkar mätaren i guld och
// rullen hoppar upp vid mätarens slut: «Rullen är din!».
const scrollIc = () => A.spr('vb:rulle', 11, 11, (P) => {
  const PP = [0xfff4dc, 0xf0dcb0, 0xd8b884, 0xb08a5a, 0x7a5636], R = [0x9a6cd8, 0x6040a8];
  P.rect(2, 2, 7, 7, PP[1]); P.rect(2, 2, 7, 1, PP[0]); P.rect(1, 1, 2, 9, PP[3]); P.rect(8, 1, 2, 9, PP[3]); P.px(1, 1, PP[2]); P.px(8, 1, PP[2]);
  P.rect(4, 4, 3, 1, PP[4]); P.rect(4, 6, 2, 1, PP[4]); P.rect(5, 8, 2, 2, R[0]); P.px(6, 9, R[1]); P.kontur?.();
});
G.weeklyStrip = (c, B, Vs, x, y, w) => {
  const v = weeklyInfo(), same = B.q.week === v.w, boss = B.units.find((u) => u.side === 'm' && u.boss), vb = boss && Vs.u[boss.id];
  const cur = Math.max(0, B.over && B.score != null ? B.score : boss && vb ? boss.mhp - Math.max(0, vb.hp) : 0);
  const prior = same ? v.dmg : 0, goal = Math.max(1, v.goal), total = prior + cur, hit = !v.won && same && total >= goal;
  if (hit && Vs.goalT == null) { Vs.goalT = G.t; play('gift', 0.8); G.st8('veckoboss_mal_strid'); }
  const k = Vs.goalT != null ? G.t - Vs.goalT : 99, blink = k < 2.4 && Math.floor(k * 8) % 2 === 0;
  const lab = k < 2.6 ? L(['The scroll is yours!', 'Rullen är din!']) : v.won && same ? L(['Damage this attempt: {0}', 'Skada i försöket: {0}'], fmtG(cur)) : L(['This week: {0} of {1} damage', 'Veckans skada: {0} av {1}'], fmtG(total), fmtG(goal));
  text(c, fit(lab, w - 4), x + w / 2, y, { align: 'c', color: k < 2.6 ? (blink ? PAL.vit : PAL.gul0) : PAL.gul0 });
  const mw = w - 16, my = y + 12, f = Math.min(1, total / goal), fp = Math.min(1, prior / goal);
  if (blink) rect(c, x - 1, my - 2, mw + 2, 10, PAL.gul0);
  meter(c, x, my - 1, mw, 8, v.won && same ? 1 : f, hit || (v.won && same) ? 'gul' : 'kri');
  if (fp > 0 && fp < 1 && !v.won) rect(c, x + 1, my, Math.round((mw - 2) * fp), 6, 'rgba(20,24,48,0.35)');   // tidigare försök: mörkare
  const up = k < 0.5 ? Math.round(Math.sin(k / 0.5 * Math.PI) * 6) : 0;
  c.save(); if (!hit && !v.won) c.globalAlpha = 0.55; blit(c, scrollIc(), x + mw + 3, my - 3 - up); c.restore();
};

// main.js lämnar över hit när en strid i ett av lägena är slut
G.onModeDone = (e) => {
  play('chest');
  if ((e.ups || []).length) setTimeout(() => play('levelup'), 900);
  G.show(e.mode === 'tower' ? 'tornres' : 'bossres', { e });
  G.st8('strid_slut'); G.st8('strid_slut_' + e.mode);
  if (e.mode === 'tower') { G.st8('torn_klart'); if (e.newBest) G.st8('torn_rekord'); if (e.top >= 10) G.st8('torn_vaning_' + Math.min(50, Math.floor(e.top / 10) * 10)); if (e.wkBest) gcWeeklyScore(gcTowerWeek()).then(() => gcCheck()).catch(() => {}); }
  else { G.st8('veckoboss_forsok_' + e.tries); if (e.scroll) G.st8('veckoboss_rulle'); gcWeeklyScore(gcWeekly()).then(() => gcCheck()).catch(() => {}); }
  for (const sc of e.mode === 'tower' ? e.chests.map((ch) => ch.scroll) : [e.scroll]) if (sc) { G.st8('rulle_hittad'); G.st8('rulle_hittad_' + sc.rar); }
  bumpStreak(); markDay(); persist();
};
G.afterMode = (e) => { const sc = [e.scroll, ...(e.chests || []).map((ch) => ch.scroll)].filter(Boolean).sort((a, b) => (b.rar === 'legendary') - (a.rar === 'legendary'))[0]; if (sc) G.scrollFound?.(sc, e.heroes && e.heroes[0]); };
