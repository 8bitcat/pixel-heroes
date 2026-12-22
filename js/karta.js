// Världskartan i den målade stilen (Carl 18 dec: «detta måste snyggas till i samma stil»). Hemlandet med Lanternfall
// och de fyra områdena, Himlaruinernas sida, molntäcket över låsta områden och det som rör sig på kartan (kvarnen,
// röken, fyrens ljus, glittret, molnen). Samma paletter, ljus uppifrån vänster och skuggning som stridsbakgrunderna
// (angsmark.js, myr.js, kust.js, sot.js, ruiner.js). Allt ritas 1:1 i kod och cachas per storlek.
import * as ART from './art.js';
import { Form, ramp, brus, strimma } from './form.js';

const ARK = window.ARK;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
// värdebrus (går inte runt)
const N = (x, y, cell, seed) => {
  const gx = x / cell, gy = y / cell, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), h = (a, b) => ARK.hash(a, b, seed);
  return (h(ix, iy) * (1 - sx) + h(ix + 1, iy) * sx) * (1 - sy) + (h(ix, iy + 1) * (1 - sx) + h(ix + 1, iy + 1) * sx) * sy;
};
const fb = (x, y, s) => N(x, y, 34, s) * 0.5 + N(x, y, 17, s + 1) * 0.3 + N(x, y, 8, s + 2) * 0.2;

// ---------- paletter (ljus → mörk), samma toner som stridsbakgrunderna ----------
const GRON = [0xb2be64, 0x96aa52, 0x7c9644, 0x64803a, 0x4e6a32, 0x3c542c];
const MYR = [0x8a9258, 0x74804e, 0x5f6e46, 0x4d5c40, 0x3e4b3a, 0x303b34];
const MVAT = [0x9aa88c, 0x5a726a, 0x3e5654, 0x304448, 0x26363c], LERA = [0x6e6446, 0x5a513c, 0x474032];
const SAND = [0xead6a2, 0xd8c28c, 0xc2aa78, 0xa88f64, 0x8c7654, 0x725f47];
const HAV = [0xb4dcd0, 0x7cbcbc, 0x5a9eac, 0x48849c, 0x3c6c8c, 0x32587a];
const ASKA = [0x968a84, 0x82746f, 0x6e6162, 0x5c5056, 0x4a4049, 0x3a323c];
const LAVA = [0xffe890, 0xffc050, 0xf8943c, 0xd9532b, 0x9a3420, 0x5a2428];
const JORD = [0xc4a878, 0xa88c5e, 0x8c7048, 0x6c5a3c, 0x4e4630];
const NAT = [0x7a8cc0, 0x55669c, 0x3c4a7a, 0x2a3358, 0x1c2240], GUL = [0xfff0a0, 0xf6d050, 0xd8a030, 0xa87020], KONTUR = 0x2a1c1e;
const STEN = ramp(0x8c8a80, 6, { cool: 250 }), MUR = ramp(0xa49c8c, 6, { cool: 255 }), BARK = ramp(0x5e4634, 5, { cool: 275 }), DOD = ramp(0x4e443a, 5, { cool: 265 });
const LOV = [ramp(0x3f6a36, 6, { cool: 215, warm: 70 }), ramp(0x557a3a, 6, { cool: 215, warm: 70 }), ramp(0x4a7044, 6, { cool: 215, warm: 70 })];
const GRAN = ramp(0x34584a, 5, { cool: 220 }), MOSS = ramp(0x66783a, 5);
const TEGEL = ramp(0xa8503c, 5, { cool: 310 }), SKIFFER = ramp(0x56688c, 5, { cool: 262 }), OCKRA = ramp(0xb08a48, 5, { cool: 300 }), HALM = ramp(0x8a7c48, 5, { cool: 260 });
const KALK = ramp(0xd4c8ac, 5, { mid: 1, cool: 270 }), TRA = ramp(0x7a5c44, 5, { cool: 275 }), MORKT = ramp(0x4e3c34, 5, { cool: 270 }), SEGEL = ramp(0xc4bca0, 5, { mid: 1, cool: 260 });
const VIN = ramp(0x9c3a38, 5, { cool: 320 }), GULD = ramp(0xc8a040, 5, { cool: 300, warm: 55 }), INK = ramp(0x241e2a, 4);
const BAS = ramp(0x4a3e46, 6, { cool: 268, lite: 0.5 }), BEN = ramp(0xc8c0a0, 5, { mid: 1, cool: 290 });
const MARM = ramp(0xc4bcac, 6, { cool: 258, mid: 2 }), HSTEN = ramp(0x8a8894, 6, { cool: 258 }), HJORD = ramp(0x6a5a50, 5, { cool: 270 });
const HGRAS = ramp(0x6a8a3e, 6, { cool: 215, warm: 70 }), GLOV = [ramp(0xc8a040, 6, { cool: 20, warm: 55 }), ramp(0xd8b858, 6, { cool: 20, warm: 55 })];
const MOLN = [0xffffff, 0xf0f4f6, 0xd8e4ee, 0xbcd0e4, 0xa0bcd8];
const DIS = {
  fen: [0xd6dcc8, 0xbcc8b6, 0xa2b0a2, 0x8a9a92, 0x748482], coast: [0xf8f4e8, 0xe4eaea, 0xcad8de, 0xb0c4d2, 0x96aec2],
  cinder: [0xc8b8ae, 0xac9c9c, 0x8e7e88, 0x726472, 0x5a4e5e], sky: [0xffffff, 0xf0f4f6, 0xd8e4ee, 0xbcd0e4, 0xa0bcd8],
};
const lovf = (seed) => (x, y) => brus(0.5, seed, 2, 2)(x, y) + brus(0.22, seed + 1)(x, y);

// ---------- kartans mått och vägar ----------
// kartan växer med skärmen (ryktesrutan under ska alltid få plats)
export const mapH = (areaH) => clamp(areaH - 62, 208, 330);
// vägarna från Lanternfalls portar till varje områdes skylt (normaliserade punkter); grupperna går längs dem
export const ROADS = {
  meadow: [[0.5, 0.58], [0.47, 0.64], [0.42, 0.7], [0.4, 0.76]],
  fen: [[0.41, 0.46], [0.35, 0.4], [0.27, 0.34], [0.18, 0.3]],
  coast: [[0.605, 0.525], [0.67, 0.56], [0.74, 0.61], [0.8, 0.64]],
  cinder: [[0.58, 0.45], [0.62, 0.38], [0.67, 0.3], [0.72, 0.22]],
  sky: [[0.495, 0.435], [0.475, 0.35], [0.455, 0.26], [0.46, 0.185]],
};
const EXTRA = [[[0.4, 0.76], [0.37, 0.85], [0.31, 0.93], [0.27, 1.02]], [[0.8, 0.64], [0.84, 0.63], [0.875, 0.615]]];
// en punkt t (0–1) längs en bruten linje, med riktningen i x
export function along(pts, t) {
  let tot = 0; const L = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let d = clamp(t, 0, 1) * tot;
  for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const k = L[i] ? Math.min(1, d / L[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k, pts[i + 1][0] - pts[i][0]]; } d -= L[i]; }
  return [pts[0][0], pts[0][1], 0];
}
// mjuk kurva genom punkterna (Catmull-Rom), i bildpunkter
function kurva(pts, n = 26) {
  const out = [], P = (i) => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n; k++) {
    const t = k / n, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), q = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
    out.push([q(0), q(1)]);
  }
  out.push(pts[pts.length - 1]); return out;
}
// landets form: områdena som fält (> 0 = inne) över förvridna koordinater, så att gränserna blir ojämna
function geo(w, h) {
  const warp = (x, y) => [x / w + (N(x, y, 34, 1) - 0.5) * 0.06 + (N(x, y, 11, 2) - 0.5) * 0.022, y / h + (N(x, y, 34, 3) - 0.5) * 0.05 + (N(x, y, 11, 4) - 0.5) * 0.018];
  const bump = (t) => (Math.abs(t) < 1 ? Math.cos(t * Math.PI / 2) ** 2 : 0);
  const shore = (v) => 0.888 + 0.012 * Math.sin(v * 13 + 1) + 0.045 * bump((v - 0.445) / 0.05) - 0.065 * bump((v - 0.765) / 0.09) + Math.max(0, 0.43 - v) * 2;
  const rr = (a, b, r) => r - Math.hypot(Math.max(a, 0), Math.max(b, 0));
  const F = {
    sea: (u, v) => u - shore(v),
    fen: (u, v) => rr(u - 0.265, v - 0.445, 0.085),
    cinder: (u, v) => rr(0.615 - u, v - 0.285, 0.085),
    coast: (u, v) => rr(0.78 - u, 0.475 - v, 0.08),
  };
  return { warp, F, shore };
}
// fasta platser på kartan (bildpunkter), delas av bakgrunden och det som rör sig
function platser(w, h) {
  const X = (f) => Math.round(f * w), Y = (f) => Math.round(f * h);
  return { X, Y, town: [X(0.5), Y(0.5)], mill: [X(0.075), Y(0.74)], volc: [X(0.82), Y(0.085)], light: [X(0.925), Y(0.455)], wreck: [X(0.94), Y(0.765)], hut: [X(0.2), Y(0.225)], gate: [X(0.46), Y(0.105)], pond: [X(0.53), Y(0.81)] };
}
const inPoly = (pts, px, py) => { let ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins; } return ins; };
// ramen: nattblå sten med en guldlist, som stridspanelen
function ram(P, w, h) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const e = Math.min(x, y, w - 1 - x, h - 1 - y); if (e > 3) continue;
    if (e === 0) P.px(x, y, KONTUR); else if (e === 1) P.px(x, y, (x === 1 || y === 1) ? NAT[1] : NAT[3]); else if (e === 2) P.px(x, y, GUL[2]); else P.px(x, y, 0x1c1a24, 0.45);
  }
  for (const [cx, cy] of [[1, 1], [w - 4, 1], [1, h - 4], [w - 4, h - 4]]) { P.rect(cx, cy, 3, 3, GUL[1]); P.px(cx, cy, GUL[0]); P.px(cx + 2, cy + 2, GUL[3]); }
}

// ======================================================================= SMÅ BYGGSTENAR
function trad(F, x, y, seed) {
  const k = seed % 3, r = 3 + (seed % 2) * 0.6;
  F.part(); F.rect(x, y - 3, 2, 3, BARK, { l: 0.1, bev: 0.3 });
  F.part(); F.ell(x + 0.5, y - 6, r + 0.4, r, LOV[k], { f: lovf(seed) }); F.ell(x - 1.2, y - 7.4, r * 0.55, r * 0.5, LOV[k], { dl: 0.18, f: lovf(seed + 5) });
}
function gran(F, x, y, seed) {
  F.part(); F.rect(x, y - 2, 1, 2, BARK, { l: -0.2, bev: 0 });
  F.part(); for (let k = 0; k < 3; k++) F.poly([[x - 3 + k * 0.6, y - 2 - k * 3], [x + 4 - k * 0.6, y - 2 - k * 3], [x + 0.5, y - 7 - k * 3]], GRAN, { l: 0.2 - (seed % 2) * 0.1, bev: 0.3 });
}
function dottrad(P, x, y, hgt, seed) {
  const r = ARK.rng(seed), lean = Math.round((r() - 0.5) * 4), D = [0x7a6e5c, 0x4e443a, 0x2e2a2c], tx = (k) => x + Math.round(lean * k / hgt);
  for (let k = 0; k <= hgt; k++) { P.px(tx(k), y - k, D[1]); if (k < hgt * 0.6) P.px(tx(k) - 1, y - k, D[0]); if (k < 3) P.px(tx(k) + 1, y - k, D[2]); }
  const a = Math.round(hgt * 0.5), b = Math.round(hgt * 0.72);
  P.linje(tx(a) - 1, y - a, tx(a) - 4, y - a - 3, D[1]); P.px(tx(a) - 5, y - a - 4, D[0]); P.px(tx(a) - 4, y - a - 5, D[1]);
  P.linje(tx(b) + 1, y - b, tx(b) + 4, y - b - 3, D[2]); P.px(tx(b) + 4, y - b - 4, D[1]); P.px(tx(b) + 5, y - b - 2, D[2]);
  P.px(tx(hgt) - 1, y - hgt - 1, D[1]); P.px(tx(hgt) + 1, y - hgt - 1, D[2]);
  if (seed % 2) { P.px(tx(a) - 3, y - a - 1, 0x66783a); P.px(tx(a) - 3, y - a, 0x4e5e34); P.px(tx(b) + 3, y - b - 1, 0x66783a); }
}
function hus(F, x, y, wd, hg, R, o = {}) {   // (x, y) = väggens nedre vänstra hörn
  F.part(); F.rect(x, y - hg, wd, hg, o.wall || KALK, { l: 0.3, bev: 0.22 });
  F.px(x + 1, y - 2, 0xf0c860); if (wd > 6) F.px(x + wd - 2, y - 2, 0xf0c860); F.t(x + (wd >> 1), y - 1, INK, 1); F.t(x + (wd >> 1), y - 2, TRA, 2);
  const rh = o.rh || 4;
  F.part({ shadow: false }); F.poly([[x - 1, y - hg + 1], [x + wd + 1, y - hg + 1], [x + wd - 1, y - hg - rh + 1], [x + 1, y - hg - rh + 1]], R, { l: 0.25, bev: 0.3, f: strimma(0.28, x + y, 2) });
  F.addLine(x + 1, y - hg - rh + 1, x + wd - 2, y - hg - rh + 1, 0.3);
  if (o.sk) { F.rect(x + wd - 3, y - hg - rh - 1, 2, 3, MUR, { l: 0.2, bev: 0.2 }); }
}
function torn(F, x, y, hgt, R = SKIFFER) {   // rundtorn med spetstak, foten i (x, y)
  F.part(); F.rect(x - 3, y - hgt, 6, hgt + 1, MUR, { rund: 'x', f: brus(0.12, x, 2, 2) }); F.t(x - 1, y - hgt + 4, INK, 1); F.t(x - 1, y - hgt + 5, INK, 1);
  F.rect(x - 4, y - hgt - 1, 8, 2, MUR, { l: 0.35, bev: 0.3 });
  F.part({ shadow: false }); F.poly([[x - 4, y - hgt - 1], [x + 4, y - hgt - 1], [x, y - hgt - 7]], R, { l: 0.2, bev: 0.35 }); F.addLine(x - 2, y - hgt - 3, x - 1, y - hgt - 5, 0.3);
}
// ett berg/en vulkan: rad för rad, ljus vänstersida, åsar längs sluttningen
function berg(F, cx, top, hw, hh, R, o = {}) {
  F.part({ shadow: false });
  for (let y = 0; y <= hh; y++) {
    const t = y / hh, half = (o.tw || 1.5) + (hw - (o.tw || 1.5)) * Math.pow(t, o.pow || 1.15) + (N(y * 3, cx, 6, 61 + cx) - 0.5) * 2.4;
    for (let x = -Math.round(half); x <= Math.round(half); x++) {
      const s = x / Math.max(1, half), rid = N((cx + x) + y * 0.7 * (s < 0 ? -1 : 1), y * 0.35, 4, 62 + cx);
      let i = s < -0.3 ? 1 : s < 0.15 ? 2 : s < 0.6 ? 3 : 4; i += rid > 0.64 ? 1 : rid < 0.32 ? -1 : 0;
      if (o.snow && t < o.snow + (rid - 0.5) * 0.2) i = s < 0.1 ? 0 : 1;
      F.t(cx + x, top + y, R, clamp(i, 0, R.length - 1));
    }
  }
}

// ======================================================================= LANTERNFALL
function stad(P, F, tx, ty) {
  const RX = 25, RY = 13, cy = ty + 3, WH = 6, ey = (x) => Math.round(RY * Math.sqrt(Math.max(0, 1 - (x * x) / (RX * RX))));
  P.skugga(tx + 5, cy + 6, RX + 3, RY + 2, 0.3);
  const GARD = [0xd0c4a6, 0xbcb092, 0xa49a80, 0x8c8470];
  for (let y = -RY; y <= RY; y++) for (let x = -RX; x <= RX; x++) if ((x * x) / (RX * RX) + (y * y) / (RY * RY) <= 1) { const n = ARK.hash((tx + x) >> 1, (cy + y) >> 1, 51); P.px(tx + x, cy + y, GARD[n < 0.5 ? 1 : n < 0.8 ? 0 : 2]); if ((x + y * 2) % 5 === 0 && n < 0.4) P.px(tx + x, cy + y, GARD[3]); }
  const mur = (front) => {
    F.part({ shadow: !front });
    for (let x = -RX; x <= RX; x++) {
      const yy = front ? cy + ey(x) : cy - ey(x), tone = x < -RX * 0.35 ? 1 : x < RX * 0.35 ? 2 : 3;
      for (let k = 0; k < WH; k++) { const y = yy - WH + 1 + k + (front ? 1 : 0); F.t(tx + x, y, MUR, clamp(tone + (k === 0 ? -1 : k === WH - 1 ? 1 : 0) + (((x + (k >> 1) * 3) % 6 === 0 && k % 2) ? 1 : 0), 0, 5)); }
      if ((x + RX) % 3 !== 2) F.t(tx + x, yy - WH + (front ? 1 : 0), MUR, Math.max(0, tone - 1));
    }
  };
  mur(false);
  for (let k = -2; k <= 1; k++) for (let j = 0; j < 4; j++) F.t(tx + k, cy - RY - j + 0, INK, k === -2 || j === 3 ? 2 : 1);   // norra porten
  torn(F, tx - 17, cy - 9, 9); torn(F, tx + 17, cy - 9, 9, TEGEL);
  hus(F, tx - 14, cy - 3, 7, 4, TEGEL, { sk: 1 }); hus(F, tx + 5, cy - 4, 8, 4, SKIFFER); hus(F, tx + 13, cy - 1, 6, 4, OCKRA);
  // gillets torn med lyktan högst upp
  { const gx = tx - 3, gy = cy + 1;
    F.part(); F.rect(gx - 4, gy - 9, 10, 9, MUR, { l: 0.3, bev: 0.25, f: brus(0.14, 5, 3, 2) }); F.t(gx, gy - 1, INK, 1); F.t(gx + 1, gy - 1, INK, 1); F.t(gx, gy - 2, INK, 1); F.t(gx + 1, gy - 2, INK, 2); F.px(gx - 2, gy - 5, 0xf0c860); F.px(gx + 3, gy - 5, 0xf0c860);
    F.part({ shadow: false }); F.poly([[gx - 5, gy - 8], [gx + 7, gy - 8], [gx + 5, gy - 12], [gx - 3, gy - 12]], SKIFFER, { l: 0.25, bev: 0.3, f: strimma(0.25, 3, 2) });
    F.part(); F.rect(gx - 1, gy - 22, 5, 12, MUR, { rund: 'x', f: brus(0.12, 6, 2, 2) }); F.rect(gx - 2, gy - 23, 7, 2, MUR, { l: 0.4, bev: 0.3 });
    F.rect(gx - 1, gy - 26, 5, 3, ramp(0xf0c860, 4, { mid: 1 }), { l: 0.5, bev: 0.2 }); F.px(gx + 1, gy - 25, 0xfff8d8); F.t(gx - 1, gy - 26, INK, 1); F.t(gx + 3, gy - 26, INK, 1);
    F.part({ shadow: false }); F.poly([[gx - 2, gy - 26], [gx + 5, gy - 26], [gx + 1.5, gy - 32]], ramp(0x3d5c98, 5, { cool: 262 }), { l: 0.2, bev: 0.35 }); F.px(gx + 1, gy - 33, GUL[1]); }
  hus(F, tx - 21, cy + 3, 6, 4, SKIFFER); hus(F, tx + 15, cy + 5, 7, 4, TEGEL, { sk: 1 });
  torn(F, tx - RX, cy + 1, 9, TEGEL); torn(F, tx + RX, cy + 1, 9);
  hus(F, tx - 13, cy + 9, 8, 4, OCKRA); hus(F, tx + 5, cy + 10, 7, 4, SKIFFER, { sk: 1 });
  for (const [dx, dy] of [[-6, 6], [9, 3], [-2, 9]]) { F.part(); F.ell(tx + dx, cy + dy - 2, 2, 2, LOV[1], { f: lovf(dx) }); }   // träd på torget
  mur(true);
  for (let k = -2; k <= 2; k++) for (let j = 0; j < 5; j++) if (!(j === 4 && Math.abs(k) === 2)) F.t(tx + k, cy + RY + 1 - j, INK, Math.abs(k) === 2 ? 2 : 1);   // södra porten
  for (let j = 0; j < 4; j++) F.t(tx, cy + RY + 1 - j, TRA, 3);
  torn(F, tx - 15, cy + 12, 8); torn(F, tx + 15, cy + 12, 8, TEGEL);
}

// ======================================================================= HEMLANDET
export function mapBg(w, h) {
  return ART.spr(`karta:${w}:${h}`, w, h, (P) => {
    const G = geo(w, h), A = platser(w, h), { X, Y } = A, B = new Uint8Array(w * h);   // B: 0 äng, 1 myr, 2 kust, 3 sot, 4 hav, 5 myrvatten, 7 åker, 8 väg, 9 upptaget
    const keep = [...ART.MAP_REG.fen.spots, ART.MAP_REG.fen.c].map(([u, v]) => [X(u), Y(v)]).concat([[A.hut[0], A.hut[1] - 4]]);
    const pool = (x, y) => { let k = 0; for (const [kx, ky] of keep) { const d = Math.hypot(x - kx, (y - ky) * 1.3); if (d < 11) k = Math.max(k, 1 - d / 11); } return N(x, y * 1.7, 19, 31) * 0.65 + N(x, y * 1.7, 8, 32) * 0.35 - k * 0.3; };
    const [vx, vy] = A.volc;
    // ---------- marken ----------
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const [u, v] = G.warp(x, y), s = G.F.sea(u, v), i = y * w + x;
      const n = fb(x, y * 1.5, 11), e = N(x + 2, (y + 2) * 1.4, 15, 14) - N(x - 2, (y - 2) * 1.4, 15, 14);
      const val = 0.5 + (n - 0.5) * 0.5 + e * 1.3 + (ARK.hash(x, y, 7) - 0.5) * 0.05;
      const k = clamp(Math.floor((1 - val) * 6), 1, 4);
      let col;
      if (s > 0) {
        const d = s + (N(x, y, 9, 21) - 0.5) * 0.012, q = d < 0.005 ? -1 : d < 0.018 ? 0 : d < 0.036 ? 1 : d < 0.062 ? 2 : d < 0.1 ? 3 : 4;
        col = q < 0 ? 0xf4f0e0 : HAV[q];
        if (q >= 1 && (y * 5 + (x >> 2) * 3) % 13 === 0 && ARK.hash(x >> 2, y, 23) < 0.55) col = HAV[q - 1];
        else if (q >= 2 && N(x, y * 2.5, 12, 24) > 0.7) col = HAV[q + 1];
        B[i] = 4;
      } else {
        const fen = G.F.fen(u, v), cin = G.F.cinder(u, v), coa = G.F.coast(u, v);
        if (fen > 0) {
          const pn = pool(x, y); B[i] = 1;
          if (pn > 0.6 && fen > 0.012) { B[i] = 5; col = pn < 0.625 ? LERA[1] : pool(x - 1, y - 1.2) < 0.625 ? MVAT[1] : pn < 0.67 ? MVAT[2] : pn < 0.73 ? MVAT[3] : MVAT[4]; if (pn > 0.66 && (y * 3 + x) % 17 === 0) col = MVAT[2]; }
          else col = fen < 0.012 ? MYR[5] : pn > 0.56 ? LERA[pn > 0.58 ? 2 : 0] : MYR[clamp(k + (n > 0.55 ? 0 : 1), 1, 5)];
        } else if (cin > 0) {
          B[i] = 3;
          const cn = Math.abs(N(x, y, 12, 41) - 0.5), dv = Math.hypot((x - vx) / w, (y - vy - 14) / h * 0.9), hot = dv < 0.2 || N(x, y, 30, 43) > 0.62;
          col = cin < 0.012 ? ASKA[5] : cn < 0.016 ? (hot ? (ARK.hash(x, y, 44) < 0.3 ? LAVA[1] : LAVA[3]) : ASKA[5]) : cn < 0.03 && hot ? ASKA[5] : ASKA[clamp(k + (n > 0.5 ? 0 : 1), 0, 5)];
        } else if (coa > 0 || s > -0.03) {
          B[i] = 2;
          const gt = N(x, y * 1.4, 13, 35);
          col = s > -0.01 ? SAND[3] : s > -0.016 ? SAND[2] : coa < 0.03 && N(x, y, 5, 33) > (coa + 0.005) / 0.03 ? GRON[clamp(k + 1, 2, 4)] : gt > 0.68 && s < -0.03 ? [0xa8ac6a, 0x8e9858, 0x76844c][gt > 0.76 ? 2 : ARK.hash(x >> 1, y >> 1, 37) < 0.5 ? 0 : 1] : SAND[clamp(k - 1 + (ARK.hash(x, y, 36) < 0.04 ? 2 : 0), 0, 4)];
        } else {
          const m = Math.max(fen, cin);
          col = fen > -0.016 ? MYR[clamp(k, 2, 4)] : cin > -0.014 ? [0x7a6a44, 0x66583c, 0x544836][Math.floor(ARK.hash(x >> 1, y >> 1, 46) * 3)] : cin > -0.03 && N(x, y, 5, 45) > 0.5 ? GRON[5] : GRON[k];
          void m;
        }
      }
      P.px(x, y, col);
    }
    const bi = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 9 : B[y * w + x]);
    // tuvor och blommor på ängen
    { const r = ARK.rng(w * 3 + 5);
      for (let i = 0; i < w * h / 70; i++) { const x = Math.floor(r() * w), y = 4 + Math.floor(r() * (h - 8)); if (bi(x, y) !== 0) continue; P.px(x, y, GRON[4]); P.px(x, y - 1, GRON[0]); if (r() < 0.4) P.px(x + 1, y - 1, GRON[1]); }
      for (let i = 0; i < 26; i++) { const cx = Math.floor(r() * w), cy = Math.floor(r() * h), col = [0xe8dcc0, 0xd8c070, 0xb89ac0, 0xc88a7a][i % 4]; for (let j = 0; j < 4; j++) { const x = cx + Math.floor(r() * 7) - 3, y = cy + Math.floor(r() * 5) - 2; if (bi(x, y) === 0) { P.px(x, y, col); P.px(x, y + 1, GRON[5]); } } } }
    // ---------- åkrarna: oregelbundna lappar med fåror ----------
    const AKER = [
      [0.27, 0.635, [[-26, -12], [-7, -15], [-5, -3], [-25, 0]], 0, 0.25], [0.27, 0.635, [[-5, -15], [13, -12], [11, 1], [-3, -3]], 1, 1.25],
      [0.27, 0.635, [[-25, 2], [-4, -1], [0, 12], [-21, 14]], 2, -0.3], [0.27, 0.635, [[-2, -1], [12, 3], [15, 13], [2, 14]], 0, 0.9],
      [0.63, 0.69, [[-15, -10], [3, -12], [5, -1], [-13, 1]], 1, 0.2], [0.63, 0.69, [[5, -12], [19, -9], [17, 3], [7, 0]], 0, 1.1], [0.63, 0.69, [[-13, 3], [5, 1], [8, 12], [-10, 13]], 2, -0.4],
      [0.13, 0.885, [[-11, -8], [7, -9], [9, 4], [-9, 6]], 1, 0.5], [0.13, 0.885, [[9, -8], [21, -6], [19, 6], [11, 5]], 2, 1.4],
    ];
    const AT = [[0xdcc878, 0xc8ae60, 0xac9050, 0x8a7444], [0x9cb45a, 0x809c4a, 0x66823e, 0x4e6a34], [0xa88c60, 0x907650, 0x786042, 0x5e4c36]];
    for (const [u, v, pts0, typ, dir] of AKER) {
      const ox = X(u), oy = Y(v), pts = pts0.map(([a, b]) => [ox + a, oy + b]), T = AT[typ], ca = Math.cos(dir), sa = Math.sin(dir);
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), inn = (x, y) => inPoly(pts, x + 0.5, y + 0.5);
      for (let y = Math.min(...ys) - 1; y <= Math.max(...ys) + 2; y++) for (let x = Math.min(...xs) - 1; x <= Math.max(...xs) + 2; x++) {
        if (bi(x, y) !== 0 && bi(x, y) !== 7) continue;
        if (!inn(x, y)) { if (inn(x - 1, y - 1) || inn(x - 1, y)) P.px(x, y, GRON[5]); continue; }
        const lit = !inn(x - 1, y) || !inn(x, y - 1), dark = !inn(x + 1, y) || !inn(x, y + 1), st = Math.floor((x * ca + y * sa) / 2) & 1;
        P.px(x, y, lit ? T[0] : dark ? T[3] : ARK.hash(x, y, 53) < 0.07 ? T[0] : st ? T[1] : T[2]); B[y * w + x] = 7;
      }
    }
    // ---------- vägarna ----------
    const RM = new Int16Array(w * h).fill(-1);
    const lagg = (pts, rad = 1.5) => { const K = kurva(pts.map(([u, v]) => [u * w, v * h])); K.forEach(([cx, cy], idx) => { for (let y = Math.floor(cy - rad); y <= cy + rad; y++) for (let x = Math.floor(cx - rad); x <= cx + rad; x++) if (x >= 0 && y >= 0 && x < w && y < h && Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= rad) RM[y * w + x] = idx; }); };
    for (const k of ['meadow', 'fen', 'coast', 'cinder']) lagg(ROADS[k]);
    lagg(ROADS.sky.concat([[0.46, 0.15]])); EXTRA.forEach((e) => lagg(e));
    const rm = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : RM[y * w + x]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const idx = RM[y * w + x], b = B[y * w + x];
      if (idx < 0) { if (b !== 4 && b !== 5 && rm(x - 1, y - 1) >= 0 && rm(x, y - 1) >= 0) { const c0 = P.get(x, y); P.px(x, y, ARK.mul(c0, 0.72)); } continue; }
      if (b === 4) continue;
      const top = rm(x, y - 1) < 0 || rm(x - 1, y) < 0, bot = rm(x, y + 1) < 0 || rm(x + 1, y) < 0, n = ARK.hash(x, y, 55);
      let col;
      if (b === 1 || b === 5) { const pl = (idx >> 1) & 1; col = top ? 0xa08c68 : bot ? 0x4e4034 : pl ? 0x8a7658 : 0x6e5c46; }
      else if (b === 3) col = top ? ASKA[0] : bot ? ASKA[4] : n < 0.25 ? ASKA[2] : ASKA[1];
      else if (b === 2) col = top ? 0xf4e4b4 : bot ? SAND[3] : n < 0.2 ? SAND[1] : SAND[0];
      else col = top ? JORD[0] : bot ? JORD[3] : n < 0.18 ? JORD[2] : n > 0.9 ? 0xb4aea0 : JORD[1];
      P.px(x, y, col); B[y * w + x] = 8;
    }
    // ---------- sakerna på kartan, bakifrån och framåt ----------
    const F = Form(w, h), saker = [];
    const lagger = (y, fn, sh) => saker.push({ y, fn, sh });
    const [tx, ty] = A.town, fri = (x, y) => Math.hypot((x - tx) / 31, (y - ty - 2) / 22) > 1;
    // bergen och himlatrappan i norr
    const [gx, gy] = A.gate;
    lagger(gy + 24, () => { berg(F, gx - 13, gy + 5, 11, 19, STEN, { snow: 0.3 }); berg(F, gx + 15, gy + 9, 9, 15, STEN, { snow: 0.25 }); }, [gx + 3, gy + 25, 26, 3]);
    lagger(gy + 30, () => {
      berg(F, gx, gy + 12, 9, 18, MUR, { tw: 4, pow: 0.8 });
      F.part({ shadow: false, line: false }); for (let k = 0; k < 13; k++) { const sy = gy + 30 - k * 2, sx = gx - 1 + Math.round(Math.sin(k * 0.7) * 1.5); F.rect(sx - 2, sy, 5, 2, MARM, { l: 0.55, bev: 0 }); for (let j = 0; j < 5; j++) F.t(sx - 2 + j, sy + 1, MARM, 4); F.t(sx - 2, sy, GULD, 1); }
    });
    // molnet med guldruinen där trappan slutar
    const efter = () => {
      const C = Form(w, 44);
      C.part(); for (const dx of [-6, -1, 4]) { C.rect(gx + dx, gy - 13, 2, 9, MARM, { rund: 'x' }); } C.rect(gx - 7, gy - 15, 9, 2, MARM, { l: 0.4, bev: 0.3 }); C.rect(gx - 7, gy - 13, 9, 1, GULD, { l: 0.3, bev: 0 }); C.px(gx + 4, gy - 14, GULD[1]);
      C.bake({ into: P });
      const M2 = Form(w, 44);
      for (const [dx, dy, rx, ry] of [[-15, -1, 8, 5], [14, -2, 9, 5], [0, -3, 11, 6], [-7, 2, 9, 4], [8, 2, 9, 4], [-22, 3, 6, 3], [23, 2, 6, 3]]) { M2.part({ line: false }); M2.ell(gx + dx, gy + dy, rx, ry, MOLN, { dl: 0.2, f: brus(0.1, 3, 3, 2) }); }
      M2.bake({ into: P, outline: false });
    };
    // Lanternfall
    lagger(ty + 18, () => stad(P, F, tx, ty));
    // Ängsmarken: lundar, väderkvarnen, gårdar, en damm och en mossig ruin
    { const r = ARK.rng(77 + w);
      const lund = [[0.06, 0.62, 6], [0.2, 0.94, 6], [0.44, 0.63, 4], [0.58, 0.93, 7], [0.69, 0.84, 5], [0.34, 0.8, 4], [0.05, 0.97, 4], [0.62, 0.6, 3], [0.48, 0.9, 3], [0.38, 0.52, 3], [0.66, 0.47, 4], [0.4, 0.95, 4]];
      for (const [u, v, n] of lund) for (let i = 0; i < n; i++) { const x = X(u) + Math.round((r() - 0.5) * 22), y = Y(v) + Math.round((r() - 0.5) * 13); if (bi(x, y) !== 0 || bi(x + 1, y - 2) !== 0 || !fri(x, y)) continue; const s = Math.floor(r() * 90); lagger(y, () => trad(F, x, y, s), [x + 3, y, 4, 1]); }
      for (let i = 0; i < 26; i++) { const x = Math.floor(r() * w), y = Math.floor(h * 0.38 + r() * h * 0.6); if (bi(x, y) !== 0 || bi(x + 1, y - 2) !== 0 || !fri(x, y)) continue; const s = Math.floor(r() * 90); lagger(y, () => trad(F, x, y, s), [x + 3, y, 4, 1]); }
      for (let i = 0; i < 16; i++) { const x = X(0.36 + r() * 0.2), y = Y(0.16 + r() * 0.26); if (bi(x, y) !== 0 || rm(x, y) >= 0 || rm(x + 2, y - 2) >= 0 || Math.abs(x - gx) < 8 && y < gy + 34) continue; const s = Math.floor(r() * 9); lagger(y, () => gran(F, x, y, s), [x + 2, y, 3, 1]); }
    }
    { const [mx, my] = A.mill;   // väderkvarnen (vingarna ritas i mapLive)
      lagger(my, () => { F.part(); F.poly([[mx - 5, my + 1], [mx + 6, my + 1], [mx + 4, my - 14], [mx - 3, my - 14]], KALK, { l: 0.3, bev: 0.3, f: brus(0.12, 8, 2, 2) }); F.t(mx, my, INK, 1); F.t(mx, my - 1, INK, 1); F.t(mx + 1, my, TRA, 3); F.t(mx + 1, my - 1, TRA, 3); F.px(mx - 1, my - 7, 0x5a6a78); F.px(mx + 2, my - 7, 0x5a6a78);
        F.part({ shadow: false }); F.poly([[mx - 4, my - 13], [mx + 5, my - 13], [mx + 0.5, my - 20]], TEGEL, { l: 0.2, bev: 0.35 }); }, [mx + 5, my + 1, 7, 2]); }
    for (const [u, v, R] of [[0.345, 0.725, TEGEL], [0.71, 0.775, HALM], [0.2, 0.83, HALM]]) { const x = X(u), y = Y(v); if (bi(x, y) === 0) lagger(y, () => hus(F, x, y, 7, 4, R, { sk: 1 }), [x + 6, y, 5, 1]); }
    { const [px, py] = A.pond;
      if (bi(px, py) === 0) { for (let y = -4; y <= 4; y++) for (let x = -8; x <= 8; x++) { const q = (x * x) / 64 + (y * y) / 14 + (N(px + x, py + y, 4, 81) - 0.5) * 0.5; if (q < 1) P.px(px + x, py + y, q > 0.8 ? GRON[5] : q > 0.62 ? HAV[3] : (x + y < -2 && q > 0.3) ? HAV[1] : HAV[2]); }
        for (const [dx, dy] of [[-7, 1], [-6, 2], [6, -2], [7, -1]]) { P.px(px + dx, py + dy, 0x6e6842); P.px(px + dx, py + dy - 1, 0x8a8a4a); P.px(px + dx, py + dy - 2, 0x4a3a30); } } }
    { const x = X(0.1), y = Y(0.6);   // den mossiga ruinen från stridsfältet
      lagger(y, () => { F.part(); F.rect(x - 6, y - 5, 5, 5, STEN, { l: 0.3, bev: 0.3, f: brus(0.16, 3, 2, 1) }); F.rect(x - 1, y - 8, 5, 8, STEN, { l: 0.25, bev: 0.3, f: brus(0.16, 4, 2, 1) }); F.rect(x + 4, y - 3, 4, 3, STEN, { l: 0.2, bev: 0.3 }); F.t(x, y - 4, INK, 1); F.t(x, y - 3, INK, 1); F.ell(x - 4, y - 5, 2.5, 1, MOSS, { f: brus(0.5, 5) }); F.ell(x + 1, y - 8, 2, 1, MOSS, { f: brus(0.5, 6) }); }, [x + 3, y, 8, 1]); }
    // Dystermyren: pålkojan, döda träd, vass och mossiga stenar
    { const [hx, hy] = A.hut, r = ARK.rng(31 + w);
      lagger(hy, () => { F.part(); for (const dx of [-5, -1, 4]) F.line(hx + dx, hy, hx + dx, hy - 5, MORKT, -0.1); F.rect(hx - 7, hy - 7, 14, 2, TRA, { l: 0.3, bev: 0.25 });
        F.part(); F.rect(hx - 5, hy - 12, 10, 5, TRA, { l: 0.05, bev: 0.2, f: strimma(0.3, 4, 3, true) }); F.t(hx - 1, hy - 8, INK, 1); F.t(hx - 1, hy - 9, INK, 1); F.px(hx + 2, hy - 10, 0x9ad4cc);
        F.part({ shadow: false }); F.poly([[hx - 7, hy - 11], [hx + 7, hy - 11], [hx + 3, hy - 17], [hx - 3, hy - 17]], HALM, { l: 0.2, bev: 0.3, f: strimma(0.35, 9, 2, true) }); }, [hx + 3, hy + 1, 8, 2]);
      for (let i = 0; i < 26; i++) { const x = X(0.02 + r() * 0.34), y = Y(0.05 + r() * 0.5); if (bi(x, y) !== 1 || rm(x, y) >= 0) continue; const hg = 6 + Math.floor(r() * 5), s = Math.floor(r() * 99); lagger(y, () => dottrad(P, x, y, hg, s), [x + 2, y + 1, 3, 1]); }
      for (let i = 0; i < 6; i++) { const x = X(0.03 + r() * 0.3), y = Y(0.06 + r() * 0.46); if (bi(x, y) !== 1) continue; lagger(y, () => { F.part(); F.ell(x, y - 1, 2.6, 1.8, STEN, { f: brus(0.2, i, 2, 2) }); F.ell(x - 1, y - 2.4, 1.6, 0.8, MOSS, { f: brus(0.5, 5) }); }, [x + 2, y, 3, 1]); }
      for (let i = 0; i < 140; i++) { const x = X(r() * 0.38), y = Y(r() * 0.58); if (bi(x, y) !== 1 || !(bi(x, y + 1) === 5 || bi(x + 1, y) === 5 || bi(x - 1, y) === 5 || bi(x, y - 1) === 5)) continue; const hg = 2 + Math.floor(r() * 3); for (let k = 0; k < hg; k++) P.px(x, y - k, k === hg - 1 ? 0x4a3a30 : k ? 0x8a8a4a : 0x6e6842); }
    }
    // Sotödemarken: vulkanen med lava, svarta klippor, brända stammar, glödgölar och ben
    lagger(vy + 30, () => {
      berg(F, vx, vy, 25, 29, BAS, { tw: 5, pow: 1.25 });
      F.part({ shadow: false, line: false }); for (let x = -5; x <= 5; x++) { F.px(vx + x, vy, Math.abs(x) > 3 ? LAVA[4] : Math.abs(x) > 1 ? LAVA[2] : LAVA[0]); F.px(vx + x, vy - 1, Math.abs(x) > 4 ? BAS[4] : BAS[2]); if (Math.abs(x) < 4) F.px(vx + x, vy + 1, LAVA[3]); }
      const strom = (pts) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) || 1; for (let k = 0; k <= n; k++) { const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n); F.px(x + 1, y, LAVA[4]); F.px(x, y, (x + y) % 3 ? LAVA[2] : LAVA[1]); if ((x + y * 2) % 5 === 0) F.px(x, y, LAVA[0]); } } };
      strom([[vx - 1, vy + 1], [vx - 3, vy + 7], [vx - 2, vy + 12], [vx - 7, vy + 18], [vx - 9, vy + 24], [vx - 14, vy + 30], [vx - 15, vy + 36]]);
      strom([[vx + 2, vy + 1], [vx + 4, vy + 8], [vx + 9, vy + 14], [vx + 10, vy + 21], [vx + 15, vy + 27], [vx + 16, vy + 33]]);
      strom([[vx, vy + 2], [vx + 1, vy + 9], [vx - 1, vy + 15]]);
    }, [vx + 5, vy + 30, 27, 3]);
    { const r = ARK.rng(43 + w);
      for (let i = 0; i < 24; i++) { const x = X(0.54 + r() * 0.44), y = Y(0.03 + r() * 0.33); if (bi(x, y) !== 3 || rm(x, y) >= 0 || (Math.abs(x - vx) < 27 && y < vy + 32 && y > vy - 4)) continue; const hg = 5 + Math.floor(r() * 6), lean = Math.round((r() - 0.5) * 3);
        lagger(y, () => { F.part(); F.poly([[x - 2, y + 1], [x + 3, y + 1], [x + 1 + lean, y - hg]], BAS, { l: 0.1, bev: 0.4 }); if (hg > 7) F.poly([[x + 2, y + 1], [x + 6, y + 1], [x + 4, y - hg * 0.55]], BAS, { l: -0.1, bev: 0.4 }); }, [x + 3, y + 1, 4, 1]); }
      for (const [u, v] of [[0.63, 0.17], [0.92, 0.3], [0.7, 0.33], [0.56, 0.1]]) { const x = X(u), y = Y(v); if (bi(x, y) !== 3) continue; for (let yy = -3; yy <= 3; yy++) for (let xx = -6; xx <= 6; xx++) { const q = (xx * xx) / 36 + (yy * yy) / 8 + (N(x + xx, y + yy, 3, 47) - 0.5) * 0.5; if (q < 1) P.px(x + xx, y + yy, q > 0.78 ? BAS[5] : q > 0.5 ? LAVA[3] : q > 0.2 ? LAVA[2] : LAVA[1]); } P.px(x - 1, y, LAVA[0]); P.px(x + 2, y + 1, BAS[4]); P.px(x + 3, y + 1, BAS[4]); }
      for (let i = 0; i < 7; i++) { const x = X(0.56 + r() * 0.4), y = Y(0.05 + r() * 0.3); if (bi(x, y) !== 3 || rm(x, y) >= 0 || (Math.abs(x - vx) < 27 && y < vy + 32)) continue; lagger(y, () => { F.part(); F.cap(x, y, x + 1, y - 6, 1.2, 0.6, INK); F.line(x, y - 4, x - 2, y - 6, INK, 0); F.px(x, y - 3, LAVA[3]); }, [x + 2, y, 2, 1]); }
      { const x = X(0.6), y = Y(0.285); if (bi(x, y) === 3) lagger(y, () => { F.part(); for (let k = 0; k < 4; k++) { F.line(x + k * 2, y, x + k * 2 + 1, y - 4 + (k % 2), BEN, 0.4); } F.ell(x - 3, y - 2, 2, 1.6, BEN); F.px(x - 4, y - 2, 0x2a2630); }, [x + 3, y + 1, 5, 1]); } }
    // Vrakkusten: fyren på udden, vraket i viken, klippor, en brygga, strandgräs och drivved
    { const [lx, ly] = A.light, r = ARK.rng(59 + w);
      for (let y = -4; y <= 4; y++) for (let x = -9; x <= 9; x++) if ((x * x) / 81 + (y * y) / 16 < 1 && bi(lx + x, ly + y) === 4) P.px(lx + x, ly + y, (x * x) / 81 + (y * y) / 16 > 0.75 ? 0xf4f0e0 : SAND[2]);
      lagger(ly, () => { F.part(); F.ell(lx, ly, 7, 3.2, STEN, { f: brus(0.22, 2, 2, 2) }); F.ell(lx + 4, ly + 1, 4, 2.4, STEN, { dl: -0.12, f: brus(0.2, 3, 2, 2) });
        F.part(); F.rect(lx - 2, ly - 15, 5, 16, KALK, { rund: 'x' }); F.rect(lx - 2, ly - 13, 5, 3, VIN, { rund: 'x' }); F.rect(lx - 2, ly - 7, 5, 3, VIN, { rund: 'x' }); F.rect(lx - 3, ly - 1, 7, 2, STEN, { l: 0.3, bev: 0.3 });
        F.t(lx, ly - 2, INK, 1); F.t(lx, ly - 3, INK, 1); F.px(lx, ly - 9, 0x5a6a78);
        F.part(); F.rect(lx - 3, ly - 17, 7, 2, INK, { l: 0.5, bev: 0.3 }); F.rect(lx - 1, ly - 20, 3, 3, ramp(0xf0c860, 4, { mid: 1 }), { l: 0.5, bev: 0.2 }); F.px(lx, ly - 19, 0xfff8d8);
        F.part({ shadow: false }); F.poly([[lx - 2, ly - 20], [lx + 3, ly - 20], [lx + 0.5, ly - 24]], VIN, { l: 0.2, bev: 0.35 }); }, [lx + 5, ly + 2, 8, 2]);
      const [wx, wy] = A.wreck;
      for (let y = -3; y <= 5; y++) for (let x = -13; x <= 13; x++) { const q = (x * x) / 169 + ((y - 2) * (y - 2)) / 12; if (q < 1 && q > 0.55 && bi(wx + x, wy + y) === 4 && (x + y) % 2) P.px(wx + x, wy + y, 0xf4f0e0); }
      lagger(wy + 4, () => { F.part(); F.poly([[wx - 11, wy - 2], [wx + 8, wy - 6], [wx + 12, wy - 2], [wx + 7, wy + 4], [wx - 7, wy + 5]], MORKT, { l: 0.1, bev: 0.35, f: strimma(0.4, 5, 4) });
        F.poly([[wx - 8, wy - 1], [wx + 7, wy - 4], [wx + 8, wy - 2], [wx - 6, wy + 1]], TRA, { l: 0.4, bev: 0.2, f: strimma(0.3, 6, 3) }); for (let k = 0; k < 4; k++) F.t(wx - 5 + k * 4, wy + 2, INK, 1);
        F.part(); F.cap(wx - 1, wy - 2, wx + 4, wy - 14, 1.1, 0.6, TRA); F.line(wx, wy - 11, wx + 8, wy - 10, TRA, 0); F.part({ shadow: false }); F.poly([[wx + 1, wy - 10], [wx + 8, wy - 9], [wx + 6, wy - 4], [wx + 3, wy - 6]], SEGEL, { l: 0.3, bev: 0.3 }); F.t(wx + 5, wy - 6, INK, 2);
        F.part(); F.cap(wx + 10, wy - 4, wx + 15, wy - 8, 0.8, 0.5, TRA); });
      for (const [u, v, s] of [[0.975, 0.56, 3], [0.965, 0.88, 3], [0.98, 0.66, 2]]) { const x = X(u), y = Y(v); if (bi(x, y) !== 4) continue; for (let k = -s - 2; k <= s + 2; k++) if (k % 2) P.px(x + k, y + 2, 0xf4f0e0); lagger(y, () => { F.part(); F.ell(x, y, s, s * 0.7, STEN, { f: brus(0.22, s, 2, 2) }); F.ell(x - 1, y - s * 0.7, s * 0.5, 1, MOSS, { f: brus(0.4, 4) }); }); }
      { const bx = X(0.875), by = Y(0.615);   // bryggan vid vägens slut, med en eka
        let x = bx; while (x < w - 4 && bi(x, by) !== 4) x++; const x0 = x - 2;
        for (let k = 0; k < 11; k++) { P.px(x0 + k, by - 1, k % 2 ? 0xa08c68 : 0x8a7658); P.px(x0 + k, by, k % 2 ? 0x8a7658 : 0x6e5c46); P.px(x0 + k, by + 1, 0x3c4a5c); } for (const k of [3, 10]) { P.px(x0 + k, by + 1, 0x4e4034); P.px(x0 + k, by + 2, 0x4e4034); P.px(x0 + k, by - 2, 0x4e4034); }
        lagger(by + 6, () => { F.part(); F.poly([[x0 + 5, by + 3], [x0 + 12, by + 3], [x0 + 11, by + 6], [x0 + 6, by + 6]], TRA, { l: 0.2, bev: 0.35 }); F.t(x0 + 8, by + 4, INK, 2); F.t(x0 + 9, by + 4, INK, 2); }); }
      for (let i = 0; i < 46; i++) { const x = X(0.68 + r() * 0.22), y = Y(0.4 + r() * 0.58); if (bi(x, y) !== 2 || bi(x + 2, y) !== 2 || rm(x, y) >= 0) continue; const t = r();
        if (t < 0.55) { for (let k = -1; k <= 1; k++) { P.px(x + k, y, 0x66743e); P.px(x + k * 2, y - 1, 0x8e9858); } P.px(x, y - 2, 0xb0b470); P.px(x + 1, y + 1, SAND[4]); }
        else if (t < 0.75) { P.px(x, y, 0xf4ecd8); P.px(x + 1, y, 0xd8b4a0); P.px(x, y + 1, SAND[4]); }
        else if (t < 0.88) { for (let k = 0; k < 6; k++) { P.px(x + k, y - (k > 3 ? 1 : 0), 0xb8aa94); P.px(x + k, y + 1 - (k > 3 ? 1 : 0), 0x8a7c6a); } P.px(x, y, 0x6e6254); P.px(x + 3, y - 1, 0x8a7c6a); P.px(x + 1, y + 2, SAND[4]); P.px(x + 3, y + 2, SAND[4]); }
        else { P.px(x, y, 0xb4aea0); P.px(x + 1, y, 0x8a867c); P.px(x, y + 1, 0x8a867c); P.px(x + 1, y + 1, 0x645e5c); P.px(x + 2, y + 1, SAND[4]); } }
      { const x = X(0.77), y = Y(0.86); if (bi(x, y) === 2) lagger(y, () => { hus(F, x, y, 7, 4, HALM, { wall: TRA }); for (const k of [10, 15]) { P.px(x + k, y, 0x4e3c34); P.px(x + k, y - 1, 0x6e5c46); P.px(x + k, y - 2, 0x6e5c46); P.px(x + k, y - 3, 0x6e5c46); } for (let k = 11; k < 15; k++) { P.px(x + k, y - 3, 0x8a7658); P.px(x + k, y - 2, k % 2 ? 0xc4bca0 : 0xa0987e); } }, [x + 6, y, 6, 1]); }
      // kompassrosen ute i havet
      { const kx = X(0.94), ky = h - 15;
        if (bi(kx, ky) === 4) { P.ellips(kx, ky, 7, 7, GUL[3]); P.ellips(kx, ky, 6, 6, HAV[4]); for (let k = 1; k <= 6; k++) { const wd = k < 3 ? 1 : 0; P.rect(kx - wd, ky - k, wd * 2 + 1, 1, k % 2 ? 0xf4ecd8 : VIN[1]); P.rect(kx - wd, ky + k, wd * 2 + 1, 1, 0xd8cdb4); P.rect(kx - k, ky - wd, 1, wd * 2 + 1, 0xf4ecd8); P.rect(kx + k, ky - wd, 1, wd * 2 + 1, 0xd8cdb4); } P.rect(kx - 1, ky - 1, 3, 3, GUL[1]); P.px(kx - 1, ky - 1, GUL[0]); P.px(kx, ky - 7, VIN[1]); } } }
    saker.sort((a, b) => a.y - b.y);
    for (const s of saker) if (s.sh) P.skugga(s.sh[0], s.sh[1], s.sh[2], s.sh[3], 0.26);
    for (const s of saker) s.fn();
    F.bake({ into: P });
    efter();
    ram(P, w, h);
  }, false);
}

// ======================================================================= MOLNTÄCKET ÖVER LÅSTA OMRÅDEN
// följer områdets form (samma fält som marken), med puffar i molnets toner och en rastrerad kant
export function fog(w, h, id) {
  return ART.spr(`dis:${id}:${w}:${h}`, w, h, (P) => {
    const G = geo(w, h), R = DIS[id], s0 = { fen: 71, coast: 72, cinder: 73, sky: 74 }[id];
    const fld = (x, y) => {
      const [u, v] = G.warp(x, y);
      const f = id === 'sky' ? Math.min(u + 0.1, 1.1 - u, v - 0.245, 0.88 - v) : id === 'coast' ? Math.max(G.F.coast(u, v), Math.min(G.F.sea(u, v), v - 0.42)) : G.F[id](u, v);
      return f + (N(x, y, 9, s0) - 0.5) * 0.02;
    };
    const inne = (x, y) => x >= 4 && y >= 4 && x < w - 4 && y < h - 4;
    const F = Form(w, h), r = ARK.rng(s0), pf = [];
    F.clip = inne;
    for (let y = 4; y < h - 4; y++) for (let x = 4; x < w - 4; x++) if (fld(x, y) > 0.012) F.t(x, y, R, 1);
    // puffarna: ett glest galler, slumpat. De i kanten sticker ut och ger molnet dess bulliga kontur.
    for (let gy = 0, row = 0; gy < h + 12; gy += 10, row++) for (let gx = (row % 2) * 9 - 4; gx < w + 12; gx += 18) {
      const cx = gx + (r() - 0.5) * 10, cy = gy + (r() - 0.5) * 6, f = fld(Math.round(cx), Math.round(cy));
      if (f > 0.004) pf.push([cx, cy, f < 0.035 ? 6 + r() * 3 : 10 + r() * 5, r()]);
    }
    pf.sort((a, b) => a[1] - b[1]);
    for (const [cx, cy, rad, q] of pf) { F.part({ line: false, shadow: false }); F.ell(cx, cy, rad, rad * 0.72, R, { dl: 0.1 + q * 0.12 }); F.ell(cx - rad * 0.3, cy - rad * 0.28, rad * 0.5, rad * 0.34, R, { dl: 0.5 }); }
    F.clip = null;
    const occ = (x, y) => F.has(x, y);
    // molnets skugga på marken, nedåt höger
    for (let y = 4; y < h - 4; y++) for (let x = 4; x < w - 4; x++) if (!occ(x, y) && (occ(x - 2, y - 3) || occ(x - 1, y - 2))) P.px(x, y, 0x1e1a24, 0.3);
    F.bake({ into: P, outline: false });
    // mörk underkant och ljus överkant längs konturen
    for (let y = 4; y < h - 4; y++) for (let x = 4; x < w - 4; x++) {
      if (!occ(x, y)) continue;
      if (!occ(x, y + 1) || !occ(x + 1, y)) P.px(x, y, R[4]); else if (!occ(x, y + 2) || !occ(x + 2, y)) P.px(x, y, R[3]); else if (!occ(x, y - 1) || !occ(x - 1, y)) P.px(x, y, R[0]);
    }
  }, false);
}

// ======================================================================= DET SOM RÖR SIG
function vingar(fr) {   // kvarnens vingar, fyra bilder (ett kvarts varv)
  return ART.spr('kv:' + fr, 25, 25, (P) => {
    for (let k = 0; k < 4; k++) {
      const a = fr * Math.PI / 8 + k * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      for (let q = 1; q <= 11; q++) { const x = 12 + ca * q, y = 12 + sa * q; if (q >= 4) for (const d of [1.1, 2.1, 3.1]) P.px(Math.round(x - sa * d), Math.round(y + ca * d), (q + Math.floor(d)) % 2 ? 0xece0c4 : 0xc8bca0); P.px(Math.round(x), Math.round(y), 0x5e4634); }
    }
    P.rect(11, 11, 3, 3, 0x4e3828); P.px(11, 11, GUL[2]);
  });
}
function puff(k, R, key) {
  return ART.spr(`pf:${key}:${k}`, 13, 11, (P) => {
    const F = Form(13, 11), rad = 1.6 + k * 1.1; F.ell(6, 5, rad, rad * 0.8, R, { dl: 0.1 }); if (k > 1) F.ell(6 + rad * 0.6, 6, rad * 0.6, rad * 0.5, R, { dl: -0.1 }); F.bake({ into: P, outline: false });
    if (k >= 3) for (let y = 0; y < 11; y++) for (let x = 0; x < 13; x++) if (ARK.bayer(x, y) < (k - 2) * 0.3) P.d[y * 13 + x] = -1;
  }, false);
}
function stralar(k) {   // fyrens ljus, tolv riktningar
  return ART.spr('fyr:' + k, 61, 61, (P) => {
    const a0 = k * Math.PI / 6;
    for (let y = 0; y < 61; y++) for (let x = 0; x < 61; x++) { const dx = x - 30, dy = (y - 30) * 1.25, d = Math.hypot(dx, dy); if (d < 3 || d > 30) continue; let da = Math.abs(Math.atan2(dy, dx) - a0) % (Math.PI * 2); if (da > Math.PI) da = Math.PI * 2 - da; if (da < 0.2 && ARK.bayer(x, y) < (1 - d / 30) * (1 - da / 0.2) * 1.1) P.px(x, y, da < 0.07 ? 0xfff8d8 : 0xffe890); }
  }, false);
}
function molnet(i) {
  return ART.spr('km:' + i, 44, 20, (P) => {
    const F = Form(44, 20), k = i ? 0.72 : 1;
    F.clip = (x, y) => y <= 15;
    for (const [dx, r] of [[-11, 6], [-3, 8], [6, 7], [13, 5]]) { F.part({ line: false }); F.ell(22 + dx * k, 13 - r * k * 0.5, r * k, r * k * 0.75, MOLN, { dl: 0.2, f: brus(0.1, 3, 3, 2) }); }
    F.clip = null; F.bake({ into: P, outline: false });
  }, false);
}
function molnskugga(i) {
  return ART.spr('kms:' + i, 44, 12, (P) => { const k = i ? 0.72 : 1; for (let y = 0; y < 12; y++) for (let x = 0; x < 44; x++) if (((x - 22) ** 2) / ((17 * k) ** 2) + ((y - 6) ** 2) / ((5 * k) ** 2) < 1 ) P.px(x, y, 0x1e1a14); }, false);
}
function slinga(len) {
  return ART.spr('sl:' + len, len, 3, (P) => { for (let x = 0; x < len; x++) { const e = Math.min(x, len - 1 - x); if (e > 2 || x % 2) P.px(x, 1, 0xc8d0be); if (e > 6 || (e > 3 && x % 2)) P.px(x, 0, 0xdce2d0); if (e > 9) P.px(x, 2, 0xaab6a6); } }, false);
}
function moln2(c, x0, y0, w, h, t, rader) {
  rader.forEach(([v, sp, off], i) => {
    const x = Math.round(((t * sp + off * (w + 90)) % (w + 90)) - 50), y = Math.round(v * h);
    c.save(); c.globalAlpha = 0.16; c.drawImage(molnskugga(i % 2), x0 + x + 8, y0 + y + 22); c.restore();
    c.drawImage(molnet(i % 2), x0 + x, y0 + y);
  });
}
const bit = (c, x, y, col, ww = 1, hh = 1) => { c.fillStyle = col; c.fillRect(x, y, ww, hh); };
// glittret i havet: fasta punkter som blinkar i otakt
const GLT = new Map();
function glitter(w, h) {
  const key = w + ':' + h; let g = GLT.get(key);
  if (!g) { const G = geo(w, h), r = ARK.rng(91); g = []; for (let i = 0; i < 400 && g.length < 18; i++) { const x = Math.floor(w * (0.86 + r() * 0.13)), y = Math.floor(h * (0.4 + r() * 0.58)), [u, v] = G.warp(x, y); if (G.F.sea(u, v) > 0.012 && x < w - 5 && y < h - 5) g.push([x, y, r()]); } GLT.set(key, g); }
  return g;
}
// open = { fen, coast, cinder }: det som ligger under ett molntäcke ritas inte
export function mapLive(c, x0, y0, w, h, t, open) {
  const A = platser(w, h);
  c.save(); c.beginPath(); c.rect(x0 + 3, y0 + 3, w - 6, h - 6); c.clip();
  // kvarnen
  c.drawImage(vingar(Math.floor(t * 5) % 4), x0 + A.mill[0] - 12, y0 + A.mill[1] - 25);
  // lyktan i gillets torn och rök ur en skorsten
  { const [tx, ty] = A.town, f = Math.floor(t * 6) % 3; bit(c, x0 + tx - 2, y0 + ty - 21, f ? '#fff8d8' : '#ffe890'); if (f === 1) bit(c, x0 + tx - 1, y0 + ty - 22, '#fff0a0');
    for (let i = 0; i < 2; i++) { const p = (t * 0.22 + i * 0.5) % 1; c.drawImage(puff(Math.min(1, Math.floor(p * 2.4)), DIS.fen, 'by'), x0 + tx + 13 + Math.round(p * 5) - 6, y0 + ty - 3 - Math.round(p * 12) - 5); } }
  if (open.cinder) {
    const [vx, vy] = A.volc;
    for (let i = 0; i < 5; i++) { const p = (t * 0.11 + i / 5) % 1, k = Math.min(4, Math.floor(p * 5)); c.drawImage(puff(k, DIS.cinder, 'vu'), x0 + vx - 6 + Math.round(p * 13 + Math.sin(p * 6 + i) * 2), y0 + vy - 6 - Math.round(p * 20)); }
    const f = Math.floor(t * 4) % 4; bit(c, x0 + vx - 1 + (f % 2), y0 + vy, '#fff8d8', 2, 1); if (f === 2) bit(c, x0 + vx - 3, y0 + vy - 2, hex(LAVA[1]));
    if (Math.floor(t * 2) % 3 === 0) bit(c, x0 + vx + 2, y0 + vy - 3 - (Math.floor(t * 8) % 3), hex(LAVA[2]));
  }
  if (open.coast) {
    const [lx, ly] = A.light;
    c.save(); c.globalAlpha = 0.8; c.drawImage(stralar(Math.floor(t * 2.2) % 12), x0 + lx - 30, y0 + ly - 18 - 30); c.restore();
    bit(c, x0 + lx - 1, y0 + ly - 19, Math.floor(t * 2.2) % 2 ? '#fff8d8' : '#ffe890', 2, 1);
    for (const [x, y, ph] of glitter(w, h)) { const p = (t * 0.55 + ph) % 1; if (p < 0.16) { bit(c, x0 + x, y0 + y, '#f4f0e0'); if (p < 0.08) { bit(c, x0 + x - 1, y0 + y, '#b4dcd0'); bit(c, x0 + x + 1, y0 + y, '#b4dcd0'); } } }
  }
  if (open.fen) {
    const X = A.X, Y = A.Y;
    c.save(); c.globalAlpha = 0.75; [[0.04, 0.1, 30], [0.14, 0.21, 38], [0.03, 0.37, 34], [0.17, 0.48, 28], [0.2, 0.07, 24]].forEach(([u, v, len], i) => c.drawImage(slinga(len), x0 + X(u) + Math.round(Math.sin(t * 0.13 + i * 1.7) * 9), y0 + Y(v))); c.restore();
    [[0.08, 0.12], [0.24, 0.3], [0.12, 0.5], [0.3, 0.19]].forEach(([u, v], i) => { const p = (t * 0.4 + i * 0.27) % 1, x = x0 + X(u) + Math.round(Math.sin(t * 0.7 + i * 2) * 3), y = y0 + Y(v) + Math.round(Math.cos(t * 0.5 + i) * 2); bit(c, x, y, p < 0.5 ? '#c8f0e4' : '#9ad4cc'); if (p < 0.5) { c.save(); c.globalAlpha = 0.5; bit(c, x - 1, y, '#6cb8b0', 3, 1); bit(c, x, y - 1, '#6cb8b0', 1, 3); c.restore(); bit(c, x, y, '#e8fff4'); } });
  }
  c.restore();
}
// molnen som driver över kartan (ritas efter molntäcket, före skyltarna)
export function mapClouds(c, x0, y0, w, h, t) {
  c.save(); c.beginPath(); c.rect(x0 + 3, y0 + 3, w - 6, h - 6); c.clip();
  moln2(c, x0, y0, w, h, t, [[0.36, 3.2, 0.2], [0.74, 2.3, 0.7]]);
  c.restore();
}

// ======================================================================= HIMLARUINERNA
// öarna: mitt (u, v) och radie (u, v); platserna i MAP_REG.sky står på dem
const ISL = [[0.2, 0.33, 0.12, 0.045], [0.5, 0.3, 0.17, 0.055], [0.8, 0.33, 0.12, 0.045], [0.27, 0.57, 0.11, 0.04], [0.72, 0.55, 0.12, 0.045], [0.5, 0.74, 0.13, 0.045], [0.15, 0.8, 0.1, 0.035], [0.85, 0.81, 0.1, 0.035]];
function kolonn(F, x, y, hgt, bruten) {
  F.part(); F.rect(x, y - hgt, 3, hgt, MARM, { rund: 'x' }); F.rect(x - 1, y - 1, 5, 1, MARM, { l: 0, bev: 0 });
  if (bruten) F.t(x + 2, y - hgt, MARM, 4); else F.rect(x - 1, y - hgt - 1, 5, 1, MARM, { l: 0.7, bev: 0 });
}
function guldtrad(F, x, y, k = 1) {
  F.part(); F.kedja([[x, y, 1.5], [x, y - 6 * k, 1]], BARK);
  [[-3, -8, 4, 3], [3, -9, 4, 3], [0, -12, 4, 3]].forEach(([dx, dy, rx, ry], i) => { F.part(); F.ell(x + dx * k, y + dy * k, rx * k, ry * k, GLOV[i % 2], { f: lovf(i * 3 + x), dl: i % 2 ? 0 : -0.08 }); });
}
export function frostMapBg(w, h) {
  return ART.spr(`hkarta:${w}:${h}`, w, h, (P) => {
    const X = (f) => Math.round(f * w), Y = (f) => Math.round(f * h);
    // himlen
    { const T = [0x5a8acc, 0x74a2d8, 0x90bae4, 0xaed0ec, 0xcce2f0, 0xe8ecdc], n = T.length;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = Math.pow(y / h, 0.9) * (n - 1), i = Math.floor(v), fr = v - i; P.px(x, y, fr > 0.72 || (fr > 0.42 && (x + y) % 2 === 0) ? T[Math.min(n - 1, i + 1)] : T[i]); } }
    // solen uppe till vänster
    { const sx = X(0.13), sy = Y(0.09); for (let y = -16; y <= 16; y++) for (let x = -16; x <= 16; x++) { const d = Math.hypot(x, y); if (d < 16 && ARK.bayer(sx + x, sy + y) < (1 - d / 16) * 0.9) P.px(sx + x, sy + y, 0xfff4c8); } P.ellips(sx, sy, 6, 6, 0xfff0b0); P.ellips(sx - 1, sy - 1, 4, 4, 0xfffbe0); }
    const cum = (C, x, y, k, dl, f) => { for (const [dx, dy, rr] of [[-13, 0, 4.5], [-7, -3, 6.5], [1, -6, 8.5], [8, -2.5, 6.5], [14, 0, 4]]) { C.part({ line: false, shadow: false }); C.ell(x + dx * k, y + dy * k, rr * k, rr * k * 0.82, f || MOLN, { dl, f: brus(0.16, 3, 3, 2) }); } };
    // strålar från solen och tunna slöjor
    for (let y = 0; y < h * 0.7; y++) for (let x = 0; x < w; x++) { const dx = x - X(0.13), dy = y - Y(0.09), a = Math.atan2(dy, dx), d = Math.hypot(dx, dy) / h; if (d > 0.03 && a > 0.05 && a < 1.6 && Math.sin(a * 21) > 0.35 && ARK.bayer(x, y) < 0.42 - d * 0.6) P.px(x, y, ARK.mix(P.get(x, y), 0xfff4c8, 0.45)); }
    for (let y = 4; y < h * 0.4; y++) for (let x = 0; x < w; x++) { const n = N(x + y * 3, y * 9, 46, 5) * 0.65 + N(x + y * 3, y * 9, 19, 6) * 0.35; if (n > 0.7) P.px(x, y, ARK.mix(P.get(x, y), 0xffffff, 0.5)); else if (n > 0.65 && ARK.bayer(x, y) < 0.5) P.px(x, y, ARK.mix(P.get(x, y), 0xffffff, 0.35)); }
    // stora stackmoln långt bort, blåare ju längre bort
    { const C = Form(w, h), F1 = [0xdcebf6, 0xc8deee, 0xb4d0e8, 0xa2c2e0, 0x94b6da], F2 = [0xf6fafc, 0xe4eff6, 0xcfe0ee, 0xb8d0e6, 0xa4c0de];
      for (const [u, v, k] of [[0.62, 0.2, 1.3], [0.05, 0.36, 1.5], [0.96, 0.46, 1.6], [0.45, 0.52, 1.2], [0.1, 0.62, 1.3], [0.85, 0.72, 1.5]]) cum(C, X(u), Y(v), k, 0.1, F1);
      for (const [u, v, k] of [[0.36, 0.14, 0.8], [0.88, 0.11, 1], [0.5, 0.44, 0.7], [0.32, 0.72, 0.9], [0.7, 0.68, 0.8]]) cum(C, X(u), Y(v), k, 0.16, F2);
      C.bake({ into: P, outline: false }); }
    // små öar i diset långt bort
    { const C = Form(w, h), G1 = [0xa8c4c0, 0x98b8bc, 0x88aab8, 0x7c9cb4], S1 = [0xa4b8d4, 0x94aacc, 0x849cc2, 0x788fb8];
      for (const [u, v, r] of [[0.35, 0.2, 9], [0.66, 0.42, 8], [0.48, 0.6, 7], [0.06, 0.48, 7], [0.95, 0.62, 8]]) { const x = X(u), y = Y(v); C.part({ line: false, shadow: false }); C.kedja([[x, y + 1, r * 0.6], [x + 1, y + r * 1.3, 0.6]], S1, { f: strimma(0.3, 4, 4, true) }); C.part({ line: false, shadow: false }); C.ell(x, y, r, r * 0.3, G1, { flat: 0.5, dl: 0.1 }); C.rect(x - 3, y - 5, 2, 5, S1, { l: 0.7, bev: 0 }); C.rect(x + 1, y - 4, 2, 4, S1, { l: 0.6, bev: 0 }); }
      C.bake({ into: P, outline: false }); }
    // molnhavet längst ned
    { const C = Form(w, h), r = ARK.rng(5);
      for (let row = 0; row < 3; row++) for (let x = -8 + row * 7; x < w + 14; x += 15) { C.part({ line: false }); C.ell(x + r() * 5, h - 22 + row * 9 + r() * 4, 10 + r() * 5, 7 + r() * 4, MOLN, { dl: 0.12 - row * 0.03, f: brus(0.14, 5, 3, 2) }); }
      C.bake({ into: P, outline: false }); }
    const top = ISL.map(([u, v, ru, rv]) => [X(u), Y(v), X(ru), Y(rv)]);
    // repbroar mellan öarna
    const bro = (a, b) => { const sg = Math.sign(top[b][0] - top[a][0]) || 1, ax = top[a][0] + sg * (top[a][2] - 4), ay = top[a][1] + 1, bx = top[b][0] - sg * (top[b][2] - 4), by = top[b][1] + 1;
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)); for (let i = 0; i <= n; i++) { const t = i / n, x = Math.round(ax + (bx - ax) * t), y = Math.round(ay + (by - ay) * t + Math.sin(t * Math.PI) * 5);
        P.px(x, y - 3, 0x5e4634); P.px(x, y, i % 3 ? 0xb89868 : 0x8a6c48); P.px(x, y + 1, i % 3 ? 0x8a6c48 : 0x5e4634); if (i % 4 === 0) { P.px(x, y - 1, 0x5e4634); P.px(x, y - 2, 0x5e4634); } } };
    bro(5, 3); bro(5, 4); bro(3, 0); bro(4, 2); bro(3, 6); bro(4, 7); bro(0, 1); bro(2, 1);
    // guldtrappan upp från molnen till den nedre ön
    { const [cx, cy, , ry] = top[5]; let k = 0; for (let sy = h - 16; sy > cy + ry + 2; sy -= 4, k++) { const sx = cx - 4 + (k % 2 ? 2 : -2); P.rect(sx + 1, sy + 3, 8, 1, 0x86a6cc); P.rect(sx, sy, 8, 3, 0xd8b858); P.rect(sx, sy, 8, 1, 0xfff0c0); P.rect(sx, sy + 2, 8, 1, 0xa87c38); P.px(sx, sy, 0xffffff); } }
    // öarna, bakifrån och framåt
    const F = Form(w, h), ord = top.map((t, i) => i).sort((a, b) => top[a][1] - top[b][1]);
    for (const i of ord) {
      const [cx, cy, rx, ry] = top[i], r = ARK.rng(i * 13 + 3), depth = Math.round(rx * 0.95), n = 7;
      F.part({ shadow: false });
      for (let k = 0; k < n; k++) { const q = k / (n - 1) - 0.5, sx = cx + q * rx * 1.75, len = depth * (1 - Math.abs(q) * 1.35) * (0.75 + r() * 0.4); F.kedja([[sx, cy + 2, rx * 0.2], [cx + (sx - cx) * 0.45 + (r() - 0.5) * 3, cy + 3 + len, 1]], HSTEN, { f: strimma(0.35, i, 5, true) }); }
      for (let k = 0; k < 4; k++) { const rxk = cx - rx + 4 + Math.round(r() * (rx * 2 - 8)), l = 3 + Math.round(r() * 5); for (let j = 0; j < l; j++) F.t(rxk + Math.round(Math.sin(j / 2 + k)), cy + ry + 2 + j, MOSS, j % 3 ? 3 : 2); }
      F.part({ line: false, shadow: false }); F.ell(cx, cy + 2, rx, ry, HJORD, { flat: 0.6, dl: -0.1, f: strimma(0.3, i, 3, true) });
      F.part({ shadow: false }); F.ell(cx, cy, rx, ry, HGRAS, { flat: 0.55, dl: 0.14, f: brus(0.3, i, 2, 1) });
      // grästorven hänger ut över kanten i tofsar, blommor och tuvor uppe på ön
      for (let x = -rx + 1; x < rx; x++) { const e = Math.sqrt(1 - (x / rx) ** 2) * ry, l = Math.round(ARK.hash(x + i * 31, 5, 2) * 3.4); for (let k = 0; k <= l; k++) F.t(cx + x, cy + e + k, HGRAS, k === l ? 4 : 3 - (ARK.hash(x, k, i) > 0.6 ? 1 : 0)); }
      for (let k = 0; k < rx * 1.1; k++) { const a = r() * 6.28, q = 0.5 + r() * 0.42, x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q; if (r() < 0.42) { F.px(x, y, [0xfff8ec, 0xf6d050, 0xf0a0c0, 0xb8c8ff][k % 4]); } else { F.t(x, y, HGRAS, 1); F.t(x, y + 1, HGRAS, 4); } }
      // stenläggning mitt på ön, där lapparna sitter
      F.part({ line: false, shadow: false }); F.ell(cx, cy + 1, rx * 0.42, ry * 0.42, MARM, { flat: 0.8, dl: 0.05, f: brus(0.2, i, 3, 2) });
      if (i === 1) {   // templet på den stora ön
        const tx = cx - rx + 7, by = cy - 4;
        F.part(); F.rect(tx - 1, by - 1, 20, 2, MARM, { l: 0.3, bev: 0.3 });
        for (let k = 0; k < 4; k++) kolonn(F, tx + 1 + k * 5, by - 1, 11, k === 3);
        F.part(); F.rect(tx - 1, by - 15, 15, 2, MARM, { l: 0.3, bev: 0.3 }); F.rect(tx - 1, by - 13, 15, 1, GULD, { l: 0.3, bev: 0 });
        F.part({ shadow: false }); F.poly([[tx - 2, by - 15], [tx + 15, by - 15], [tx + 6.5, by - 21]], MARM, { l: 0.2, bev: 0.3 }); F.px(tx + 6, by - 18, GULD[1]);
        guldtrad(F, cx + rx - 9, cy - 1); F.part(); F.rect(cx + rx - 20, cy - 4, 4, 3, MARM, { l: 0.2, bev: 0.3 });
      } else if (i === 0) { kolonn(F, cx - rx + 6, cy - 2, 10, true); kolonn(F, cx - rx + 12, cy - 4, 7, true); guldtrad(F, cx + rx - 8, cy - 2, 0.9); }
      else if (i === 2) { const ax = cx + rx - 19; kolonn(F, ax, cy - 3, 10, false); kolonn(F, ax + 10, cy - 3, 10, false); F.part({ shadow: false }); for (let k = 0; k <= 10; k++) { const yy = Math.round(Math.sin(k / 10 * Math.PI) * 4); F.rect(ax + k, cy - 16 - yy, 3, 2, MARM, { l: 0.4 - k * 0.04, bev: 0.2 }); } F.px(ax + 6, cy - 21, GULD[1]); kolonn(F, cx - rx + 6, cy - 2, 6, true); }
      else if (i === 3) { kolonn(F, cx + rx - 9, cy - 3, 9, false); F.part(); F.rect(cx + rx - 17, cy - 4, 6, 3, MARM, { l: 0.2, bev: 0.3 }); guldtrad(F, cx - rx + 14, cy - 3, 0.8); }
      else if (i === 4) { kolonn(F, cx + rx - 8, cy - 2, 12, true); kolonn(F, cx + rx - 14, cy - 4, 6, true); F.part(); F.rect(cx - rx + 5, cy - 3, 5, 3, MARM, { l: 0.2, bev: 0.3 }); }
      else if (i === 5) { const sx = cx + rx - 13; F.part(); F.rect(sx, cy - 8, 7, 5, MARM, { l: 0.3, bev: 0.3 }); F.rect(sx - 1, cy - 3, 9, 1, MARM, { l: 0, bev: 0 }); F.part(); F.ell(sx + 3.5, cy - 11, 2.6, 2.6, GULD, { dl: 0.2 }); F.px(sx + 2, cy - 12, 0xfffbe0); kolonn(F, cx - rx + 6, cy - 2, 8, true); }
      else if (i === 6) { kolonn(F, cx - rx + 5, cy - 2, 13, false); guldtrad(F, cx + rx - 8, cy - 1, 0.8); }
      else { kolonn(F, cx + rx - 8, cy - 2, 9, true); F.part(); F.rect(cx + rx - 15, cy - 3, 4, 3, MARM, { l: 0.2, bev: 0.3 }); F.part(); F.ell(cx - rx + 7, cy - 2, 3, 2.4, HSTEN, { f: brus(0.2, 3, 2, 2) }); }
    }
    F.bake({ into: P });
    // vattenfallet från vänstra ön (glittret ritas i frostLive)
    { const [cx, cy, rx, ry] = top[3], fx = cx - rx + 7; for (let y = cy + Math.round(ry * 0.7); y < cy + 44; y++) { P.px(fx, y, 0xcfe8f4); P.px(fx + 1, y, y % 3 ? 0x9cc8e8 : 0xeef8ff); P.px(fx + 2, y, 0x86b4dc); } const M2 = Form(w, h); for (const [dx, rr] of [[-4, 3], [1, 4], [6, 3]]) { M2.part({ line: false }); M2.ell(fx + dx, cy + 45, rr, rr * 0.75, MOLN, { dl: 0.2 }); } M2.bake({ into: P, outline: false }); }
    ram(P, w, h);
  }, false);
}
function fagel(f) { return ART.spr('fg:' + f, 7, 4, (P) => { const c = 0x3c4a6a; if (f) { P.px(0, 1, c); P.px(1, 1, c); P.px(2, 2, c); P.px(3, 2, c); P.px(4, 2, c); P.px(5, 1, c); P.px(6, 1, c); } else { P.px(0, 0, c); P.px(1, 1, c); P.px(2, 2, c); P.px(3, 2, c); P.px(4, 2, c); P.px(5, 1, c); P.px(6, 0, c); } }, false); }
export function frostLive(c, x0, y0, w, h, t) {
  const X = (f) => Math.round(f * w), Y = (f) => Math.round(f * h);
  c.save(); c.beginPath(); c.rect(x0 + 3, y0 + 3, w - 6, h - 6); c.clip();
  // vattenfallet glittrar
  { const cx = X(ISL[3][0]), cy = Y(ISL[3][1]), rx = X(ISL[3][2]), ry = Y(ISL[3][3]), fx = x0 + cx - rx + 7, n = 44 - Math.round(ry * 0.7); for (let k = 0; k < 6; k++) { const p = (t * 0.9 + k / 6) % 1; bit(c, fx + (k % 3), y0 + cy + Math.round(ry * 0.7) + Math.floor(p * n), '#ffffff', 1, 2); } }
  // guldklotet på altaret
  { const cx = X(ISL[5][0]), cy = Y(ISL[5][1]), rx = X(ISL[5][2]), sx = x0 + cx + rx - 10, sy = y0 + cy - 11, f = Math.floor(t * 3) % 4; if (f < 2) { bit(c, sx - 3 - f, sy, '#fff0a0'); bit(c, sx + 3 + f, sy, '#fff0a0'); bit(c, sx, sy - 3 - f, '#fff0a0'); bit(c, sx, sy + 3 + f, '#fff0a0'); } }
  // fåglar
  for (let i = 0; i < 3; i++) { const p = (t * 0.035 + i * 0.37) % 1; c.drawImage(fagel(Math.floor(t * 5 + i) % 2), x0 + Math.round(-10 + p * (w + 20)), y0 + Y(0.16 + i * 0.26) + Math.round(Math.sin(t * 0.8 + i * 2) * 4)); }
  moln2(c, x0, y0, w, h, t, [[0.43, 3, 0.3], [0.62, 2.2, 0.8]]);
  c.restore();
}

// ======================================================================= UPPDRAGSLAPPARNA PÅ KARTAN
// en lapp på en påle; röd = svårt uppdrag. Pålens fot står i (5, 14).
export function noteSpr(hard) {
  return ART.spr('kl:' + (hard ? 1 : 0), 12, 16, (P) => {
    P.rect(5, 8, 1, 7, 0x7c4a2a); P.px(5, 14, 0x56321e); P.px(6, 13, 0x56321e);
    const T = hard ? [0xff9a84, 0xe8604c, 0xc23e3a, 0x8c2636] : [0xfff4dc, 0xf2e0b8, 0xe0c890, 0xc8a468];
    P.rect(1, 1, 9, 8, T[1]); P.rect(1, 1, 9, 1, T[0]); P.rect(1, 1, 1, 7, T[0]); P.rect(9, 2, 1, 7, T[2]); P.rect(1, 8, 9, 1, T[2]); P.px(9, 8, T[3]);
    if (hard) { for (const [x, y] of [[3, 3], [7, 3], [4, 4], [6, 4], [5, 5], [4, 6], [6, 6], [3, 7], [7, 7]]) P.px(x, y, 0xfff4dc); }
    else { P.rect(3, 3, 5, 1, 0x9c7a48); P.rect(3, 5, 4, 1, 0x9c7a48); P.rect(6, 6, 2, 2, 0xc23e3a); P.px(6, 6, 0xe8604c); }
    P.px(5, 0, GUL[1]);
  });
}
