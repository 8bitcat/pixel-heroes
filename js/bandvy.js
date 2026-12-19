// Gillets band som man ser dem (rapporten 19 dec, s205): raden på lappen innan gruppen skickas (gruppens band som små
// vimplar, och band som saknar en hjälte som gråa vimplar) och rutan med alla tio banden. Reglerna ligger i band.js.
import { PAL, panel, rect, text, textW } from './gfx.js';
import { para, LINE } from './font.js';
import { hit, button, modal, scroll, endScroll } from './ui.js';
import { G } from './app.js';
import { L } from './i18n.js';
import { M } from './modals.js';
import * as A from './art.js';
import { fit, clsName } from './screens.js';
import { BANDS, bandsOf, nearBands } from './band.js';

// vimpelns färg per band (ljus, mitt, mörk)
const COL = {
  shield: ['#9ad4cc', '#4f9d9a', '#36706e'], venom: ['#b8ec58', '#74b83c', '#4a2470'], storm: ['#b8d8ff', '#5a90dc', '#284a88'],
  hunt: ['#a8d65a', '#67a63e', '#386c2e'], sea: ['#a8e4f0', '#3e9ad0', '#1e4c84'], wrath: ['#ff9a84', '#c23e3a', '#8c2636'],
  herbs: ['#e8f080', '#b8c850', '#4c5c28'], night: ['#b0a0e8', '#7460c0', '#2a2058'], shanty: ['#fff0a0', '#d8a030', '#a87020'],
  spark: ['#ffb070', '#f0843c', '#9a3420'],
};
const GREY = ['#8a8278', '#645e58', '#443e3c'];
// en liten vimpel (8×11) på en stång
export function pennant(c, x, y, id, on = true) {
  const [l, m, d] = on ? COL[id] || COL.shield : GREY;
  rect(c, x, y, 1, 11, on ? '#7c4a2a' : '#443e3c');
  rect(c, x + 1, y, 7, 1, '#2a1c1e');
  for (let i = 0; i < 6; i++) { const w = 7 - Math.floor(i / 2) * 2; rect(c, x + 1, y + 1 + i, w, 1, i < 2 ? l : i < 4 ? m : d); rect(c, x + 1 + w, y + 1 + i, 1, 1, '#2a1c1e'); }
  rect(c, x + 1, y + 7, 2, 1, '#2a1c1e');
  if (on) rect(c, x + 2, y + 2, 1, 1, '#fff8ec');
}
// raden på lappen: → höjden den tog. classes = klasserna i gruppen (gästen med)
G.bandRow = (c, x, y, w, classes) => {
  const on = bandsOf(classes), near = nearBands(classes), lab = L(['Bands:', 'Band:']), lw = textW(lab) + 4;
  delete G.rects.bandrow;
  if (!classes.length) return 0;
  text(c, lab, x, y + 2, { color: PAL.ink });
  let bx = x + lw;
  const nearW = Math.min(4, near.length) * 10, room = w - lw - nearW - (near.length ? 4 : 0);
  if (!on.length) text(c, fit(near.length ? L(['None yet', 'Inga än']) : '–', room), bx, y + 2, { color: PAL.ink2 });
  else {
    const each = Math.floor(room / on.length);
    for (const b of on) { pennant(c, bx, y, b.id); text(c, fit(L(b.n), each - 13), bx + 11, y + 2, { color: PAL.gras4 }); bx += each; }
  }
  near.slice(0, 4).forEach((b, i) => pennant(c, x + w - nearW + i * 10, y, b.id, false));
  hit(x, y - 3, w, 16, () => G.swap('bands', { cls: classes.slice() }));
  G.rects.bandrow = { x, y: y - 3, w, h: 16 };
  return 14;
};
// rutan: alla tio banden. Gruppens band i guld, band som saknar en hjälte visar vem som saknas, resten är mörka
const RH = 34;
M.bands = (c) => {
  const d = G.mdata || {}, cls = d.cls || [], on = new Set(bandsOf(cls).map((b) => b.id)), near = new Set(nearBands(cls).map((b) => b.id));
  const r = modal(c, 228, 30 + 28 + BANDS.length * RH + 32, L(['Guild bands', 'Gillets band']), () => G.close());
  const n = para(c, L(['Two classes that go together give the party a bonus. Pick the party on the quest note.', 'Två klasser som går tillsammans ger gruppen en bonus. Välj gruppen på lappen.']), r.x, r.y, r.w, { color: PAL.pap1 });
  const ly = r.y + n * LINE + 4, lh = r.h - (ly - r.y) - 30;
  const off = scroll(c, 'bands', r.x - 2, ly, r.w + 4, lh, BANDS.length * RH);
  let y = ly - off;
  for (const b of BANDS) {
    if (y + RH > ly - 4 && y < ly + lh + 4) {
      const isOn = on.has(b.id), isNear = near.has(b.id);
      panel(c, r.x, y, r.w, RH - 3, isOn ? 'gold' : isNear ? 'pap' : 'dark');
      pennant(c, r.x + 4, y + 4, b.id, isOn || isNear);
      A.icon(c, A.CLS_ICON[b.a], r.x + 14, y + 1); A.icon(c, A.CLS_ICON[b.b], r.x + 14, y + 14);
      const miss = isNear ? fit(L(['Missing: {0}', 'Saknas: {0}'], clsName(cls.includes(b.a) ? b.b : b.a)), r.w - 120) : '';
      text(c, fit(L(b.n), r.w - 58 - (miss ? textW(miss) + 6 : 0)), r.x + 33, y + 4, { color: isOn ? '#3a2620' : isNear ? PAL.ink : PAL.sten1, raw: isOn });
      if (miss) text(c, miss, r.x + r.w - 5, y + 4, { align: 'r', color: PAL.rod2 });
      text(c, fit(L(b.d), r.w - 40), r.x + 33, y + 16, { color: isOn ? '#5a3e30' : isNear ? PAL.ink2 : PAL.sten2, raw: isOn });
      if (isOn) A.icon(c, 'check', r.x + r.w - 20, y + 2);
    }
    y += RH;
  }
  endScroll(c);
  button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, 'OK', () => G.close(), { kind: 'go' });
  G.rects.bandsok = { x: r.x + 30, y: r.y + r.h - 24, w: r.w - 60, h: 22 };
};
