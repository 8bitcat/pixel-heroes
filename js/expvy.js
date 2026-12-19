// Expeditionerna som man ser dem (rapporten s203): knappen «Utforska» i salen under Bygg och Träna, rutan där hjälten
// skickas ut, och rutan när hjälten kommer hem med packningen. Reglerna ligger i expedition.js.
// De tre platserna är målade i lager i Pixel Heroes-stilen: Viskskogen (1 h), Lysgrottan (4 h) och Gamla vakttornet (8 h).
import { V, PAL, rect, panel, meter, blit, text, textW, well, tag } from './gfx.js';
import { para, wrap, LINE } from './font.js';
import { hit, button, modal, scroll, endScroll } from './ui.js';
import * as A from './art.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import { M } from './modals.js';
import { Form, ramp, brus, strimma } from './form.js';
import { S, now, persist, heroById, heroState, homeHeroes } from './state.js';
import { fit, fmtN, fmtTime, HURRY_MIN, hurryLab } from './screens.js';
import { play } from './sound.js';
import { EXP, EXP_MAX, EXP_DAY, PLACE_NAME, exp, expOpen, expOut, expLeftToday, expSlots, expReward, expBlock, sendExp, collectExp } from './expedition.js';

const ARK = window.ARK;
const NAME = ['Expeditions', 'Expeditioner'];
const close = () => G.close();

// ======================================================================= DE MÅLADE PLATSERNA
const r5 = (c, o) => ramp(c, 5, { mid: 1, ...o }), r6 = (c, o) => ramp(c, 6, { mid: 2, ...o });
const LEAF = r6(0x5c8a44), LEAF2 = r6(0x3f6e40, { cool: 250 }), BARK = r5(0x7c5438), ROCK = r6(0x8a8a9c, { cool: 260 }), ROCK2 = r5(0x6a6478),
  STONE = r6(0xb0a492, { cool: 270 }), MOSS = r5(0x6a7040), GOLD = r5(0xcda448, { cool: 20, shift: 18 }), CRYS = r5(0x6cd8cc), LAMP = r5(0xffd860);
// himmel med rastrerade övergångar (land.js gör samma sak för striderna)
function sky(P, w, h, T) { const n = T.length; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = (y / h) * (n - 1), i = Math.floor(v), fr = v - i; P.px(x, y, fr > 0.72 || (fr > 0.42 && (x + y) % 2 === 0) ? T[Math.min(n - 1, i + 1)] : T[i]); } }
// kullar längre bort: blåare och ljusare ju längre bort (dimma)
function hills(P, w, h, base, amp, seed, col) { for (let x = 0; x < w; x++) { const top = Math.round(base - amp * (0.5 + 0.5 * Math.sin(x * 0.11 + seed) * Math.cos(x * 0.047 + seed * 2))); for (let y = top; y < h; y++) P.px(x, y, y === top ? col[0] : col[1]); } }
// marken: platta band med lite ljus per bildpunkt, ingen kontur
function ground(P, w, h, y0, T, seed) { for (let y = y0; y < h; y++) for (let x = 0; x < w; x++) { const d = (y - y0) / Math.max(1, h - y0), n = ARK.hash(x >> 1, y, seed); P.px(x, y, T[Math.min(T.length - 1, Math.floor(d * (T.length - 1) + (n < 0.12 ? 1 : 0)))]); } }
function path(P, w, h, y0, col, seed) { for (let y = y0; y < h; y++) { const k = (y - y0) / Math.max(1, h - y0), cx = w * 0.5 + Math.sin(y * 0.35 + seed) * w * 0.08 * (1 - k), hw = 1 + k * w * 0.09; for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) P.px(x, y, ARK.hash(x, y, seed) < 0.15 ? col[1] : col[0]); } }
const tree = (F, x, y, s, R = LEAF) => { F.part(); F.cap(x, y, x, y - 7 * s, 1.1 * s, 0.8 * s, BARK); F.part(); F.ell(x, y - 9 * s, 4.6 * s, 4 * s, R, { f: brus(0.25, 3) }); F.ell(x - 2.6 * s, y - 7 * s, 3 * s, 2.6 * s, R, { f: brus(0.25, 4) }); F.ell(x + 2.8 * s, y - 7.4 * s, 3 * s, 2.6 * s, R, { dl: -0.15, f: brus(0.25, 5) }); };
const PAINT = {
  forest(P, F, w, h) {
    sky(P, w, h, [0x6fa8d8, 0x8ec2e2, 0xb6dae6, 0xd8ecdc]);
    hills(P, w, h, h * 0.55, h * 0.12, 1, [0x8fb6b8, 0x7ea6ae]);
    hills(P, w, h, h * 0.66, h * 0.1, 4, [0x6e9a7c, 0x5c8a6c]);
    ground(P, w, h, Math.round(h * 0.72), [0x86c04a, 0x67a63e, 0x4c8a36, 0x386c2e], 7);
    path(P, w, h, Math.round(h * 0.72), [0xd8c49a, 0xb8a078], 2);
    for (let i = 0; i < Math.round(w / 9); i++) { const x = 3 + ((i * 37) % (w - 6)), y = Math.round(h * 0.76 + ((i * 13) % Math.round(h * 0.2))); if (Math.abs(x - w / 2) > w * 0.12) P.px(x, y, i % 3 ? 0xfff8ec : 0xf6d050); }
    const s = h / 40;
    tree(F, w * 0.12, h * 0.8, s * 1.1, LEAF2); tree(F, w * 0.88, h * 0.82, s * 1.2, LEAF2); tree(F, w * 0.25, h * 0.74, s * 0.8); tree(F, w * 0.74, h * 0.75, s * 0.85);
  },
  cave(P, F, w, h) {
    sky(P, w, h, [0x2a2c58, 0x46407a, 0x6e5a94, 0x9a76a4]);
    for (let i = 0; i < 14; i++) P.px((i * 47 + 5) % w, (i * 23 + 3) % Math.round(h * 0.4), i % 4 ? 0xb8c0e8 : 0xfff0a0);
    hills(P, w, h, h * 0.6, h * 0.1, 2, [0x5a5482, 0x4c4672]);
    ground(P, w, h, Math.round(h * 0.76), [0x8a8278, 0x6e665e, 0x58504c, 0x443e3c], 9);
    path(P, w, h, Math.round(h * 0.76), [0xa89c86, 0x8a7e6c], 5);
    // klippan med grottans mynning, kristaller som lyser i mörkret och en lykta vid ingången
    F.part(); F.poly([[w * 0.12, h * 0.8], [w * 0.22, h * 0.32], [w * 0.4, h * 0.16], [w * 0.62, h * 0.2], [w * 0.8, h * 0.36], [w * 0.92, h * 0.8]], ROCK, { l: 0.25, bev: 0.3, f: strimma(0.35, 4, 3) });
    F.part({ shadow: false }); F.poly([[w * 0.62, h * 0.2], [w * 0.8, h * 0.36], [w * 0.92, h * 0.8], [w * 0.7, h * 0.8]], ROCK2, { l: -0.1, bev: 0.15, f: strimma(0.3, 6, 3) });
    F.part({ line: false, shadow: false }); F.ell(w * 0.5, h * 0.74, w * 0.13, h * 0.24, r5(0x2a2040), { flat: 1, dl: -0.6 });
    for (const [cx, cy] of [[0.45, 0.66], [0.53, 0.6], [0.56, 0.7]]) { F.part({ shadow: false }); F.poly([[w * cx - 1.5, h * cy + 3], [w * cx, h * cy - 3], [w * cx + 1.5, h * cy + 3]], CRYS, { l: 0.6, bev: 0.3 }); }
    F.part(); F.rect(Math.round(w * 0.32), Math.round(h * 0.62), 1, Math.round(h * 0.16), BARK, { l: 0, bev: 0 }); F.part(); F.rect(Math.round(w * 0.32) - 1, Math.round(h * 0.58), 3, 3, LAMP, { l: 0.6, bev: 0.2 });
    F.part({ shadow: false }); F.ell(w * 0.2, h * 0.62, 3, 2, MOSS); F.ell(w * 0.82, h * 0.5, 3, 2, MOSS, { dl: -0.2 });
  },
  ruin(P, F, w, h) {
    sky(P, w, h, [0x4a3a78, 0x8a4a78, 0xd8704c, 0xf0a860, 0xf6d488]);
    P.ellips?.(Math.round(w * 0.2), Math.round(h * 0.52), 4, 4, 0xfff0a0);
    hills(P, w, h, h * 0.62, h * 0.12, 3, [0x8a5a78, 0x744a6c]);
    hills(P, w, h, h * 0.74, h * 0.06, 6, [0x6a4a5c, 0x5a3e50]);
    ground(P, w, h, Math.round(h * 0.78), [0x9a8a4a, 0x7c7040, 0x5e5636, 0x48422e], 11);
    path(P, w, h, Math.round(h * 0.78), [0xc8a878, 0xa88a60], 8);
    for (const [bx, by] of [[0.3, 0.22], [0.36, 0.2], [0.33, 0.27]]) { P.px(Math.round(w * bx), Math.round(h * by), 0x3a2a40); P.px(Math.round(w * bx) - 1, Math.round(h * by) - 1, 0x3a2a40); P.px(Math.round(w * bx) + 1, Math.round(h * by) - 1, 0x3a2a40); }
    // det gamla vakttornet på kullen: trasigt krön, ett fönster, murbitar i gräset
    const tx = w * 0.64, tw = w * 0.14, tb = h * 0.8, tt = h * 0.2;
    F.part(); F.poly([[tx, tb], [tx, tt + 4], [tx + tw * 0.25, tt + 2], [tx + tw * 0.4, tt + 6], [tx + tw * 0.62, tt], [tx + tw * 0.8, tt + 5], [tx + tw, tt + 3], [tx + tw, tb]], STONE, { l: 0.3, bev: 0.3, f: (x, y) => ((y % 4 === 0) || ((x + (Math.floor(y / 4) % 2) * 3) % 6 === 0) ? -0.35 : 0) });
    F.part({ shadow: false, line: false }); F.rect(Math.round(tx + tw * 0.4), Math.round(tt + 10), 2, 3, r5(0x2a1c26), { l: -0.6, bev: 0 });
    F.part({ shadow: false }); F.ell(tx - 3, tb - 1, 3, 1.6, STONE, { dl: -0.1 }); F.ell(tx + tw + 4, tb, 2.4, 1.4, STONE); F.ell(tx + tw * 0.5, tt + 1, 2, 1.2, MOSS);
    F.part(); F.cap(tx + tw * 0.62, tt, tx + tw * 0.62, tt - 6, 0.5, 0.5, BARK); F.part({ shadow: false }); F.poly([[tx + tw * 0.62 + 1, tt - 6], [tx + tw * 0.62 + 6, tt - 5], [tx + tw * 0.62 + 1, tt - 3]], r5(0xc8463e), { l: 0.4, bev: 0.2 });
  },
};
export function sceneSpr(place, w, h) {
  return A.spr(`expscen:${place}:${w}x${h}`, w, h, (P) => { const F = Form(w, h); PAINT[place](P, F, w, h); F.bake({ into: P }); }, false);
}
// packningen hjälten kommer hem med (en säck med guld som sticker upp)
const sackSpr = () => A.spr('expsack', 14, 14, (P) => { const F = Form(14, 14); F.part(); F.ell(7, 9, 5, 4.4, r5(0xa8783c), { f: brus(0.2, 2) }); F.part(); F.cap(5, 4, 9, 4, 1.4, 1.4, r5(0x8a5c3a)); F.part({ shadow: false }); F.ell(6, 3, 1.6, 1.4, GOLD); F.ell(8.6, 3.4, 1.4, 1.2, GOLD, { dl: -0.1 }); F.px(6, 2, 0xfff0a0); F.bake({ into: P }); }, false);

// ======================================================================= KNAPPEN I SALEN
G.expOpen = () => expOpen();
G.expLabel = () => L(['Explore', 'Utforska']);
G.expBtn = (c, x, y, w) => {
  const free = expSlots() > 0 && expLeftToday() > 0 && homeHeroes().length > 0;
  button(c, x, y, w, 26, G.expLabel(), () => G.show('exped'), { kind: 'wood', icon: 'map', dot: free && (!S.seen.exp || !exp().list.length) });
  G.rects.exped = { x, y, w, h: 26 };
};
// hjältelistan (screens.js) och uppdragsrutan (modals.js) frågar hit
G.expTxt = (h) => { const e = exp().list.find((x) => x.hid === h.id); return e && e.t1 > now() ? L(['Exploring {0}', 'Utforskar {0}'], fmtTime(e.t1 - now())) : L(['Back home', 'Hemkommen']); };

// ======================================================================= RUTAN
const H_TXT = (k) => L(['{0} h', '{0} h'], EXP[k].h);
function rewardLine(c, x, y, w, k, h) {
  const rw = expReward(h, k); let xx = x;
  A.icon(c, 'coin', xx - 2, y - 4); xx += 13; text(c, fmtN(rw.gold), xx, y, { color: PAL.ink }); xx += textW(fmtN(rw.gold)) + 3;
  if (rw.pot) { A.icon(c, 'potion', xx - 3, y - 4); xx += 12; }
  text(c, fit(`${Math.round(rw.p * 100)}%`, x + w - xx), xx, y, { color: PAL.lila2 });
}
M.exped = (c) => {
  const d = G.mdata || (G.mdata = {});
  if (!S.seen.exp) { S.seen.exp = 1; persist(); }
  const home = homeHeroes(), out = expOut();
  if (d.k == null) d.k = 1;
  if (!d.hid || !home.some((h) => h.id === d.hid)) d.hid = home[0]?.id || 0;
  const sel = heroById(d.hid);
  const intro = L(['Heroes at home can explore without a battle. They come back with gold, potions and sometimes a scroll.', 'Hjältar som är hemma kan utforska utan strid. De kommer hem med guld, drycker och ibland en rulle.']);
  const mw = Math.min(226, V.cw - 8) - 16, ih = wrap(intro, mw).length * LINE;
  const cw = 44, perRow = Math.max(1, Math.floor(mw / cw)), pickH = home.length ? Math.min(2, Math.ceil(home.length / perRow)) * 46 : 14;
  const hgt = ih + 4 + 14 + 74 + (out.length ? 14 + out.length * 28 : 0) + 14 + pickH + 6 + 30 + 10;
  const r = modal(c, 226, hgt, L(NAME), close);
  let y = r.y + 2;
  y += para(c, intro, r.x, y, r.w, { color: PAL.ink }) * LINE + 4;
  text(c, fit(L(['Out {0}/{1} · {2} trips left today', 'Ute {0}/{1} · {2} resor kvar i dag'], out.length, EXP_MAX, expLeftToday()), r.w), r.x, y, { color: PAL.ink2 });
  y += 14;
  // de tre längderna: en målad plats var
  const tw = Math.floor((r.w - 8) / 3);
  EXP.forEach((E, k) => {
    const tx = r.x + k * (tw + 4), on = d.k === k;
    panel(c, tx, y, tw, 70, on ? 'gold' : 'note');
    well(c, tx + 2, y + 2, tw - 4, 32, { gold: on });
    c.drawImage(sceneSpr(E.place, tw - 8, 28), tx + 4, y + 4);
    const lab = H_TXT(k); text(c, lab, tx + tw / 2, y + 37, { align: 'c', color: on ? PAL.ink : PAL.ink2, scale: textW(lab, 2) <= tw - 6 ? 2 : 1 });
    if (sel) rewardLine(c, tx + 5, y + 58, tw - 8, k, sel);
    hit(tx, y, tw, 70, () => { d.k = k; play('blip', 0.5); });
    G.rects['exp_k' + k] = { x: tx, y, w: tw, h: 70 };
  });
  y += 74;
  text(c, fit(L(PLACE_NAME[EXP[d.k].place]), r.w), r.x + r.w / 2, y - 2, { align: 'c', color: PAL.tra3 });
  // de som är ute: figuren går på stigen
  if (out.length) {
    y += 12;
    for (const e of out) {
      const h = heroById(e.hid), left = Math.max(0, e.t1 - now()), f = 1 - left / Math.max(1, e.t1 - e.t0);
      panel(c, r.x, y, r.w, 25, 'pap');
      rect(c, r.x + 3, y + 19, 30, 2, PAL.pap3);
      if (h) blit(c, A.walker(h.cls, Math.floor(G.t * 6) % 4, true), r.x + 4 + Math.round((G.t * 5) % 16), y + 4);
      text(c, fit(h ? `${h.name} · ${L(PLACE_NAME[EXP[e.k].place])}` : '', r.w - 96), r.x + 38, y + 3, { color: PAL.ink });
      const hurry = left > HURRY_MIN, dn = hurryLab(), bw = hurry ? Math.max(52, textW(dn) + 10) : 0;   // priset syns, och knappen bara när mer än 2 min är kvar (m216)
      meter(c, r.x + 38, y + 15, r.w - 88 - bw, 5, f, 'kri');
      text(c, fmtTime(left), r.x + r.w - bw - 6, y + 14, { align: 'r', color: PAL.ink2 });
      if (hurry) button(c, r.x + r.w - bw - 2, y + 3, bw, 19, fit(dn, bw - 8), () => G.hurry(), { kind: 'gold' });
      y += 28;
    }
  }
  // hjälten som ska gå
  y += 2;
  text(c, L(['Who goes?', 'Vem går?']), r.x, y, { color: PAL.ink });
  y += 12;
  if (!home.length) { text(c, fit(L(['No hero is at home right now.', 'Ingen hjälte är hemma just nu.']), r.w), r.x, y, { color: PAL.ink2 }); y += 14; }
  else {
    const off = scroll(c, 'exppick', r.x - 2, y, r.w + 4, pickH, Math.ceil(home.length / perRow) * 46 + 2);
    home.forEach((h, i) => {
      const cx = r.x + (i % perRow) * cw, cy = y + Math.floor(i / perRow) * 46 - off, on = h.id === d.hid;
      well(c, cx, cy, cw - 3, 43, { gold: on });
      c.save(); c.beginPath(); c.rect(cx + 2, cy + 2, cw - 7, 39); c.clip(); blit(c, A.hero(h, 0, false), cx - 2, cy - 5); c.restore();
      tag(c, cx + cw - 17, cy + 2, 12, 10); text(c, String(h.lvl), cx + cw - 11, cy + 3, { align: 'c', color: PAL.ink });
      text(c, fit(h.name, cw - 7), cx + 3, cy + 32, { color: PAL.pap0, outline: '#141830', raw: true });
      hit(cx, cy, cw - 3, 43, () => { d.hid = h.id; play('equip', 0.5); });
      if (i === 0) G.rects.exp_hero0 = { x: cx, y: cy, w: cw - 3, h: 43 };
    });
    endScroll(c);
    y += pickH;
  }
  y += 6;
  const why = sel ? expBlock(sel) : 'busy';
  const lab = why === 'slots' ? L(['Both trips are out', 'Båda resorna är ute']) : why === 'day' ? L(['No more trips today', 'Inga fler resor i dag']) : sel ? L(['Send {0} for {1}', 'Skicka {0} i {1}'], sel.name, H_TXT(d.k)) : L(['Send', 'Skicka']);
  const by = r.y + r.h - 28;
  button(c, r.x, by, r.w, 26, fit(lab, r.w - 30), () => {
    const x = sendExp(d.hid, d.k); if (!x) return;
    play('note_tear', 0.7); G.st8('expedition_start'); G.st8('expedition_start_' + EXP[d.k].h + 'h');
    say1(L(['{0} sets off. Back in {1}.', '{0} ger sig av. Hemma om {1}.'], sel.name, H_TXT(d.k)));
    d.hid = 0;
  }, { kind: 'go', icon: 'map', disabled: !!why, onDisabled: () => say1(why === 'slots' ? L(['{0} trips can be out at the same time.', '{0} resor kan vara ute samtidigt.'], EXP_MAX) : why === 'day' ? L(['{0} trips a day. New ones tomorrow.', '{0} resor om dagen. Nya i morgon.'], EXP_DAY) : L(['Pick a hero who is at home.', 'Välj en hjälte som är hemma.']), 'bad') });
  G.rects.exp_send = { x: r.x, y: by, w: r.w, h: 26 };
};

// ---------- hemkomsten ----------
M.exphem = (c) => {
  const e = G.mdata.e, h = heroById(e.hid), E = EXP[e.k];
  const lines = (e.ups || []).length;
  const r = modal(c, 226, 20 + 72 + 34 + (e.scroll ? 30 : 0) + lines * 14 + 40, L(['Home from the expedition', 'Hemma från expeditionen']), null);
  let y = r.y + 2;
  text(c, fit(h ? L(['{0} is back from {1}!', '{0} är hemma från {1}!'], h.name, L(PLACE_NAME[E.place])) : '', r.w), r.x + r.w / 2, y, { align: 'c', color: PAL.ink });
  y += 14;
  const sw = r.w, sh = 66;
  well(c, r.x - 2, y - 2, sw + 4, sh + 4, { gold: true });
  c.drawImage(sceneSpr(E.place, sw, sh), r.x, y);
  if (h) { const hop = Math.round(Math.abs(Math.sin(G.t * 3)) * 2); rect(c, r.x + sw / 2 - 9, y + sh - 6, 18, 2, 'rgba(20,16,28,0.45)'); blit(c, A.hero(h, 0, false), r.x + sw / 2 - 16, y + sh - 51 - hop); blit(c, sackSpr(), r.x + sw / 2 + 10, y + sh - 18); }
  y += sh + 8;
  const tiles = [['coin', `+${fmtN(e.gold)}`, L(['gold', 'guld'])], ['up', `+${fmtN(e.xp)}`, L(['experience', 'erfarenhet'])]];
  if (e.pot) tiles.push(['potion', `+${e.pot}`, L(['potion', 'dryck'])]);
  const tw = Math.floor((r.w - (tiles.length - 1) * 4) / tiles.length);
  tiles.forEach(([ic, v, lab], i) => {
    const tx = r.x + i * (tw + 4); panel(c, tx, y - 2, tw, 28, 'note');
    const s2w = 18 + textW(v, 2), sx = Math.round(tx + tw / 2 - s2w / 2);
    A.icon(c, ic, sx, y + 1); text(c, v, sx + 18, y + 1, { color: PAL.ink, scale: textW(v, 2) <= tw - 22 ? 2 : 1 });
    text(c, fit(lab, tw - 4), tx + tw / 2, y + 16, { align: 'c', color: PAL.tra3 });
  });
  y += 32;
  if (e.scroll && G.resultScroll) y += G.resultScroll(c, r, y + 4, { scroll: e.scroll });
  for (const id of e.ups || []) { const hh = heroById(id); if (hh) { A.icon(c, 'up', r.x, y - 3); text(c, fit(L(['{0} reached level {1}!', '{0} nådde nivå {1}!'], hh.name, hh.lvl), r.w - 20), r.x + 18, y + 1, { color: PAL.gras4 }); y += 14; } }
  const by = r.y + r.h - 26;
  button(c, r.x + 20, by, r.w - 40, 24, L(['Well done!', 'Bra jobbat!']), () => { G.close(); if (e.scroll) G.scrollFound?.(e.scroll, e.hid); }, { kind: 'go' });
  G.rects.exphem_ok = { x: r.x + 20, y: by, w: r.w - 40, h: 24 };
};

// ---------- varje bildruta (main.js): hemkomna hjältar tas hem, och rutan visas när ingen strid pågår ----------
const WAIT = [];
let lastT = -9;
G.expTick = () => {
  if (G.t - lastT >= 1) {
    lastT = G.t;
    if (expOpen() || (S.exp && S.exp.list && S.exp.list.length)) for (const e of collectExp()) { WAIT.push(e); G.st8('expedition_hem'); if (e.scroll) { G.st8('rulle_hittad'); G.st8('rulle_hittad_' + e.scroll.rar); } }
  }
  // över expeditionsrutan (timglaset, eller hjälten kom hem medan rutan var öppen) läggs hemkomsten överst, och rutan kommer tillbaka efteråt
  if (WAIT.length && G.screen !== 'battle' && (!G.modal || G.modal === 'exped')) { play('return'); if (WAIT[0].ups.length) setTimeout(() => play('levelup'), 700); (G.modal ? G.swap : G.show)('exphem', { e: WAIT.shift() }); }
};
void heroState; void EXP_DAY;
