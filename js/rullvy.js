// Rullarna som man ser dem utanför träningen: rullen i kistan och i resultatet, rullhandlaren på marknaden,
// hjältens fyra färdigheter i striden och rullalbumet. Reglerna ligger i rullar.js, rullens bild i traningsvy.js.
// De andra filerna ritar genom G (G.lootScroll, G.resultScroll …), så att ingen av dem behöver importera den här.
import { PAL, panel, rect, text, textW } from './gfx.js';
import { G } from './app.js';
import { L } from './i18n.js';
import { SKILLS } from './data.js';
import { fit } from './screens.js';
import { drawFx } from './stridfx.js';
import { play } from './sound.js';
import { RARITY } from './traning.js';
import { scrollSpr, drawScroll, rarTag } from './traningsvy.js';
import { RARS } from './rullar.js';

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
