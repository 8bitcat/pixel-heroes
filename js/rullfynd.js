// När spelaren får en rulle (rapporten p104, p108, p109). Kistan efter ett uppdrag, tornet, veckans boss och
// rullhandlaren ropar G.scrollFound(sc, hjälteId) med sc = { id, rar, dup, src }. Här avgörs vad som händer sedan:
//   p109  en legendarisk rulle: en ruta med rullen och knappen «Dela», som gör en bild och öppnar delningsbladet
//   p108  den första Very rare- eller Legendary-rullen: betygsfrågan, tidigast tredje gången appen öppnas. Vid en
//         legendarisk rulle ställs den först när rutan är stängd eller bilden delad (rapporten 19 dec, m217)
//   p104  den allra första rullen, och guldet räcker inte till hallens nivå 2: startpaketet visas
//   m205  den allra första rullen: guiden pekar en gång på HJÄLTAR, hjälten och Träna (G.scrollTip)
// Efter ett uppdrag ropar main.js först när resultatet är stängt (m204), så att resultatet alltid syns först.
// G.scrollFound svarar true när den har visat en ruta, så att den som ropar inte lägger ett erbjudande ovanpå.
import { V, PAL, rect, text, textW } from './gfx.js';
import { para, wrap, LINE } from './font.js';
import { button, modal } from './ui.js';
import * as A from './art.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import { M, pointAt } from './modals.js';
import { S, now, persist, owns, heroById, heroState } from './state.js';
import { SKILLS, UPGRADES } from './data.js';
import { fit, clsName, heroBust } from './screens.js';
import { play } from './sound.js';
import { happyMoment } from './rate.js';
import { classOf } from './rullar.js';
import { RARITY, CLASS_PLACE, PLACES, placeUp, placeLevel, placeNeed, skillRank, placeOf } from './traning.js';
import { rarTag } from './traningsvy.js';

const GAME = 'Pixel Heroes: Guild Battles';
const cl01 = (v) => Math.max(0, Math.min(1, v));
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
  const rate = big && !S.seen.rullBetyg && S.sessions >= 3;
  if (rate) { S.seen.rullBetyg = 1; persist(); }
  if (total === 1 && !sc.dup && !S.seen.rullTip) { S.seen.rullTip = 1; S.seen.rullTipId = sc.id; persist(); }   // m205
  let shown = false;
  if (sc.rar === 'legendary') { G.show('legend', { sc, hid: (heroFor(sc, hid) || {}).id, rate }); G.st8('legendarisk_visad'); shown = true; }
  else if (rate) happyMoment('rulle', S.sessions);
  if (!shown && total === 1 && sc.src !== 'shop' && !S.seen.rullPaket && !owns('startgille') && !owns('guldnyckel') && lacksHall(sc)) {
    S.seen.rullPaket = 1; if (!S.offer) S.offer = now(); persist();
    G.show('offer', { why: 'rulle' }); G.st8('startgille_visad'); G.st8('startgille_visad_rulle'); G.st8('erbjudande_visat');
    shown = true;
  }
  return shown;
};

// ---------- den stora rullen (a201, a211, a210): ritad bildpunkt för bildpunkt i sin egen storlek ----------
// Två rullstavar av pergament med ändknoppar i sällsynthetens färg, och arket mellan dem. open 0 = ihoprullad,
// 1 = helt upprullad (30 bildpunkter ark). Ljuset kommer uppifrån vänster; konturen är en mörkare ton, aldrig svart.
const PA = ['#fff4dc', '#f2e0b8', '#e0c890', '#c8a468', '#9c7a48', '#6e4e30'];
export const BIG_W = 52, BIG_H = 42;
function rod(c, x, y, Q) {
  rect(c, x + 3, y, 40, 6, PA[5]);                                     // kontur
  rect(c, x + 4, y + 1, 38, 1, PA[0]); rect(c, x + 4, y + 2, 38, 1, PA[1]); rect(c, x + 4, y + 3, 38, 1, PA[2]); rect(c, x + 4, y + 4, 38, 1, PA[3]);
  rect(c, x + 6, y + 2, 10, 1, PA[0]);                                 // blänk
  for (const ex of [x, x + 43]) {                                      // ändknopparna
    rect(c, ex, y - 1, 3, 8, Q.dark); rect(c, ex + (ex === x ? 0 : 0), y, 3, 1, Q.lite); rect(c, ex, y + 1, 3, 4, Q.col); rect(c, ex, y + 5, 3, 1, Q.dark);
    rect(c, ex === x ? ex - 1 : ex + 3, y + 1, 1, 4, Q.dark); rect(c, ex === x ? ex - 1 : ex + 3, y + 2, 1, 1, Q.col);
  }
}
export function bigScroll(c, cx, cy, rar, open) {
  const Q = RARITY[rar] || RARITY.common, o = cl01(open), ph = Math.round(30 * (1 - (1 - o) * (1 - o)));
  const x = Math.round(cx - 23), top = Math.round(cy - ph / 2) - 6;
  if (ph > 0) {   // arket
    const ax = x + 5, ay = top + 6, aw = 36;
    rect(c, ax - 1, ay, aw + 2, ph, PA[5]);
    rect(c, ax, ay, aw, ph, PA[1]); rect(c, ax, ay, 2, ph, PA[0]); rect(c, ax + aw - 2, ay, 2, ph, PA[3]); rect(c, ax, ay + ph - 1, aw, 1, PA[2]);
    rect(c, ax, ay, aw, 1, PA[4]);                                     // skuggan under den övre staven
    // tecknen i sällsynthetens mörka ton, och sigillet när arket är nästan uppe
    const ink = rar === 'common' ? '#6c5a48' : Q.dark;
    for (let i = 0; i < 6 && 4 + i * 4 < ph - 3; i++) rect(c, ax + 5, ay + 4 + i * 4, [22, 16, 20, 12, 18, 9][i], 1, ink);
    if (ph >= 22) {
      const sx = ax + aw - 9, sy = ay + ph - 11;
      rect(c, sx + 1, sy, 5, 7, Q.dark); rect(c, sx, sy + 1, 7, 5, Q.dark); rect(c, sx + 1, sy + 1, 5, 5, Q.col); rect(c, sx + 2, sy + 1, 2, 1, Q.lite); rect(c, sx + 1, sy + 2, 1, 2, Q.lite);
      rect(c, sx + 1, sy + 7, 2, 3, Q.dark); rect(c, sx + 4, sy + 7, 2, 3, Q.dark);   // sigillets band
      if (rar === 'legendary') { rect(c, sx + 3, sy + 3, 1, 1, '#fff8ec'); }
    }
  }
  rod(c, x, top, Q);
  rod(c, x, top + 6 + ph, Q);
}
// strålar av bildpunkter ut från en punkt (ingen mjuk glöd): n strålar som vrider sig sakta, två toner
export function rays(c, cx, cy, t, col0, col1, n = 12, r0 = 12, r1 = 58) {
  for (let i = 0; i < n; i++) {
    const a = i * Math.PI * 2 / n + t * 0.35, len = r1 - (i % 2) * Math.round(r1 * 0.3), ca = Math.cos(a), sa = Math.sin(a);
    for (let s = r0; s < len; s++) { if (s > len - 8 && s % 2) continue; rect(c, Math.round(cx + ca * s), Math.round(cy + sa * s), 1, 1, (s >> 2) % 2 ? col1 : col0); }
    const ex = Math.round(cx + ca * (len + 2)), ey = Math.round(cy + sa * (len + 2));
    if ((Math.floor(t * 6) + i) % 3 === 0) { rect(c, ex, ey - 1, 1, 3, col0); rect(c, ex - 1, ey, 3, 1, col0); }
  }
}
// guldregn: små mynt och gnistor som faller genom rutan x0..x0+w, y0..y0+h
export function goldRain(c, x0, y0, w, h, t, n = 26) {
  for (let i = 0; i < n; i++) {
    const sp = 34 + (i * 13) % 26, x = Math.round(x0 + ((i * 47 + 11) % Math.max(1, w - 2))), y = Math.round(y0 + ((t * sp + i * 29) % h));
    const k = i % 4;
    if (k === 0) { rect(c, x, y, 2, 2, PAL.gul1); rect(c, x, y, 1, 1, PAL.gul0); rect(c, x + 1, y + 1, 1, 1, PAL.gul2); }
    else if (k === 1) rect(c, x, y, 1, 2, PAL.gul0);
    else if (k === 2) rect(c, x, y, 1, 1, '#fff8ec');
    else rect(c, x, y, 1, 2, PAL.gul1);
  }
}
// ett blänk som sveper över en text (k 0→1): texten ritas igen i gräddvitt inom en smal kolumn
export function shine(c, s, cx, y, scale, k) {
  if (k <= 0 || k >= 1) return;
  const tw = textW(s, scale), x0 = Math.round(cx - tw / 2), sx = Math.round(x0 - 8 + (tw + 16) * k);
  c.save(); c.beginPath(); c.rect(sx, y - 2, 4 * scale, 10 * scale); c.clip();
  text(c, s, cx, y, { align: 'c', scale, color: '#fff8ec', raw: true });
  c.restore();
}

// ---------- bilden som delas (p109, a210): 160×200 bildpunkter, förstorad sex gånger utan utjämning ----------
// Allt ritas i samma storlek: rubriken i typsnittets egen storlek, hjälten och rullen i sina egna, och strålarna och
// gnistorna i bildpunkter i två guldtoner i stället för en mjuk glöd.
const IW = 160, IH = 200, UP = 6;
export function shareCanvas(sc, h) {
  const sm = Object.assign(document.createElement('canvas'), { width: IW, height: IH }), c = sm.getContext('2d');
  c.imageSmoothingEnabled = false;
  // natthimmel i tre band, stjärnor och en guldram
  rect(c, 0, 0, IW, IH, '#141830'); rect(c, 0, 52, IW, 76, '#1c2240'); rect(c, 0, 128, IW, IH - 128, '#262c52');
  for (let i = 0; i < 70; i++) { const x = (i * 53 + 17) % (IW - 12) + 6, y = (i * 97 + 31) % (IH - 12) + 6; rect(c, x, y, 1, 1, i % 5 === 0 ? '#fff0a0' : i % 2 ? '#5a6498' : '#8c96c8'); }
  rect(c, 2, 2, IW - 4, 2, '#f6d050'); rect(c, 2, IH - 4, IW - 4, 2, '#a87020'); rect(c, 2, 2, 2, IH - 4, '#f6d050'); rect(c, IW - 4, 2, 2, IH - 4, '#a87020');
  rect(c, 5, 5, IW - 10, 1, '#4a3a24'); rect(c, 5, IH - 6, IW - 10, 1, '#4a3a24'); rect(c, 5, 5, 1, IH - 10, '#4a3a24'); rect(c, IW - 6, 5, 1, IH - 10, '#4a3a24');
  // spelets namn på en guldplatta
  const t1 = 'Pixel Heroes', t1w = textW(t1) + 16;
  rect(c, Math.round(IW / 2 - t1w / 2) - 1, 11, t1w + 2, 15, '#6e4418'); rect(c, Math.round(IW / 2 - t1w / 2), 12, t1w, 13, '#d8a030'); rect(c, Math.round(IW / 2 - t1w / 2), 12, t1w, 1, '#fff0a0'); rect(c, Math.round(IW / 2 - t1w / 2), 24, t1w, 1, '#a87020');
  text(c, t1, IW / 2, 15, { align: 'c', color: '#3a2622', raw: true });
  text(c, 'Guild Battles', IW / 2, 30, { align: 'c', color: '#fff8ec', shadow: '#2a1c1e', raw: true });
  // rullen upprullad mitt i strålarna, hjälten nedanför till vänster
  const sx = IW / 2, sy = 80;
  rays(c, sx, sy, 0.4, '#fff0a0', '#f6d050', 16, 26, 42);
  for (const [dx, dy] of [[-38, -20], [36, -24], [-30, 22], [40, 18], [0, -40]]) { const x = sx + dx, y = sy + dy; rect(c, x, y - 1, 1, 3, '#fff8ec'); rect(c, x - 1, y, 3, 1, '#fff8ec'); }
  bigScroll(c, sx, sy, sc.rar, 1);
  const rw = textW(L(RARITY[sc.rar].n)) + 6; rarTag(c, Math.round(sx - rw / 2), sy + 25, sc.rar);
  // färdighetens namn och vem som hittade den
  const nm = L(SKILLS[sc.id].n);
  text(c, fit(nm, IW - 16), IW / 2, 116, { align: 'c', color: '#fff0a0', outline: '#2a1c1e', raw: true });
  text(c, fit(L(['A Legendary scroll!', 'En legendarisk rulle!']), IW - 16), IW / 2, 130, { align: 'c', color: '#fff8ec', raw: true });
  if (h) {
    const im = A.hero(h, 0, false), hx = 30;
    rect(c, hx + 4, 191, 20, 2, '#141830'); rect(c, hx + 7, 193, 14, 1, '#141830');
    c.drawImage(im, hx, 192 - im.height);
    text(c, fit(h.name, IW - 72), hx + 34, 160, { color: '#fff8ec', raw: true });
    text(c, fit(clsName(h.cls), IW - 72), hx + 34, 172, { color: '#8c96c8', raw: true });
  }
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

// vad som krävs för att träna rullen (rapporten m218): platsen och nivån, och vilken nivå platsen har nu
export function trainNeedText(h, id) {
  const cls = classOf(id);
  if (!h || h.cls !== cls) return L(['For the class {0}', 'För klassen {0}'], clsName(cls));
  const pl = CLASS_PLACE[cls] || 'yard', need = placeNeed(id), lv = placeLevel(pl), nm = L(PLACES[pl].name);
  if (lv >= need) return L(['{0} can train it now ({1})', '{0} kan träna den nu i {1}'], h.name, nm);
  return lv ? L(['{0}: level {1} needed (you have level {2})', 'Tränas i {0} nivå {1} (du har nivå {2})'], nm, need, lv) : L(['{0}: level {1} needed (not built yet)', 'Tränas i {0} nivå {1} (inte byggd än)'], nm, need);
}

// ---------- rutan när en legendarisk rulle har hittats (a211: den lever) ----------
// Rullen rullar upp sig i strålar, guldregn faller en stund, namnet blänker, och knapparna glider upp sist.
const rateNow = (d) => { if (d.rate && !d.rated) { d.rated = 1; happyMoment('rulle', S.sessions); } };   // m217
M.legend = (c) => {
  const d = G.mdata, sc = d.sc, sk = SKILLS[sc.id], h = heroById(d.hid) || null, Q = RARITY.legendary;
  if (!d.ljud) { d.ljud = 1; setTimeout(() => play('rar_legendary', 0.8), 120); }   // det största ögonblicket (reserv: unlock)
  const age = G.t - (d.t0 ?? (d.t0 = G.t));
  const close = () => { rateNow(d); G.close(); };
  const mw = Math.min(214, V.cw - 8) - 16, dl = wrap(L(sk.d), mw).length, need = h ? trainNeedText(h, sc.id) : '', nl = h ? Math.max(1, wrap(need, mw - 31).length) : 0;
  const r = modal(c, 214, 162 + dl * LINE + (h ? 19 + nl * LINE : 0), L(['A Legendary scroll!', 'En legendarisk rulle!']), age > 1.6 ? close : null);
  let y = r.y + 2;
  const cx = Math.round(r.x + r.w / 2), scy = y + 32;
  // scenen bakom rullen: natt, strålar och regn
  c.save(); c.beginPath(); c.rect(r.x - 4, y, r.w + 8, 64); c.clip();
  rect(c, r.x - 4, y, r.w + 8, 64, '#1c2240'); rect(c, r.x - 4, y, r.w + 8, 1, '#141830'); rect(c, r.x - 4, y + 63, r.w + 8, 1, '#3c4a7a');
  const op = cl01((age - 0.2) / 0.8);
  if (op > 0) rays(c, cx, scy, G.t, Q.lite, Q.col, 14, 10, Math.round(18 + 34 * op));
  bigScroll(c, cx, scy, 'legendary', op);
  if (age > 0.35 && age < 2.0) goldRain(c, r.x - 4, y - 6, r.w + 8, 72, age, Math.round(30 * Math.min(1, (2.0 - age) * 2)));
  c.restore();
  if (!d.ljud && age > 0.2) { d.ljud = 1; play('levelup', 0.6, 0.8); }
  y += 68;
  if (op >= 1) { const tw = textW(L(Q.n)) + 6; rarTag(c, Math.round(cx - tw / 2), y, 'legendary'); }
  y += 15;
  const nm = L(sk.n), big = textW(nm, 2) <= r.w, ns = big ? nm : fit(nm, r.w), sc2 = big ? 2 : 1;
  if (age > 0.95) {
    text(c, ns, cx, y, { align: 'c', scale: sc2, color: PAL.gul0, shadow: PAL.kontur });
    shine(c, ns, cx, y, sc2, (age - 1.05) / 0.6);
  }
  y += big ? 20 : 13;
  if (age > 1.05) y += para(c, L(sk.d), r.x, y, r.w, { color: PAL.ink, align: 'c' }) * LINE + 4;
  else y += dl * LINE + 4;
  if (h && age > 1.15) {
    heroBust(c, h, r.x, y, 26, 26);
    text(c, fit(h.name, r.w - 32), r.x + 31, y + 1, { color: PAL.ink });
    para(c, need, r.x + 31, y + 12, r.w - 31, { color: PAL.ink2 });
  }
  // knapparna glider upp sist och går att trycka på först när de står still
  const ka = cl01((age - 1.6) / 0.25); if (ka <= 0) return;
  const by = r.y + r.h - 28 + Math.round((1 - (1 - (1 - ka) * (1 - ka))) * 14), bw = Math.floor((r.w - 6) / 2), live = ka >= 1;
  c.save(); c.globalAlpha = ka < 0.34 ? 0.33 : ka < 0.67 ? 0.66 : 1;
  button(c, r.x, by, bw, 26, L(['Share', 'Dela']), live ? async () => {
    if (d.busy) return; d.busy = 1; play('blip'); G.st8('dela_legendarisk');
    const res = await shareScroll(sc, h); d.busy = 0;
    if (res === 'delad') { G.st8('dela_legendarisk_klar'); rateNow(d); }
    else if (res === 'sparad') { say1(L(['The picture is saved.', 'Bilden är sparad.'])); rateNow(d); }
    else if (res === 'fel') say1(L(['Sharing did not work here.', 'Det gick inte att dela här.']), 'bad');
  } : null, { kind: 'teal', icon: 'gift' });
  button(c, r.x + bw + 6, by, r.w - bw - 6, 26, L(['Wonderful!', 'Härligt!']), live ? close : null, { kind: 'go' });
  c.restore();
  if (live) { G.rects.legend_dela = { x: r.x, y: by, w: bw, h: 26 }; G.rects.legend_ok = { x: r.x + bw + 6, y: by, w: r.w - bw - 6, h: 26 }; }
};

// ---------- guiden efter den första rullen (m205): HJÄLTAR → hjälten → Träna, en gång ----------
// S.seen.rullTip: 1 = väntar på HJÄLTAR/hjälten, 2 = hjältens ruta är öppen, 3 = valet öppnas med rullen förvald,
// 9 = klar. Svarar true när guiden pekar, så att den vanliga guiden inte ritar samtidigt.
G.scrollTip = (c) => {
  const st = S.seen.rullTip | 0;
  if (st < 1 || st > 2 || (S.seen.guide | 0) < 99 || G.screen === 'battle') return false;
  const id = S.seen.rullTipId, h = id && SKILLS[id] && S.heroes.find((x) => x.cls === classOf(id));
  const done = () => { S.seen.rullTip = 9; persist(); };
  if (!h || skillRank(h, id) > 0) { done(); return false; }   // färdigheten är redan tränad
  if (heroState(h) !== 'home') return false;                  // guiden väntar tills hjälten är hemma och kan träna
  const nm = L(SKILLS[id].n);
  if (G.modal === 'hero' && G.mdata?.id === h.id) {
    if (st !== 2) { S.seen.rullTip = 2; persist(); }
    if (!G.rects.train_btn) { done(); return false; }   // hjälten tränar redan, eller träningen är inte öppen
    pointAt(c, G.rects.train_btn, placeLevel(placeOf(h)) ? L(['Tap Train: {0} is picked for you.', 'Tryck på Träna: {0} är förvald.'], nm) : L(['Tap Build: {0} is picked for you.', 'Tryck på Bygg: {0} är förvald.'], nm), done);
    return true;
  }
  if (G.modal === 'train') { S.seen.rullTip = 3; persist(); return false; }
  if (G.modal) return false;
  if (st === 2) { done(); return false; }   // hjältens ruta stängdes utan Träna
  if (G.screen === 'heroes' && G.rects['hero_' + h.id]) { pointAt(c, G.rects['hero_' + h.id], L(['Tap {0}: the scroll teaches {1}.', 'Tryck på {0}: rullen lär {1}.'], h.name, nm), done); return true; }
  if (G.screen !== 'heroes' && G.rects.tab_heroes) { pointAt(c, G.rects.tab_heroes, L(['A new scroll: {0}! Tap HEROES.', 'En ny rulle: {0}! Tryck på HJÄLTAR.'], nm), done); return true; }
  return false;
};
