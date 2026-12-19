// När spelaren får en rulle (rapporten p104, p108, p109). Kistan efter ett uppdrag, tornet, veckans boss och
// rullhandlaren ropar G.scrollFound(sc, hjälteId) med sc = { id, rar, dup, src }. Här avgörs vad som händer sedan:
//   p109  en legendarisk rulle: en ruta med rullen och knappen «Dela», som gör en bild och öppnar delningsbladet
//   p108  den första Very rare- eller Legendary-rullen: betygsfrågan, tidigast tredje gången appen öppnas
//   p104  den allra första rullen, och guldet räcker inte till hallens nivå 2: startpaketet visas
// G.scrollFound svarar true när den har visat en ruta, så att den som ropar inte lägger ett erbjudande ovanpå.
import { V, PAL, rect, text, textW, well } from './gfx.js';
import { para, wrap, LINE } from './font.js';
import { button, modal } from './ui.js';
import * as A from './art.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import { M } from './modals.js';
import { S, now, persist, owns, heroById } from './state.js';
import { SKILLS, UPGRADES } from './data.js';
import { fit, clsName, heroBust } from './screens.js';
import { play } from './sound.js';
import { happyMoment } from './rate.js';
import { classOf } from './rullar.js';
import { RARITY, CLASS_PLACE, placeUp } from './traning.js';
import { scrollSpr, drawScroll, rarTag } from './traningsvy.js';

const GAME = 'Pixel Heroes: Guild Battles';
// hjälten som rullen passar: en i rätt klass, annars den som var med, annars den första
const heroFor = (sc, hid) => S.heroes.find((h) => h.cls === classOf(sc.id)) || heroById(hid) || S.heroes[0] || null;
// räcker guldet till nivå 2 i hallen där rullen tränas?
function lacksHall(sc) {
  const k = placeUp(CLASS_PLACE[classOf(sc.id)] || 'yard'); if (!k || !UPGRADES[k]) return false;
  const lv = S.up[k] | 0; if (lv >= 2) return false;
  return S.gold < UPGRADES[k].cost.slice(lv, 2).reduce((a, b) => a + b, 0);
}

G.scrollFound = (sc, hid) => {
  if (!sc || !SKILLS[sc.id]) return false;
  const total = Object.values(S.scrolls || {}).reduce((a, b) => a + (b | 0), 0), big = sc.rar === 'vrare' || sc.rar === 'legendary';
  let shown = false;
  if (sc.rar === 'legendary') { G.show('legend', { sc, hid: (heroFor(sc, hid) || {}).id }); G.st8('legendarisk_visad'); shown = true; }
  if (big && !S.seen.rullBetyg && S.sessions >= 3) { S.seen.rullBetyg = 1; persist(); happyMoment('rulle', S.sessions); }
  if (!shown && total === 1 && sc.src !== 'shop' && !S.seen.rullPaket && !owns('startgille') && !owns('guldnyckel') && lacksHall(sc)) {
    S.seen.rullPaket = 1; if (!S.offer) S.offer = now(); persist();
    G.show('offer', { why: 'rulle' }); G.st8('startgille_visad'); G.st8('startgille_visad_rulle'); G.st8('erbjudande_visat');
    shown = true;
  }
  return shown;
};

// ---------- bilden som delas (p109): 120×150 bildpunkter, förstorad åtta gånger utan utjämning. Hjälten och rullen
// ritas i sin egen storlek, så att alla bildpunkter i bilden är lika stora. ----------
const IW = 120, IH = 150, UP = 8;
function glow(c, cx, cy, t) {
  // ringar av små romber i guld runt rullen
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t, r = 17 + (i % 2) * 4, x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r * 0.9); rect(c, x, y - 1, 1, 3, i % 2 ? '#f6d050' : '#fff0a0'); rect(c, x - 1, y, 3, 1, i % 2 ? '#f6d050' : '#fff0a0'); }
  for (let r = 18; r > 0; r -= 4) { c.globalAlpha = 0.1; c.beginPath(); c.ellipse(cx, cy, r, r, 0, 0, Math.PI * 2); c.fillStyle = '#f6d050'; c.fill(); } c.globalAlpha = 1;
}
export function shareCanvas(sc, h) {
  const sm = Object.assign(document.createElement('canvas'), { width: IW, height: IH }), c = sm.getContext('2d');
  c.imageSmoothingEnabled = false;
  // natthimmel i tre band, stjärnor och en guldram
  rect(c, 0, 0, IW, IH, '#141830'); rect(c, 0, 40, IW, 56, '#1c2240'); rect(c, 0, 96, IW, IH - 96, '#262c52');
  for (let i = 0; i < 46; i++) { const x = (i * 53 + 17) % (IW - 12) + 6, y = (i * 97 + 31) % (IH - 12) + 6; rect(c, x, y, 1, 1, i % 5 === 0 ? '#fff0a0' : i % 2 ? '#5a6498' : '#8c96c8'); }
  rect(c, 2, 2, IW - 4, 2, '#f6d050'); rect(c, 2, IH - 4, IW - 4, 2, '#a87020'); rect(c, 2, 2, 2, IH - 4, '#f6d050'); rect(c, IW - 4, 2, 2, IH - 4, '#a87020');
  rect(c, 5, 5, IW - 10, 1, '#4a3a24'); rect(c, 5, IH - 6, IW - 10, 1, '#4a3a24'); rect(c, 5, 5, 1, IH - 10, '#4a3a24'); rect(c, IW - 6, 5, 1, IH - 10, '#4a3a24');
  // spelets namn
  text(c, 'Pixel Heroes', IW / 2, 10, { align: 'c', scale: 2, color: '#f6d050', shadow: '#2a1c1e', raw: true });
  text(c, 'Guild Battles', IW / 2, 28, { align: 'c', color: '#fff8ec', raw: true });
  // hjälten till vänster, rullen till höger
  const sx = h ? 70 : IW / 2 - 12, sy = 50;
  glow(c, sx + 12, sy + 12, 0.3);
  if (h) { const im = A.hero(h, 0, false); rect(c, 20, 91, 24, 2, 'rgba(8,8,24,0.5)'); rect(c, 23, 93, 18, 1, 'rgba(8,8,24,0.5)'); c.drawImage(im, 16, 44); }
  c.drawImage(scrollSpr(sc.rar), sx, sy);
  const tw = textW(L(RARITY[sc.rar].n)) + 6; rarTag(c, Math.round(Math.min(IW - 8 - tw, sx + 12 - tw / 2)), sy + 32, sc.rar);
  // färdighetens namn och vem som hittade den
  const nm = L(SKILLS[sc.id].n), big = textW(nm, 2) <= IW - 16;
  text(c, big ? nm : fit(nm, IW - 16), IW / 2, big ? 104 : 108, { align: 'c', scale: big ? 2 : 1, color: '#fff0a0', shadow: '#2a1c1e', raw: true });
  text(c, fit(L(['A Legendary scroll!', 'En legendarisk rulle!']), IW - 16), IW / 2, 124, { align: 'c', color: '#fff8ec', raw: true });
  if (h) text(c, fit(`${h.name} · ${clsName(h.cls)}`, IW - 16), IW / 2, 135, { align: 'c', color: '#8c96c8', raw: true });
  const out = Object.assign(document.createElement('canvas'), { width: IW * UP, height: IH * UP }), o = out.getContext('2d');
  o.imageSmoothingEnabled = false; o.drawImage(sm, 0, 0, IW * UP, IH * UP);
  return out;
}
// → 'delad' | 'avbruten' | 'sparad' | 'fel'. Bilden lämnar aldrig telefonen på annat sätt än genom delningsbladet.
export async function shareScroll(sc, h) {
  try {
    const cv = shareCanvas(sc, h), txt = L(['I found a Legendary scroll in Pixel Heroes: {0}!', 'Jag hittade en legendarisk rulle i Pixel Heroes: {0}!'], L(SKILLS[sc.id].n));
    if (window.__delaTest) { window.__delaTest({ url: cv.toDataURL('image/png'), text: txt }); return 'delad'; }   // proven
    const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
    const file = blob && typeof File === 'function' ? new File([blob], 'pixel-heroes.png', { type: 'image/png' }) : null;
    if (file && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: GAME, text: txt }); return 'delad'; } catch (e) { if (e?.name === 'AbortError') return 'avbruten'; }
    }
    // utan fildelning: Capacitors delningsblad med bara texten, annars sparas bilden som en fil (webben)
    const Share = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.Share : null;
    if (Share?.share) { try { await Share.share({ title: GAME, text: txt }); return 'delad'; } catch { return 'avbruten'; } }
    if (blob) { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'pixel-heroes.png' }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return 'sparad'; }
    return 'fel';
  } catch { return 'fel'; }
}

// ---------- rutan när en legendarisk rulle har hittats ----------
M.legend = (c) => {
  const d = G.mdata, sc = d.sc, sk = SKILLS[sc.id], h = heroById(d.hid) || null, Q = RARITY.legendary;
  if (!d.ljud) { d.ljud = 1; setTimeout(() => play('rar_legendary', 0.8), 120); }   // det största ögonblicket (reserv: unlock)
  const mw = Math.min(214, V.cw - 8) - 16, dl = wrap(L(sk.d), mw).length;
  const r = modal(c, 214, 150 + dl * LINE + (h ? 30 : 0), L(['A Legendary scroll!', 'En legendarisk rulle!']), () => G.close());
  let y = r.y + 2;
  const cx = Math.round(r.x + r.w / 2);
  // rullen i ett guldfack med gnistor runt
  for (let i = 0; i < 8; i++) { const a = G.t * 0.9 + i * Math.PI / 4, rr = 27 + Math.round(Math.sin(G.t * 2 + i) * 2), x = Math.round(cx + Math.cos(a) * rr), yy = Math.round(y + 26 + Math.sin(a) * rr * 0.75); rect(c, x, yy - 1, 1, 3, i % 2 ? Q.col : Q.lite); rect(c, x - 1, yy, 3, 1, i % 2 ? Q.col : Q.lite); }
  well(c, cx - 18, y + 8, 36, 36, { gold: true }); drawScroll(c, cx - 12, y + 14, 'legendary');
  y += 56;
  const tw = textW(L(Q.n)) + 6; rarTag(c, Math.round(cx - tw / 2), y, 'legendary');
  y += 15;
  const nm = L(sk.n), big = textW(nm, 2) <= r.w;
  text(c, big ? nm : fit(nm, r.w), cx, y, { align: 'c', scale: big ? 2 : 1, color: PAL.gul0, shadow: PAL.kontur });
  y += big ? 20 : 13;
  y += para(c, L(sk.d), r.x, y, r.w, { color: PAL.ink, align: 'c' }) * LINE + 4;
  if (h) {
    heroBust(c, h, r.x, y, 26, 26);
    text(c, fit(h.name, r.w - 32), r.x + 31, y + 3, { color: PAL.ink });
    text(c, fit(h.cls === classOf(sc.id) ? L(['Can learn it in the guild', 'Kan lära sig den i gillet']) : L(['For the class {0}', 'För klassen {0}'], clsName(classOf(sc.id))), r.w - 32), r.x + 31, y + 14, { color: PAL.ink2 });
    y += 30;
  }
  const by = r.y + r.h - 28, bw = Math.floor((r.w - 6) / 2);
  button(c, r.x, by, bw, 26, L(['Share', 'Dela']), async () => {
    if (d.busy) return; d.busy = 1; play('blip'); G.st8('dela_legendarisk');
    const res = await shareScroll(sc, h); d.busy = 0;
    if (res === 'delad') G.st8('dela_legendarisk_klar');
    else if (res === 'sparad') say1(L(['The picture is saved.', 'Bilden är sparad.']));
    else if (res === 'fel') say1(L(['Sharing did not work here.', 'Det gick inte att dela här.']), 'bad');
  }, { kind: 'teal', icon: 'gift' });
  G.rects.legend_dela = { x: r.x, y: by, w: bw, h: 26 };
  button(c, r.x + bw + 6, by, r.w - bw - 6, 26, L(['Wonderful!', 'Härligt!']), () => G.close(), { kind: 'go' });
  G.rects.legend_ok = { x: r.x + bw + 6, y: by, w: r.w - bw - 6, h: 26 };
};
