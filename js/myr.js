// Dystermyrens stridsbakgrund: grumliga gröna toner, en blek sol i diset, döda träd med hängande mossa, en pålkoja,
// vass och mörka vattenpölar, och dimslöjor som driver över marken. Samma uppbyggnad som angsmark.js.
import * as ART from './art.js';
import { Form, ramp, brus, strimma } from './form.js';
import { MW, TAU, wrap3, vn, himmel, lager, dimma, silhuett } from './land.js';

const ARK = window.ARK;
const BARK = ramp(0x4e443a, 5, { cool: 265 }), MOSS = ramp(0x66783a, 5), TRA = ramp(0x6e5e4a, 5, { cool: 270 }), STEN = ramp(0x767a70, 6, { cool: 250 }), HALM = ramp(0x6e6842, 5, { cool: 260 }), BEN = ramp(0xc8c0a0, 5, { mid: 1, cool: 290 });

function mClouds() {
  return ART.spr('a1moln', MW, 64, (P) => {
    const R = [0x8a9486, 0x78847a, 0x68746e, 0x5a6664, 0x4c585a], F = Form(MW, 64);
    for (const [x, y, n, k] of [[40, 20, 6, 1.2], [140, 34, 7, 1.3], [226, 16, 5, 1], [90, 48, 5, 0.9], [200, 52, 6, 0.9], [270, 38, 4, 0.8]]) wrap3((o) => {
      F.clip = (xx, yy) => yy <= y;
      for (let i = 0; i < n; i++) { const m = Math.abs(i - (n - 1) / 2), r = (8 - m * 1.6) * k; F.ell(x + o + (i - (n - 1) / 2) * 13 * k, y - r * 0.3, r * 1.7, r * 0.7, R, { dl: -0.05, f: brus(0.14, 3, 4, 2) }); }
      F.clip = null;
    });
    F.bake({ into: P, outline: false });
  }, false);
}
// en siluett av ett dött träd, för diset långt bort
function sil(P, x, base, h, col, seed) {
  const r = ARK.rng(seed);
  const gren = (x0, y0, a, len, d) => { const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; P.linje(Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), col); if (d > 1) P.linje(Math.round(x0) + 1, Math.round(y0), Math.round(x1) + 1, Math.round(y1), col); if (d > 0) for (const k of [-1, 1]) gren(x1, y1, a + k * (0.45 + r() * 0.4), len * (0.55 + r() * 0.2), d - 1); };
  gren(x, base, -Math.PI / 2 + (r() - 0.5) * 0.3, h * 0.45, 3);
}
function mFar() {
  return ART.spr('a1far', MW, 90, (P) => {
    const H = 90, B = [0x98a08a, 0x8a9482, 0x7e8a7c], Fg = [0x70806e, 0x627264, 0x56665c, 0x4a5a54];
    // en blek sol bakom diset
    for (let y = 4; y < 44; y++) for (let x = 176; x < 226; x++) wrap3((o) => { const d = Math.hypot(x - 200, y - 24); if (d < 8.5) P.px(x + o, y, d < 6 ? 0xe2dcb0 : 0xd2cea4); else if (d < 14 && ARK.bayer(x, y) < (14 - d) / 8) P.px(x + o, y, 0xc0be98); });
    const h1 = (x) => 38 + Math.sin(x * TAU * 2 + 1.4) * 7 + Math.sin(x * TAU * 5 + 0.3) * 3 + (ARK.hash(Math.floor(x / 4), 0, 7) - 0.5) * 4;
    const h2 = (x) => 21 + Math.sin(x * TAU * 3 + 2.2) * 5 + Math.sin(x * TAU * 8) * 2 + (ARK.hash(Math.floor(x / 3), 0, 5) - 0.5) * 5;
    for (const [x, hh, sd] of [[20, 30, 1], [58, 22, 2], [112, 34, 3], [150, 24, 4], [244, 30, 5], [270, 20, 6]]) wrap3((o) => sil(P, x + o, H - h1(x) + 3, hh, B[1], sd));
    silhuett(P, H, h1, (x, d, lit) => (d < 1 ? B[0] : lit ? (d < 5 + ARK.hash(x, d, 2) * 4 ? B[1] : B[2]) : ARK.bayer(x, d) < 0.4 ? B[1] : B[2]));
    for (const [x, hh, sd] of [[36, 34, 11], [84, 26, 12], [130, 30, 13], [182, 38, 14], [226, 24, 15], [262, 32, 16]]) wrap3((o) => sil(P, x + o, H - h2(x) + 3, hh, Fg[1], sd));
    silhuett(P, H, h2, (x, d, lit) => { const n = ARK.hash(Math.floor(x / 2), Math.floor(d / 2), 9); return d < 2 ? (lit ? Fg[0] : Fg[1]) : n < 0.24 ? Fg[3] : n > 0.82 && lit ? Fg[0] : d < 7 ? Fg[1] : Fg[2]; });
    for (let y = H - 16; y < H; y++) for (let x = 0; x < MW; x++) if (ARK.bayer(x, y) < (y - (H - 16)) / 15) P.px(x, y, 0x8a9482);   // dis mot marken
  }, false);
}
// ett dött träd med grenar, hängande mossa och rötter
function dodtrad(F, tx, base, th, k, seed) {
  const r = ARK.rng(seed), tips = [];
  const gren = (x, y, a, len, rad, d) => {
    const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
    F.cap(x, y, x1, y1, rad, Math.max(0.45, rad * 0.64), BARK, { f: strimma(0.45, seed, 5, true) });
    if (d > 0 && rad > 0.8) for (const s of [-1, 1]) gren(x1, y1, a + s * (0.4 + r() * 0.45) + (a + Math.PI / 2) * -0.15, len * (0.6 + r() * 0.2), rad * 0.62, d - 1);
    else tips.push([x1, y1]);
    if (d < 3 && r() < 0.6) tips.push([(x + x1) / 2, (y + y1) / 2 + rad]);
  };
  F.part(); gren(tx, base + 2, -Math.PI / 2 + (r() - 0.5) * 0.35, th * 0.42, 4.4 * k, 4);
  F.kedja([[tx - 3 * k, base, 2.4 * k], [tx - 10 * k, base + 2, 1]], BARK); F.kedja([[tx + 3 * k, base, 2.4 * k], [tx + 9 * k, base + 2, 1]], BARK, { dl: -0.2 });
  F.ell(tx - 1, base - th * 0.2, 1.8 * k, 2.6 * k, ramp(0x1e1a1c, 4), { dl: -0.5 });                                    // ihåligt
  for (const [x, y] of tips) { if (r() < 0.45) continue; const l = 3 + Math.floor(r() * 9); for (let i = 0; i < l; i++) F.t(Math.round(x), Math.round(y) + i, MOSS, i === l - 1 ? 1 : i % 3 ? 3 : 2); }
}
function koja(F, u, base) {
  const ink = ramp(0x1e1c20, 4);
  F.part({ shadow: false }); for (const [x, hh, d] of [[12, 15, -0.3], [34, 15, -0.3]]) F.rect(u + x, base - hh, 2, hh + 1, TRA, { rund: 'x', dl: d });
  F.part(); for (const [x, hh] of [[4, 18], [28, 17], [40, 18]]) F.rect(u + x, base - hh, 3, hh + 2, TRA, { rund: 'x' });
  F.line(u + 6, base - 3, u + 28, base - 14, TRA, -0.2); F.line(u + 30, base - 3, u + 41, base - 13, TRA, -0.2);
  F.part(); F.poly([[u + 3, base - 18], [u + 43, base - 18], [u + 41, base - 42], [u + 6, base - 43]], TRA, { l: 0.2, bev: 0.2, f: (x, y) => ((x - u) % 5 === 0 ? -0.5 : 0) + brus(0.2, 3, 1, 3)(x, y) });
  F.rect(u - 1, base - 21, 48, 3, TRA, { l: 0.35, bev: 0.3 });
  F.rect(u + 11, base - 36, 9, 15, ink, { l: -0.5, bev: 0 }); F.rect(u + 12, base - 36, 3, 15, TRA, { l: -0.2, bev: 0 });   // dörr på glänt
  F.rect(u + 27, base - 36, 8, 7, ink, { l: -0.5, bev: 0 }); F.pxs(0xd8c860, u + 29, base - 33, u + 30, base - 33, u + 29, base - 32); F.pxs(0xa89a48, u + 30, base - 32, u + 31, base - 33); F.line(u + 31, base - 36, u + 31, base - 30, TRA, -0.3);
  F.part(); F.poly([[u - 6, base - 40], [u + 20, base - 63], [u + 50, base - 39], [u + 46, base - 37], [u + 20, base - 44], [u - 3, base - 37]], HALM, { l: 0.25, bev: 0.3, f: (x, y) => strimma(0.5, 4, 4, true)(x, y) });
  F.poly([[u + 26, base - 54], [u + 33, base - 49], [u + 29, base - 46], [u + 24, base - 49]], ink, { l: -0.5, bev: 0 });   // hål i taket
  F.ell(u + 10, base - 50, 7, 2.4, MOSS, { f: brus(0.6, 5), rot: -0.7 }); F.ell(u + 38, base - 47, 5, 2, MOSS, { f: brus(0.6, 6), rot: 0.7 });
  for (const [x, l] of [[2, 5], [9, 8], [38, 6], [45, 4]]) for (let i = 0; i < l; i++) F.t(u + x, base - 37 + i, MOSS, i % 3 ? 3 : 2);
  F.part({ shadow: false }); F.line(u - 6, base + 1, u, base - 19, TRA, 0.2); F.line(u - 2, base + 1, u + 4, base - 19, TRA, -0.1); for (let i = 0; i < 5; i++) F.line(u - 5 + i, base - 3 - i * 3.6, u - 1 + i, base - 3 - i * 3.6, TRA, 0.1);   // stege
}
const vass = (P, x, y, hgt, lean, col, kolv) => { P.linje(x, y, x + lean, y - hgt, col); if (kolv) { P.rect(x + lean, y - hgt - 1, 1, 4, 0x4a3628); P.px(x + lean, y - hgt - 2, 0x8a7a50); } };
function mMid() {
  return ART.spr('a1mid', MW, 110, (P) => {
    const base = 106, r = ARK.rng(57), D = [0x556248, 0x45523e, 0x374438, 0x2c3832];
    // vassruggar och sly bakom
    for (let x = 0; x < MW; x++) { const hh = 15 + Math.sin(x * TAU * 4 + 1) * 4 + ARK.hash(Math.floor(x / 4), 1, 3) * 7 + ARK.hash(x, 2, 3) * 4, top = Math.round(base - hh); for (let y = top; y < base; y++) { const n = ARK.hash(x, Math.floor(y / 3), 4); P.px(x, y, y - top < 2 ? D[0] : n < 0.3 ? D[3] : n > 0.86 ? D[1] : D[2]); } }
    const F = Form(MW, 110);
    for (const [x, th, k, s] of [[34, 64, 1.3, 3], [108, 46, 1, 8], [250, 74, 1.45, 5]]) wrap3((o) => dodtrad(F, x + o, base - 2, th, k, s));
    wrap3((o) => koja(F, 152 + o, base - 1));
    wrap3((o) => {   // stubbe, stenar och lutande pålar
      F.part(); F.rect(76 + o, base - 9, 9, 10, BARK, { rund: 'x' }); F.ell(80 + o, base - 9, 4.6, 1.8, ramp(0x8a7a5c, 4), { dl: 0.1 }); F.ell(77 + o, base - 5, 3, 1.4, MOSS, { f: brus(0.6, 5) });
      F.part(); F.ell(222 + o, base - 1, 10, 5.5, STEN, { f: brus(0.2, 2, 2, 2) }); F.addLine(220 + o, base - 6, 223 + o, base, -0.5); F.ell(219 + o, base - 5, 5, 1.5, MOSS, { f: brus(0.6, 5) });
      for (const [x, hh, l] of [[6, 16, 2], [14, 11, -1], [282, 13, 1]]) { F.part(); F.cap(x + o, base + 1, x + o + l, base - hh, 1.5, 1.3, TRA); F.px(x + o + l, base - hh - 1, TRA[0]); }
      F.line(7 + o, base - 13, 14 + o, base - 9, ramp(0x7a6a48, 4), 0);
    });
    F.bake({ into: P, outline: false });
    for (let x = 0; x < MW; x++) for (let y = base; y < 110; y++) P.px(x, y, D[2 + ((x + y) % 5 === 0 ? 1 : 0)]);
    for (let i = 0; i < 90; i++) { const x = Math.floor(r() * MW), hgt = 6 + Math.floor(r() * 13); vass(P, x, base + 2, hgt, Math.floor(r() * 5) - 2, [0x7a8450, 0x66723f, 0x55623c, 0x8a8a58][i % 4], i % 4 === 0 && hgt > 9); }
    for (let i = 0; i < 9; i++) { const x = Math.floor(r() * MW), y = base - 2 - Math.floor(r() * 5); P.px(x, y, 0x9af0c8); P.px(x, y + 1, 0x4a9a80); }   // självlysande svampar
  }, false);
}
function mGround(gh) {
  return ART.spr('a1gnd:' + gh, MW, gh, (P) => {
    // sank mark: mörk och sval längst bak, gulgrön nära. Två stråk av mörka vattenpölar med lerkant, tuvor av starr,
    // vass vid pölarna, näckrosblad, stenar och ett halvt sjunket kranium.
    const r = ARK.rng(gh * 5 + 11), idx = new Int8Array(MW * gh);
    const FAR = [0x6c7c66, 0x5c6c5c, 0x4c5e52, 0x405048, 0x354440, 0x2b3838], NEAR = [0x969a5a, 0x80884e, 0x6a7644, 0x58643a, 0x465232, 0x363f2b];
    const VAT = [0x9aa88c, 0x5a726a, 0x3e5654, 0x304448, 0x26363c], LERA = [0x6e6446, 0x5a513c, 0x474032];
    const pal = (k, t) => ARK.mix(FAR[k], NEAR[k], Math.round(Math.min(1, Math.max(0, (t - 0.08) / 0.7)) * 4) / 4);
    const band = [[0.24, 0.05, 1], [0.66, 0.06, 2.3]];
    const dv = (x, y) => Math.min(...band.map(([c, hw, ph], i) => Math.abs(y - gh * (c + 0.04 * Math.sin(x * TAU * 2 + ph))) / (gh * hw) + (vn(x, y * 2, 24, 92 + i) - 0.42) * 2.6 + (vn(x, y * 2, 12, 95) - 0.5) * 0.5));
    for (let y = 0; y < gh; y++) for (let x = 0; x < MW; x++) {
      const t = y / gh, n = vn(x, y * 2.2, 48, 21) * 0.6 + vn(x, y * 2.2, 24, 22) * 0.4, e = vn(x + 3, y * 2.2 + 5, 24, 22) - vn(x - 3, y * 2.2 - 5, 24, 22);
      let v = 0.48 + (n - 0.5) * 0.5 + e * 0.5 + (t - 0.5) * 0.14 + (ARK.hash(x, y, 7) - 0.5) * 0.05;
      if (y < 6) v -= (6 - y) * 0.07;
      const d = dv(x, y) + (ARK.hash(x, y, 3) - 0.5) * 0.08;
      if (d < 1) idx[y * MW + x] = -1;
      else if (d < 1.22) { idx[y * MW + x] = -2; P.px(x, y, LERA[d < 1.1 ? 2 : ARK.hash(x, y, 5) < 0.3 ? 0 : 1]); }
      else { let k = Math.max(1, Math.min(4, Math.floor((1 - v) * 6))); if (d < 1.45) k = Math.min(5, k + 1); idx[y * MW + x] = k; P.px(x, y, pal(k, t)); }
    }
    const gi = (x, y) => (y < 0 || y >= gh ? 9 : idx[y * MW + ((x % MW) + MW) % MW]);
    for (let y = 0; y < gh; y++) for (let x = 0; x < MW; x++) {   // vattnet: mörkt under kanten, ljusa stråk av himmel
      if (idx[y * MW + x] !== -1) continue;
      const up = gi(x, y - 1) !== -1 ? 1 : gi(x, y - 2) !== -1 ? 2 : 0, dn = gi(x, y + 1) !== -1;
      const st = ARK.hash(Math.floor((x + y * 3) / 9), y, 31);
      P.px(x, y, up === 1 ? VAT[4] : up === 2 ? VAT[4] : dn ? VAT[2] : st < 0.1 ? VAT[1] : st < 0.2 ? VAT[2] : vn(x, y * 3, 12, 40) > 0.6 ? VAT[4] : VAT[3]);
    }
    for (let i = 0; i < Math.round(gh * 0.55); i++) {   // tuvor av starr
      const cx = Math.floor(r() * MW), cy = 7 + Math.floor(r() * (gh - 9)), t = cy / gh, nb = 3 + Math.floor(r() * 3 + t * 3);
      if (gi(cx, cy) < 0) continue;
      for (let j = 0; j < nb; j++) {
        const x = cx + Math.round((j - nb / 2) * 2 + r() * 2), y = cy + Math.round(r() * 2), k = gi(x, y); if (k < 0 || k > 5) continue;
        const hgt = 2 + Math.round(t * 3 + r()), lean = j < nb / 2 ? -1 : 1;
        wrap3((o) => { P.linje(x + o, y, x + o + lean, y - hgt, pal(Math.max(0, k - 1 - (j % 2)), t)); P.px(x + o, y + 1, pal(Math.min(5, k + 1), t)); });
      }
    }
    for (let i = 0; i < 150; i++) {   // vass och näckrosblad vid pölarna
      const x = Math.floor(r() * MW), y = 6 + Math.floor(r() * (gh - 8)), t = y / gh, k = gi(x, y);
      if (k === -2 && i % 2) { const hgt = 5 + Math.round(t * 7 + r() * 4); wrap3((o) => vass(P, x + o, y, hgt, Math.floor(r() * 3) - 1, pal(1 + (i % 3), t), i % 6 === 1 && hgt > 7)); }
      else if (k === -1 && i % 3 === 0 && gi(x + 3, y) === -1 && gi(x - 2, y) === -1 && gi(x, y - 2) === -1) wrap3((o) => { P.rect(x + o - 1, y, 4, 2, 0x5c7a46); P.rect(x + o, y - 1, 2, 1, 0x7a9456); P.px(x + o + 2, y, 0x26363c); P.px(x + o - 1, y + 1, 0x3c5636); if (i % 9 === 0) P.px(x + o, y - 1, 0xd8c8c0); });
    }
    const F = Form(MW, gh);
    for (const [x, yf, rx] of [[26, 0.44, 7], [236, 0.12, 5], [150, 0.86, 9], [96, 0.42, 4], [272, 0.5, 6]]) wrap3((o) => {   // stenar
      const y = Math.round(yf * gh), ry = Math.round(rx * 0.62);
      P.ellips(x + o + 2, y + ry - 1, rx + 1, 2, pal(5, yf));
      F.part(); F.ell(x + o, y, rx, ry, STEN, { f: brus(0.22, x, 2, 2) }); F.ell(x + o + rx * 0.5, y + 1, rx * 0.55, ry * 0.7, STEN, { dl: -0.1, f: brus(0.2, x + 1, 2, 2) });
      F.addLine(x + o - 1, y - ry + 1, x + o + 1, y + ry - 2, -0.55); F.ell(x + o - 2, y - ry + 1, rx * 0.6, 1.5, MOSS, { f: brus(0.6, 5), dl: 0.1 });
    });
    wrap3((o) => {   // kranium och revben i gyttjan
      const x = 196 + o, y = Math.round(gh * 0.46);
      P.ellips(x + 3, y + 4, 9, 2, pal(5, 0.46));
      F.part(); F.ell(x, y, 4.6, 4, BEN); F.ell(x + 3, y + 2.5, 3, 2, BEN, { dl: -0.15 }); F.pxs(0x2a2428, x, y, x + 1, y, x, y + 1, x + 3, y, x + 3, y + 1, x + 2, y + 3, x + 4, y + 3);
      for (let i = 0; i < 3; i++) F.kedja([[x + 9 + i * 3, y + 4, 0.8], [x + 9 + i * 3, y - 1, 0.8], [x + 11 + i * 3, y - 3, 0.4]], BEN, { dl: -0.1 });
    });
    F.bake({ into: P, outline: false });
    for (let i = 0; i < 10; i++) {   // självlysande svampar i klungor
      const cx = Math.floor(r() * MW), cy = 9 + Math.floor(r() * (gh - 12));
      for (let j = 0; j < 3; j++) { const x = cx + Math.floor(r() * 7) - 3, y = cy + Math.floor(r() * 4) - 2; if (gi(x, y) < 0 || gi(x, y) > 5) continue; wrap3((o) => { P.px(x + o, y + 1, 0x4a8a78); P.px(x + o, y, 0x9af0c8); if (cy > gh * 0.5) { P.px(x + o + 1, y, 0x74d0ac); P.px(x + o, y + 2, pal(5, cy / gh)); } }); }
    }
  }, false);
}
export function drawMarsh(c, x0, y0, w, h, gy, t) {
  const lay = lager(c, x0, w);
  lay(himmel('a1sky', gy + 4, [0x48585a, 0x566664, 0x687870, 0x7e887a, 0x989a84, 0xb0ac8c]), y0); lay(mClouds(), y0 + 2, t * 2);
  lay(mFar(), y0 + gy - 84, 20); lay(dimma('a1dim1', 34, 0xa2aa94, 0.75, 61), y0 + gy - 40, t * 4);
  lay(mGround(h - gy), y0 + gy); lay(mMid(), y0 + gy + 4 - 106, 40);
  lay(dimma('a1dim2', 22, 0x9aa48e, 0.45, 71, 0.48), y0 + gy - 14, -t * 6);
}
