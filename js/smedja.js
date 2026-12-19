// Rullsmedjan (rapporten 19 dec, s201): tre extra rullar av samma sällsynthet smids till en rulle av nästa
// sällsynthet, helst en spelaren saknar. Fyra legendariska extra rullar ger fanan Smedmästaren (en gång).
// Smedjan är en ruta, inte en byggnad: den nås från rullalbumet (knappen Smid i ramen) och från marknaden.
//   S.smedja = { n, ban }   antal smidningar, och om fanan är smidd
// Reglerna för samlingen ligger i rullar.js (takeSpares tar bort de extra rullarna, addScroll lägger till den nya).
// Grafiken: ett städ på en stubbe framför en ässja, en stånghammare som slår tre gånger, gnistor i rullens färg och
// glöden i nästa sällsynthets färg (samma ramper som stridfx.js). Allt ritas i kod i Pixel Heroes-stilen.
import { V, PAL, panel, rect, text, textW, well, blit, shadow } from './gfx.js';
import { para, wrap, LINE } from './font.js';
import { hit, button, modal } from './ui.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import { M } from './modals.js';
import { S, persist, setHowHook } from './state.js';
import { SKILLS, BANNERS, HOW } from './data.js';
import { fit, clsName } from './screens.js';
import { play } from './sound.js';
import { RARITY } from './traning.js';
import { drawScroll, scrollSpr, rarTag } from './traningsvy.js';
import { drawFx, TON } from './stridfx.js';
import { Form, ramp, strimma, brus } from './form.js';
import { IKON } from './ikoner.js';
import * as A from './art.js';
import { HALL_BANNER } from './sal.js';
import { RARS, allScrolls, skillRar, rarIx, spare, classOf, takeSpares, addScroll } from './rullar.js';

export const FORGE_N = 3, MASTER_N = 4;
const Q = (rar) => RARITY[rar] || RARITY.common;
const sm = () => { if (!S.smedja || typeof S.smedja !== 'object') S.smedja = { n: 0, ban: 0 }; return S.smedja; };

// ---------- reglerna ----------
export const sparesOf = (rar) => allScrolls().filter((id) => skillRar(id) === rar).reduce((a, id) => a + spare(id), 0);
export const masterDone = () => !!sm().ban;
export const needOf = (rar) => (rar === 'legendary' ? MASTER_N : FORGE_N);
// kan den här sällsyntheten smidas nu?
export const canForge = (rar) => (rar === 'legendary' ? !masterDone() : true) && sparesOf(rar) >= needOf(rar);
export const anyForge = () => RARS.some(canForge);
// rullarna som går åt: först de som har flest extra, så att det sällan blir den sista extra av något
export function forgePick(rar, n = needOf(rar)) {
  const left = {}; for (const id of allScrolls()) if (skillRar(id) === rar && spare(id) > 0) left[id] = spare(id);
  const out = [];
  while (out.length < n) {
    const id = Object.keys(left).sort((a, b) => left[b] - left[a] || allScrolls().indexOf(a) - allScrolls().indexOf(b))[0];
    if (!id || left[id] <= 0) break;
    out.push(id); left[id]--;
  }
  return out;
}
// den nya rullen: helst en som saknas (först i en klass gillet har, sedan i någon av de smidda rullarnas klasser,
// sedan vilken som helst). Finns ingen som saknas blir det en av samma klass som en av rullarna.
export function forgeResult(ri, used, r = Math.random) {
  const tier = allScrolls().filter((id) => rarIx(id) === ri); if (!tier.length) return '';
  const own = new Set((S.heroes || []).map((h) => h.cls)), mine = new Set(used.map(classOf));
  const fresh = tier.filter((id) => !(S.scrolls[id] | 0));
  for (const l of [fresh.filter((id) => own.has(classOf(id))), fresh.filter((id) => mine.has(classOf(id))), fresh, tier.filter((id) => mine.has(classOf(id))), tier]) if (l.length) return l[Math.floor(r() * l.length) % l.length];
  return '';
}
// smid: → { rar, used, got } (got = { id, rar, dup } som addScroll), { rar, used, banner: true }, eller null
export function forge(rar, r = Math.random) {
  if (!canForge(rar)) return null;
  const used = forgePick(rar);
  if (used.length < needOf(rar) || !takeSpares(used)) return null;
  const s = sm(); s.n = (s.n | 0) + 1;
  if (rar === 'legendary') { s.ban = 1; S.cos.banner = 'smith'; persist(); return { rar, used, banner: true }; }
  const id = forgeResult(RARS.indexOf(rar) + 1, used, r), got = id ? addScroll(id) : null;
  persist();
  return { rar, used, got: got ? { ...got, src: 'forge' } : null };
}

// ---------- fanan Smedmästaren ----------
BANNERS.push({ id: 'smith', n: ['Smith Master', 'Smedmästaren'], how: 'smith' });
HOW.smith = ['Forge four Legendary spares', 'Smid fyra legendariska extra'];
setHowHook('smith', masterDone);
const ARK = window.ARK;
const r6 = (c, o) => ramp(c, 6, { mid: 2, ...o }), r5 = (c, o) => ramp(c, 5, { mid: 1, ...o });
const STEEL = r6(0x8c96a6), IRON = r5(0x4a5068), DARK = r5(0x3a3448), WOOD = r5(0x8e6038), DARKW = r5(0x4e3828), GOLD = r5(0xcda448, { cool: 20, shift: 18 }), EMBER = r6(0xf0843c);
// emblem: ett städ i guld med en gnista över
HALL_BANNER.smith = [0x5a2e2a, (F) => { F.poly([[7, 12], [10, 11], [19, 11], [19, 14], [9, 14]], GOLD, { l: 0.5, bev: 0.3 }); F.rect(11, 14, 6, 3, GOLD, { l: 0.15 }); F.rect(9, 17, 10, 2, GOLD, { l: 0.3 }); F.pxs(0xfff0a0, 14, 6, 13, 7, 15, 7, 14, 8, 12, 5, 16, 9); }];
A.BAN_ADD.smith = { c: [0x8a4a3c, 0x5a2e2a, 0x3a1c1c], acc: 0xf6d050, em(P, x, y) { P.rect(x + 7, y + 9, 12, 3, 0xf6d050); P.rect(x + 4, y + 9, 3, 2, 0xd8a030); P.rect(x + 10, y + 12, 6, 3, 0xd8a030); P.rect(x + 8, y + 15, 10, 2, 0xa87020); P.px(x + 13, y + 5, 0xfff8ec); P.px(x + 12, y + 6, 0xfff0a0); P.px(x + 14, y + 6, 0xfff0a0); } };

// ---------- grafiken ----------
// ikonen (16×16): städet
IKON.anvil = (F) => {
  F.part(); F.rect(4, 12, 9, 3, IRON, { l: 0.2, bev: 0.3 });
  F.part(); F.rect(6, 9, 5, 3, IRON, { l: 0, bev: 0.2 });
  F.part(); F.poly([[1, 4.6], [5, 3.6], [5, 6.6]], STEEL, { l: 0.4, bev: 0.3 }); F.rect(5, 3, 10, 6, STEEL, { l: 0.45, bev: 0.35 });
  F.pxs(0xfff8ec, 7, 3, 8, 3); F.pxs(0xffb070, 13, 1, 12, 0);
};
const spr = new Map();
const cached = (k, fn) => { let c = spr.get(k); if (!c) { c = fn(); spr.set(k, c); } return c; };
// städet (40×24) och stubben det står på (36×14)
const anvilSpr = () => cached('stad', () => {
  const F = Form(40, 24);
  F.part(); F.poly([[9, 23.5], [13, 18], [27, 18], [31, 23.5]], IRON, { l: 0.2, bev: 0.3 });
  F.part(); F.rect(15, 13, 10, 5, IRON, { l: 0.05, bev: 0.25 });
  F.part(); F.poly([[11, 8], [33, 8], [29, 13], [15, 13]], DARK, { l: 0.15, bev: 0.3 });
  F.part(); F.poly([[1, 4.5], [5, 3.6], [10, 3.2], [10, 8], [7, 7.4], [4, 6]], STEEL, { l: 0.4, bev: 0.3 });
  F.rect(10, 2, 24, 6, STEEL, { l: 0.5, bev: 0.35, f: brus(0.12, 3) }); F.rect(34, 2, 4, 4, STEEL, { l: 0.3, bev: 0.3 });
  F.pxs(0xfff8ec, 12, 2, 13, 2, 14, 2, 20, 2); F.px(31, 3, 0x1c1218); F.px(35, 3, 0x1c1218);
  return F.bake().canvas();
});
const stumpSpr = () => cached('stubbe', () => {
  const F = Form(36, 14);
  F.part(); F.rect(3, 4, 30, 9, WOOD, { rund: 'x', f: strimma(0.35, 5, 4, true) });
  F.part({ shadow: false }); F.ell(18, 4, 15, 3, r5(0xc89858), { flat: 0.7, f: (x, y, u, v) => (Math.round(Math.hypot(u / 1.6, v * 2)) % 3 === 0 ? -0.25 : 0) });
  F.pxs(0x4e3828, 8, 12, 9, 12, 27, 12);
  return F.bake().canvas();
});
// stånghammaren: en bjälke från stolpen (vridpunkten) till ett järnhuvud över städet. a = 0 slår, a = 1 högst upp
const PIV = [58, 30], BEAM = 46;
const hammerSpr = (step) => cached('hammare:' + step, () => {
  const th = step / 8 * 0.5, F = Form(66, 44), [px, py] = PIV, ux = -Math.cos(th), uy = -Math.sin(th), dx = uy, dy = -ux;
  const ex = px + ux * BEAM, ey = py + uy * BEAM;
  F.part(); F.cap(px + 3 * -ux, py + 3 * -uy, ex, ey, 1.6, 1.4, WOOD, { f: strimma(0.25, 2, 5) });
  const C = (a, b) => [ex + ux * a + dx * b, ey + uy * a + dy * b];
  F.part(); F.poly([C(-5, -3), C(6, -3), C(6, 9), C(-5, 9)], IRON, { l: 0.3, bev: 0.35 });
  F.part({ shadow: false }); F.poly([C(-5, 7), C(6, 7), C(6, 9), C(-5, 9)], STEEL, { l: 0.5, bev: 0.2 });
  F.part(); F.ell(px, py, 2.4, 2.4, STEEL, { flat: 0.3 });
  return F.bake().canvas();
});
// stolpen och lagret (står still)
const postSpr = (h) => cached('stolpe:' + h, () => {
  const F = Form(12, h);
  F.part(); F.rect(3, 4, 6, h - 4, DARKW, { l: 0.3, bev: 0.3, f: strimma(0.3, 7, 5, true) });
  F.part(); F.rect(1, 0, 10, 7, WOOD, { l: 0.45, bev: 0.35 });
  F.part(); F.rect(2, h - 4, 8, 4, IRON, { l: 0.2 });
  return F.bake().canvas();
});
// väggen, ässjan och golvet: en bild per storlek
const STONE = r6(0x5c5262, { cool: 262 }), FLAG = r5(0x4a3a36), HEARTH = r6(0x6a6070);
const wallSpr = (w, h) => cached(`smedja:${w}:${h}`, () => {
  const F = Form(w, h), fl = h - 15;
  for (let r = 0, y = 0; y < fl; r++, y += 7) { const off = r % 2 ? 7 : 0; for (let x = -off; x < w; x += 14) { F.part({ shadow: false }); F.rect(x, y, 14, 7, STONE, { l: ((x * 7 + r * 13 + 70) % 5) * 0.03 - 0.01, bev: 0.25, f: brus(0.16, r * 31 + x) }); } }
  for (let x = 0, k = 0; x < w; k++) { const fw = 18 + (k * 7) % 9; F.part({ shadow: false }); F.rect(x, fl, fw, 15, FLAG, { l: 0.35 - (k % 3) * 0.08, bev: 0.3, f: brus(0.14, k + 90) }); x += fw; }
  // ässjan: ett valv av sten med en mörk öppning och en huv ovanför
  F.part(); F.poly([[4, fl], [4, 30], [10, 20], [56, 20], [62, 30], [62, fl]], HEARTH, { l: 0.35, bev: 0.4, f: brus(0.18, 4) });
  F.part(); F.poly([[10, 18], [14, 2], [52, 2], [56, 18]], HEARTH, { l: 0.2, bev: 0.35, f: brus(0.15, 5) });
  F.part(); F.rect(8, 17, 50, 4, IRON, { l: 0.35, bev: 0.3 });
  F.part({ shadow: false }); F.poly([[12, fl], [12, 34], [17, 27], [49, 27], [54, 34], [54, fl]], r5(0x241820), { l: -0.6, bev: 0 });
  // tänger och en hammare på väggen till höger
  F.part(); F.rect(w - 30, 16, 20, 2, DARKW, { l: 0.4 });
  F.part(); F.cap(w - 26, 18, w - 28, 34, 0.7, 0.6, IRON); F.cap(w - 24, 18, w - 23, 34, 0.7, 0.6, IRON);
  F.part(); F.cap(w - 15, 18, w - 15, 36, 0.8, 0.8, WOOD); F.rect(w - 19, 33, 8, 5, IRON, { l: 0.3 });
  return F.bake({ outline: false }).canvas();
});
// eld i ässjan: kluster i eldens toner som fladdrar
function fire(c, x, y, w, t) {
  const T = TON.fire;
  // glöden längst in i ässjan: raster i två mörka toner, ingen mjuk toning
  for (let yy = 0; yy < 22; yy++) for (let xx = 0; xx < w; xx++) if ((xx + yy) % 2 === 0 && ARK.hash(xx, yy, Math.floor(t * 3)) < 0.5 - yy / 50) rect(c, x + xx, y - 4 - yy, 1, 1, yy < 9 ? T[4] : T[5]);
  for (let i = 0; i < 9; i++) {
    const fx = x + 3 + i * ((w - 6) / 8), ph = t * 7 + i * 1.7, hgt = 10 + Math.round((Math.sin(ph) + 1) * 4 + ((i * 5) % 4)) - Math.abs(i - 4), wb = Math.round(Math.sin(ph * 1.3));
    rect(c, fx - 2, y - hgt + 4, 5, hgt - 3, T[4]); rect(c, fx - 1 + wb, y - hgt, 3, hgt - 2, T[3]); rect(c, fx - 1, y - hgt + 5, 2, hgt - 7, T[2]); rect(c, fx, y - Math.round(hgt / 2) - 1, 1, 3, T[1]);
    if (Math.floor(ph) % 3 === 0) rect(c, fx + wb, y - hgt - 2, 1, 2, T[3]);
  }
  rect(c, x - 1, y - 3, w + 2, 4, T[5]); for (let i = 0; i < w; i += 3) rect(c, x + i, y - 3 + (i % 2), 2, 2, (i * 7 + Math.floor(t * 4)) % 5 ? T[4] : T[2]);
  for (let i = 0; i < 8; i++) { const p = (t * 0.7 + i * 0.13) % 1; if (p < 0.85) rect(c, x + 6 + ((i * 23) % (w - 12)) + Math.round(Math.sin(p * 9 + i) * 2), y - 14 - p * 34, 1, 1, p < 0.45 ? T[1] : T[3]); }
}
// den bakade fanan (26×34) som i salen
const bannerBig = (id) => cached('fana:' + id, () => {
  const [col, em] = HALL_BANNER[id], C = ramp(col, 5), F = Form(26, 34);
  F.part(); F.poly([[1, 0], [25, 0], [25, 26], [13, 33], [1, 26]], C, { l: 0.3, bev: 0.25 });
  for (let y = 2; y < 25; y++) { F.t(3, y, GOLD, 1); F.t(22, y, GOLD, 3); } for (let x = 3; x < 23; x++) F.t(x, 2, GOLD, 1);
  F.part({ shadow: false, line: false }); em(F);
  return F.bake().canvas();
});
const cl01 = (v) => Math.max(0, Math.min(1, v));
const STRIKES = [0.72, 1.06, 1.4], DONE = 1.75, END = 2.6;
// scenen: x, y, w, h på skärmen. an = { t (sekunder sedan start), rar, res } eller null (smedjan väntar)
export function drawForge(c, x, y, w, h, an) {
  const t = an ? an.t : -1, fl = y + h - 15;
  let sx = 0, sy = 0;
  for (const s of STRIKES) if (t >= s && t < s + 0.1) { sx = (Math.floor(t * 60) % 2 ? 1 : -1); sy = 1; }
  if (t >= DONE && t < DONE + 0.12) sy = 2;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.drawImage(wallSpr(w, h), x + sx, y + sy);
  fire(c, x + 13 + sx, fl + sy - 1, 40, G.t);
  // varmt sken från ässjan på golvet (raster, inga mjuka toningar)
  for (let i = 0; i < 40; i++) { const px = x + 8 + ((i * 37) % 60), py = fl + 2 + ((i * 11) % 12); if ((px + py) % 2) rect(c, px + sx, py + sy, 1, 1, (i % 3) ? 'rgba(240,132,60,0.35)' : 'rgba(255,224,112,0.3)'); }
  const ax = x + Math.round(w * 0.56) + sx, face = fl - 21 + sy;   // städets mitt och ovansidan
  shadow(c, ax, fl + 11, 20, 2);
  c.drawImage(stumpSpr(), ax - 18, fl - 1 + sy);
  c.drawImage(anvilSpr(), ax - 22, face - 2);
  // stolpen och stånghammaren
  const pvx = ax + 40, pvy = face - 11;
  c.drawImage(postSpr(fl + 10 - pvy), pvx - 6, pvy - 3 + sy);
  let lift = 1;
  if (an && t < STRIKES[0]) lift = t < STRIKES[0] - 0.12 ? 1 : 1 - (t - STRIKES[0] + 0.12) / 0.12;
  else if (an && t < DONE) { const prev = STRIKES.filter((s) => s <= t).pop(), next = STRIKES.find((s) => s > t); if (next != null) { const k = cl01((t - prev - 0.08) / (next - prev - 0.08)); lift = t < prev + 0.08 ? 0 : k < 0.75 ? k / 0.75 : 1 - (k - 0.75) / 0.25; } else lift = cl01((t - prev - 0.1) / 0.3); }
  c.drawImage(hammerSpr(Math.round(cl01(lift) * 8)), pvx - PIV[0], pvy - PIV[1]);
  if (an) {
    const q0 = Q(an.rar), q1 = an.res?.banner ? Q('legendary') : Q(an.res?.got?.rar || RARS[Math.min(3, RARS.indexOf(an.rar) + 1)]);
    // rullarna flyger in mot städet, en i taget
    (an.res?.used || []).forEach((id, i) => {
      const t0 = 0.08 + i * 0.12, k = cl01((t - t0) / 0.32); if (t < t0 || k >= 1) return;
      const from = [[x + 18, y + 12], [x + w / 2, y - 20], [x + w - 18, y + 12], [x + w - 30, y - 10]][i], e = 1 - (1 - k) * (1 - k);
      drawScroll(c, from[0] + (ax - from[0]) * e - 12, from[1] + (face - 14 - from[1]) * e - 12, skillRar(id));
    });
    for (let i = 0; i < (an.res?.used || []).length; i++) { const tt = t - (0.4 + i * 0.12); if (tt >= 0 && tt < 0.25) drawFx(c, { k: 'castflash', x: ax, y: face - 4, t: tt, d: 0.25, ton: q0.ton }, 0, 0, null); }
    // det glödande ämnet på städet
    if (t >= 0.4 && t < DONE) { const T = TON[q0.ton] || TON.steel, hot = Math.floor(t * 8) % 2; rect(c, ax - 7, face - 3, 14, 3, '#2a1c1e'); rect(c, ax - 6, face - 3, 12, 2, T[hot ? 1 : 2]); rect(c, ax - 5, face - 3, 6, 1, T[0]); }
    for (const s of STRIKES) { const tt = t - s; if (tt >= 0 && tt < 0.4) drawFx(c, { k: 'hit', x: ax, y: face - 3, t: tt, d: 0.4, ton: q0.ton, seed: s * 10, big: s === STRIKES[2] }, 0, 0, null); }
    if (t >= DONE) {
      const tt = t - DONE, lvl = an.res?.banner ? 4 : an.res?.got ? RARS.indexOf(an.res.got.rar) + 1 : 2;
      if (tt < 0.35) drawFx(c, { k: 'bigimpact', x: ax, y: face - 4, t: tt, d: 0.35, ton: q1.ton }, 0, 0, null);
      const k = cl01(tt / 0.6), up = 1 - (1 - k) * (1 - k), ix = ax, iy = Math.round(face - 10 - up * 26 + (k >= 1 ? Math.sin(G.t * 3) * 1.5 : 0));
      drawFx(c, { k: 'lootglow', x: ix, y: iy, t: tt, d: 99, ton: q1.ton, lvl }, 0, 0, null);
      if (an.res?.banner) c.drawImage(bannerBig('smith'), ix - 13, iy - 17);
      else if (an.res?.got) {
        const rar = an.res.got.rar, im = scrollSpr(rar), cs = Math.cos(k * Math.PI * 2), wd = Math.max(1, Math.round(Math.abs(cs) * 24));
        if (k >= 1) drawScroll(c, ix - 12, iy - 12, rar);
        else for (let i = 0; i < wd; i++) { const s0 = Math.min(23, Math.floor((i + 0.5) * 24 / wd)); c.drawImage(im, cs < 0 ? 23 - s0 : s0, 0, 1, 24, Math.round(ix - wd / 2) + i, iy - 12, 1, 24); }
      }
    }
  }
  c.restore();
  return t >= 0 && t < END;
}

// ---------- rutan ----------
const NEXT = { common: 'rare', rare: 'vrare', vrare: 'legendary' };
const RH = 42;
G.forgeNews = (res) => {
  if (!res) return;
  if (res.banner) { play('levelup', 0.9, 0.8); say1(L(['The Smith Master banner is yours! It hangs over the fire.', 'Fanan Smedmästaren är din! Den hänger över brasan.'])); G.st8('smid_fana'); return; }
  const sk = res.got && SKILLS[res.got.id]; if (!sk) return;
  say1(res.got.dup ? L(['Forged: {0} (a spare)', 'Smidd: {0} (en extra)'], L(sk.n)) : L(['Forged: {0}! A new scroll for the album.', 'Smidd: {0}! En ny rulle till albumet.'], L(sk.n)));
};
M.forge = (c) => {
  const d = G.mdata || (G.mdata = {});
  const sceneH = 96, r = modal(c, 228, Math.min(V.H - V.top - V.bot - 30, 18 + sceneH + 30 + RARS.length * RH + 30), L(['Scroll Forge', 'Rullsmedjan']), () => G.close());
  const an = d.an ? { ...d.an, t: G.t - d.an.t0 } : null, busy = !!an && an.t < DONE + 0.2;
  well(c, r.x - 2, r.y - 2, r.w + 4, sceneH + 4, { gold: true });
  const going = drawForge(c, r.x, r.y, r.w, sceneH, an);
  if (an && an.t >= DONE + 0.6) {   // namnet på det som smiddes, under glöden
    const s = an.res.banner ? L(['Smith Master', 'Smedmästaren']) : an.res.got ? L(SKILLS[an.res.got.id].n) : '';
    if (s) text(c, fit(s, r.w - 8), r.x + r.w / 2, r.y + sceneH - 12, { align: 'c', color: an.res.banner ? PAL.gul0 : Q(an.res.got.rar).lite, outline: PAL.kontur, raw: true });
  }
  if (!going && an && an.t > END + 4) d.an = null;
  let y = r.y + sceneH + 6;
  y += para(c, L(['Three spare scrolls of one rarity become one of the next. Usually one you are missing.', 'Tre extra rullar av samma sällsynthet blir en av nästa. Helst en du saknar.']), r.x, y, r.w, { color: PAL.pap1 }) * LINE + 4;
  for (const k of Object.keys(G.rects)) if (k.startsWith('forge_')) delete G.rects[k];
  RARS.forEach((rar) => {
    const n = sparesOf(rar), need = needOf(rar), master = rar === 'legendary', done = master && masterDone(), ok = canForge(rar), pick = ok ? forgePick(rar) : [];
    panel(c, r.x, y, r.w, RH - 4, ok ? 'pap' : 'dark');
    rect(c, r.x + 2, y + 2, 2, RH - 8, Q(rar).col);
    const tw = rarTag(c, r.x + 7, y + 4, rar);
    text(c, fit(done ? L(['The banner is yours', 'Fanan är din']) : L(['{0} spare · {1} needed', '{0} extra · {1} behövs'], Math.min(n, 99), need), r.w - tw - 70), r.x + 11 + tw, y + 5, { color: ok ? PAL.ink : PAL.sten1 });
    // det som går åt (eller tomma fack) → det som blir
    for (let i = 0; i < need; i++) { const cx = r.x + 7 + i * 13; if (pick[i]) { c.save(); c.beginPath(); c.rect(cx, y + 17, 12, 17); c.clip(); drawScroll(c, cx - 1, y + 14, rar); c.restore(); } else { rect(c, cx + 1, y + 19, 10, 13, done ? Q(rar).dark : '#1c2240'); rect(c, cx + 2, y + 20, 8, 11, done ? Q(rar).col : '#2a3358'); } }
    const ax = r.x + 9 + need * 13;
    text(c, '>', ax, y + 22, { color: ok ? PAL.tra3 : PAL.sten2, raw: true });
    if (master) { c.save(); if (!ok && !done) c.globalAlpha = 0.45; blit(c, A.bannerIcon('smith'), ax + 8, y + 18); c.restore(); text(c, fit(L(['Smith Master', 'Smedmästaren']), r.w - (ax + 26 - r.x) - 60), ax + 26, y + 22, { color: ok ? PAL.ink2 : PAL.sten2 }); }
    else { c.save(); c.beginPath(); c.rect(ax + 8, y + 17, 12, 17); c.clip(); drawScroll(c, ax + 7, y + 14, NEXT[rar], !ok); c.restore(); text(c, fit(L(Q(NEXT[rar]).n), r.w - (ax + 24 - r.x) - 60), ax + 24, y + 22, { color: ok ? PAL.ink2 : PAL.sten2 }); }
    const lab = L(['Forge', 'Smid']), bw = Math.max(52, textW(lab) + 14), bx = r.x + r.w - bw - 4;
    button(c, bx, y + 7, bw, 25, lab, () => {
      const res = forge(rar);
      if (!res) { play('fel'); return; }
      d.an = { t0: G.t, rar, res }; d.news = 1;
      play('hit', 0.7, 0.6); setTimeout(() => play('hit', 0.8, 0.55), 340); setTimeout(() => play('hit', 0.9, 0.5), 680); setTimeout(() => { play(res.banner || rarIx(res.got?.id) >= 2 ? 'levelup' : 'blip', 0.7); G.forgeNews(res); }, 1050);
      G.st8('smid'); G.st8('smid_' + rar);
    }, { kind: master ? 'gold' : 'wood', disabled: !ok || busy, onDisabled: () => { if (busy) return; play('fel'); say1(done ? L(['The Smith Master banner is already yours.', 'Fanan Smedmästaren är redan din.']) : L(['{0} spare {1} scrolls needed. You have {2}.', '{0} extra {1} rullar behövs. Du har {2}.'], need, L(Q(rar).n).toLowerCase(), n), 'bad'); } });
    G.rects['forge_' + rar] = { x: bx, y: y + 7, w: bw, h: 25 };
    y += RH;
  });
  button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, L(['Done', 'Klar']), () => G.close(), { kind: 'go' });
  G.rects.forgedone = { x: r.x + 30, y: r.y + r.h - 24, w: r.w - 60, h: 22 };
};
// knappen Smid i rullalbumets ram (uppe till vänster), med en röd pärla när något kan smidas
G.forgeBtn = (c, r) => {
  const lab = L(['Forge', 'Smid']), bw = Math.min(76, textW(lab) + 34), x = r.x - 6, y = r.y - 23;
  button(c, x, y, bw, 21, fit(lab, bw - 26), () => G.swap('forge'), { kind: 'wood', icon: 'anvil', dot: anyForge() });
  G.rects.albumforge = { x, y, w: bw, h: 21 };
};
// raden på marknaden, under rullhandlaren
const ROW_TXT = ['Three spare scrolls become one rarer scroll.', 'Tre extra rullar blir en sällsyntare rulle.'];
G.forgeRowH = () => Math.max(36, 16 + wrap(L(ROW_TXT), V.cw - 8 - 100).length * LINE + 6) + 6;
G.forgeRow = (c, x, y, w) => {
  const hh = G.forgeRowH() - 6, lab = L(['Forge', 'Smid']), bw = Math.max(56, textW(lab) + 34);
  panel(c, x, y + 2, w, hh, 'note');
  well(c, x + 4, y + 2 + Math.round((hh - 24) / 2), 24, 24, { gold: true }); A.icon(c, 'anvil', x + 8, y + 6 + Math.round((hh - 24) / 2));
  text(c, fit(L(['Scroll Forge', 'Rullsmedjan']), w - bw - 44), x + 32, y + 6, { color: PAL.ink });
  para(c, L(ROW_TXT), x + 32, y + 17, w - bw - 44, { color: PAL.ink2 });
  hit(x, y + 2, w, hh, () => G.show('forge'));
  button(c, x + w - bw - 4, y + 2 + Math.round((hh - 25) / 2), bw, 25, fit(lab, bw - 26), () => G.show('forge'), { kind: 'teal', icon: 'anvil', dot: anyForge() });
  G.rects.marketforge = { x: x + w - bw - 4, y: y + 2 + Math.round((hh - 25) / 2), w: bw, h: 25 };
  return hh + 6;
};
