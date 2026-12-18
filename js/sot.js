// Sotödemarkens stridsbakgrund: brandröd himmel med rökmoln, en vulkan med glödande krater, basaltspiror, brända
// träd, ett jätteskelett och en lavaflod, och askgrå mark med glödande sprickor. Glöd stiger genom luften.
// Samma uppbyggnad som angsmark.js.
import * as ART from './art.js';
import { Form, ramp, brus, strimma } from './form.js';
import { MW, TAU, wrap3, vn, himmel, lager, silhuett } from './land.js';

const ARK = window.ARK;
const BAS = ramp(0x4a3e46, 6, { cool: 268, lite: 0.5 }), KOL = ramp(0x2e2628, 5, { lite: 0.45 }), BEN = ramp(0xa89c8c, 5, { mid: 1, cool: 285 }), ASKA = ramp(0x7a6e6a, 5, { cool: 270 });
const LAVA = [0xffe890, 0xffc050, 0xf8943c, 0xd9532b, 0x9a3420, 0x5a2428];
const dx = (a, b) => { const d = Math.abs(a - b) % MW; return Math.min(d, MW - d); };

function mClouds() {
  return ART.spr('a3moln', MW, 64, (P) => {
    const R = [0x8a5a50, 0x6a464a, 0x523840, 0x402e3a, 0x302632], F = Form(MW, 64);
    for (const [x, y, n, k] of [[36, 26, 6, 1.3], [128, 40, 7, 1.2], [214, 20, 6, 1.1], [80, 54, 5, 0.8], [180, 56, 5, 0.8], [262, 44, 5, 0.9]]) wrap3((o) => {
      F.clip = (xx, yy) => yy <= y + 2;
      for (let i = 0; i < n; i++) { const m = Math.abs(i - (n - 1) / 2), r = (9 - m * 1.8) * k; F.ell(x + o + (i - (n - 1) / 2) * 12 * k, y - r * 0.35, r * 1.5, r * 0.8, R, { dl: -0.1, f: brus(0.16, 3, 4, 2) }); }
      F.clip = null;
    });
    F.bake({ into: P, outline: false });
    for (let x = 0; x < MW; x++) for (let y = 1; y < 64; y++) if (P.get(x, y) >= 0 && P.get(x, y + 1) < 0 && ARK.hash(x, y, 2) < 0.8) P.px(x, y, 0xb06848);   // glöden underifrån
  }, false);
}
function mFar() {
  return ART.spr('a3far', MW, 90, (P) => {
    const H = 90, B = [0x6a4048, 0x54323e, 0x422836], Fg = [0x4a2e38, 0x3a2430, 0x2e1e2a, 0x241824], VX = 150;
    const kon = (x) => Math.min(44, Math.max(0, 62 - dx(x, VX) * 0.72)) + (dx(x, VX) < 9 ? -3 + dx(x, VX) * 0.3 : 0);
    const h1 = (x) => Math.max(kon(x), 16 + Math.sin(x * TAU * 3 + 1) * 6 + Math.sin(x * TAU * 7) * 3) + (ARK.hash(Math.floor(x / 3), 0, 4) - 0.5) * 3;
    const h2 = (x) => 20 + Math.abs(Math.sin(x * TAU * 4 + 0.5)) * 9 + Math.abs(Math.sin(x * TAU * 9 + 2)) * 5 + (ARK.hash(Math.floor(x / 2), 0, 6) - 0.5) * 4;
    // rökpelaren ur kratern
    const F = Form(MW, H), RK = [0x7a4c48, 0x5e3c42, 0x48303a, 0x382834];
    wrap3((o) => { F.part({ line: false, shadow: false }); for (const [x, y, r] of [[0, 40, 6], [3, 32, 8], [-2, 23, 10], [6, 14, 12], [16, 6, 13], [30, 2, 12], [-10, 10, 8]]) F.ell(VX + o + x, y, r, r * 0.8, RK, { f: brus(0.18, 5, 3, 2), dl: -0.1 }); });
    F.bake({ into: P, outline: false });
    silhuett(P, H, h1, (x, d, lit) => (d < 1 ? B[0] : lit ? (d < 6 + ARK.hash(x, d, 2) * 5 ? B[0] : B[1]) : ARK.bayer(x, d) < 0.4 ? B[1] : B[2]));
    // kraterns glöd och lavaströmmar nedför sidan
    wrap3((o) => {
      for (let x = VX - 9; x <= VX + 9; x++) { const top = Math.round(H - h1(x)); P.px(x + o, top, LAVA[1]); P.px(x + o, top + 1, LAVA[2]); if (Math.abs(x - VX) < 6) P.px(x + o, top - 1, LAVA[0]); if (ARK.hash(x, 1, 8) < 0.5) P.px(x + o, top + 2, LAVA[3]); }
      for (const [sx, dir, len] of [[VX - 4, -0.55, 30], [VX + 3, 0.4, 24], [VX + 7, 0.9, 16]]) { let x = sx; for (let i = 0; i < len; i++) { const y = Math.round(H - h1(sx)) + 2 + i; x += dir + (ARK.hash(i, sx, 3) - 0.5) * 1.4; P.px(Math.round(x) + o, y, LAVA[i < 6 ? 1 : i < 14 ? 2 : 3]); if (i % 3 === 0) P.px(Math.round(x) + 1 + o, y, LAVA[3]); } }
    });
    silhuett(P, H, h2, (x, d, lit) => { const n = ARK.hash(Math.floor(x / 2), Math.floor(d / 3), 9); return d < 2 ? (lit ? Fg[0] : Fg[1]) : n < 0.25 ? Fg[3] : n > 0.84 && lit ? Fg[0] : d < 8 ? Fg[1] : Fg[2]; });
    for (let y = H - 14; y < H; y++) for (let x = 0; x < MW; x++) if (ARK.bayer(x, y) < (y - (H - 14)) / 16) P.px(x, y, 0x8a4a3c);   // glöddis mot marken
  }, false);
}
function spira(F, x, base, w, h, seed) {
  const r = ARK.rng(seed), tx = (xx, yy) => strimma(0.4, seed, 7, true)(xx, yy) + brus(0.16, seed, 2, 3)(xx, yy) + (yy > base - 8 ? 0.25 : 0);
  for (let i = 0; i < 4; i++) { const cx = x + (i / 3 - 0.5) * w * 1.3 + (r() - 0.5) * 3, hh = h * (0.5 + r() * 0.5) * (1 - Math.abs(cx - x) / w * 0.5), rw = w * (0.3 + r() * 0.14); F.part(); F.kedja([[cx, base + 3, rw], [cx + (r() - 0.5) * 3, base - hh * 0.6, rw * 0.75], [cx + (r() - 0.5) * 4, base - hh, rw * 0.3]], BAS, { f: tx, dl: (r() - 0.5) * 0.2 }); }
}
function brandtrad(F, tx, base, th, k, seed) {
  const r = ARK.rng(seed), tips = [];
  const gren = (x, y, a, len, rad, d) => {
    const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
    F.cap(x, y, x1, y1, rad, Math.max(0.45, rad * 0.62), KOL, { f: strimma(0.4, seed, 5, true) });
    if (d > 0 && rad > 0.8) for (const s of [-1, 1]) gren(x1, y1, a + s * (0.4 + r() * 0.5) + (a + Math.PI / 2) * -0.15, len * (0.58 + r() * 0.2), rad * 0.6, d - 1); else tips.push([x1, y1]);
  };
  F.part(); gren(tx, base + 2, -Math.PI / 2 + (r() - 0.5) * 0.4, th * 0.44, 3.8 * k, 3);
  F.kedja([[tx - 2 * k, base, 2.2 * k], [tx - 8 * k, base + 2, 0.9]], KOL); F.kedja([[tx + 2 * k, base, 2.2 * k], [tx + 7 * k, base + 2, 0.9]], KOL, { dl: -0.2 });
  for (const [x, y] of tips) if (r() < 0.5) { F.px(Math.round(x), Math.round(y), LAVA[2]); if (r() < 0.5) F.px(Math.round(x), Math.round(y) - 1, LAVA[0]); }
  for (let i = 0; i < 3; i++) F.px(Math.round(tx - 1 + r() * 2), Math.round(base - th * (0.1 + r() * 0.3)), LAVA[3]);
}
function mMid() {
  return ART.spr('a3mid', MW, 110, (P) => {
    const base = 104, D = [0x54404a, 0x40323c, 0x30262e, 0x241c24];
    // taggig klippkant bakom, upplyst underifrån av lavafloden
    for (let x = 0; x < MW; x++) { const hh = 12 + Math.abs(Math.sin(x * TAU * 6 + 1)) * 7 + ARK.hash(Math.floor(x / 3), 1, 3) * 7 + ARK.hash(x, 2, 3) * 2, top = Math.round(base - hh); for (let y = top; y < base; y++) { const n = ARK.hash(Math.floor(x / 2), Math.floor(y / 3), 4); P.px(x, y, y - top < 1 ? D[0] : y > base - 9 && ARK.bayer(x, y) < (y - (base - 9)) / 11 ? 0x8a4434 : n < 0.3 ? D[3] : n > 0.86 ? D[1] : D[2]); } }
    // lavafloden
    for (let x = 0; x < MW; x++) { const c = base - 3 + Math.round(Math.sin(x * TAU * 3) * 1.2); for (let y = c - 3; y <= c + 3; y++) { const d = Math.abs(y - c) + (ARK.hash(Math.floor(x / 4), y, 5) - 0.5) * 1.6, st = ARK.hash(Math.floor((x + y * 2) / 7), y, 6); P.px(x, y, d > 2.6 ? LAVA[4] : d > 1.8 ? LAVA[3] : st < 0.18 ? LAVA[0] : st < 0.5 ? LAVA[1] : LAVA[2]); } if (ARK.hash(Math.floor(x / 9), 0, 7) < 0.35) for (let y = c - 2; y <= c + 1; y++) P.px(x, y, ARK.hash(x, y, 8) < 0.6 ? D[2] : D[3]); }   // svalnade skorpor
    const F = Form(MW, 110);
    wrap3((o) => {
      spira(F, 28 + o, base, 14, 52, 5); spira(F, 58 + o, base + 1, 8, 22, 9); spira(F, 264 + o, base, 12, 38, 13); spira(F, 236 + o, base + 1, 7, 18, 17);
      brandtrad(F, 98 + o, base - 1, 44, 1, 3); brandtrad(F, 128 + o, base - 1, 30, 0.8, 7); brandtrad(F, 214 + o, base - 1, 38, 0.9, 12);
      // jätteskelettet: ryggrad, revben och skalle
      F.part({ shadow: false }); for (let i = 0; i < 6; i++) { const x = 150 + o + i * 8, hh = 22 - Math.abs(i - 2) * 3; F.kedja([[x + 3, base + 2, 1.5], [x + 5, base - hh * 0.6, 1.6], [x, base - hh, 1.5], [x - 6, base - hh + 3, 0.7]], BEN, { dl: -0.3 }); }
      F.part(); F.cap(146 + o, base - 20, 196 + o, base - 15, 2.2, 1.6, BEN); for (let i = 0; i < 9; i++) F.ell(149 + o + i * 5.5, base - 20 + i * 0.55, 2.4, 2.8, BEN, { dl: i % 2 ? -0.1 : 0.05 });
      for (let i = 0; i < 6; i++) { const x = 150 + o + i * 8, hh = 22 - Math.abs(i - 2) * 3; F.part(); F.kedja([[x, base + 2, 1.7], [x - 4, base - hh * 0.55, 1.8], [x + 1, base - hh, 1.6], [x + 5, base - hh + 2, 0.8]], BEN); }
      F.part(); F.ell(206 + o, base - 10, 9, 7.5, BEN, { f: brus(0.15, 3, 2, 2) }); F.kedja([[210 + o, base - 8, 5.5], [221 + o, base - 5, 3.6]], BEN); F.kedja([[206 + o, base - 2, 2.4], [219 + o, base + 1, 1.6]], BEN, { dl: -0.2 });
      F.ell(206 + o, base - 11, 2.6, 2.6, ramp(0x1c1a20, 4), { dl: -0.5 }); F.pxs(0x1c1a20, 219 + o, base - 6, 220 + o, base - 6); for (const x of [212, 215, 218]) { F.px(x + o, base - 2, 0xe8e0c8); F.px(x + o, base - 1, 0xb8ac98); }
      F.kedja([[200 + o, base - 15, 2], [194 + o, base - 23, 1.2], [190 + o, base - 25, 0.4]], BEN, { dl: -0.1 }); F.addLine(203 + o, base - 15, 208 + o, base - 6, -0.4);
    });
    F.bake({ into: P, outline: false });
    for (let x = 0; x < MW; x++) for (let y = base + 2; y < 110; y++) P.px(x, y, (x + y) % 5 === 0 ? 0x4a4048 : 0x564a50);
  }, false);
}
function mGlod(seed) {   // glöd som stiger genom luften
  return ART.spr('a3glod:' + seed, MW, 64, (P) => { const r = ARK.rng(seed); for (let i = 0; i < 26; i++) { const x = Math.floor(r() * MW), y = Math.floor(r() * 64), c = LAVA[i % 4 === 0 ? 0 : i % 3 === 0 ? 3 : 2]; P.px(x, y, c); if (i % 5 === 0) P.px(x, (y + 1) % 64, LAVA[3]); } }, false);
}
function mGround(gh) {
  return ART.spr('a3gnd:' + gh, MW, gh, (P) => {
    // askmark: mörk och violett längst bak, ljusare grå nära. Ett nät av sprickor med lavaglöd, svalnade lavapölar,
    // förkolnade stenar och ben, och drivor av ljus aska.
    const r = ARK.rng(gh * 9 + 2), idx = new Int8Array(MW * gh);
    const FAR = [0x7a6a70, 0x6a5c64, 0x5a4e58, 0x4c424c, 0x403842, 0x342e38], NEAR = [0xa49890, 0x92857e, 0x80736e, 0x6c6260, 0x5a5152, 0x484144];
    const pal = (k, t) => ARK.mix(FAR[k], NEAR[k], Math.round(Math.min(1, Math.max(0, (t - 0.08) / 0.7)) * 4) / 4);
    const spr = (x, y) => { const a = Math.abs(vn(x, y * 2.4, 24, 61) - 0.5), b = Math.abs(vn(x + 40, y * 2.4, 48, 63) - 0.5), band = Math.abs(y - gh * (0.5 + 0.06 * Math.sin(x * TAU * 2 + 1))) / (gh * 0.2); return Math.min(a + Math.max(0, band - 0.8) * 0.2, b * 1.5 + Math.max(0, band - 1.3) * 0.2); };
    for (let y = 0; y < gh; y++) for (let x = 0; x < MW; x++) {
      const t = y / gh, n = vn(x, y * 2.2, 48, 51) * 0.6 + vn(x, y * 2.2, 24, 52) * 0.4, e = vn(x + 3, y * 2.2 + 5, 24, 52) - vn(x - 3, y * 2.2 - 5, 24, 52);
      let v = 0.5 + (n - 0.5) * 0.45 + e * 0.5 + (t - 0.5) * 0.12 + (ARK.hash(x, y, 7) - 0.5) * 0.05;
      if (y < 5) v -= (5 - y) * 0.06;
      const d = spr(x, y);
      if (d < 0.008) { idx[y * MW + x] = -1; const g = vn(x, y, 12, 70); P.px(x, y, g > 0.62 ? LAVA[1] : g > 0.4 ? LAVA[2] : g > 0.25 ? LAVA[3] : LAVA[5]); continue; }
      let k = Math.max(1, Math.min(4, Math.floor((1 - v) * 6))); if (d < 0.02) k = 5;
      idx[y * MW + x] = k; P.px(x, y, d >= 0.02 && d < 0.035 && vn(x, y, 12, 70) > 0.5 && ARK.bayer(x, y) < 0.5 ? ARK.mix(pal(k, t), 0xb8603c, 0.35) : pal(k, t));
    }
    const gi = (x, y) => (y < 0 || y >= gh ? -1 : idx[y * MW + ((x % MW) + MW) % MW]);
    for (let i = 0; i < Math.round(gh * 0.5); i++) {   // askdrivor: ljusa liggande streck med mörk kant under
      const cx = Math.floor(r() * MW), cy = 6 + Math.floor(r() * (gh - 8)), t = cy / gh, w = 3 + Math.floor(r() * 4 + t * 4); if (gi(cx, cy) < 0) continue;
      wrap3((o) => { for (let j = 0; j < w; j++) { const k = gi(cx + j, cy); if (k < 0) break; P.px(cx + o + j, cy, pal(Math.max(0, k - 1 - (j > 0 && j < w - 1 ? 1 : 0)), t)); if (j > 0 && gi(cx + j, cy + 1) >= 0) P.px(cx + o + j, cy + 1, pal(Math.min(5, k + 1), t)); } });
    }
    for (let i = 0; i < 44; i++) {   // kolbitar och småsten
      const x = Math.floor(r() * MW), y = 6 + Math.floor(r() * (gh - 8)); if (gi(x, y) < 0 || gi(x + 1, y) < 0) continue;
      wrap3((o) => { P.px(x + o, y, i % 3 ? 0x342a30 : 0xb4a8a0); P.px(x + o + 1, y, i % 3 ? 0x241c24 : 0x8a7e7a); P.px(x + o, y + 1, pal(5, y / gh)); if (i % 7 === 0) P.px(x + o, y - 1, LAVA[2]); });
    }
    const F = Form(MW, gh);
    wrap3((o) => {
      for (const [x, yf, rx] of [[24, 0.4, 8], [240, 0.16, 5], [150, 0.86, 10], [92, 0.12, 4], [270, 0.74, 7]]) {   // basaltblock med glödspricka
        const y = Math.round(yf * gh), ry = Math.round(rx * 0.62); P.ellips(x + o + 2, y + ry - 1, rx + 1, 2, pal(5, yf));
        F.part(); F.ell(x + o, y, rx, ry, BAS, { f: brus(0.22, x, 2, 2), flat: 0.3 }); F.ell(x + o + rx * 0.5, y + 1, rx * 0.55, ry * 0.7, BAS, { dl: -0.1, f: brus(0.2, x + 1, 2, 2) });
        F.addLine(x + o - 1, y - ry + 1, x + o + 1, y + ry - 2, -0.55); if (rx > 6) { F.px(x + o - 2, y, LAVA[2]); F.px(x + o - 1, y + 1, LAVA[1]); F.px(x + o - 1, y + 2, LAVA[3]); }
        F.ell(x + o - 2, y - ry + 1, rx * 0.5, 1.2, ASKA, { dl: 0.25 });
      }
      // revben och en skalle i askan
      let x = 198 + o, y = Math.round(gh * 0.42); P.ellips(x + 6, y + 4, 12, 2, pal(5, 0.42));
      F.part(); F.ell(x, y, 4.6, 4, BEN); F.ell(x + 3, y + 2.5, 3, 2, BEN, { dl: -0.15 }); F.pxs(0x2a2428, x, y, x + 1, y, x, y + 1, x + 3, y, x + 3, y + 1, x + 2, y + 3, x + 4, y + 3); F.kedja([[x - 3, y - 3, 1], [x - 6, y - 7, 0.4]], BEN);
      for (let i = 0; i < 4; i++) F.kedja([[x + 9 + i * 3, y + 4, 0.8], [x + 9 + i * 3, y - 1 - (i % 2), 0.8], [x + 11 + i * 3, y - 3 - (i % 2), 0.4]], BEN, { dl: -0.1 });
      // en förkolnad stubbe
      x = 66 + o; y = Math.round(gh * 0.72); P.ellips(x + 2, y + 5, 8, 2, pal(5, 0.72));
      F.part(); F.rect(x - 4, y - 6, 9, 11, KOL, { rund: 'x' }); F.ell(x, y - 6, 4.4, 1.8, ramp(0x4a3a38, 4), { dl: 0.1 }); F.kedja([[x - 4, y + 4, 2], [x - 9, y + 5, 0.8]], KOL); F.kedja([[x + 4, y + 4, 2], [x + 9, y + 6, 0.8]], KOL); F.pxs(LAVA[2], x - 1, y - 6, x + 1, y - 1); F.px(x, y - 7, LAVA[0]);
    });
    F.bake({ into: P, outline: false });
  }, false);
}
export function drawWaste(c, x0, y0, w, h, gy, t) {
  const lay = lager(c, x0, w);
  lay(himmel('a3sky', gy + 4, [0x2c2030, 0x432a38, 0x623440, 0x884640, 0xae6240, 0xcc8648]), y0); lay(mClouds(), y0 + 2, t * 2.5);
  lay(mFar(), y0 + gy - 84, 20); lay(mGround(h - gy), y0 + gy); lay(mMid(), y0 + gy + 4 - 106, 40);
  for (const [sd, sp, dr] of [[3, 7, 0], [8, 11, 90]]) { const up = (t * sp) % 64; for (let k = -1; k < Math.ceil(h / 64) + 1; k++) lay(mGlod(sd), y0 + k * 64 - up + 64, dr + Math.sin(t * 0.7 + sd) * 5); }
}
