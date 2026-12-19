// Vägarna och berättelserna som man ser dem (rapporten s209 och s210). Reglerna ligger i js/vagar.js och
// js/berattelser.js. Den här filen ritar raden i hjälterutan («Välj väg» och «Berättelse 1/3»), rutan där vägen väljs,
// rutan med hjältens berättelse, lappen på tavlan, texten i resultatet och berättelsebossarnas bilder.
// De andra filerna ritar genom G (G.heroRow, G.storyNotes …), så att ingen av dem behöver importera den här.
import { PAL, panel, text, textW, well, shadow } from './gfx.js';
import { para, wrap, LINE } from './font.js';
import { button, modal } from './ui.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import { S, persist, heroById, setStoryHook } from './state.js';
import { LIMITS } from './data.js';
import { M } from './modals.js';
import { fit, openQuest } from './screens.js';
import { drawHeroAt } from './stridshjalte.js';
import { MON, monSpr } from './monster.js';
import { play } from './sound.js';
import { PATH_LV, PATH_COST, pathsOf, pathName } from './vagar.js';
import { STORY, STORY_LV, storyPart, storyReady, storyQuest, storyWin } from './berattelser.js';

// ---------- berättelsebossarna: ett befintligt stort monster med ny palett (samma bild, samma pixelstorlek) ----------
// Färgtonen vrids, mättnaden och ljuset skalas. Nästan grå bildpunkter står kvar, utom när bossen har en egen ton
// (tint = [färgton, mättnad]) för gråa ytor som sten och fjäll. Konturens mörkaste ton står alltid kvar.
function recolor(src, hue, sat, lum, tint) {
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const g = c.getContext('2d'); g.drawImage(src, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), l = (mx + mn) / 2, dd = mx - mn;
    let s, h;
    if (dd < 0.06) { if (!tint || l < 0.14) continue; h = tint[0]; s = tint[1]; }
    else { s = dd / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((gg - b) / dd) % 6 : mx === gg ? (b - r) / dd + 2 : (r - gg) / dd + 4; h = (h * 60 + 360 + hue) % 360; }
    const s2 = Math.min(1, s * sat), l2 = Math.min(0.97, l * lum), C = (1 - Math.abs(2 * l2 - 1)) * s2, X = C * (1 - Math.abs(((h / 60) % 2) - 1)), m = l2 - C / 2;
    const [r1, g1, b1] = h < 60 ? [C, X, 0] : h < 120 ? [X, C, 0] : h < 180 ? [0, C, X] : h < 240 ? [0, X, C] : h < 300 ? [X, 0, C] : [C, 0, X];
    d[i] = Math.round((r1 + m) * 255); d[i + 1] = Math.round((g1 + m) * 255); d[i + 2] = Math.round((b1 + m) * 255);
  }
  g.putImageData(im, 0, 0); return c;
}
for (const cls in STORY) {
  const b = STORY[cls].boss, base = MON[b.base];
  if (base && !MON[b.id]) MON[b.id] = { w: base.w, h: base.h, face: base.face, boss: true, make: (f) => recolor(monSpr(b.base, f), b.hue, b.sat, b.lum, b.tint) };
}

// ---------- raden i hjälterutan: vägen till vänster, berättelsen till höger ----------
G.heroRowH = () => 28;
G.heroRow = (c, h, x, y, w) => {
  const bw = Math.floor((w - 4) / 2), open = h.lvl >= PATH_LV, pn = pathName(h);
  const lab = pn ? L(pn) : open ? L(['Choose path', 'Välj väg']) : L(['Path: Lv {0}', 'Väg: Nv {0}'], PATH_LV);
  button(c, x, y + 2, bw, 24, fit(lab, bw - 26), () => G.swap('path', { id: h.id }), { kind: open && !pn ? 'gold' : 'wood', icon: 'star', dot: open && !pn });
  const sp = storyPart(h), ready = storyReady(h);
  const slab = sp >= 3 ? L(['Tale told', 'Sagan klar']) : L(['Tale {0}/3', 'Berättelse {0}/3'], sp + 1);
  button(c, x + bw + 4, y + 2, w - bw - 4, 24, fit(slab, w - bw - 30), () => G.swap('story', { id: h.id }), { kind: ready ? 'gold' : 'wood', icon: 'book', dot: ready });
  return 28;
};

// ---------- rutan där vägen väljs ----------
const cardH = (p, tw) => Math.max(66, 12 + wrap(L(p.d), tw).length * LINE + 13 + wrap(L(LIMITS[p.id].d), tw).length * LINE + 30);
M.path = (c) => {
  const h = heroById(G.mdata.id); if (!h) { G.close(); return; }
  const ps = pathsOf(h.cls), open = h.lvl >= PATH_LV, back = () => G.close();   // tillbaka till hjälterutan (den väntar i kön)
  const tw = 228 - 16 - 54, hs = ps.map((p) => cardH(p, tw)), intro = !open ? L(['The paths open at level {0}.', 'Vägarna öppnas på nivå {0}.'], PATH_LV) : h.path ? L(['Changing path costs {0} gold.', 'Att byta väg kostar {0} guld.'], PATH_COST) : L(['Choose one of two paths. The first choice is free.', 'Välj en av två vägar. Första valet är gratis.']);
  const r = modal(c, 228, 18 + wrap(intro, 212).length * LINE + 4 + hs.reduce((a, b) => a + b + 6, 0), L(['Hero path', 'Hjältens väg']), back);
  let y = r.y;
  y += para(c, intro, r.x, y, r.w, { color: PAL.ink2 }) * LINE + 4;
  ps.forEach((p, i) => {
    const ch = hs[i], mine = h.path === p.id && open, lim = LIMITS[p.id];
    panel(c, r.x - 2, y, r.w + 4, ch, mine ? 'teal' : 'note');
    well(c, r.x + 2, y + 4, 44, 52, { gold: mine });
    shadow(c, r.x + 24, y + 50, 8, 1);
    drawHeroAt(c, { ...h, path: p.id, lvl: Math.max(h.lvl, PATH_LV) }, r.x + 24, y + 50, { pose: Math.floor(G.t / 2 + i) % 4 === 3 ? 8 : 0 });
    const tx = r.x + 52; let ty = y + 4;
    text(c, fit(L(p.n), tw), tx, ty, { color: PAL.tra3 }); ty += 12;
    ty += para(c, L(p.d), tx, ty, tw, { color: PAL.ink }) * LINE + 2;
    text(c, fit(L(['Limit: {0}', 'Genombrott: {0}'], L(lim.n)), tw), tx, ty, { color: PAL.rod2 }); ty += 11;
    para(c, L(lim.d), tx, ty, tw, { color: PAL.ink2 });
    const bw = 76, bx = r.x + r.w - bw - 2, by = y + ch - 26, cost = h.path && !mine ? PATH_COST : 0;
    if (mine) text(c, L(['Your path', 'Din väg']), r.x + 4, by + 7, { color: PAL.gras4 });
    button(c, bx, by, bw, 22, mine ? L(['Chosen', 'Vald']) : cost ? String(cost) : L(['Choose', 'Välj']), () => choose(h, p, cost), { kind: mine ? 'on' : 'go', icon: cost ? 'coin' : null, disabled: mine || !open, onDisabled: open ? null : () => say1(L(['{0} needs level {1}.', '{0} behöver nivå {1}.'], h.name, PATH_LV), 'bad') });
    y += ch + 6;
  });
};
function choose(h, p, cost) {
  if (S.gold < cost) { say1(L(['Not enough gold.', 'Inte tillräckligt med guld.']), 'bad'); return; }
  const first = !h.path; S.gold -= cost; h.path = p.id; persist();
  play('levelup', 0.7); say1(L(['{0} chose the path: {1}.', '{0} valde vägen: {1}.'], h.name, L(p.n)));
  G.st8((first ? 'vag_vald_' : 'vag_bytt_') + p.id);
}

// ---------- rutan med hjältens berättelse: tre delar, sagan skrivs in när en del är klar ----------
M.story = (c) => {
  const h = heroById(G.mdata.id), T = h && STORY[h.cls]; if (!T) { G.close(); return; }
  const sp = storyPart(h), back = () => G.close(), tw = 212 - 22;
  const rowH = (i) => 13 + (i < sp ? wrap(L(T.text[i]).replace('{a}', h.name), tw).length * LINE : i === sp ? 26 : 10) + 6;
  const r = modal(c, 228, 18 + 62 + [0, 1, 2].reduce((a, i) => a + rowH(i), 0) + 4, L(T.name), back);
  let y = r.y;
  // manteln: hjälten med manteln (blek tills den är vunnen)
  well(c, r.x, y, 44, 56, { gold: sp >= 3 });
  shadow(c, r.x + 22, y + 51, 8, 1);
  drawHeroAt(c, { ...h, mantle: T.mantle }, r.x + 22, y + 51, { alpha: sp >= 3 ? 1 : 0.45 });
  const boss = T.boss;
  text(c, fit(L(['Foe: {0}', 'Fiende: {0}'], L(boss.n)), r.w - 52), r.x + 50, y + 2, { color: PAL.rod2 });
  para(c, sp >= 3 ? L(['The tale is told. {0} wears the mantle.', 'Sagan är berättad. {0} bär manteln.'], h.name) : L(['Win all three parts to earn a mantle for {0}.', 'Vinn alla tre delarna för att ge {0} en mantel.'], h.name), r.x + 50, y + 14, r.w - 52, { color: PAL.ink2 });
  y += 62;
  for (let i = 0; i < 3; i++) {
    const done = i < sp, now = i === sp, lv = STORY_LV[i];
    text(c, `${i + 1}`, r.x + 5, y + 1, { color: done ? PAL.gras4 : now ? PAL.tra3 : PAL.pap4, align: 'c' });
    text(c, fit(L(T.parts[i]), r.w - 70), r.x + 14, y + 1, { color: done ? PAL.ink : now ? PAL.tra3 : PAL.pap4 });
    text(c, done ? '✓' : L(['Lv {0}', 'Nv {0}'], lv), r.x + r.w, y + 1, { align: 'r', color: done ? PAL.gras4 : h.lvl >= lv ? PAL.ink : PAL.pap4 });
    if (done) para(c, L(T.text[i]).replace('{a}', h.name), r.x + 14, y + 13, tw, { color: PAL.ink2 });
    else if (now) {
      const ok = h.lvl >= lv, bw = 120;
      button(c, r.x + 14, y + 13, bw, 22, ok ? L(['To the quest', 'Till uppdraget']) : L(['From level {0}', 'Från nivå {0}'], lv), () => { const q = storyQuest(h); if (!q) return; G.queue.splice(0, G.queue.length, ...G.queue.filter(([m]) => m !== 'hero')); G.close(); openQuest(q); G.st8('berattelse_oppnad'); }, { kind: 'go', disabled: !ok, onDisabled: () => say1(L(['{0} needs level {1}.', '{0} behöver nivå {1}.'], h.name, lv), 'bad') });
    }
    y += rowH(i);
  }
};

// ---------- lappen på tavlan och resultatet ----------
// en lapp åt gången: den högsta hjälten som har en del redo och inte redan är ute
G.storyNotes = () => {
  if ((S.stats.quests | 0) < 3) return [];
  const busy = (id) => S.parties.some((p) => p.q.story?.h === id) || S.battle?.q?.story?.h === id;
  const h = S.heroes.filter((x) => storyReady(x) && !busy(x.id)).sort((a, b) => b.lvl - a.lvl)[0];
  return h ? [storyQuest(h)] : [];
};
G.storyTitle = (e) => L(STORY[e.story.cls].parts[e.story.p]);
G.storyText = (e) => L(STORY[e.story.cls].text[e.story.p]).replace('{a}', e.story.name);
G.storyMantle = (c, e, x, y, w) => { text(c, fit(L(['{0} earned a mantle!', '{0} fick en mantel!'], e.story.name), w), x, y + 1, { color: PAL.glod2 }); return 14; };
setStoryHook((q, hs) => { const s = storyWin(q, hs); if (s) G.st8('berattelse_' + (s.p + 1)); return s; });
void textW;
