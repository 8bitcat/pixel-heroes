// Skärmarna i Pixel Heroes: gillesalen med uppdragstavlan och grupperna ute, hjältarna, kartan, butiken och
// vännerna – plus överraden (rykte, guld) och flikraden. Rutorna (uppdrag, hemkomst, hjälte …) ligger i modals.js.
import { V, PAL, rect, panel, band, meter, shadow, blit, text, textW, well, tag, plate, surface, STEN, GULD } from './gfx.js';
import { para, wrap, LINE } from './font.js';
import { hit, button, iconButton, scroll, endScroll, dot as pearl } from './ui.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import * as A from './art.js';
import * as KM from './karta.js';
import { CLASSES, REGIONS, QUESTS, CHAINS, ITEM, UPGRADES, UP_ORDER, FROST, CURIOS, ACHS, FEST_NOTE } from './data.js';
import { recLevel, threat, swarms } from './battle.js';
import {
  S, now, persist, today, regionOpen, nextUnlock, repFrac, tables, maxHeroes, heroState, power, xpNeed, homeHeroes,
  refreshBoard, chainNote, nextRefill, partiesOut, partiesHome, freeTables, travelMin, recruitCost, upCost,
  market, itemPrice, buyItem, PRODUCTS, ORDER, owns, offerLeft, goldKey, giftReady, heal, healCost, nick,
  festNote, festActive, festGiftReady, dailyList, dailyLeft, banner, pet, curioCount,
} from './state.js';
import { priceText, buy, restore, canBuy, hasProduct } from './shop.js';
import { achCount, achUnseen } from './mal.js';
import { vanner } from './vanner.js';
import { play } from './sound.js';
import { trainOpen } from './traning.js';

export const SCR = {};
export const TOP = 28, TABS = 34;
export const area = () => ({ x: V.cx, y: V.top + TOP, w: V.cw, h: V.H - V.bot - TABS - V.top - TOP });
G.rects = {};
const R = (name, x, y, w, h) => { G.rects[name] = { x, y, w, h }; };

// ---------- små hjälpare ----------
export function fmtTime(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : `${m}:${String(ss).padStart(2, '0')}`;
}
export const fmtMin = (min) => (min < 1 ? `${Math.round(min * 60)} ${L(['s', 's'])}` : min >= 60 ? (min % 60 ? `${Math.floor(min / 60)}${L(['h', 'h'])} ${Math.round(min % 60)}${L(['m', 'm'])}` : `${min / 60}${L(['h', 'h'])}`) : `${Math.round(min)} ${L(['min', 'min'])}`);
export const fmtN = (n) => { const s = String(Math.round(n)); return s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s; };
export function fit(s, w) { s = String(s); if (textW(s) <= w) return s; while (s.length > 1 && textW(s + '…') > w) s = s.slice(0, -1); return s + '…'; }
export const qTitle = (q) => (q.chain ? L(CHAINS[q.chain.c].parts[q.chain.p]) : q.fest ? L(FEST_NOTE, L(QUESTS[q.qi][0])) : L(QUESTS[q.qi][0]));
export const specialNotes = () => [chainNote(), festNote()].filter(Boolean);
// «NY» på det som kom i 1.1 tills spelaren har sett det
export function newBadge(c, x, y) { const lab = L(['NEW', 'NY']), tw = textW(lab) + 6; rect(c, x, y, tw, 11, '#10122a'); rect(c, x + 1, y + 1, tw - 2, 9, PAL.rod1); rect(c, x + 1, y + 1, tw - 2, 1, PAL.rod0); rect(c, x + 1, y + 9, tw - 2, 1, PAL.rod3); text(c, lab, x + 3, y + 2, { color: PAL.vit, raw: true }); return tw; }
// ett band i hörnet («Populärast», «Bäst värde»): vinrött med guldkant
export function flag(c, xr, y, lab) { const tw = textW(lab) + 10, x = Math.round(xr - tw); rect(c, x, y, tw, 12, '#10122a'); rect(c, x + 1, y + 1, tw - 2, 10, PAL.rod2); rect(c, x + 1, y + 1, tw - 2, 1, PAL.gul1); rect(c, x + 1, y + 10, tw - 2, 1, PAL.gul3); rect(c, x + 1, y + 2, tw - 2, 1, PAL.rod1); text(c, lab, x + 5, y + 2, { color: PAL.vit, shadow: PAL.rod3, raw: true }); }
export const clsName = (c) => L(CLASSES[c].name);
export const regName = (r) => L(REGIONS[r].name);
// svårighetsprickar: glödande pärlor i mörka fattningar
export function stars(c, x, y, n, max = 5) { for (let i = 0; i < max; i++) { const on = i < n, px = Math.round(x) + i * 6, py = Math.round(y); rect(c, px, py + 1, 5, 4, '#10122a'); rect(c, px + 1, py, 3, 6, '#10122a'); rect(c, px + 1, py + 1, 3, 4, on ? PAL.glod1 : PAL.nat3); if (on) { rect(c, px + 1, py + 1, 2, 1, PAL.gul0); rect(c, px + 2, py + 4, 2, 1, PAL.glod3); } else rect(c, px + 1, py + 4, 3, 1, PAL.nat2); } }
// stjärnorna på en lapp: hur svår den är för gillets bästa grupp (samma mått som Fara i uppdragsrutan), en till för boss.
// Förut visade de svårigheten inom området, så festlappen i det sista området stod med en stjärna och Nv 11 (rapporten m14).
export function diffStars(q) {
  const best = S.heroes.slice().sort((a, b) => b.lvl - a.lvl).slice(0, 3);
  return Math.min(5, 1 + threat(q, best) + (q.d >= 4 || (q.chain && q.chain.p === 2) ? 1 : 0));
}
// mynten flyger från belöningsrutan till guldet uppe i hörnet när rutan stängs (rapporten a6)
export function drawCoins(c, dt) {
  if (G.goldHold && G.modal !== 'result') {
    G.goldHold = false;
    const f = G.coinFrom, to = G.goldAt;
    if (f && to && G.screen !== 'battle') { G.fly = Array.from({ length: 6 }, (_, i) => ({ x0: f.x - 8 + (i % 3) * 6, y0: f.y - 8, x1: to.x, y1: to.y, t: -i * 0.06 })); G.goldWait = 0.55; }
  }
  if (!G.fly?.length) return;
  for (const m of G.fly) {
    m.t += dt; if (m.t < 0) continue;
    const k = Math.min(1, m.t / 0.5), e = k * k * (3 - 2 * k);
    A.icon(c, 'coin', Math.round(m.x0 + (m.x1 - m.x0) * e), Math.round(m.y0 + (m.y1 - m.y0) * e - Math.sin(k * Math.PI) * 28));
    if (k >= 1 && !m.done) { m.done = 1; play('coins', 0.25, 1 + Math.random() * 0.2); }
  }
  G.fly = G.fly.filter((m) => m.t < 0.5);
}
// porträtt i ett nedsänkt fack med guldram (20×20). Ansiktet klipps ur stridshjälten, så nya klasser följer med.
// ikonen för ett föremål (eller för en tom plats): vapnets sort avgör bilden
export const itemIcon = (id, slot) => { const it = id && ITEM[id]; return it ? A.itemIcon?.(it) || A.SLOT_ICON[it.s] : A.SLOT_ICON[slot]; };
export function heroFrame(c, h, x, y, o = {}) {
  x = Math.round(x); y = Math.round(y);
  well(c, x, y, 20, 20, { gold: !o.dim, dim: o.dim });
  if (h) { const im = A.hero(h, 0, false); if (o.dim) { c.save(); c.globalAlpha = 0.6; } c.drawImage(im, 8, 9, 16, 16, x + 2, y + 2, 16, 16); if (o.dim) c.restore(); }
}
// större porträtt (w × hh): huvud och överkropp ur stridshjälten
export function heroBust(c, h, x, y, w = 28, hh = 28, o = {}) {
  x = Math.round(x); y = Math.round(y);
  well(c, x, y, w, hh, { gold: !o.dim, dim: o.dim });
  if (!h) return;
  const im = A.hero(h, 0, !!o.blink), iw = w - 4, ih = hh - 4, sx = Math.max(0, Math.round(16 - iw / 2)), sy = o.sy ?? 7;
  if (o.dim) { c.save(); c.globalAlpha = 0.6; }
  c.drawImage(im, sx, sy, Math.min(iw, 32 - sx), Math.min(ih, 48 - sy), x + 2 + Math.max(0, Math.round(iw / 2 - 16)), y + 2, Math.min(iw, 32 - sx), Math.min(ih, 48 - sy));
  if (o.dim) c.restore();
}

// ---------- överraden ----------
export function drawTop(c) {
  rect(c, 0, 0, V.W, V.top + TOP, '#141830');
  band(c, 0, V.top, V.W, TOP);
  const x = V.cx + 4, y = V.top + 5;
  A.icon(c, 'rep', x, y);
  text(c, String(S.rep), x + 18, y + 3, { color: PAL.vit, shadow: '#141830' });
  const nu = nextUnlock(), mx = x + 22 + textW(String(S.rep));
  if (nu) meter(c, mx + 2, y + 5, 34, 7, repFrac(), 'kri');
  hit(x, y - 3, mx + 40 - x, 22, () => G.go('map'));
  const gx = Math.round(V.cx + V.cw / 2 - 6);
  well(c, gx - 3, y - 2, 64, 20);   // guldet ligger i ett nedsänkt fack
  A.icon(c, 'coin', gx, y);
  // guldet räknas upp när mynten från belöningen har landat, och hoppar en bildpunkt medan det räknas (rapporten a6)
  const dg = Math.min(0.1, Math.max(0, G.t - (G.goldT ?? G.t))); G.goldT = G.t;
  if (G.goldShow == null || G.goldShow > S.gold) G.goldShow = S.gold;
  G.goldWait = Math.max(0, (G.goldWait || 0) - dg);
  if (!G.goldHold && G.goldWait <= 0 && G.goldShow < S.gold) { G.goldShow = Math.min(S.gold, G.goldShow + Math.max(1, (S.gold - G.goldShow) * dg * 5)); G.goldBump = 0.12; }
  G.goldBump = Math.max(0, (G.goldBump || 0) - dg);
  const gtxt = fmtN(Math.floor(G.goldShow));
  text(c, gtxt, gx + 19, y + 3 - (G.goldBump > 0 ? 1 : 0), { color: PAL.gul0, shadow: '#141830' });
  G.goldAt = { x: gx, y };
  hit(gx, y - 3, 60, 22, () => G.go('shop'));
  if (goldKey()) A.icon(c, 'crown', gx + 64, y);
  iconButton(c, V.cx + V.cw - 24, V.top + 3, 'gear', () => G.show('more'), { size: 21 });
}
// ---------- flikraden ----------
const TABLIST = [['guild', 'guild', ['Guild', 'Gille']], ['heroes', 'heroes', ['Heroes', 'Hjältar']], ['map', 'map', ['Map', 'Karta']], ['shop', 'bag', ['Shop', 'Butik']], ['friends', 'friends', ['Friends', 'Vänner']]];
export function drawTabs(c) {
  const y = V.H - V.bot - TABS;
  c.drawImage(plate('flikrad:' + V.W + ':' + (TABS + V.bot), V.W, TABS + V.bot, (P) => { for (let yy = 0; yy < TABS + V.bot; yy++) for (let xx = 0; xx < V.W; xx++) { const row = Math.floor(yy / 12), j = yy % 12 === 11 || (xx + (row % 2) * 13) % 26 === 0, n = window.ARK.hash(xx, yy, 77); P.px(xx, yy, j ? STEN[5] : yy % 12 === 0 ? 0x303a64 : n < 0.03 ? STEN[5] : n > 0.985 ? STEN[3] : STEN[4]); } }), 0, y);
  surface(0, y, V.W, TABS + V.bot, 0);
  band(c, 0, y, V.W, 4);
  const tw = Math.floor(V.cw / TABLIST.length);
  TABLIST.forEach(([id, ic, name], i) => {
    const x = V.cx + i * tw, on = G.screen === id;
    const down = hit(x, y, tw, TABS, () => { if (G.screen !== id) G.go(id); });
    if (on) panel(c, x + 2, y + 4, tw - 4, TABS - 5, 'teal');
    A.icon(c, ic, x + tw / 2 - 8, y + 5 + (down ? 1 : 0));
    const lab = fit(L(name), tw - 4);
    text(c, lab, x + tw / 2, y + 22, { align: 'c', color: on ? PAL.gul0 : '#c4cce8', shadow: '#141830' });
    R('tab_' + id, x, y, tw, TABS);
    const dot = (id === 'heroes' && S.heroes.some((h) => h.lvl > (h.seenLvl || 1))) || (id === 'shop' && ((offerLeft() > 0 && !owns('startgille')) || !S.seen.shop11)) || (id === 'map' && !S.seen.frost && regionOpen(4));
    if (dot) pearl(c, x + tw - 12, y + 6);
  });
}

// ======================================================================= GILLESALEN
const walkers = new Map();
function hallHeroes(c, L0, dt) {
  const hs = S.heroes.filter((h) => heroState(h) !== 'out' && heroState(h) !== 'train');
  const w = L0.w, x0 = L0.x0, yFloor = L0.y + 100;
  hs.forEach((h, i) => {
    let wk = walkers.get(h.id);
    if (!wk) { wk = { x: 20 + ((i * 53) % Math.max(40, w - 70)), tx: 0, wait: Math.random() * 3, row: i % 3, blink: Math.random() * 4 }; walkers.set(h.id, wk); }
    wk.wait -= dt; wk.blink -= dt;
    if (wk.blink < -0.15) wk.blink = 2 + Math.random() * 4;
    if (wk.wait <= 0 && !wk.tx) { wk.tx = 12 + Math.random() * (w - 40); wk.wait = 0; }
    let step = 0;
    if (wk.tx) { const d = wk.tx - wk.x, sp = 14 * dt; if (Math.abs(d) <= sp) { wk.x = wk.tx; wk.tx = 0; wk.wait = 2 + Math.random() * 6; } else { wk.x += Math.sign(d) * sp; step = 1 + (Math.floor(G.t * 6) % 2); } }
    wk.y = yFloor + wk.row * 8;
    wk.h = h; wk.step = step;
  });
  const list = hs.map((h) => walkers.get(h.id)).sort((a, b) => a.y - b.y);
  for (const wk of list) {
    const x = x0 + Math.round(wk.x), y = L0.y + Math.round(wk.y - L0.y);
    shadow(c, x + 14, y + 27, 7, 1);
    const hurt = wk.h.hurt > now();
    blit(c, A.hero(wk.h, wk.step, wk.blink < 0 || hurt), x - 2, y - 21);
    if (hurt) A.icon(c, 'heart', x + 16, y - 10, { alpha: 0.9 });
    hit(x, y - 8, 28, 36, () => G.show('hero', { id: wk.h.id }), { quiet: false });
  }
  // hjälte som pratar (hemkomst)
  if (G.bark && !G.modal && G.t >= G.bark.t && G.t - G.bark.t < 3.5) {
    const wk = walkers.get(G.bark.id);
    if (wk) { const bx = x0 + wk.x + 14, by = wk.y - 12; const ln = wrap(G.bark.msg, 110), bw = Math.max(...ln.map((l) => textW(l))) + 8, bh = ln.length * LINE + 4; const px = Math.max(V.cx + 2, Math.min(V.cx + V.cw - bw - 2, bx - bw / 2)); panel(c, px, by - bh, bw, bh, 'pap'); ln.forEach((l, i) => text(c, l, px + 4, by - bh + 3 + i * LINE, { color: PAL.ink })); }
  }
}
SCR.guild = (c, dt) => {
  refreshBoard();
  const a = area(), w = V.W, lay = A.hallLayout(w), y0 = a.y;
  rect(c, 0, a.y, V.W, a.h, PAL.plum0);
  blit(c, A.hallBg(w), 0, y0);
  // fanan (1.1: utseende) och festlyktorna
  const bs = banner() !== 'teal' && A.bannerSpr(banner());
  if (bs) blit(c, bs, lay.fire.x + 12 - 1, y0 + 10 - 1);
  if (festActive()) blit(c, A.garlandSpr(w, Math.floor(G.t * 1.5) % 4), 0, y0 + 6);
  // eld och sken
  const F = lay.fire;
  blit(c, A.fireSpr(Math.floor(G.t * 7) % 3), F.x + 14, y0 + F.y + F.h - 19);
  c.save(); c.globalAlpha = 0.08 + 0.03 * Math.sin(G.t * 9); rect(c, F.x - 4, y0 + F.y + 10, F.w + 8, 60, PAL.glod0); c.restore();
  // lapparna på tavlan
  const B = lay.board, notes = S.board.notes;
  text(c, L(['QUESTS', 'UPPDRAG']), B.x + B.w / 2, y0 + B.y - 8, { align: 'c', color: PAL.pap0, shadow: PAL.tra4 });
  const cols = Math.floor((B.w - 8) / 16), all = specialNotes().concat(notes);
  all.slice(0, cols * 3).forEach((q, i) => {
    const nx = B.x + 5 + (i % cols) * 16 + ((i * 7) % 3) - 1, ny = y0 + B.y + 6 + Math.floor(i / cols) * 18 + ((i * 5) % 3);
    blit(c, A.noteSpr(+q.id || i, !!(q.chain || q.fest)), nx, ny);
    hit(nx - 1, ny - 2, 16, 18, () => openQuest(q));
  });
  // troféer på spiskappan och hyllan
  S.trophies.slice(-8).forEach((k, i) => { const onShelf = i >= 4, tx = onShelf ? lay.shelf.x + 4 + (i - 4) * 12 : lay.mantel.x + 2 + i * 13, ty = y0 + (onShelf ? lay.shelf.y - 13 : lay.mantel.y - 18); blit(c, A.trophySpr(k), tx, ty); });
  // dörren: öppen med en kista när en grupp kommit hem
  const D = lay.door, home = [];
  if (goldKey()) { const gx = D.x + D.w / 2 - 8; A.icon(c, 'crown', gx, y0 + D.y - 18); }
  if (home.length) {
    rect(c, D.x + 4, y0 + D.y + 8, D.w - 8, D.h - 8, PAL.plum0); rect(c, D.x + 4, y0 + D.y + 8, D.w - 8, 2, PAL.tra4);
    const bob = Math.round(Math.sin(G.t * 5) * 1.5), cx = D.x + D.w / 2 - 11, cy = y0 + D.y + D.h - 4 + bob;
    shadow(c, cx + 11, y0 + D.y + D.h + 14, 10, 2);
    blit(c, A.chestSpr(false), cx, cy);
    if (Math.floor(G.t * 3) % 2) { rect(c, cx + 3, cy - 2, 1, 1, PAL.gul0); rect(c, cx + 18, cy + 1, 1, 1, PAL.gul0); }
    text(c, home.length > 1 ? `×${home.length}` : '', cx + 23, cy + 4, { color: PAL.gul0, shadow: PAL.kontur });
    hit(D.x - 4, y0 + D.y, D.w + 8, D.h + 20, () => G.openHome());
    R('chest', D.x - 4, y0 + D.y, D.w + 8, D.h + 20);
  }
  blit(c, A.tableSpr(), w - 52 - (w > 240 ? 20 : 0), y0 + 128);
  // husdjuret ligger vid brasan
  const pt = pet();
  if (pt) { const px = F.x + F.w + 2, py = y0 + lay.floor + 4, blink = Math.floor(G.t * 0.7) % 6 === 0 ? 1 : 0; shadow(c, px + 8, py + 13, 7, 1); blit(c, A.petSpr(pt, blink), px, py); hit(px - 2, py - 2, 20, 16, () => { G.petT = G.t; play('tap', 0.5, 1.6); }, { quiet: true }); if (G.petT && G.t - G.petT < 1.2) A.icon(c, 'heart', px + 4, py - 12 - (G.t - G.petT) * 8, { alpha: 1 - (G.t - G.petT) / 1.2 }); }
  hallHeroes(c, { y: y0, w, x0: 0 }, dt);
  // knappar i salen: uppgraderingar, loggen, dagens gåva
  R('hammer', V.cx + 4, y0 + 12, 20, 20);
  iconButton(c, V.cx + 4, y0 + 12, 'hammer', () => G.show('upgrades'), { size: 20, kind: 'pap', dot: S.stats.quests > 0 && UP_ORDER.some((k) => upCost(k) != null && S.gold >= upCost(k)) });
  iconButton(c, V.cx + 4, y0 + 36, 'book', () => G.show('log'), { size: 20, kind: 'pap', dot: S.log.length && S.log[0].t > (S.seen.log || 0) });
  if (trainOpen()) G.trainBtn?.(c, V.cx + 4, y0 + 60);   // träningsplatserna (js/traningsvy.js)
  if (giftReady() && S.stats.quests > 0) iconButton(c, V.cx + V.cw - 26, y0 + 12, 'gift', () => G.show('gift'), { size: 22, on: true, dot: true });
  // 1.1: raden med dagens uppgifter, kuriosa, utseende, prestationer och festen
  drawHallBar(c, y0 + A.HALL_H);
  // listan: grupperna ute och tavlan
  drawList(c, a, y0 + A.HALL_H + BAR_H);
};
export const BAR_H = 31;
function drawHallBar(c, y) {
  rect(c, 0, y, V.W, BAR_H, PAL.nat2); rect(c, 0, y, V.W, 1, PAL.kontur); rect(c, 0, y + 1, V.W, 1, PAL.nat1);
  const items = [
    ['tasks', `${3 - dailyLeft()}/3`, () => G.show('daily'), dailyLeft() > 0 && S.stats.quests > 0, 'daily', ['Daily', 'Dagens']],
    ['curio', `${curioCount()}/${CURIOS.length}`, () => G.show('curios'), (S.seen.curio | 0) < curioCount(), 'curios', ['Curios', 'Kuriosa']],
    ['banner', '', () => G.show('decor'), !S.seen.decor && S.stats.quests >= 3, 'decor', ['Looks', 'Utseende']],
    ['medal', `${achCount()}/${ACHS.length}`, () => G.show('ach'), achUnseen() > 0, 'ach', ['Feats', 'Bragder']],
  ];
  if (festActive()) items.push(['lantern', '', () => G.show('fest'), festGiftReady() || (!!festNote() && !S.parties.some((p) => p.q.fest)), 'fest', ['Festival', 'Fest']]);
  const bw = Math.floor((V.cw - 4) / items.length);
  items.forEach(([ic, lab, fn, dot, id, name], i) => {
    const x = V.cx + 2 + i * bw;
    const down = hit(x, y + 2, bw - 2, BAR_H - 3, fn), dy = down ? 1 : 0;
    rect(c, x, y + 3, bw - 2, BAR_H - 5, down ? PAL.nat4 : PAL.nat3); rect(c, x, y + 3, bw - 2, 1, PAL.nat1);
    const tw = lab ? textW(lab) + 2 : 0, ix = x + Math.round((bw - 2 - 16 - tw) / 2);
    A.icon(c, ic, ix, y + 3 + dy);
    if (lab) text(c, lab, ix + 18, y + 7 + dy, { color: PAL.pap0 });
    text(c, fit(L(name), bw - 6), x + (bw - 2) / 2, y + 20 + dy, { align: 'c', color: PAL.tra1 });
    if (dot) { rect(c, x + bw - 9, y + 4, 6, 6, PAL.kontur); rect(c, x + bw - 8, y + 5, 4, 4, PAL.rod1); }
    R('bar_' + id, x, y + 2, bw - 2, BAR_H - 3);
  });
}
function drawList(c, a, ly) {
  const lh = a.y + a.h - ly, x = a.x + 3, w = a.w - 6;
  rect(c, 0, ly, V.W, lh, PAL.nat3);
  rect(c, 0, ly, V.W, 1, PAL.kontur);
  const out = S.parties.slice().sort((p, q) => p.t1 - q.t1), notes = specialNotes().concat(S.board.notes);
  const rows = [];
  rows.push({ t: 'head', label: L(['Parties on the way home  {0}/{1}', 'Grupper på väg hem  {0}/{1}'], out.length + (S.battle ? 1 : 0), tables()) });
  if (S.battle) rows.push({ t: 'battle' });
  if (!out.length && !S.battle) rows.push({ t: 'empty' });
  out.forEach((p) => rows.push({ t: 'party', p }));
  if ((out.length || S.battle) && !S.battle && !homeHeroes().length) rows.push({ t: 'wait' });
  const tr = S.heroes.filter((h) => heroState(h) === 'train');   // tränande hjältar får en egen rad med bild (js/traningsvy.js)
  if (tr.length) { rows.push({ t: 'head', label: L(['Training  {0}', 'Tränar  {0}'], tr.length) }); tr.forEach((h) => rows.push({ t: 'train', h })); }
  rows.push({ t: 'head', label: L(['Quest board', 'Uppdragstavlan']) });
  notes.forEach((q) => rows.push({ t: 'note', q }));
  if (S.board.refill.length) rows.push({ t: 'refill' });
  const hOf = (r) => (r.t === 'head' ? 14 : r.t === 'empty' || r.t === 'refill' ? 16 : r.t === 'wait' ? 58 : 30);   // battle/party/note = 30
  const total = rows.reduce((s, r) => s + hOf(r), 0) + 6;
  const off = scroll(c, 'guildlist', a.x, ly + 1, a.w, lh - 1, total);
  let y = ly + 4 - off;
  let firstNote = true, firstParty = true;
  for (const r of rows) {
    const h = hOf(r);
    if (y + h > ly - 30 && y < ly + lh + 30) {
      if (r.t === 'train') G.trainRow?.(c, r.h, x, y, w); else
      if (r.t === 'head') text(c, r.label, x + 2, y + 3, { color: PAL.tra0 });
      else if (r.t === 'empty') text(c, L(['All heroes are home. Pick a quest below!', 'Alla hjältar är hemma. Välj ett uppdrag nedanför!']), x + 2, y + 3, { color: PAL.tra1 });
      else if (r.t === 'battle') { panel(c, x, y, w, 27, 'gold'); A.icon(c, 'sword', x + 4, y + 5); text(c, fit(qTitle(S.battle.q), w - 110), x + 22, y + 4, { color: PAL.ink }); text(c, L(['The battle is waiting!', 'Striden väntar!']), x + 22, y + 15, { color: PAL.rod2 }); button(c, x + w - 78, y + 4, 74, 19, L(['Continue', 'Fortsätt']), () => G.go('battle'), { kind: 'go' }); }
      else if (r.t === 'wait') drawWait(c, out, x, y, w);
      else if (r.t === 'refill') text(c, L(['New note in {0}', 'Ny lapp om {0}'], fmtTime(nextRefill())), x + 2, y + 3, { color: PAL.tra1 });
      else if (r.t === 'party') { drawParty(c, r.p, x, y, w, firstParty); firstParty = false; }
      else if (r.t === 'note') { drawNote(c, r.q, x, y, w, firstNote); if (!r.q.chain && !r.q.fest) firstNote = false; }
    }
    y += h;
  }
  endScroll(c);
}
// alla hjältar är ute: värva en till (rapporten 17 dec, u2), annars när den första är hemma
function drawWait(c, out, x, y, w) {
  const cost = recruitCost(), can = S.heroes.length < maxHeroes() && S.gold >= cost, first = out[0];
  panel(c, x, y, w, 54, 'pap');
  const msg = can ? L(['All heroes are out. Recruit one more to take the next quest now.', 'Alla hjältar är ute. Värva en till, så kan du ta nästa uppdrag nu.'])
    : L(['All heroes are out. The first is home in {0}.', 'Alla hjältar är ute. Den första är hemma om {0}.'], fmtTime(first ? first.t1 - now() : 0));
  wrap(msg, w - 10).slice(0, can ? 2 : 3).forEach((l, i) => text(c, l, x + 5, y + 4 + i * LINE, { color: PAL.ink }));
  if (can) {
    const bx = x + 5, bw = w - 10, by = y + 26;
    button(c, bx, by, bw, 23, L(['Recruit a hero ({0} gold)', 'Värva en hjälte ({0} guld)'], fmtN(cost)), () => G.show('recruit'), { kind: 'go', icon: 'plus' });
    R('recruit', bx, by - 2, bw, 25);
  }
}
function drawParty(c, p, x, y, w, first) {
  const left = Math.max(0, p.t1 - now());
  panel(c, x, y, w, 27, 'pap');
  const ids = p.heroes.slice(0, 3);
  ids.forEach((id, i) => { const h = S.heroes.find((x2) => x2.id === id); if (h) blit(c, A.mini(h.cls, Math.floor(G.t * 4 + i) % 2), x + 4 + i * 9, y + 8); });
  if (p.guest) blit(c, A.mini(p.guest.klass, 0), x + 4 + ids.length * 9, y + 8);
  const tx = x + 8 + Math.max(3, ids.length + (p.guest ? 1 : 0)) * 9;
  text(c, fit(qTitle(p.q), w - (tx - x) - 32), tx, y + 4, { color: PAL.ink });
  A.icon(c, p.res === 'fail' ? 'heart' : 'check', x + w - 46, y + 1, { alpha: 0.9 });
  const f = 1 - left / (p.t1 - p.t0), rx = x + w - 30;
  meter(c, tx, y + 16, Math.max(20, rx - tx - 36), 6, f, 'kri');
  text(c, fmtTime(left), rx - 4, y + 15, { align: 'r', color: PAL.ink2 });
  iconButton(c, x + w - 27, y + 3, 'scroll', () => G.hurry(), { size: 21, kind: 'gold' });
  hit(x, y, w - 30, 27, () => G.show('party', { id: p.id }), { quiet: false });
  if (first) R('party0', x, y, w, 27);
}
function drawNote(c, q, x, y, w, first) {
  panel(c, x, y, w, 27, q.chain || q.fest ? 'gold' : 'note');
  A.icon(c, q.fest ? 'lantern' : 'note', x + 3, y + 5);
  const tx = x + 22;
  const title = q.chain ? L(['Week quest {0}/3', 'Veckouppdrag {0}/3'], q.chain.p + 1) + ': ' + qTitle(q) : qTitle(q);
  text(c, fit(title, w - 26 - 46), tx, y + 4, { color: PAL.ink });
  stars(c, tx, y + 17, diffStars(q));
  // antal svärmar (och alltid en boss sist) i stället för tiden: uppdragen är längre strider sedan 18 dec
  A.icon(c, 'sword', tx + 32, y + 12);
  const wv = L(['{0} waves', '{0} vågor'], swarms(q));
  text(c, wv, tx + 49, y + 15, { color: PAL.ink2 });
  const nx = tx + 54 + textW(wv);
  text(c, L(['Lv {0}', 'Nv {0}'], recLevel(q)), nx, y + 15, { color: PAL.tra3 });
  text(c, L(['Boss', 'Boss']), nx + 30, y + 15, { color: PAL.rod2 });
  A.icon(c, 'coin', x + w - 40, y + 5);
  text(c, fmtN(q.gold * (goldKey() ? 2 : 1)), x + w - 4, y + 8, { align: 'r', color: PAL.tra3 });
  // området som en färgad flik i kanten (namnet står i lappen och på kartan)
  const rc = [PAL.gras2, PAL.kri2, PAL.vat2, PAL.glod2, PAL.bla0][q.r] || PAL.gras2;
  rect(c, x + 1, y + 3, 2, 21, rc);
  hit(x, y, w, 27, () => openQuest(q));
  if (first) R('note0', x, y, w, 27);
}
export function openQuest(q) {
  play('note_tear', 0.7);
  G.show('quest', { q, ids: [], guest: null });
  G.st8(S.stats.quests ? 'uppdrag_valt' : 'forsta_uppdrag_valt');
}

// ======================================================================= HJÄLTARNA
SCR.heroes = (c) => {
  const a = area();
  rect(c, 0, a.y, V.W, a.h, PAL.nat3);
  const x = a.x + 4, w = a.w - 8;
  let y = a.y + 6;
  text(c, L(['Heroes {0}/{1}', 'Hjältar {0}/{1}'], S.heroes.length, maxHeroes()), x + 2, y + 5, { color: PAL.pap0 });
  A.icon(c, 'potion', x + 76, y + 1); text(c, String(S.potions), x + 93, y + 5, { color: PAL.pap0 });
  A.icon(c, 'chest', x + 104, y + 1); text(c, String(S.inv.length), x + 121, y + 5, { color: PAL.pap0 });
  button(c, x + w - 70, y, 70, 20, L(['Recruit', 'Värva']), () => G.show('recruit'), { kind: 'go', icon: 'plus', dot: S.heroes.length < maxHeroes() && S.gold >= recruitCost() && S.stats.quests >= 2 });
  y += 26;
  const rowH = 36, list = S.heroes, off = scroll(c, 'heroes', a.x, y, a.w, a.y + a.h - y, list.length * rowH + 6);
  list.forEach((h, i) => {
    const yy = y + i * rowH - off, st = heroState(h);
    if (yy < y - rowH || yy > a.y + a.h) return;
    panel(c, x, yy, w, rowH - 4, 'note');
    heroBust(c, h, x + 3, yy + 3, 28, 26, { dim: st !== 'home' && st !== 'train' });
    text(c, fit(h.name, w - 126), x + 35, yy + 4, { color: PAL.pap0, shadow: '#141830' });
    text(c, fit(clsName(h.cls), 70), x + 35, yy + 14, { color: PAL.tra3 });
    text(c, L(['Lv {0}', 'Nv {0}'], h.lvl), x + 35, yy + 23, { color: PAL.ink2 });
    meter(c, x + 57, yy + 24, 32, 5, h.xp / xpNeed(h.lvl), 'gul');
    if (h.lvl > (h.seenLvl || 1)) A.icon(c, 'up', x + 90, yy + 15);
    const gx = x + w - 104;
    ['w', 'a', 't'].forEach((s, k) => { well(c, gx + k * 18, yy + 3, 17, 18, { dim: !h.gear[s] }); A.icon(c, itemIcon(h.gear[s], s), gx + k * 18, yy + 4, h.gear[s] ? {} : { alpha: 0.3 }); });
    A.icon(c, 'sword', x + w - 48, yy + 4); text(c, String(power(h)), x + w - 31, yy + 8, { color: PAL.gul0, shadow: '#141830' });
    const stTxt = st === 'train' ? L(['Training {0}', 'Tränar {0}'], fmtTime(h.train.t1 - now())) : st === 'fight' ? L(['In battle', 'I strid']) : st === 'out' ? L(['On the way home', 'På väg hem']) : st === 'hurt' ? L(['Resting {0}', 'Vilar {0}'], fmtTime(h.hurt - now())) : (S.lend === h.id ? L(['Lent to friends', 'Utlånad']) : L(['At home', 'Hemma']));
    text(c, fit(stTxt, 100), x + w - 4, yy + 22, { align: 'r', color: st === 'hurt' ? PAL.rod2 : st === 'out' ? PAL.kri3 : st === 'train' ? PAL.lila2 : PAL.gras4 });
    hit(x, yy, w, rowH - 4, () => G.show('hero', { id: h.id }));
    R('hero_' + h.id, x, yy, w, rowH - 4);
  });
  endScroll(c);
};

// ======================================================================= KARTAN
// Två sidor (1.1): hemlandet med Lanternfall och de fyra första områdena, och Himlaruinerna ovanför himlatrappan.
// Bilderna, molntäcket över låsta områden och det som rör sig ritas i karta.js (målad stil, 18 dec).
// liten målad vy av ett område, klippt ur kartbilden (samma bild som kartfliken visar, så den ritas inte en gång till)
export function regionView(c, i, x, y, w, h) {
  x = Math.round(x); y = Math.round(y);
  const { mw, mh } = mapGeom(area()), reg = REGIONS[i], m = A.MAP_REG[reg.id].c, iw = w - 4, ih = h - 4;
  const im = i === FROST ? KM.frostMapBg(mw, mh) : KM.mapBg(mw, mh);
  const sx = Math.max(0, Math.min(mw - iw, Math.round(m[0] * mw - iw / 2))), sy = Math.max(0, Math.min(mh - ih, Math.round(m[1] * mh - ih / 2 - (i === 0 ? 4 : 0))));
  well(c, x, y, w, h, { gold: true });
  c.drawImage(im, sx, sy, iw, ih, x + 2, y + 2, iw, ih);
  if (!regionOpen(i)) { c.save(); c.globalAlpha = 0.8; c.drawImage(KM.fog(mw, mh, reg.id), sx, sy, iw, ih, x + 2, y + 2, iw, ih); c.restore(); }
  rect(c, x + 2, y + 2, iw, 1, 'rgba(16,18,42,0.45)'); rect(c, x + 2, y + 2, 1, ih, 'rgba(16,18,42,0.45)');
}
const FOG = { fen: [0.0, 0.03, 0.39, 0.56], coast: [0.68, 0.36, 1, 1], cinder: [0.53, 0.0, 1, 0.37] };
export const spotOf = (q) => { const reg = A.MAP_REG[REGIONS[q.r].id]; return reg.spots[(+q.id || q.qi) % reg.spots.length]; };
// vägen en grupp går: från stadens port längs områdets väg och sista biten till platsen
const homePath = (q) => (q.r === FROST ? KM.ROADS.sky.concat([A.FROST_GATE]) : KM.ROADS[REGIONS[q.r].id].concat([spotOf(q)]));
function mapGeom(a) {
  const mw = V.W, mh = KM.mapH(a.h), my = a.y + Math.max(2, Math.min(8, Math.floor((a.h - mh - 60) / 2)));
  return { mw, mh, my, X: (f) => Math.round(f * mw), Y: (f) => my + Math.round(f * mh) };
}
function partyWalk(p, path, X, Y, c, gate) {
  const f = Math.max(0, Math.min(1, (now() - p.t0) / (p.t1 - p.t0)));
  // gate: på huvudkartan försvinner frostgrupperna uppför himlatrappan, på frostkartan kommer de in genom den
  let t, dir = 0;   // dir: 1 = på väg ut, -1 = på väg hem, 0 = framme
  const leg = (g) => { if (g < 0.45) { t = g / 0.45; dir = 1; } else if (g < 0.55) t = 1; else { t = 1 - (g - 0.55) / 0.45; dir = -1; } };
  if (gate === 'out') { if (f > 0.25 && f < 0.75) return; if (f <= 0.25) { t = f / 0.25; dir = 1; } else { t = 1 - (f - 0.75) / 0.25; dir = -1; } }
  else if (gate === 'in') { if (f < 0.25 || f > 0.75) return; leg((f - 0.25) / 0.5); }
  else leg(f);
  if (p.t1 <= now()) { if (gate === 'in') return; t = 0; dir = 0; }
  const [u, v, du] = KM.along(path, t), px0 = X(u), py0 = Y(v);
  const cl = p.heroes.map((id) => S.heroes.find((h) => h.id === id)?.cls).filter(Boolean).concat(p.guest ? [p.guest.klass] : []);
  const still = dir === 0, flip = du * dir > 0, n = cl.length, x0 = px0 - Math.round((n - 1) * 4);
  cl.forEach((k, i) => { const x = x0 + i * 8; shadow(c, x, py0 + 2, 4, 1); blit(c, A.walker(k, still ? 0 : Math.floor(G.t * 7) + i * 2, flip), x - 6, py0 - 13); });
  if (still && t === 1 && Math.floor(G.t * 4) % 2) { rect(c, px0, py0 - 19, 1, 3, PAL.vit); rect(c, px0 - 1, py0 - 18, 3, 1, PAL.vit); }
  hit(x0 - 8, py0 - 15, n * 8 + 8, 20, () => G.show('party', { id: p.id }));
}
// en uppdragslapp på en påle (röd = svårt uppdrag)
function noteFlag(c, q, fx, fy) {
  shadow(c, fx + 2, fy + 1, 3, 1);
  blit(c, KM.noteSpr(q.d >= 4), fx - 5, fy - 14);
  hit(fx - 7, fy - 13, 18, 20, () => openQuest(q));
}
function repPanel(c, a, py) {
  const x = a.x + 4, w = a.w - 8, nu = nextUnlock();
  panel(c, x, py, w, Math.min(52, a.y + a.h - py - 4), 'wood');
  A.icon(c, 'rep', x + 5, py + 5);
  text(c, L(['Reputation {0}', 'Rykte {0}'], S.rep), x + 24, py + 8, { color: PAL.pap0, shadow: PAL.nat4 });
  if (nu) {
    meter(c, x + 6, py + 24, w - 12, 7, repFrac(), 'kri');
    text(c, fit(L(['{0} more to {1}, with the {2}', '{0} kvar till {1}, med {2}'], nu.rep - S.rep, regName(nu.r), clsName(nu.cls)), w - 12), x + 6, py + 34, { color: PAL.gul0 });
  } else text(c, L(['Every region is open. The guild is famous!', 'Alla områden är öppna. Gillet är berömt!']), x + 6, py + 24, { color: PAL.gras0 });
}
// en skylt i stridspanelens stil: nattblå sten med guldlist (dim = låst)
function plaque(c, x, y, w, h = 13, dim = false) {
  x = Math.round(x); y = Math.round(y);
  rect(c, x - 1, y, w + 2, h, PAL.kontur); rect(c, x, y - 1, w, h + 2, PAL.kontur);
  rect(c, x, y, w, h, dim ? PAL.nat3 : PAL.nat2); rect(c, x, y, w, 1, dim ? PAL.nat2 : PAL.nat0); rect(c, x, y + 1, 1, h - 2, dim ? PAL.nat2 : PAL.nat1);
  rect(c, x, y + h - 2, w, 2, dim ? PAL.nat4 : PAL.nat3); rect(c, x, y + h - 1, w, 1, dim ? PAL.sten3 : PAL.gul2);
  if (!dim) { rect(c, x, y, 1, 1, PAL.gul1); rect(c, x + w - 1, y, 1, 1, PAL.gul1); }
  rect(c, x + 1, y + h + 1, w, 1, PAL.skugga);
}
function mapSign(c, x, y, label, fn, o = {}) {
  const tw = textW(label) + (o.icon ? 22 : 10);
  const down = hit(x - (o.right ? tw : 0), y, tw, 16, fn);
  const bx = x - (o.right ? tw : 0) + (down ? 1 : 0);
  plaque(c, bx + 1, y + 1, tw - 2, 14);
  if (o.icon) A.icon(c, o.icon, bx + 2, y);
  text(c, label, bx + (o.icon ? 19 : 5), y + 4, { color: PAL.gul0, shadow: PAL.nat4 });
  return tw;
}
// låset över ett låst område, med ryktet som krävs
function lockMark(c, lx, ly, rep) {
  const num = String(rep), cw = textW(num) + 22;
  rect(c, lx - 10, ly - 21, 20, 20, PAL.kontur); rect(c, lx - 9, ly - 22, 18, 22, PAL.kontur);
  rect(c, lx - 9, ly - 21, 18, 20, PAL.nat3); rect(c, lx - 9, ly - 21, 18, 1, PAL.nat1); rect(c, lx - 9, ly - 3, 18, 2, PAL.nat4); rect(c, lx - 8, ly - 20, 16, 1, PAL.gul2);
  A.icon(c, 'lock', lx - 8, ly - 19);
  plaque(c, lx - cw / 2, ly + 16, cw, 15, true);
  A.icon(c, 'rep', Math.round(lx - cw / 2) + 1, ly + 15);
  text(c, num, Math.round(lx - cw / 2) + 19, ly + 20, { color: PAL.gul0, shadow: PAL.nat4 });
}
SCR.map = (c) => {
  if (G.mapPage === 'frost') return frostPage(c);
  const a = area();
  rect(c, 0, a.y, V.W, a.h, PAL.nat3);
  const { mw, mh, my, X, Y } = mapGeom(a);
  blit(c, KM.mapBg(mw, mh), 0, my);
  KM.mapLive(c, 0, my, mw, mh, G.t, { fen: regionOpen(1), coast: regionOpen(2), cinder: regionOpen(3) });
  // låsta områden: ett molntäcke som följer områdets form. Hela området är en tryckyta som öppnar rutan.
  REGIONS.forEach((reg, i) => {
    if (i === 0 || i === FROST) return;
    const f = FOG[reg.id];
    if (!regionOpen(i)) blit(c, KM.fog(mw, mh, reg.id), 0, my);
    hit(X(f[0]), Y(f[1]), X(f[2]) - X(f[0]), Y(f[3]) - Y(f[1]), () => G.show('region', { r: i }));
  });
  KM.mapClouds(c, 0, my, mw, mh, G.t);
  // namnskyltarna är tryckytor (44 pt höga) som öppnar området; de anmäls före flaggorna så att flaggorna vinner
  const signs = REGIONS.map((reg, i) => {
    if (i === FROST) return null;
    const cxy = A.MAP_REG[reg.id].c, lx = X(cxy[0]), ly = Y(cxy[1]) + (i === 0 ? 30 : 4), n = S.board.notes.filter((q) => q.r === i).length;
    const nm = regName(i), tw = textW(nm) + (n && regionOpen(i) ? textW(String(n)) + 17 : 10);
    hit(lx - tw / 2 - 4, ly - 8, tw + 8, 27, () => G.show('region', { r: i }));
    if (i === 0) R('sign0', lx - tw / 2 - 4, ly - 8, tw + 8, 27);
    return { lx, ly, nm, tw, n };
  });
  // stadens namn
  { const tw = textW('Lanternfall') + 10, tx = X(A.TOWN[0]), ty = Y(A.TOWN[1]) + 21; plaque(c, tx - tw / 2, ty, tw, 12); text(c, 'Lanternfall', tx, ty + 2, { align: 'c', color: PAL.gul0, shadow: PAL.nat4 }); }
  for (const q of S.board.notes) { if (q.r === FROST) continue; const s = spotOf(q); noteFlag(c, q, X(s[0]), Y(s[1])); }
  // grupperna går ut och hem längs stigarna (grupperna till Himlaruinerna försvinner uppför himlatrappan)
  for (const p of S.parties) partyWalk(p, homePath(p.q), X, Y, c, p.q.r === FROST ? 'out' : '');
  // namnen på områdena, med antalet uppdrag i en guldbricka
  REGIONS.forEach((reg, i) => {
    if (i === FROST) return;
    const { lx, ly, nm, tw, n } = signs[i], open = regionOpen(i), x0 = Math.round(lx - tw / 2);
    plaque(c, x0, ly, tw, 13, !open);
    if (n && open) {
      const cw2 = textW(String(n)) + 7;
      text(c, nm, x0 + 5, ly + 3, { color: PAL.pap0, shadow: PAL.nat4 });
      rect(c, x0 + tw - cw2 - 1, ly + 1, cw2, 10, PAL.kontur); rect(c, x0 + tw - cw2, ly + 1, cw2 - 1, 10, PAL.gul1); rect(c, x0 + tw - cw2, ly + 1, cw2 - 1, 1, PAL.gul0); rect(c, x0 + tw - cw2, ly + 10, cw2 - 1, 1, PAL.gul2);
      text(c, String(n), x0 + tw - 4, ly + 3, { align: 'r', color: PAL.ink, raw: true });
    } else text(c, nm, lx, ly + 3, { align: 'c', color: open ? PAL.pap0 : PAL.nat0, shadow: PAL.nat4 });
    if (!open) {
      lockMark(c, lx, ly, reg.rep);
      if (i === 3 && !owns('askkarta') && !goldKey()) A.icon(c, 'map', x0 + tw + 2, ly - 2);
    }
  });
  // skylten vid himlatrappan: till Himlaruinerna
  const gx = X(A.FROST_GATE[0]) + 6, gy = Y(A.FROST_GATE[1]) + 2;
  const sw = mapSign(c, gx - 30, gy, regName(FROST), () => { G.mapPage = 'frost'; G.onMapPage?.('frost'); }, { icon: 'star' });
  if (!S.seen.frost && regionOpen(4)) newBadge(c, gx - 30 + sw - 8, gy - 8);
  R('frostsign', gx - 30, gy, sw, 16);
  repPanel(c, a, my + mh + 6);
};
function frostPage(c) {
  const a = area();
  rect(c, 0, a.y, V.W, a.h, PAL.nat3);
  const { mw, mh, my, X, Y } = mapGeom(a), open = regionOpen(FROST);
  blit(c, KM.frostMapBg(mw, mh), 0, my);
  KM.frostLive(c, 0, my, mw, mh, G.t);
  if (open) hit(3, my + 3, mw - 6, mh - 6, () => G.show('region', { r: FROST }));
  else blit(c, KM.fog(mw, mh, 'sky'), 0, my);
  for (const q of S.board.notes) { if (q.r !== FROST) continue; const s = spotOf(q); noteFlag(c, q, X(s[0]), Y(s[1])); }
  for (const p of S.parties) if (p.q.r === FROST) partyWalk(p, [A.FROST_ENTRY, [0.5, 0.8], spotOf(p.q)], X, Y, c, 'in');
  // namnet på området
  const nm = regName(FROST), tw = textW(nm) + 10;
  plaque(c, mw / 2 - tw / 2, my + 9, tw, 13, !open);
  text(c, nm, Math.round(mw / 2), my + 12, { align: 'c', color: open ? PAL.gul0 : PAL.nat0, shadow: PAL.nat4 });
  if (!open) {
    lockMark(c, Math.round(mw / 2), my + Math.round(mh / 2) - 36, REGIONS[FROST].rep);
    const bx = a.x + 14, bw = a.w - 28;
    panel(c, bx, my + mh / 2, bw, 66, 'wood');
    para(c, L(['Floating islands above the clouds. Opens at {0} reputation (now {1}), with the Sky Bard.', 'Flygande öar ovanför molnen. Öppnas vid {0} i rykte (nu {1}), med himlabarden.'], REGIONS[FROST].rep, S.rep), bx + 6, my + mh / 2 + 5, bw - 12, { color: PAL.pap0, align: 'c' });
    if (!owns('frostkarta') && hasProduct('frostkarta')) button(c, bx + 8, my + mh / 2 + 41, bw - 16, 20, `${productName('frostkarta')}  ${priceText('frostkarta')}`, async () => { G.st8('erbjudande_visat'); await doBuy('frostkarta'); }, { kind: 'go', icon: 'star' });
  }
  // tillbaka till hemlandet
  mapSign(c, a.x + 4, my + mh - 20, L(['Home lands', 'Hemlandet']), () => { G.mapPage = 'home'; }, { icon: 'back' });
  repPanel(c, a, my + mh + 6);
}

// ======================================================================= BUTIKEN
const PNAME = {
  guldnyckel: [['Hero’s Crown', 'Hjältekronan'], ['Every region and class, double gold from every victory forever, and a crown over the door.', 'Alla områden och klasser, dubbelt guld från varje seger för alltid och en krona över dörren.']],
  bord3: [['Third Banner', 'Tredje fanan'], ['One more party can be on the road at the same time, forever.', 'En grupp till kan vara ute samtidigt, för alltid.']],
  askkarta: [['Cinder Wastes Map', 'Sotödemarkens karta'], ['Opens the Cinder Wastes now, and a Berserker joins the guild.', 'Öppnar Sotödemarken direkt, och en bärsärk går med i gillet.']],
  startgille: [['Starter Pack', 'Startpaket'], ['A Rogue, one more party slot forever, 3 potions and 500 gold.', 'En skälm, en gruppplats till för alltid, 3 drycker och 500 guld.']],
  hastar: [['Homeward Scroll', 'Hemfärdsrulle'], ['Every party on the way home is back right now.', 'Alla grupper på väg hem är tillbaka direkt.']],
  frostkarta: [['Skyreach Map', 'Himlaruinernas karta'], ['Opens the Skyreach Ruins right now, and a Sky Bard joins the guild.', 'Öppnar Himlaruinerna direkt, och en himlabarde går med i gillet.']],
  lyktpaket: [['Lantern Pack', 'Lyktpaketet'], ['The Starry Night banner, a Snow Owl by the fire and 300 gold.', 'Fanan Stjärnnatten, en snöuggla vid brasan och 300 guld.']],
};
const SHOP_ORDER = ['startgille', 'hastar', 'bord3', 'guldnyckel', 'lyktpaket', 'frostkarta', 'askkarta'];
export const productName = (k) => L(PNAME[k][0]);
export const productDesc = (k) => L(PNAME[k][1]);
export async function doBuy(k) {
  const r = await buy(k);
  if (r === 'ok') { play('buy'); }
  else if (r === 'web') say1(L(['Purchases work in the app.', 'Köp fungerar i appen.']), 'bad');
  else if (r === 'pending') say1(L(['Waiting for approval.', 'Väntar på godkännande.']));
  else if (r === 'error') say1(L(['The purchase did not go through.', 'Köpet gick inte igenom.']), 'bad');
  return r;
}
SCR.shop = (c) => {
  const a = area();
  rect(c, 0, a.y, V.W, a.h, PAL.nat3);
  // två flikar: skattkistan (köpen) och marknaden (utrustning för guld). Köpen i den ordning som hjälper
  // en ny spelare mest, och det som redan är köpt sist (rapporten u6). ORDER (köpens id) ändras inte.
  const x = a.x + 4, w = a.w - 8, mk = market(), tab = G.shopTab || 'kista';
  const own1 = (k) => PRODUCTS[k].once && owns(k);
  const list = SHOP_ORDER.filter(hasProduct).sort((p, q) => own1(p) - own1(q));
  const tw2 = Math.floor((w - 4) / 2);
  [['kista', L(['Treasure chest', 'Skattkistan'])], ['marknad', L(['Market (gold)', 'Marknaden (guld)'])]].forEach(([id, lab], i) => {
    button(c, x + i * (tw2 + 4), a.y + 5, tw2, 24, fit(lab, tw2 - 8), () => { G.shopTab = id; }, { kind: tab === id ? 'on' : 'wood' });
    R('tab_shop_' + id, x + i * (tw2 + 4), a.y + 3, tw2, 26);
  });
  const top = a.y + 33;
  const hOf = (k) => Math.max(50, 15 + wrap(productDesc(k), w - 108).length * LINE + (k === 'startgille' && offerLeft() > 0 ? 22 : 12));
  const total = tab === 'kista' ? list.reduce((t, k) => t + hOf(k), 0) + 40 : 24 + Math.max(1, mk.length) * 32 + 10;
  const off = scroll(c, 'shop_' + tab, a.x, top, a.w, a.y + a.h - top, total);
  let y = top + 6 - off;
  if (tab === 'kista') list.forEach((k) => {
    const rowH = hOf(k), own = PRODUCTS[k].once && owns(k), best = k === 'guldnyckel', pop = k === 'bord3';
    panel(c, x, y, w, rowH - 5, best ? 'teal' : 'pap');
    well(c, x + 5, y + 8, 26, 26, { gold: true }); A.icon(c, PRODUCTS[k].icon, x + 10, y + 13);
    text(c, fit(productName(k), w - 110), x + 37, y + 5, { color: own ? PAL.pap0 : PAL.gul0, shadow: '#141830' });
    para(c, productDesc(k), x + 37, y + 15, w - 108, { color: PAL.ink2 });
    if (PRODUCTS[k].nytt && !own && !S.seen.shop11) newBadge(c, x + 4, y - 4);
    if (best || pop) flag(c, x + w - 4, y - 5, best ? L(['Best value', 'Bäst värde']) : L(['Most popular', 'Populärast']));
    if (k === 'startgille' && offerLeft() > 0 && !own) text(c, L(['Offer ends in {0}', 'Erbjudandet slutar om {0}'], fmtTime(offerLeft())), x + 37, y + rowH - 16, { color: PAL.rod2 });
    if (own) { A.icon(c, 'check', x + w - 28 - textW(L(['Owned', 'Köpt'])), y + 12); text(c, L(['Owned', 'Köpt']), x + w - 10, y + 16, { align: 'r', color: PAL.gras4 }); }
    else button(c, x + w - 66, y + 12, 60, 20, priceText(k), () => doBuy(k), { kind: best ? 'go' : 'gold' });
    y += rowH;
  });
  // marknaden: utrustning för guld
  if (tab === 'marknad') {
  text(c, L(['Market (new wares every day)', 'Marknaden (nya varor varje dag)']), x + 2, y + 2, { color: PAL.pap0 });
  y += 16;
  mk.forEach((id) => {
    const it = ITEM[id];
    panel(c, x, y, w, 28, 'note');
    well(c, x + 3, y + 3, 20, 21); A.icon(c, itemIcon(id), x + 5, y + 5);
    text(c, fit(L(it.n), w - 120), x + 28, y + 4, { color: PAL.ink });
    text(c, L(['+{0} power', '+{0} styrka'], it.p), x + 28, y + 15, { color: PAL.kri3 });
    button(c, x + w - 70, y + 4, 64, 19, fmtN(itemPrice(id)), () => { if (buyItem(id)) { play('coins'); say1(L(['Bought! Equip it on a hero.', 'Köpt! Ge den till en hjälte.'])); } else { play('fel'); say1(L(['Not enough gold.', 'Inte tillräckligt med guld.']), 'bad'); } }, { kind: 'wood', icon: 'coin', disabled: S.gold < itemPrice(id), onDisabled: () => say1(L(['Not enough gold.', 'Inte tillräckligt med guld.']), 'bad') });
    y += 32;
  });
  if (!mk.length) { text(c, L(['Sold out until tomorrow.', 'Slutsålt till i morgon.']), x + 4, y + 2, { color: PAL.tra1 }); y += 16; }
  }
  if (tab === 'kista') button(c, x + 20, y + 6, w - 40, 20, L(['Restore purchases', 'Återställ köp']), async () => { const n = await restore(); say1(n === 'web' ? L(['Purchases work in the app.', 'Köp fungerar i appen.']) : n === 'error' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : L(['Purchases restored.', 'Köpen är återställda.'])); }, { kind: 'wood' });
  endScroll(c);
  void canBuy;
};

// ======================================================================= VÄNNER
const fr = { t: -99, busy: false, list: null, entering: false, code: '' };
export const friends = fr;
SCR.friends = (c) => {
  const a = area();
  rect(c, 0, a.y, V.W, a.h, PAL.nat3);
  if (G.t - fr.t > 20 && !fr.busy) { fr.t = G.t; fr.busy = true; G.tellServer?.(); vanner.lista(today()).then((l) => { fr.list = l?.vanner || vanner.cachad?.()?.vanner || fr.list || []; }).catch(() => {}).finally(() => { fr.busy = false; }); }
  const x = a.x + 4, w = a.w - 8, kod = vanner.kod();
  let y = a.y + 6;
  panel(c, x, y, w, 50, 'pap');
  text(c, L(['Your guild code', 'Din gilleskod']), x + 8, y + 5, { color: PAL.tra3 });
  { const ks = kod ? kod.slice(0, 3) + ' ' + kod.slice(3) : '· · ·', kw = textW(ks, 2) + 12; well(c, x + 6, y + 15, kw, 22, { gold: true }); text(c, ks, x + 12, y + 18, { scale: 2, color: PAL.gul0, shadow: '#141830' }); }
  text(c, nick(), x + 8, y + 39, { color: PAL.ink2 });
  button(c, x + w - 68, y + 25, 62, 20, L(['Invite', 'Bjud in']), () => G.invite(), { kind: 'go', icon: 'share' });
  y += 56;
  if (fr.entering) {
    text(c, L(["Enter a friend's code", 'Skriv en väns kod']), x + w / 2, y + 2, { align: 'c', color: PAL.pap0 });
    const shown = (fr.code + '------').slice(0, 6);
    text(c, shown.slice(0, 3) + ' ' + shown.slice(3), x + w / 2, y + 14, { align: 'c', scale: 2, color: PAL.gul0 });
    const kw = Math.floor((w - 8) / 3), kh = 22;
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'OK'].forEach((k, i) => {
      const kx = x + (i % 3) * (kw + 4), ky = y + 36 + Math.floor(i / 3) * (kh + 3);
      button(c, kx, ky, kw, kh, k, async () => {
        if (k === '<') fr.code = fr.code.slice(0, -1);
        else if (k === 'OK') {
          if (fr.code.length !== 6) return;
          const res = await vanner.laggTill(fr.code);
          if (res?.ok) { fr.list = res.vanner || fr.list; fr.entering = false; fr.code = ''; play('gift'); say1(L(['Friend added!', 'Vän tillagd!'])); G.st8('kompis'); } else { play('fel'); say1(res?.fel === 'kod' ? L(['No guild has that code.', 'Inget gille har den koden.']) : res?.fel === 'egen' ? L(['That is your own code.', 'Det är din egen kod.']) : L(['Could not reach the server.', 'Kunde inte nå servern.']), 'bad'); }
        } else if (fr.code.length < 6) fr.code += k;
      }, { kind: k === 'OK' ? (fr.code.length === 6 ? 'go' : 'dark') : 'wood' });
    });
    button(c, x + 40, y + 36 + 4 * (kh + 3) + 2, w - 80, 20, L(['Cancel', 'Avbryt']), () => { fr.entering = false; fr.code = ''; }, { kind: 'wood' });
    return;
  }
  button(c, x, y, w, 21, L(['Add a friend with a code', 'Lägg till vän med kod']), () => { fr.entering = true; fr.code = ''; }, { kind: 'wood', icon: 'plus' });
  y += 26;
  // min utlånade hjälte
  const lent = S.heroes.find((h) => h.id === S.lend);
  panel(c, x, y, w, 30, 'note');
  if (lent) heroFrame(c, lent, x + 4, y + 5); else { well(c, x + 4, y + 5, 20, 20); A.icon(c, 'heroes', x + 6, y + 7, { alpha: 0.45 }); }
  text(c, L(['Lend a hero to friends', 'Låna ut en hjälte till vänner']), x + 30, y + 5, { color: PAL.ink });
  text(c, fit(lent ? `${lent.name}, ${clsName(lent.cls)} ${L(['Lv {0}', 'Nv {0}'], lent.lvl)}` : L(['You get a share of their loot.', 'Du får en del av deras byte.']), w - 36), x + 30, y + 16, { color: PAL.tra3 });
  hit(x, y, w, 30, () => G.show('lend'));
  y += 36;
  const list = fr.list || vanner.cachad?.()?.vanner || [];
  if (!list.length) { para(c, fr.busy && !fr.list ? L(['Looking for your friends …', 'Letar efter dina vänner …']) : L(['No friends yet. Share your code: you can borrow each other’s heroes, and the lender gets part of the loot.', 'Inga vänner än. Dela din kod: ni kan låna varandras hjältar, och den som lånar ut får en del av bytet.']), x + 6, y + 8, w - 12, { color: PAL.pap1, align: 'c' }); return; }
  const rowH = 30, off = scroll(c, 'friends', a.x, y, a.w, a.y + a.h - y, list.length * rowH);
  list.forEach((f, i) => {
    const yy = y + i * rowH - off;
    panel(c, x, yy, w, rowH - 3, 'note');
    rect(c, x + 7, yy + 10, 4, 6, '#10122a'); rect(c, x + 6, yy + 11, 6, 4, '#10122a'); rect(c, x + 7, yy + 11, 4, 4, f.inne ? PAL.gras1 : PAL.nat2); if (f.inne) rect(c, x + 7, yy + 11, 2, 1, PAL.gras0);
    text(c, fit(f.namn || '?', w - 110), x + 18, yy + 5, { color: PAL.ink });
    text(c, L(['Reputation {0}', 'Rykte {0}'], f.rang | 0) + (f.streak ? ` · ${f.streak} ` + L(['days', 'dagar']) : ''), x + 18, yy + 15, { color: PAL.tra3 });
    if (f.lanad && CLASSES[f.lanad.klass]) { A.icon(c, A.CLS_ICON[f.lanad.klass], x + w - 70, yy + 5); text(c, fit(`${f.lanad.namn} ${L(['Lv {0}', 'Nv {0}'], f.lanad.niva)}`, 50), x + w - 6, yy + 9, { align: 'r', color: PAL.kri3 }); }
  });
  endScroll(c);
};

// ======================================================================= ritning
// kartbilderna ritas i förväg, en i taget med en stunds mellanrum, så att kartan öppnas utan hack
let warmI = 0, warmT = 3;
function warmMap() {
  if (warmI > 3 || G.t < warmT || G.modal) return;
  warmT = G.t + 0.8;
  const mh = KM.mapH(area().h), k = warmI++;
  if (k === 0) KM.mapBg(V.W, mh); else if (!regionOpen(k)) KM.fog(V.W, mh, REGIONS[k].id);
}
export function drawScreen(c, dt) {
  G.rects = {};
  (SCR[G.screen] || SCR.guild)(c, dt);
  if (G.screen === 'battle') return;   // striden fyller hela skärmen
  warmMap();
  drawTop(c);
  drawTabs(c);
}
export { heal, healCost, partiesOut, freeTables, homeHeroes, UPGRADES };
