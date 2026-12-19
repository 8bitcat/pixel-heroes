// Rullarna som man ser dem utanför träningen: rullen i kistan och i resultatet, rullhandlaren på marknaden,
// hjältens fyra färdigheter i striden och rullalbumet. Reglerna ligger i rullar.js, rullens bild i traningsvy.js.
// De andra filerna ritar genom G (G.lootScroll, G.resultScroll …), så att ingen av dem behöver importera den här.
import { V, PAL, panel, rect, text, textW, well } from './gfx.js';
import { wrap, para, LINE } from './font.js';
import { hit, button, modal, scroll, endScroll } from './ui.js';
import * as A from './art.js';
import { G, say1 } from './app.js';
import { S, today, heroById } from './state.js';
import { M } from './modals.js';
import { L } from './i18n.js';
import { SKILLS, REGIONS } from './data.js';
import { fit, fmtN, clsName } from './screens.js';
import { drawFx } from './stridfx.js';
import { play } from './sound.js';
import { RARITY, skillRank, roman } from './traning.js';
import { scrollSpr, drawScroll, rarTag, skillIcon } from './traningsvy.js';
import { RARS, classOf, scrollMarket, buyScroll, slot2Open, lanternIn, SLOT2_REGION, allScrolls, rarIx, LOAD_MAX, knownSkills, classSkills, loadout, autoLoad, setLoad, setAutoLoad, skillRar } from './rullar.js';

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

// ---------- fyra färdigheter med i striden (s110) ----------
// raden på hjältens kort: hur många hjälten kan, och «Välj» när den kan fler än fyra
G.loadRowH = (h) => (knownSkills(h).length > LOAD_MAX ? 30 : knownSkills(h).length < classSkills(h.cls).length ? 12 : 0);
G.loadRow = (c, h, x, y, w) => {
  const known = knownSkills(h), alla = classSkills(h.cls).length;
  delete G.rects.loadbtn;
  if (known.length > LOAD_MAX) {
    const lab = L(['Choose', 'Välj']), bw = Math.max(48, textW(lab) + 14), fn = () => G.swap('loadout', { id: h.id });
    panel(c, x, y, w, 27, 'dark');
    text(c, fit(L(['In battle: {0} of {1} skills', 'Med i striden: {0} av {1} färdigheter'], LOAD_MAX, known.length), w - bw - 12), x + 5, y + 4, { color: PAL.pap0 });
    text(c, fit(autoLoad(h) ? L(['Auto: the highest ranks', 'Auto: de med högst rang']) : L(['Your own choice', 'Ditt eget val']), w - bw - 12), x + 5, y + 15, { color: PAL.kri0, raw: true });
    hit(x, y, w, 27, fn); button(c, x + w - bw - 2, y + 1, bw, 25, lab, fn, { kind: 'teal' });
    G.rects.loadbtn = { x: x + w - bw - 2, y: y + 1, w: bw, h: 25 };
    return 30;
  }
  if (known.length < alla) { text(c, fit(L(['{0} of {1} skills learned. Scrolls unlock the rest.', '{0} av {1} färdigheter inlärda. Rullar låser upp resten.'], known.length, alla), w), x, y, { color: PAL.sten2 }); return 12; }
  return 0;
};
// valet: fyra platser överst, under dem allt hjälten kan. Ett tryck tar med eller plockar bort. Auto tar de fyra med högst rang.
M.loadout = (c) => {
  const d = G.mdata, h = heroById(d.id);
  if (!h) { G.close(); return; }
  const known = knownSkills(h), cur = loadout(h), auto = autoLoad(h), RH = 31, total = known.length * RH;
  const r = modal(c, 228, Math.min(18 + 46 + total + 60, V.H - V.top - V.bot - 46), fit(L(['In battle: {0}', 'Med i striden: {0}'], h.name), 170), () => G.close());
  // de fyra platserna
  text(c, L(['{0} of {1} places', '{0} av {1} platser'], cur.length, LOAD_MAX), r.x, r.y + 8, { color: PAL.pap0 });
  for (let i = 0; i < LOAD_MAX; i++) { const sx = r.x + r.w - LOAD_MAX * 25 + i * 25 + 1; well(c, sx, r.y, 22, 22, cur[i] ? { gold: true } : { dim: true }); if (cur[i]) c.drawImage(skillIcon(cur[i]), sx + 3, r.y + 3); }
  text(c, fit(auto ? L(['Auto: the highest ranks', 'Auto: de med högst rang']) : L(['Your own choice', 'Ditt eget val']), r.w), r.x, r.y + 27, { color: PAL.kri0, raw: true });
  const ly = r.y + 40, lh = r.h - 40 - 58;
  for (const k of Object.keys(G.rects)) if (k.startsWith('load_')) delete G.rects[k];
  const off = scroll(c, 'loadout', r.x - 2, ly, r.w + 4, lh, total);
  let y = ly - off;
  known.forEach((id, i) => {
    const sk = SKILLS[id], on = cur.includes(id), rk = skillRank(h, id), rar = skillRar(id), x = r.x, w = r.w;
    if (y + RH > ly - 4 && y < ly + lh + 4) {
      panel(c, x, y, w, RH - 3, on ? 'gold' : 'note');
      rect(c, x + 2, y + 2, 2, RH - 7, Q(rar).col);
      well(c, x + 6, y + 3, 22, 22, on ? { gold: true } : {}); c.drawImage(skillIcon(id), x + 9, y + 6);
      text(c, fit(L(sk.n) + (rk ? ' ' + roman(rk) : ''), w - 88), x + 32, y + 4, { color: PAL.ink });
      const tw = rarTag(c, x + 32, y + 15, rar);
      text(c, `${sk.mp} ${L(['MP', 'MP'])}`, x + 36 + tw, y + 16, { color: on ? '#3a2620' : PAL.kri0, raw: true });
      // bocken till höger: med eller inte
      rect(c, x + w - 24, y + 5, 18, 18, '#10122a'); rect(c, x + w - 23, y + 6, 16, 16, on ? PAL.gras3 : PAL.nat4); if (on) A.icon(c, 'check', x + w - 23, y + 6);
      hit(x, y, w, RH - 3, () => {
        const l = on ? cur.filter((k) => k !== id) : [...cur, id];
        if (!on && cur.length >= LOAD_MAX) { play('fel'); say1(L(['Four skills at most. Take one out first.', 'Högst fyra färdigheter. Plocka bort en först.']), 'bad'); return; }
        if (!l.length) { play('fel'); say1(L(['At least one skill has to come along.', 'Minst en färdighet måste följa med.']), 'bad'); return; }
        setLoad(h, l); play('equip');
      });
      G.rects['load_' + i] = { x, y: Math.max(y, ly), w, h: Math.min(y + RH - 3, ly + lh) - Math.max(y, ly) };
    }
    y += RH;
  });
  endScroll(c);
  const by = r.y + r.h - 54, bw = r.w - 8;
  button(c, r.x + 4, by, bw, 25, fit(L(['Auto: take the highest ranks', 'Auto: ta de med högst rang']), bw - 10), () => { setAutoLoad(h); play('equip'); }, { kind: auto ? 'on' : 'wood' });
  G.rects.loadauto = { x: r.x + 4, y: by, w: bw, h: 25 };
  button(c, r.x + 4, by + 28, bw, 25, L(['Done', 'Klar']), () => G.close(), { kind: 'go' });
  G.rects.loaddone = { x: r.x + 4, y: by + 28, w: bw, h: 25 };
};
