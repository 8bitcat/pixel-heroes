// Glödgruvorna (rapporten s211): stridsbakgrunden och kartsidan under Lanternfall.
// Stridsbakgrunden i lager som sot.js: ett mörkt bergtak med droppstenar och kristaller, gruvgångar med timrade valv,
// glödande kristallådror, gamla lyktor på stolpar och kedjor, en gruvvagn på räls och en stenig gruvbotten med rälsen
// tvärs över. Glödstoft svävar i luften. Kartsidan (glodPage) ritas på samma sätt som Himlaruinernas (screens.js).
import * as ART from './art.js';
import { Form, ramp, brus, strimma } from './form.js';
import { MW, TAU, wrap3, vn, himmel, lager } from './land.js';
import { KRIS, kristall, lykta } from './glodmonster.js';
import { V, PAL, rect, panel, blit, shadow, text, textW } from './gfx.js';
import { para } from './font.js';
import { hit } from './ui.js';
import { G } from './app.js';
import { L } from './i18n.js';
import { S, regionOpen } from './state.js';
import { REGIONS, GLOD } from './data.js';

const ARK = window.ARK;
const BERG = ramp(0x4a4658, 6, { cool: 262, lite: 0.45 }), MORK = ramp(0x2e2a3a, 5, { cool: 262, lite: 0.4 }), TIMMER = ramp(0x6e4c34, 5, { cool: 275 });
const STAL = ramp(0x8a909c, 6), MASS = ramp(0xc89a48, 5, { mid: 1, cool: 20, shift: 18 }), RAST = ramp(0x7a5240, 5, { cool: 290 });
const GLO = [0xfff6c8, 0xffe08a, 0xffc048, 0xe8902c, 0xb05a28, 0x6a3428];

// bergtaket med droppstenar och kristallspetsar, ritas överst
function mCeil() {
  return ART.spr('g5tak', MW, 44, (P) => {
    const F = Form(MW, 44), r = ARK.rng(7);
    for (let x = 0; x < MW; x++) { const hh = 6 + Math.abs(Math.sin(x * TAU * 5 + 1)) * 5 + vn(x, 0, 12, 3) * 6; for (let y = 0; y < hh; y++) P.px(x, y, y > hh - 2 ? BERG[3] : ARK.hash(Math.floor(x / 2), Math.floor(y / 2), 4) < 0.3 ? MORK[3] : MORK[2]); }
    wrap3((o) => {
      for (let i = 0; i < 16; i++) { const x = 8 + i * 18 + (r() - 0.5) * 8, l = 8 + r() * 22, w = 2 + r() * 2.5; F.part(); F.kedja([[x + o, 4, w + 1], [x + o + (r() - 0.5) * 2, 4 + l * 0.6, w * 0.6], [x + o, 4 + l, 0.4]], BERG, { f: strimma(0.3, i, 4, true), dl: -0.25 }); }
      for (const [x, l] of [[40, 16], [124, 22], [206, 14], [262, 18]]) { F.part({ shadow: false }); kristall(F, x + o, 7, 2, l, 2.4); kristall(F, x + o + 5, 6, -1, l * 0.6, 1.6); }
    });
    F.bake({ into: P, outline: false });
  }, false);
}
// gruvans bakre vägg: tre timrade valv in i berget och glödande kristallådror
function mFar() {
  return ART.spr('g5far', MW, 92, (P) => {
    const H = 92;
    for (let y = 0; y < H; y++) for (let x = 0; x < MW; x++) {
      const n = vn(x, y * 1.6, 24, 11) * 0.6 + vn(x, y * 1.6, 12, 12) * 0.4, k = n > 0.66 ? 1 : n < 0.32 ? 3 : 2;
      P.px(x, y, (y + Math.round(vn(x, 0, 24, 13) * 8)) % 11 === 0 && n > 0.4 ? MORK[4] : MORK[k]);
    }
    // ådrorna: glödande linjer som slingrar sig genom berget
    for (const [sx, sy, len, sd] of [[20, 20, 60, 1], [140, 12, 50, 2], [230, 30, 46, 3], [96, 60, 40, 4]]) { let x = sx, y = sy; for (let i = 0; i < len; i++) { x += 1; y += Math.round((ARK.hash(i, sd, 5) - 0.5) * 2.2); y = Math.max(2, Math.min(H - 3, y)); P.px(x % MW, y, i % 5 === 0 ? GLO[1] : GLO[3]); if (i % 3 === 0) P.px(x % MW, y + 1, GLO[4]); } }
    const F = Form(MW, H);
    wrap3((o) => {
      for (const [cx, bw, bh] of [[52, 26, 40], [150, 32, 50], [238, 22, 34]]) {
        const top = H - bh;
        // det mörka hålet, med svag glöd längst in
        for (let y = top; y < H; y++) for (let x = cx - bw / 2; x < cx + bw / 2; x++) { const dx = (x - cx) / (bw / 2), dy = (y - top) / bh; if (dy < 0.35 && dx * dx + ((0.35 - dy) / 0.35) ** 2 > 1) continue; const d = Math.abs(dx) * 0.6 + (1 - dy) * 0.3; P.px(Math.round(x + o), y, d < 0.22 && ARK.bayer(x, y) < 0.5 ? 0x4a2a2a : d < 0.35 ? 0x2a1a22 : 0x16101a); }
        // timret: två stolpar och en bjälke
        F.part(); F.rect(cx - bw / 2 - 2 + o, top + 6, 4, bh - 6, TIMMER, { rund: 'x' }); F.rect(cx + bw / 2 - 2 + o, top + 6, 4, bh - 6, TIMMER, { rund: 'x', dl: -0.15 });
        F.part(); F.rect(cx - bw / 2 - 5 + o, top + 3, bw + 10, 4, TIMMER, { rund: 'y', f: strimma(0.3, cx, 4) });
        F.part({ shadow: false }); lykta(F, cx + o, top + 7, 1, 0);
      }
    });
    F.bake({ into: P, outline: false });
    for (const [cx, cy, R] of [[52, 58, 26], [150, 50, 30], [238, 64, 22]]) for (let y = Math.max(0, cy - R); y < Math.min(H, cy + R); y++) for (let x = cx - R; x < cx + R; x++) { const d = Math.hypot(x - cx, (y - cy) * 1.3) / R, xx = ((x % MW) + MW) % MW, v = P.get(xx, y); if (d < 1 && ARK.bayer(x, y) < (1 - d) * 0.5 && v !== 0x16101a && v !== 0x2a1a22) P.px(xx, y, ARK.mix(v < 0 ? MORK[2] : v, 0xa86a3a, 0.35)); }   // lyktornas sken på berget
    for (let y = H - 22; y < H; y++) for (let x = 0; x < MW; x++) if (ARK.bayer(x, y) < (y - (H - 22)) / 26) P.px(x, y, 0x5a3a3a);   // glöddis mot marken
  }, false);
}
// mitten: stolpar med bjälkar, kristallklungor, gruvvagnen och lyktor som hänger i kedjor
function mMid() {
  return ART.spr('g5mid', MW, 112, (P) => {
    const base = 106, F = Form(MW, 112);
    // stenbank bakom
    for (let x = 0; x < MW; x++) { const hh = 8 + Math.abs(Math.sin(x * TAU * 4 + 2)) * 6 + ARK.hash(Math.floor(x / 3), 1, 6) * 5, top = Math.round(base - hh); for (let y = top; y < base + 2; y++) { const n = ARK.hash(Math.floor(x / 2), Math.floor(y / 2), 7); P.px(x, y, y - top < 1 ? BERG[2] : n < 0.3 ? MORK[3] : n > 0.85 ? BERG[3] : BERG[4]); } }
    wrap3((o) => {
      // stöttorna: två timrade ramar med snedsträvor och en tvärbjälke, en lykta hänger i varje
      for (const x of [14, 160]) {
        const top = 40;
        F.part(); F.rect(x + o, top, 7, base - top, TIMMER, { rund: 'x', f: strimma(0.3, x, 5, true) }); F.rect(x + 54 + o, top, 7, base - top, TIMMER, { rund: 'x', dl: -0.1, f: strimma(0.3, x + 1, 5, true) });
        F.part(); F.rect(x - 5 + o, top - 6, 71, 7, TIMMER, { rund: 'y', f: strimma(0.3, x + 2, 6) });
        F.part(); F.cap(x + 7 + o, top + 14, x + 18 + o, top + 1, 2, 2, TIMMER, { dl: -0.1 }); F.cap(x + 54 + o, top + 14, x + 43 + o, top + 1, 2, 2, TIMMER, { dl: -0.2 });
        F.part({ shadow: false }); for (const yy of [top - 4, top - 2]) { F.px(x + 3 + o, yy, STAL[1]); F.px(x + 57 + o, yy, STAL[1]); }
        F.part({ shadow: false }); for (let k = 0; k < 8; k++) F.px(x + 30 + o, top + 1 + k, k % 2 ? STAL[1] : STAL[3]);
        lykta(F, x + 30 + o, top + 9, 2, 0);
      }
      // kristallklungor vid foten
      for (const [x, k] of [[100, 1.25], [242, 1.05], [56, 0.6]]) { F.part({ shadow: false }); kristall(F, x + o, base, -6 * k, -18 * k, 3.4 * k); kristall(F, x + 5 * k + o, base + 1, 3 * k, -26 * k, 4 * k); kristall(F, x + 11 * k + o, base, 8 * k, -14 * k, 3 * k); kristall(F, x - 5 * k + o, base + 2, -9 * k, -8 * k, 2.2 * k); }
      // gruvvagnen med kristaller i
      const vx = 120 + o, vy = base - 2;
      F.part(); F.ell(vx + 4, vy + 1, 3, 3, STAL); F.ell(vx + 20, vy + 1, 3, 3, STAL, { dl: -0.1 });
      F.part(); F.poly([[vx - 2, vy - 14], [vx + 26, vy - 14], [vx + 23, vy - 2], [vx + 1, vy - 2]], RAST, { l: 0.25, bev: 0.4, f: (x) => (x % 6 === 0 ? -0.35 : 0) }); F.rect(vx - 3, vy - 15, 30, 2, STAL, { l: 0.4 });
      F.part({ shadow: false }); kristall(F, vx + 5, vy - 14, -1, -7, 2.4); kristall(F, vx + 11, vy - 14, 1, -10, 3); kristall(F, vx + 18, vy - 14, 3, -6, 2.2);
    });
    F.bake({ into: P, outline: false });
    // glöd runt lyktorna och kristallerna (rastrerad)
    for (const [cx, cy, R] of [[44, 56, 18], [190, 56, 18], [106, 88, 30], [250, 92, 24], [58, 100, 12]]) wrap3((o) => { for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) { const d = Math.hypot(x - cx, y - cy) / R; if (d < 1 && P.get(x + o, y) < 0 && ARK.bayer(x, y) < (1 - d) * 0.55) P.px(x + o, y, d < 0.45 ? 0xa86a3a : 0x6a4038); } });
  }, false);
}
// glödstoft som svävar sakta uppåt
function mStoft(seed) {
  return ART.spr('g5stoft:' + seed, MW, 64, (P) => { const r = ARK.rng(seed); for (let i = 0; i < 22; i++) { const x = Math.floor(r() * MW), y = Math.floor(r() * 64); P.px(x, y, GLO[i % 4 === 0 ? 0 : i % 3 === 0 ? 3 : 2]); if (i % 6 === 0) P.px(x + 1, y, GLO[4]); } }, false);
}
function mGround(gh) {
  return ART.spr('g5gnd:' + gh, MW, gh, (P) => {
    // gruvbotten: mörk och violett längst bak, varmare nära. Rälsen tvärs över, slipers, grus, kristallskärvor och
    // pölar som speglar glöden.
    const r = ARK.rng(gh * 7 + 3), FAR = [0x5a5468, 0x4c4658, 0x403a4c, 0x342e40, 0x2a2434, 0x201a2a], NEAR = [0x8a7a78, 0x786a6a, 0x665a5c, 0x544a4e, 0x443a40, 0x342c32];
    const pal = (k, t) => ARK.mix(FAR[k], NEAR[k], Math.round(Math.min(1, Math.max(0, (t - 0.06) / 0.7)) * 4) / 4);
    const r0 = Math.min(12, Math.round(gh * 0.12)), railY = [r0, r0 + 6];   // rälsen längst bak, precis framför stöttorna
    for (let y = 0; y < gh; y++) for (let x = 0; x < MW; x++) {
      const t = y / gh, n = vn(x, y * 2.2, 48, 31) * 0.6 + vn(x, y * 2.2, 12, 32) * 0.4, e = vn(x + 3, y * 2.2 + 5, 24, 33) - vn(x - 3, y * 2.2 - 5, 24, 33);
      let v = 0.5 + (n - 0.5) * 0.5 + e * 0.5 + (t - 0.5) * 0.15 + (ARK.hash(x, y, 9) - 0.5) * 0.06; if (y < 5) v -= (5 - y) * 0.07;
      const k = Math.max(0, Math.min(5, Math.floor((1 - v) * 6)));
      P.px(x, y, pal(k, t));
    }
    // pölar med glödens spegling
    for (const [px, pf, rx] of [[60, 0.72, 12], [190, 0.84, 16], [250, 0.58, 8]]) { const py = Math.round(pf * gh); for (let y = -3; y <= 3; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / 9 <= 1) wrap3((o) => P.px(px + x + o, py + y, y === -3 || (x * x) / (rx * rx) + (y * y) / 9 > 0.7 ? 0x2a2232 : (x + y * 3) % 7 === 0 ? GLO[2] : (ARK.bayer(x, y) < 0.35 ? 0x6a4a40 : 0x3a2e3e))); }
    // slipers och räls
    for (let x = 0; x < MW; x += 9) { for (let y = railY[0] - 2; y <= railY[1] + 2; y++) for (let k = 0; k < 4; k++) P.px(x + k, y, y === railY[0] - 2 ? TIMMER[1] : k === 3 ? TIMMER[4] : TIMMER[2 + (y % 2)]); }
    for (const ry of railY) for (let x = 0; x < MW; x++) { P.px(x, ry - 1, STAL[x % 13 === 0 ? 0 : 1]); P.px(x, ry, STAL[3]); P.px(x, ry + 1, 0x1e1824); }
    // grus och kolbitar
    for (let i = 0; i < 70; i++) { const x = Math.floor(r() * MW), y = 6 + Math.floor(r() * (gh - 8)); if (Math.abs(y - railY[0]) < 3 || Math.abs(y - railY[1]) < 3) continue; wrap3((o) => { P.px(x + o, y, i % 3 ? 0x2a2430 : 0xa89a90); P.px(x + o + 1, y, i % 3 ? 0x1e1824 : 0x7a6e6a); P.px(x + o, y + 1, pal(5, y / gh)); }); }
    // stenblock och kristallskärvor
    const F = Form(MW, gh);
    wrap3((o) => {
      for (const [x, yf, rx] of [[22, 0.62, 8], [120, 0.92, 10], [228, 0.22, 6], [276, 0.8, 7], [84, 0.4, 5], [180, 0.7, 6], [250, 0.5, 4]]) { const y = Math.round(yf * gh), ry = Math.round(rx * 0.6); P.ellips(x + o + 2, y + ry - 1, rx + 1, 2, pal(5, yf)); F.part(); F.ell(x + o, y, rx, ry, BERG, { f: brus(0.22, x, 2, 2), flat: 0.3 }); F.ell(x + o + rx * 0.5, y + 1, rx * 0.5, ry * 0.7, BERG, { dl: -0.12 }); }
      for (const [x, yf, l] of [[96, 0.66, 8], [160, 0.5, 6], [36, 0.9, 10], [210, 0.95, 7], [268, 0.42, 5], [60, 0.3, 5], [140, 0.82, 9], [232, 0.62, 6], [12, 0.46, 6]]) { const y = Math.round(yf * gh); F.part({ shadow: false }); kristall(F, x + o, y, -2, -l, 1.8); kristall(F, x + o + 3, y + 1, 2, -l * 0.6, 1.4); }
      // en lykta som tappats i gruset
      F.part(); lykta(F, 140 + o, Math.round(gh * 0.66), 1, 0);
    });
    F.bake({ into: P });
  }, false);
}
export function drawMines(c, x0, y0, w, h, gy, t) {
  const lay = lager(c, x0, w);
  lay(himmel('g5sky', gy + 4, [0x120e18, 0x1a1422, 0x241a2c, 0x30212e, 0x402a34, 0x58383a]), y0);
  lay(mFar(), y0 + gy - 88, 0); lay(mGround(h - gy), y0 + gy); lay(mMid(), y0 + gy + 4 - 108, 0); lay(mCeil(), y0 - 2, 0);
  // lyktornas lågor fladdrar
  const fl = Math.floor(t * 7) % 3;
  if (fl) for (const xx of [52, 144, 236]) { for (let off = -MW; off < w + MW; off += MW) { const x = Math.round(x0 + xx + off), y = Math.round(y0 + gy + 4 - 108 + 24 + 9); if (x < x0 - 4 || x > x0 + w + 4) continue; c.fillStyle = fl === 1 ? '#fff4b0' : '#ffd060'; c.fillRect(x - 1, y - 1, 1, 1); } }
  for (const [sd, sp, dr] of [[5, 3, 0], [9, 5, 120]]) { const up = (t * sp) % 64; for (let k = -1; k < Math.ceil(h / 64) + 1; k++) lay(mStoft(sd), y0 + k * 64 - up + 64, dr + Math.sin(t * 0.4 + sd) * 8); }
}

// ======================================================================= KARTSIDAN
// gruvornas karta: en grotta i genomskärning med gångar, stegar, en underjordisk sjö och lyktor. Platserna (MAP_REG
// i art.js) står på avsatserna. Lyktormens bo längst ned.
export const GLOD_ENTRY = [0.5, 0.06];   // där schaktet kommer ner från staden
const HYLLOR = [[0.22, 0.29, 0.15], [0.5, 0.27, 0.16], [0.8, 0.3, 0.14], [0.3, 0.52, 0.16], [0.7, 0.52, 0.16], [0.16, 0.75, 0.13], [0.52, 0.78, 0.18], [0.84, 0.76, 0.13]];
export function glodMapBg(w, h) {
  return ART.spr(`gkarta:${w}:${h}`, w, h, (P) => {
    const X = (f) => Math.round(f * w), Y = (f) => Math.round(f * h);
    // berget: mörkt, med skikt och ådror
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = vn(x % MW, y * 1.4, 24, 41) * 0.6 + vn(x % MW, y * 1.4, 12, 42) * 0.4; P.px(x, y, (y + Math.round(n * 10)) % 13 === 0 ? MORK[4] : n > 0.64 ? MORK[1] : n < 0.34 ? MORK[3] : MORK[2]); }
    // grottrummen: håligheter runt avsatserna (luft = mörkare men varmare)
    const room = (x, y) => { let m = 0; for (const [u, v, rr] of HYLLOR) { const d = ((x / w - u) / (rr * 1.15)) ** 2 + ((y / h - v + 0.07) / 0.11) ** 2; m = Math.max(m, 1 - d); } return m; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const m = room(x, y) + (vn(x % MW, y, 12, 43) - 0.5) * 0.2; if (m > 0) P.px(x, y, m > 0.5 ? 0x2a1e26 : m > 0.2 ? 0x241a24 : (ARK.bayer(x, y) < 0.5 ? 0x241a24 : MORK[3])); }
    // schaktet ner från staden, med stege
    { const cx = X(GLOD_ENTRY[0]); for (let y = 4; y < Y(0.2); y++) for (let x = cx - 6; x <= cx + 6; x++) P.px(x, y, Math.abs(x - cx) > 4 ? MORK[4] : 0x1e161e); for (let y = 6; y < Y(0.2); y += 3) { for (let x = cx - 3; x <= cx + 3; x++) P.px(x, y, TIMMER[2]); } for (let y = 4; y < Y(0.2); y++) { P.px(cx - 4, y, TIMMER[1]); P.px(cx + 4, y, TIMMER[3]); } }
    // den underjordiska sjön längst ned
    for (let y = Y(0.88); y < h; y++) for (let x = 0; x < w; x++) { const d = y - Y(0.88); if (vn(x % MW, 0, 24, 44) * 6 > d) continue; P.px(x, y, d < 3 ? 0x2a3a5a : ((x + y * 3) % 11 === 0 ? 0x6a8ab0 : 0x1e2840)); }
    // gångar mellan avsatserna (räls) och stegar
    const gang = (a, b) => { const [u0, v0] = HYLLOR[a], [u1, v1] = HYLLOR[b], n = Math.max(Math.abs(X(u1) - X(u0)), Math.abs(Y(v1) - Y(v0))); for (let i = 0; i <= n; i++) { const t = i / n, x = Math.round(X(u0) + (X(u1) - X(u0)) * t), y = Math.round(Y(v0) + (Y(v1) - Y(v0)) * t); for (let k = -3; k <= 1; k++) P.px(x, y + k, k === 1 ? MORK[4] : 0x221820); P.px(x, y, STAL[2]); if (i % 4 === 0) P.px(x, y + 1, TIMMER[2]); } };
    gang(0, 1); gang(1, 2); gang(0, 3); gang(2, 4); gang(3, 4); gang(3, 5); gang(4, 7); gang(5, 6); gang(6, 7); gang(1, 6);
    // lyktornas sken i varje rum
    for (const [u, v, rr] of HYLLOR) { const cx = X(u), cy = Y(v) - 12, R = X(rr) * 0.9; for (let y = Math.round(cy - R * 0.6); y < cy + R * 0.6; y++) for (let x = Math.round(cx - R); x < cx + R; x++) { const d = Math.hypot((x - cx) / R, (y - cy) / (R * 0.6)); if (d < 1 && ARK.bayer(x, y) < (1 - d) * 0.6) P.px(x, y, d < 0.4 ? 0x7a4a34 : 0x4a3030); } }
    const F = Form(w, h);
    for (const [i, [u, v, rr]] of HYLLOR.entries()) {
      const cx = X(u), cy = Y(v), rx = X(rr), r = ARK.rng(i * 17 + 5);
      F.part(); F.ell(cx, cy + 2, rx, 5, BERG, { flat: 0.6, f: brus(0.25, i, 2, 2) });
      F.part({ shadow: false }); F.ell(cx, cy, rx * 0.9, 3, ramp(0x6a5a5a, 5, { cool: 270 }), { flat: 0.8, dl: 0.1, f: brus(0.2, i, 3, 1) });
      // stöttor och kristaller vid varje avsats
      F.part(); F.rect(cx - rx + 3, cy - 16, 3, 16, TIMMER, { rund: 'x' }); F.rect(cx + rx - 6, cy - 16, 3, 16, TIMMER, { rund: 'x', dl: -0.1 }); F.part(); F.rect(cx - rx + 1, cy - 18, rx * 2 - 2, 3, TIMMER, { rund: 'y' });
      F.part({ shadow: false }); lykta(F, cx, cy - 15, 1, 0);
      F.part({ shadow: false }); kristall(F, cx + rx - 12 + Math.round(r() * 4), cy, -2, -9 - Math.round(r() * 5), 2.2); kristall(F, cx - rx + 10, cy, 2, -7, 1.8);
    }
    // Lyktormens bo: ett hål med ben och en stor kristall
    { const cx = X(0.52), cy = Y(0.94); F.part({ shadow: false }); F.ell(cx, cy, 16, 4, ramp(0x2a1a24, 4), { flat: 0.8, dl: -0.4 }); kristall(F, cx - 18, cy + 2, -3, -14, 3); kristall(F, cx + 19, cy + 1, 4, -10, 2.4); }
    F.bake({ into: P });
    // ram: nattblå sten med guldlist, som de andra kartorna
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = Math.min(x, y, w - 1 - x, h - 1 - y); if (e > 3) continue; P.px(x, y, e === 0 ? 0x2a1c1e : e === 1 ? (x === 1 || y === 1 ? 0x55669c : 0x2a3358) : e === 2 ? 0xd8a030 : 0x1c1a24); }
  }, false);
}
// det som rör sig på kartsidan: lyktornas lågor och glödstoft
export function glodLive(c, x0, y0, w, h, t) {
  const X = (f) => Math.round(f * w), Y = (f) => Math.round(f * h);
  c.save(); c.beginPath(); c.rect(x0 + 3, y0 + 3, w - 6, h - 6); c.clip();
  HYLLOR.forEach(([u, v], i) => { const f = Math.floor(t * 6 + i) % 3; c.fillStyle = f ? '#fff4b0' : '#ffd060'; c.fillRect(x0 + X(u) - 1, y0 + Y(v) - 9, 1, 1); });
  for (let i = 0; i < 14; i++) { const p = (t * 0.06 + i * 0.137) % 1, x = x0 + Math.round(((i * 53) % 97) / 97 * w + Math.sin(t * 0.5 + i) * 4), y = y0 + Math.round(h * (1 - p)); c.fillStyle = i % 3 ? '#ffc048' : '#fff6c8'; c.fillRect(x, y, 1, 1); }
  c.restore();
}
// gruvans ingång på huvudkartan (16×14): timrad port in i en kulle, med en lykta
export function glodPort() {
  return ART.spr('gport', 20, 16, (P) => {
    const F = Form(20, 16);
    F.part(); F.ell(10, 12, 9.5, 7, BERG, { f: brus(0.25, 3, 2, 2) });
    F.part({ shadow: false }); F.poly([[6, 15], [6, 9], [10, 6], [14, 9], [14, 15]], ramp(0x1a1218, 4), { l: -0.5, bev: 0 });
    F.part(); F.rect(5, 8, 2, 8, TIMMER, { rund: 'x' }); F.rect(13, 8, 2, 8, TIMMER, { rund: 'x', dl: -0.1 }); F.rect(4, 6, 12, 2, TIMMER, { rund: 'y' });
    F.pxs(0xffd060, 10, 12, 9, 13); F.px(10, 11, 0xfff4b0); F.pxs(0xe8902c, 11, 13, 10, 14);
    F.part({ shadow: false }); kristall(F, 3, 14, -1, -4, 1.2); kristall(F, 17, 14, 1, -5, 1.2);
    F.bake({ into: P });
  }, false);
}

// kartsidan: H = skärmens hjälpare (screens.js skickar dem, så att den här filen inte behöver importera screens.js)
const spotG = (q) => { const sp = ART.MAP_REG.mines.spots; return sp[(+q.id || q.qi) % sp.length]; };
G.glodMapBg = glodMapBg;
G.glodGate = (c, x, y) => { shadow(c, x, y + 1, 9, 1); c.drawImage(glodPort(), Math.round(x - 10), Math.round(y - 15)); };
G.glodPage = (c, H) => {
  const a = H.area();
  rect(c, 0, a.y, V.W, a.h, PAL.nat3);
  const { mw, mh, my, X, Y } = H.mapGeom(a), open = regionOpen(GLOD);
  blit(c, glodMapBg(mw, mh), 0, my);
  glodLive(c, 0, my, mw, mh, G.t);
  if (open) hit(3, my + 3, mw - 6, mh - 6, () => G.show('region', { r: GLOD }));
  else rect(c, 3, my + 3, mw - 6, mh - 6, 'rgba(14,10,22,0.55)');
  for (const q of S.board.notes) { if (q.r !== GLOD) continue; const s = spotG(q); H.noteFlag(c, q, X(s[0]), Y(s[1])); }
  for (const p of S.parties) if (p.q.r === GLOD) H.partyWalk(p, [GLOD_ENTRY, [0.5, 0.2], spotG(p.q)], X, Y, c, 'in');
  const nm = L(REGIONS[GLOD].name), tw = textW(nm) + 10;
  H.plaque(c, mw / 2 - tw / 2 + 30, my + 9, tw, 13, !open);
  text(c, nm, Math.round(mw / 2 + 30), my + 12, { align: 'c', color: open ? PAL.gul0 : PAL.nat0, shadow: PAL.nat4 });
  if (!open) {
    H.lockMark(c, Math.round(mw / 2), my + Math.round(mh / 2) - 36, REGIONS[GLOD].rep);
    const bx = a.x + 14, bw = a.w - 28;
    panel(c, bx, my + mh / 2, bw, 46, 'wood');
    para(c, L(['The old mines deep under Lanternfall, where the town got its light. Opens at {0} reputation (now {1}).', 'De gamla gruvorna djupt under Lanternfall, där staden fick sitt ljus. Öppnas vid {0} i rykte (nu {1}).'], REGIONS[GLOD].rep, S.rep), bx + 6, my + mh / 2 + 5, bw - 12, { color: PAL.pap0, align: 'c' });
  }
  H.mapSign(c, a.x + 4, my + mh - 20, L(['Home lands', 'Hemlandet']), () => { G.mapPage = 'home'; }, { icon: 'back' });
  H.repPanel(c, a, my + mh + 6);
};
void KRIS;
