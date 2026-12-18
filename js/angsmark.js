// Ängsmarkens stridsbakgrund (Carl 17 dec): målad i dämpade jordfärger. Mossigt gräs i sex gröna toner med ljus
// uppifrån vänster, nött jord, stenar med sprickor, en mossig ruin av stenblock, detaljerade träd och disiga
// kullar. Lagren går runt i sidled (bredd MW) och ritas 1:1, utan utjämning.
import * as ART from './art.js';
import { Form, ramp, brus, strimma } from './form.js';

const ARK = window.ARK;
export const MW = 288;
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const wrap3 = (fn) => { for (const o of [-MW, 0, MW]) fn(o); };
const GRON = [0xa4b660, 0x86a04e, 0x6c8a40, 0x567436, 0x435e30, 0x334a2a];        // gräset, ljus → mörk
const JORD = [0xb89c6c, 0xa08458, 0x886c48, 0x6c5a3c, 0x4e4630];
const STEN = ramp(0x8c8a80, 6, { cool: 250 }), MOSS = ramp(0x5e7c3a, 5), BARK = ramp(0x5e4634, 5, { cool: 275 });
const LOV = [ramp(0x3f6a36, 6, { cool: 215, warm: 70 }), ramp(0x557a3a, 6, { cool: 215, warm: 70 }), ramp(0x4a7044, 6, { cool: 215, warm: 70 })];
// värdebrus som går runt i x med perioden MW
const vn = (x, y, cell, seed) => {
  const gx = x / cell, gy = y / cell, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy, n = MW / cell;
  const h = (a, b) => ARK.hash(((a % n) + n) % n, b, seed), sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  return (h(ix, iy) * (1 - sx) + h(ix + 1, iy) * sx) * (1 - sy) + (h(ix, iy + 1) * (1 - sx) + h(ix + 1, iy + 1) * sx) * sy;
};
const fbm = (x, y, s) => vn(x, y, 48, s) * 0.46 + vn(x, y, 24, s + 1) * 0.28 + vn(x, y, 12, s + 2) * 0.17 + vn(x, y, 6, s + 3) * 0.09;
const lov = (seed) => (x, y) => brus(0.55, seed, 2, 2)(x, y) + brus(0.25, seed + 1)(x, y);

function mSky(gy) {
  return ART.spr('a0sky:' + gy, 16, gy + 4, (P) => {
    const T = [0x86a8c4, 0x98b6cc, 0xacc4d2, 0xc0d0d4, 0xd2d8d0, 0xe2dcc4], n = T.length, H = gy + 4;
    for (let y = 0; y < H; y++) for (let x = 0; x < 16; x++) { const v = Math.pow(y / H, 0.8) * (n - 1), i = Math.floor(v); const fr = v - i; P.px(x, y, fr > 0.72 || (fr > 0.42 && (x + y) % 2 === 0) ? T[Math.min(n - 1, i + 1)] : T[i]); }
  }, false);
}
function mClouds() {
  return ART.spr('a0moln', MW, 60, (P) => {
    const R = [0xf6f0e0, 0xe8e6de, 0xd2d8dc, 0xb6c4d0, 0x9cb0c4], F = Form(MW, 60);
    for (const [x, y, n, k] of [[44, 34, 5, 1], [150, 24, 6, 1.2], [236, 42, 4, 0.8], [100, 50, 3, 0.6], [200, 54, 3, 0.5]]) wrap3((o) => {
      F.clip = (xx, yy) => yy <= y;
      for (let i = 0; i < n; i++) { const m = Math.abs(i - (n - 1) / 2), r = (11 - m * 2.6) * k; F.ell(x + o + (i - (n - 1) / 2) * 10 * k, y - r * 0.45, r, r * 0.8, R, { dl: 0.2, f: brus(0.12, 3, 3, 2) }); }
      for (let i = 0; i < n - 1; i++) { const r = 5 * k; F.ell(x + o + (i - (n - 2) / 2) * 11 * k + 3, y - r * 0.2, r + 2, r * 0.7, R, { dl: -0.05 }); }
      F.clip = null;
    });
    F.bake({ into: P, outline: false });
  }, false);
}
function ruin(F, x, base, cols, rows, seed, o = {}) {   // mur av stenblock med sprickor, mossa och gluggar
  const r = ARK.rng(seed), bw = 9, bh = 6;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const top = rows - 1 - j; if (o.broken && top >= rows - o.broken[i % o.broken.length]) continue;
    const bx = x + i * bw - (j % 2 ? 4 : 0), by = base - (j + 1) * bh, d = (r() - 0.5) * 0.3;
    F.part({ shadow: false, line: false }); F.rect(bx, by, bw, bh, STEN, { l: 0.3 + d, bev: 0.32, f: brus(0.16, seed + i + j * 7, 2, 1) });
    if (r() < 0.3) { const cx = bx + 2 + Math.floor(r() * 5); F.addLine(cx, by + 1, cx + (r() < 0.5 ? 1 : -1), by + bh - 2, -0.55); }
    if (r() < 0.25) F.ell(bx + 2 + r() * 5, by + 0.5, 3, 1.3, MOSS, { f: brus(0.6, 5), dl: 0.1 });
  }
  for (const [gx, gj] of o.slits || []) { F.rect(x + gx, base - gj * bh - 9, 3, 9, ramp(0x2a2630, 4), { l: -0.6, bev: 0 }); F.add(x + gx + 3, base - gj * bh - 8, 0.4); }
}
function trad(F, tx, base, th, k, seed) {   // ett träd: stam med fåror, grenar, klungor av löv
  const r = ARK.rng(seed);
  F.part(); F.kedja([[tx, base + 2, 4.5 * k], [tx - 1, base - th * 0.45, 3.2 * k], [tx + 1, base - th, 2.4 * k]], BARK, { f: strimma(0.5, seed, 5, true) });
  F.kedja([[tx, base - th * 0.6, 2 * k], [tx + 9 * k, base - th - 2, 1.2 * k]], BARK, { dl: -0.2 }); F.kedja([[tx, base - th * 0.7, 2 * k], [tx - 9 * k, base - th - 3, 1.2 * k]], BARK);
  F.kedja([[tx - 3 * k, base, 2.2 * k], [tx - 8 * k, base + 2, 1]], BARK); F.kedja([[tx + 3 * k, base, 2.2 * k], [tx + 8 * k, base + 2, 1]], BARK, { dl: -0.2 });
  const cl = [[-14, -2, 10, 8], [14, -1, 10, 8], [0, -6, 14, 10], [-8, -16, 11, 9], [9, -17, 11, 9], [0, -26, 11, 8], [-17, -10, 7, 6], [18, -9, 7, 6]];
  cl.forEach(([dx, dy, rx, ry], i) => { F.part(); F.ell(tx + dx * k, base - th + dy * k - 2, rx * k + r() * 2, ry * k + r() * 1.5, LOV[(i + seed) % 3], { f: lov(seed + i * 3), dl: i % 2 ? 0 : -0.08 }); });
}
function mFar() {
  return ART.spr('a0far', MW, 70, (P) => {
    const T = Math.PI * 2 / MW, B = [0xa8bcbc, 0x98b0b2, 0x8aa4a8], Fg = [0x86a078, 0x74926c, 0x648462, 0x56765a];
    const h1 = (x) => 36 + Math.sin(x * T * 2 + 0.6) * 9 + Math.sin(x * T * 5 + 1) * 4 + Math.sin(x * T * 9) * 1.5;
    const h2 = (x) => 20 + Math.sin(x * T * 3 + 2) * 6 + Math.sin(x * T * 7) * 2.5 + (ARK.hash(Math.floor(x / 3), 0, 5) - 0.5) * 3;
    for (let x = 0; x < MW; x++) { const top = Math.round(70 - h1(x)), lit = h1(x + 1) > h1(x - 1); for (let y = top; y < 70; y++) { const d = y - top; P.px(x, y, d < 1 ? B[0] : lit ? (d < 6 + ARK.hash(x, y, 2) * 4 ? B[0] : B[1]) : (ARK.bayer(x, y) < 0.35 ? B[1] : B[2])); } }
    // ett tornruin på den bortre kullen
    const F = Form(MW, 70); wrap3((o) => { const x = 70 + o, top = Math.round(70 - h1(70)); const S2 = ramp(0xa0aeb0, 4); F.part({ line: false, shadow: false }); F.rect(x - 4, top - 15, 9, 17, S2, { rund: 'x' }); F.rect(x - 5, top - 17, 3, 3, S2, { l: 0.5 }); F.rect(x + 1, top - 18, 3, 4, S2, { l: 0.2 }); F.rect(x - 1, top - 10, 2, 4, ramp(0x5a6a78, 3), { l: -0.3, bev: 0 }); F.rect(x + 5, top - 6, 9, 8, S2, { l: 0, bev: 0.3 }); });
    F.bake({ into: P, outline: false });
    for (let x = 0; x < MW; x++) { const top = Math.round(70 - h2(x)), lit = h2(x + 2) > h2(x - 2); for (let y = top; y < 70; y++) { const d = y - top, n = ARK.hash(Math.floor(x / 2), Math.floor(y / 2), 9); P.px(x, y, d < 2 ? (lit ? Fg[0] : Fg[1]) : n < 0.22 ? Fg[3] : n > 0.8 && lit ? Fg[0] : d < 8 ? Fg[1] : Fg[2]); } }
    for (let y = 60; y < 70; y++) for (let x = 0; x < MW; x++) if (ARK.bayer(x, y) < (y - 60) / 12) P.px(x, y, 0x7a9a6a);   // dis mot marken
  }, false);
}
function mMid() {
  return ART.spr('a0mid', MW, 110, (P) => {
    const base = 106, r = ARK.rng(41), D = [0x4a6a48, 0x3c5a40, 0x304a38];
    // skogsbrynet bakom: mörk rad av trädtoppar
    for (let x = 0; x < MW; x++) { const hh = 22 + Math.sin(x * Math.PI * 2 / MW * 4) * 4 + (ARK.hash(Math.floor(x / 5), 1, 3)) * 8 + ARK.hash(Math.floor(x / 2), 2, 3) * 3, top = Math.round(base - hh); for (let y = top; y < base; y++) { const n = ARK.hash(Math.floor((x + y) / 2), Math.floor(y / 2), 4); P.px(x, y, y - top < 2 ? D[0] : n < 0.3 ? D[2] : n > 0.85 ? D[0] : D[1]); } }
    const F = Form(MW, 110);
    wrap3((o) => { ruin(F, 118 + o, base, 9, 5, 7, { broken: [0, 1, 0, 2, 3, 1, 0, 2, 4], slits: [[22, 1], [50, 1]] }); ruin(F, 196 + o, base, 3, 9, 13, { broken: [1, 0, 3], slits: [[11, 3]] }); });
    for (const [x, th, k, s] of [[34, 46, 1.25, 1], [96, 36, 1, 2], [246, 52, 1.35, 3]]) wrap3((o) => trad(F, x + o, base - 2, th, k, s));
    for (let x = 0; x < MW; x += 13) { const ry = 5 + ((x * 7) % 4), rx = 8 + ((x * 3) % 4); wrap3((o) => { F.part(); F.ell(x + o + ((x * 5) % 5), base - ry + 3, rx, ry, LOV[(x / 13) % 3 | 0], { f: lov(x) }); }); }   // buskar
    wrap3((o) => { F.part(); F.ell(170 + o, base - 1, 9, 5, STEN, { f: brus(0.2, 2, 2, 2) }); F.addLine(168 + o, base - 5, 171 + o, base, -0.5); F.ell(167 + o, base - 5, 4, 1.5, MOSS, { f: brus(0.6, 5) }); });
    F.bake({ into: P, outline: false });
    for (let i = 0; i < 20; i++) { const x = Math.floor(r() * MW), y = base - 3 - Math.floor(r() * 7); const col = [0xe8dcc0, 0xd8c070, 0xb89ac0][i % 3]; P.px(x, y, col); P.px(x + 1, y, col); }
    for (let x = 0; x < MW; x++) for (let y = base; y < 110; y++) P.px(x, y, GRON[3 + ((x + y) % 5 === 0 ? 1 : 0)]);
    for (let x = 0; x < MW; x += 2) { const hgt = 3 + ((x * 7) % 5); P.linje(x, base + 2, x + ((x * 5) % 3) - 1, base - hgt, GRON[2 + ((x * 3) % 3)]); }   // högt gräs i kanten
  }, false);
}
function mGround(gh) {
  return ART.spr('a0gnd:' + gh, MW, gh, (P) => {
    // lugnt gräs med tydligt djup: mörkt och svalt längst bak, varmare och ljusare nära. Mjuka, liggande fält av ton,
    // tuvor i klungor och en nött stig tvärs över fältet där striden står.
    const r = ARK.rng(gh * 7 + 3), idx = new Int8Array(MW * gh), T = Math.PI * 2 / MW;
    const FAR = [0x7c9a5c, 0x688a52, 0x567a4a, 0x466a44, 0x3a5a3e, 0x2f4a36], NEAR = [0xb2be64, 0x96aa52, 0x7c9644, 0x64803a, 0x4e6a32, 0x3c542c];
    const pal = (k, t) => ARK.mix(FAR[k], NEAR[k], Math.round(Math.min(1, Math.max(0, (t - 0.08) / 0.7)) * 4) / 4);
    const yc = (x) => gh * (0.5 + 0.05 * Math.sin(x * T * 2 + 1) + 0.02 * Math.sin(x * T * 5)), hw = (x) => gh * (0.055 + 0.018 * Math.sin(x * T * 3 + 2));
    for (let y = 0; y < gh; y++) for (let x = 0; x < MW; x++) {
      const t = y / gh, n = vn(x, y * 2.2, 48, 11) * 0.6 + vn(x, y * 2.2, 24, 12) * 0.4, e = (vn(x + 3, y * 2.2 + 5, 24, 12) - vn(x - 3, y * 2.2 - 5, 24, 12));
      let v = 0.5 + (n - 0.5) * 0.5 + e * 0.5 + (t - 0.5) * 0.16 + (ARK.hash(x, y, 7) - 0.5) * 0.05;
      if (y < 6) v -= (6 - y) * 0.07;                                       // skugga under buskarna
      const d = Math.abs(y - yc(x)) / hw(x) + (vn(x, y * 2, 12, 92) - 0.5) * 0.9 + (ARK.hash(x, y, 3) - 0.5) * 0.15;
      if (d < 1) { const k = d < 0.45 ? (vn(x, y * 3, 6, 93) > 0.62 ? 0 : 1) : d < 0.8 ? 2 : 3; idx[y * MW + x] = -1; P.px(x, y, JORD[k]); }
      else { let k = Math.max(1, Math.min(4, Math.floor((1 - v) * 6))); if (d < 1.25) k = Math.min(5, k + 1); idx[y * MW + x] = k; P.px(x, y, pal(k, t)); }
    }
    const gi = (x, y) => (y < 0 || y >= gh ? -1 : idx[y * MW + ((x % MW) + MW) % MW]);
    for (let i = 0; i < Math.round(gh * 0.55); i++) {   // tuvor i klungor: ljusa toppar, mörk rot, större längre fram
      const cx = Math.floor(r() * MW), cy = 7 + Math.floor(r() * (gh - 9)), t = cy / gh, nb = 3 + Math.floor(r() * 3 + t * 3);
      if (gi(cx, cy) < 0) continue;
      for (let j = 0; j < nb; j++) {
        const x = cx + Math.round((j - nb / 2) * 2 + r() * 2), y = cy + Math.round(r() * 2), k = gi(x, y); if (k < 0) continue;
        const hgt = 2 + Math.round(t * 3 + r()), lean = j < nb / 2 ? -1 : 1;
        wrap3((o) => { P.linje(x + o, y, x + o + lean, y - hgt, pal(Math.max(0, k - 1 - (j % 2)), t)); P.px(x + o, y + 1, pal(Math.min(5, k + 1), t)); });
      }
      wrap3((o) => { for (let xx = -nb; xx <= nb; xx++) if (gi(cx + xx, cy + 2) >= 0) P.px(cx + o + xx, cy + 2, pal(Math.min(5, gi(cx + xx, cy + 2) + 1), t)); });
    }
    for (let i = 0; i < 40; i++) {   // småsten och hjulspår i stigen
      const x = Math.floor(r() * MW), y = Math.round(yc(x) + (r() - 0.5) * hw(x) * 1.2); if (gi(x, y) >= 0) continue;
      wrap3((o) => { P.px(x + o, y, i % 3 ? JORD[0] : 0xb4aea0); P.px(x + o + 1, y, i % 3 ? JORD[3] : 0x8a867c); P.px(x + o, y + 1, JORD[4]); });
    }
    const F = Form(MW, gh);   // stenar med sprickor och mossa
    for (const [x, yf, rx] of [[20, 0.36, 7], [238, 0.2, 5], [152, 0.82, 9], [92, 0.1, 4], [268, 0.72, 6]]) wrap3((o) => {
      const y = Math.round(yf * gh), ry = Math.round(rx * 0.62);
      P.ellips(x + o + 2, y + ry - 1, rx + 1, 2, pal(5, yf));
      F.part(); F.ell(x + o, y, rx, ry, STEN, { f: brus(0.22, x, 2, 2) }); F.ell(x + o + rx * 0.5, y + 1, rx * 0.55, ry * 0.7, STEN, { dl: -0.1, f: brus(0.2, x + 1, 2, 2) });
      F.addLine(x + o - 1, y - ry + 1, x + o + 1, y + ry - 2, -0.55); F.ell(x + o - 2, y - ry + 1, rx * 0.5, 1.4, MOSS, { f: brus(0.6, 5), dl: 0.1 });
    });
    F.bake({ into: P, outline: false });
    for (let i = 0; i < 16; i++) {   // blommor i klungor, dämpade
      const cx = Math.floor(r() * MW), cy = 8 + Math.floor(r() * (gh - 10)), col = [0xe8dcc0, 0xd8c070, 0xb89ac0, 0xc88a7a][i % 4], big = cy > gh * 0.45;
      for (let j = 0; j < 4; j++) { const x = cx + Math.floor(r() * 9) - 4, y = cy + Math.floor(r() * 5) - 2; if (y < 3 || y >= gh - 2 || gi(x, y) < 0) continue; wrap3((o) => { P.px(x + o, y + 1, pal(5, cy / gh)); P.px(x + o, y, col); if (big) { P.px(x + o + 1, y, col); P.px(x + o, y - 1, 0xf4ecd8); } }); }
    }
  }, false);
}
export function drawMeadow(c, x0, y0, w, h, gy, t) {
  const lay = (im, y, drift = 0) => { const off = ((Math.floor(drift) % im.width) + im.width) % im.width; for (let x = -off; x < w; x += im.width) c.drawImage(im, Math.round(x0 + x), Math.round(y)); };
  lay(mSky(gy), y0); lay(mClouds(), y0 + 2, t * 3); lay(mFar(), y0 + gy - 64, 20); lay(mGround(h - gy), y0 + gy); lay(mMid(), y0 + gy + 4 - 106, 40);
}
void hex;
