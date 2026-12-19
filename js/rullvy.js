// Rullarna som man ser dem utanför träningen: rullen i kistan och i resultatet, rullhandlaren på marknaden,
// hjältens fyra färdigheter i striden och rullalbumet. Reglerna ligger i rullar.js, rullens bild i traningsvy.js.
// De andra filerna ritar genom G (G.lootScroll, G.resultScroll …), så att ingen av dem behöver importera den här.
import { V, PAL, panel, rect, text, textW } from './gfx.js';
import { wrap, para, LINE } from './font.js';
import { button } from './ui.js';
import * as A from './art.js';
import { G, say1 } from './app.js';
import { S, today } from './state.js';
import { L } from './i18n.js';
import { SKILLS, REGIONS } from './data.js';
import { fit, fmtN, clsName } from './screens.js';
import { drawFx } from './stridfx.js';
import { play } from './sound.js';
import { RARITY } from './traning.js';
import { scrollSpr, drawScroll, rarTag } from './traningsvy.js';
import { RARS, classOf, scrollMarket, buyScroll, slot2Open, lanternIn, SLOT2_REGION, allScrolls, rarIx } from './rullar.js';

const cl01 = (v) => Math.max(0, Math.min(1, v));
const Q = (rar) => RARITY[rar] || RARITY.common;
export const scrollLine = (sc) => (sc.dup ? L(['Spare scroll: {0}', 'Extra rulle: {0}'], L(SKILLS[sc.id].n)) : L(['Scroll: {0}', 'Rulle: {0}'], L(SKILLS[sc.id].n)));

// ---------- kistan i striden (s105) ----------
// kistan öppnas: glöden får rullens färg och styrka (stridfx lootglow läser ch.ton och ch.lvl)
G.chestScroll = (ch, e) => { const sc = e && e.scroll; if (!sc) return; ch.ton = Q(sc.rar).ton; ch.lvl = RARS.indexOf(sc.rar) + 1; };
// rullen stiger ur kistan efter föremålet, snurrar ett varv och stannar ovanför det med namn och sällsynthet
G.lootScroll = (c, ch, sc, sx, sy, k, x, w) => {
  const t0 = 0.95; if (!sc || !SKILLS[sc.id] || k < t0) return;
  if (!ch.rullLjud) { ch.rullLjud = 1; play(sc.rar === 'common' ? 'blip' : 'levelup', 0.5, sc.rar === 'legendary' ? 0.8 : 1.1); }
  const q = cl01((k - t0) / 0.6), up = 1 - (1 - q) * (1 - q), ix = sx, iy = Math.round(sy - 34 - up * 86 + (q >= 1 ? Math.sin(G.t * 3 + 1) * 1.5 : 0));
  drawFx(c, { k: 'lootglow', x: ix, y: iy, t: k - t0, d: 99, ton: Q(sc.rar).ton, lvl: RARS.indexOf(sc.rar) + 1 }, 0, 0, null);
  const im = scrollSpr(sc.rar), cs = Math.cos(Math.min(1, q) * Math.PI * 2), wd = Math.max(1, Math.round(Math.abs(cs) * 24));
  if (q >= 1) drawScroll(c, ix - 12, iy - 12, sc.rar);
  else for (let i = 0; i < wd; i++) { const s0 = Math.min(23, Math.floor((i + 0.5) * 24 / wd)); c.drawImage(im, cs < 0 ? 23 - s0 : s0, 0, 1, 24, Math.round(ix - wd / 2) + i, iy - 12, 1, 24); }
  if (q >= 1) {
    const nm = scrollLine(sc), tw = textW(nm), tx = Math.round(Math.max(x + 4 + tw / 2, Math.min(x + w - 4 - tw / 2, ix)));
    text(c, nm, tx, iy - 25, { align: 'c', color: Q(sc.rar).lite, outline: PAL.kontur });
    const rw = textW(L(Q(sc.rar).n)) + 6; rarTag(c, Math.round(Math.max(x + 4, Math.min(x + w - 4 - rw, ix - rw / 2))), iy - 39, sc.rar);
  }
};

// ---------- resultatet (s105) ----------
const rows = (e) => [e.scroll, e.swarm && e.swarm.scroll].filter((sc) => sc && SKILLS[sc.id]);
G.resultScrollH = (e) => rows(e).length * 30 + (e.swarm && !e.swarm.scroll ? 13 : 0);
G.resultScroll = (c, r, y, e) => {
  let h = 0;
  for (const sc of rows(e)) {
    panel(c, r.x, y + h - 4, r.w, 28, 'dark');
    rect(c, r.x + 2, y + h - 2, 2, 24, Q(sc.rar).col);
    drawScroll(c, r.x + 5, y + h - 2, sc.rar);
    const tw = textW(L(Q(sc.rar).n)) + 6;
    text(c, fit((sc.src === 'swarm' ? L(['Swarm chest', 'Svärmkistan']) + ' · ' : '') + scrollLine(sc), r.w - 36), r.x + 32, y + h, { color: Q(sc.rar).lite, raw: true });
    rarTag(c, r.x + 32, y + h + 11, sc.rar);
    text(c, fit(sc.dup ? L(['Gives a rank at once', 'Ger en rang direkt']) : L(['Now trainable', 'Kan nu tränas']), r.w - 42 - tw), r.x + 36 + tw, y + h + 12, { color: PAL.pap1, raw: true });
    h += 30;
  }
  if (e.swarm && !e.swarm.scroll) { text(c, fit(e.swarm.gold ? L(['Swarm chest: +{0} gold', 'Svärmkistan: +{0} guld'], e.swarm.gold) : L(['Swarm chest: a potion', 'Svärmkistan: en dryck']), r.w), r.x, y + h, { color: PAL.tra3 }); h += 13; }
  return h;
};

// ---------- rullhandlaren på marknaden (s106) ----------
const TR = 42;
const traderNote = () => { const d = lanternIn(today()); return !slot2Open() || !allScrolls().some((id) => rarIx(id) === 3) ? '' : d === 0 ? L(['Lantern night: a Legendary scroll today.', 'Lyktnatten: en legendarisk rulle i dag.']) : d === 1 ? L(['Lantern night tomorrow: a Legendary scroll. Save your gold!', 'Lyktnatten i morgon: en legendarisk rulle. Spara guldet!']) : L(['Lantern night in {0} days: a Legendary scroll.', 'Lyktnatten om {0} dagar: en legendarisk rulle.'], d); };
G.scrollTraderH = () => 20 + scrollMarket().length * TR + (traderNote() ? wrap(traderNote(), V.cw - 20).length * LINE + 6 : 0) + 6;
G.scrollTrader = (c, x, y, w) => {
  const y0 = y, list = scrollMarket();
  y += 6; text(c, L(['Scroll trader (two scrolls a day)', 'Rullhandlaren (två rullar om dagen)']), x + 2, y, { color: PAL.pap0 }); y += 14;
  for (const k of Object.keys(G.rects)) if (k.startsWith('rullkop')) delete G.rects[k];
  for (const it of list) {
    const sk = SKILLS[it.id], q = Q(it.rar), have = S.scrolls[it.id] | 0, cls = classOf(it.id);
    panel(c, x, y, w, TR - 4, it.locked || it.sold ? 'dark' : 'note');
    rect(c, x + 2, y + 2, 2, TR - 8, q.col);
    drawScroll(c, x + 6, y + 7, it.rar, it.locked);
    if (it.locked) {
      text(c, fit(L(['A rarer scroll', 'En sällsyntare rulle']), w - 40), x + 34, y + 3, { color: PAL.sten1 });
      para(c, L(['The trader brings a second scroll when {0} opens.', 'Handlaren tar med en andra rulle när {0} öppnas.'], L(REGIONS[SLOT2_REGION].name)), x + 34, y + 13, w - 40, { color: PAL.sten2 });
    } else {
      const ink = it.sold ? PAL.sten1 : PAL.ink;
      text(c, fit(L(sk.n), w - 112), x + 34, y + 4, { color: ink });
      const tw = rarTag(c, x + 34, y + 15, it.rar);
      text(c, fit(clsName(cls), w - 116 - tw), x + 38 + tw, y + 16, { color: it.sold ? PAL.sten2 : PAL.pap1, raw: true });
      text(c, fit(have ? L(['You have it: a spare gives a rank at once', 'Du har den: en extra ger en rang direkt']) : L(sk.d), w - 42), x + 34, y + 27, { color: it.sold ? PAL.sten2 : PAL.ink2, raw: !!have });
      if (it.sold) text(c, L(['Sold', 'Såld']), x + w - 8, y + 9, { align: 'r', color: PAL.gras4 });
      else {
        button(c, x + w - 72, y + 2, 68, 25, fmtN(it.price), () => { const g = buyScroll(it.slot); if (g) { play('coins'); say1(g.dup ? L(['A spare scroll: {0}. Use it at the training ground.', 'En extra rulle: {0}. Använd den på träningsplatsen.'], L(sk.n)) : L(['New scroll: {0}. Train it in the guild!', 'Ny rulle: {0}. Träna den i gillet!'], L(sk.n))); G.st8('rulle_kopt_' + it.rar); } }, { kind: it.rar === 'legendary' ? 'gold' : 'wood', icon: 'coin', disabled: S.gold < it.price, onDisabled: () => { play('fel'); say1(L(['Not enough gold: {0} to go.', 'Guldet räcker inte: {0} kvar.'], fmtN(it.price - S.gold)), 'bad'); } });
        G.rects['rullkop' + it.slot] = { x: x + w - 72, y: y + 2, w: 68, h: 25 };
      }
    }
    y += TR;
  }
  const note = traderNote();
  if (note) { A.icon(c, 'lantern', x + 1, y - 2); y += para(c, note, x + 19, y + 1, w - 20, { color: PAL.gul1 }) * LINE + 6; }
  return y - y0;
};
