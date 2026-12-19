// Monstren i Pixel Heroes (egna figurer), ritade med Drömgårdens kit. De står till vänster i striden och tittar åt
// höger, mot hjältarna. Två bilder per monster (andas/flaxar). Små ~18 punkter, mellan ~28, bossar ~52.
// Ljus uppifrån vänster, 3–5 toner per material, sel-out-kontur, varmt (grafikstilar/dromgarden).
import { MONSTERS } from './data.js';
import { Form } from './form.js';
import { ANG } from './angsmonster.js';
import { MYR } from './myrmonster.js';
import { KUST } from './kustmonster.js';
import { SOT } from './sotmonster.js';
import { HIMMEL } from './himmelsmonster.js';
import { GLODM } from './glodmonster.js';

const A = window.ARK, C = A.PAL, K = C.kontur;
const TRA = C.tra, STEN = C.sten, GUL = C.gul, ROD = C.rod, GRAS = C.gras, VAT = C.vatten, LILA = C.lila, BLA = C.bla, VIT = C.vitt, JORD = C.jord, SAND = C.sand;
const GLOD = [0xffb070, 0xf0843c, 0xd9532b, 0x9a3420], KRI = [0x9ad4cc, 0x6cb8b0, 0x4f9d9a, 0x36706e];
const eye = (P, x, y, big) => { if (big) { P.rect(x, y, 2, 2, VIT[0]); P.px(x + 1, y + 1, K); } else { P.px(x, y, K); } };
const mouthFangs = (P, x, y, w) => { P.rect(x, y, w, 1, K); for (let i = 0; i < w; i += 2) P.px(x + i, y + 1, VIT[0]); };
// Skuggning för de stora figurerna: ljuset uppifrån vänster delar formen i rampens toner (platta band, ingen gradient).
const LX = -0.5, LY = -0.62, LZ = 0.6, BAND = [0.7, 0.3, -0.1, -0.45];
const band = (R, l) => { let i = 0; while (i < BAND.length && l < BAND[i]) i++; return R[Math.min(i, R.length - 1)]; };
// klot/ellips; R = ramp ljus→mörk, eller (x, y) => ramp
function boll(P, cx, cy, rx, ry, R) {
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    if ((x * x) / (rx * rx + .5) + (y * y) / (ry * ry + .5) > 1) continue;
    const nx = x / (rx + .5), ny = y / (ry + .5), nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    P.px(cx + x, cy + y, band(typeof R === 'function' ? R(cx + x, cy + y) : R, LX * nx + LY * ny + LZ * nz));
  }
}
// stående cylinder (ben, skaft)
function stav(P, x, y, w, h, R) { for (let i = 0; i < w; i++) { const nx = (i + .5) / w * 2 - 1; P.rect(x + i, y, 1, h, band(R, LX * nx + LZ * Math.sqrt(1 - nx * nx))); } }
// tjock gren/rot längs punkterna, från tjocklek r0 till r1
function gren(P, pts, r0, r1, R) {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = seg.reduce((a, b) => a + b, 0) || 1;
  let done = 0;
  seg.forEach((len, i) => {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(1, Math.ceil(len * 2));
    for (let k = 0; k <= n; k++) {
      const t = k / n, cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t, rr = r0 + (r1 - r0) * (done + len * t) / tot, ri = Math.ceil(rr);
      for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > rr * rr + .3) continue;
        const nx = dx / (rr + .5), ny = dy / (rr + .5);
        P.px(Math.round(cx + dx), Math.round(cy + dy), band(R, LX * nx + LY * ny + LZ * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))));
      }
    }
    done += len;
  });
}
// lutande ellips (vingar), vinkel a i radianer
function vinge(P, cx, cy, rx, ry, a, R) {
  const c = Math.cos(a), s = Math.sin(a), m = Math.max(rx, ry);
  for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) {
    const u = x * c + y * s, v = -x * s + y * c; if ((u * u) / (rx * rx + .5) + (v * v) / (ry * ry + .5) > 1) continue;
    const nu = u / (rx + .5), nv = v / (ry + .5);
    P.px(Math.round(cx + x), Math.round(cy + y), band(R, LX * x / m + LY * y / m + LZ * Math.sqrt(Math.max(0, 1 - nu * nu - nv * nv))));
  }
}
// samma rityta förskjuten (dx, dy), för figurer som behöver plats ovanför
const flytta = (P, dx, dy) => ({ ...P, px: (x, y, c, a) => P.px(x + dx, y + dy, c, a), rect: (x, y, w, h, c, a) => P.rect(x + dx, y + dy, w, h, c, a), ellips: (x, y, rx, ry, c, a) => P.ellips(x + dx, y + dy, rx, ry, c, a), linje: (x0, y0, x1, y1, c) => P.linje(x0 + dx, y0 + dy, x1 + dx, y1 + dy, c), get: (x, y) => P.get(x + dx, y + dy) });
// öga som tittar åt höger: vitt 3×3, pupill 2×2 med glimt
const oga = (P, x, y) => { P.rect(x, y, 3, 3, VIT[0]); P.rect(x + 1, y + 1, 2, 2, K); P.px(x + 1, y + 1, VIT[0]); };

// w, h = ritytan. draw(P, f)
export const MON = {
  // Ängsmarkens monster ritas i angsmonster.js (skulpterade med form.js) och läggs in nedan
  // ---------------------------------------------------------------- Dystermyren
  toad: { w: 28, h: 22, draw(P, f) {
    const g = [0xa8c870, 0x7aa050, 0x587a3a, 0x3c5a2a], s = f ? 1 : 0;
    P.ellips(13, 14, 12, 7, g[1]); P.ellips(11, 12, 9, 5, g[0]); P.ellips(19, 9, 6, 5, g[1]);
    P.ellips(17, 5, 3, 3, g[1]); P.ellips(23, 6, 3, 3, g[2]); eye(P, 17, 4, true); eye(P, 23, 5, true);
    P.rect(16, 12, 10, 1, g[3]); if (s) { P.rect(24, 12, 4, 1, ROD[1]); P.px(27, 11, ROD[0]); }
    for (const [x, y] of [[6, 11], [10, 15], [14, 12], [8, 18]]) P.rect(x, y, 2, 1, g[2]);
    P.ellips(13, 18, 8, 2, 0xe8e0a8); P.rect(2, 18, 5, 3, g[2]); P.rect(20, 18, 5, 3, g[2]); P.rect(1, 20, 6, 1, g[3]);
  } },
  wisp: { w: 18, h: 22, draw(P, f) {
    const s = f ? 1 : 0, c = [0xf0fff0, 0xb8f0c0, 0x7ad8a0, 0x4aa880];
    P.ellips(9, 12, 7, 7, c[2]); P.ellips(9, 11, 5, 5, c[1]); P.ellips(8, 10, 3, 3, c[0]);
    for (let i = 0; i < 4; i++) P.rect(6 + i * 2 - s, 2 + i + (i % 2) * 2, 1, 3, c[i % 2 ? 1 : 2]);
    P.rect(10, 10, 2, 3, K); P.rect(13, 10, 2, 3, K); P.rect(11, 15, 3, 1, c[3]);
    P.px(2 + s, 18, c[1]); P.px(15 - s, 19, c[2]); P.px(4, 20 - s, c[0]);
  } },
  sporecap: { w: 20, h: 22, draw(P, f) {
    const s = f ? 1 : 0;
    P.ellips(10, 7 + s, 9, 6, ROD[1]); P.rect(1, 8 + s, 18, 2, ROD[2]); P.ellips(8, 5 + s, 6, 3, ROD[0]);
    for (const [x, y] of [[5, 4], [11, 3], [15, 6], [8, 8]]) P.rect(x, y + s, 2, 2, VIT[0]);
    P.rect(5, 10 + s, 10, 9 - s, VIT[1]); P.rect(5, 10 + s, 2, 9 - s, VIT[0]); P.rect(13, 11, 2, 8, VIT[2]);
    eye(P, 10, 13, true); eye(P, 13, 13, true); P.rect(10, 16, 4, 1, K);
    P.rect(6, 19, 3, 3, VIT[2]); P.rect(11, 19, 3, 3, VIT[2]); if (f) { P.px(3, 2, 0xe0f0a0); P.px(17, 1, 0xe0f0a0); }
  } },
  bogwraith: { w: 24, h: 30, draw(P, f) {
    const c = [0xd8e8e0, 0xa8c8c0, 0x6a8e8a, 0x46625e], s = f ? 1 : 0;
    P.ellips(12, 9, 8, 8, c[1]); P.ellips(11, 8, 6, 6, c[0]); P.rect(4, 9, 16, 12, c[1]); P.rect(16, 7, 4, 14, c[2]);
    for (let x = 4; x < 20; x++) { const d = (x + s) % 4 < 2 ? 3 : 0; P.rect(x, 21, 1, 2 + d, x > 15 ? c[2] : c[1]); }
    P.rect(4, 4, 16, 3, GRAS[3]); P.rect(5, 3, 6, 1, GRAS[2]); for (let x = 5; x < 20; x += 3) P.rect(x, 7, 1, 3 + (x % 2), GRAS[3]);   // mossig huva
    P.rect(11, 9, 3, 3, K); P.rect(16, 9, 2, 3, K); P.px(12, 10, GRAS[0]); P.px(16, 10, GRAS[0]); P.rect(12, 14, 4, 2, c[3]);
    P.rect(19, 13 + s, 4, 2, c[1]); P.px(23, 12 + s, c[0]);
  } },
  mire: { w: 54, h: 56, boss: true, draw(P, f) {
    const g = [0x9ad4a0, 0x6aa878, 0x4a8058, 0x2e5a3e], s = f ? 1 : 0;
    for (let y = 22; y < 52; y++) { const x = 18 + Math.round(Math.sin(y / 6 + s * 0.6) * 7); P.rect(x, y, 13, 1, y % 4 ? g[1] : g[0]); P.rect(x + 10, y, 3, 1, g[2]); P.px(x + 4, y, y % 3 ? 0xd8d8a0 : g[1]); }
    P.ellips(34, 15, 13, 9, g[1]); P.ellips(32, 13, 10, 6, g[0]); P.rect(40, 16, 13, 6, g[1]); P.rect(40, 21, 13, 2, g[2]);
    P.rect(36, 9, 4, 3, GUL[1]); P.px(38, 10, K); P.px(37, 10, K); P.rect(41, 22, 11, 1, K); for (let x = 42; x < 52; x += 3) P.px(x, 23, VIT[0]);
    for (let x = 24; x < 44; x += 4) P.rect(x, 5 - (x % 8 ? 0 : 2), 2, 4, g[3]);                         // kam
    P.rect(4, 48, 46, 8, VAT[3]); P.rect(4, 48, 46, 2, 0x5a8a78); for (let x = 6; x < 50; x += 7) P.rect(x + s, 49, 4, 1, 0xa8d8c8);
  } },
  // ---------------------------------------------------------------- Vrakkusten
  crab: { w: 30, h: 22, draw(P, f) {
    const r = [0xe8a070, 0xc87048, 0x9a4c34, 0x6a3024], s = f ? 1 : 0;
    P.ellips(15, 13, 11, 6, r[1]); P.ellips(13, 11, 8, 3, r[0]); P.rect(5, 17, 20, 1, r[2]);
    for (const [x, y] of [[9, 12], [17, 14], [21, 11]]) P.rect(x, y, 2, 1, 0x9a8a5a);                     // rost
    P.rect(12, 4, 1, 5, r[2]); P.rect(18, 4, 1, 5, r[2]); eye(P, 12, 3, true); eye(P, 18, 3, true);
    P.ellips(26, 8 - s, 4, 4, r[1]); P.rect(27, 4 - s, 3, 3, r[0]); P.px(29, 7 - s, K); P.ellips(4, 9 + s, 3, 3, r[2]);
    for (let i = 0; i < 4; i++) { P.rect(6 + i * 3, 18, 1, 3 + (i + s) % 2, r[3]); P.rect(17 + i * 3, 18, 1, 3 + (i + s + 1) % 2, r[3]); }
  } },
  sailor: { w: 20, h: 30, draw(P, f) {
    const c = [0xb8e0d8, 0x88c0b8, 0x5a9a96, 0x3a6c6a], s = f ? 1 : 0;
    P.rect(5, 1, 10, 3, 0x3a4a6a); P.rect(4, 3, 12, 1, 0x2a3450);                                       // mössa
    P.ellips(10, 8, 5, 5, c[1]); P.rect(7, 6, 3, 2, c[0]); P.rect(11, 7, 2, 2, K); P.rect(14, 7, 1, 2, K); P.px(11, 7, VAT[0]); P.rect(10, 11, 4, 1, c[3]);
    P.rect(5, 13, 10, 9, 0x3a4a6a); for (let y = 14; y < 22; y += 2) P.rect(5, y, 10, 1, VIT[1]);        // randig tröja
    P.rect(15, 14 + s, 3, 2, c[1]); P.rect(17, 9 + s, 1, 6, STEN[1]); P.rect(16, 9 + s, 3, 1, STEN[0]);   // krok
    P.rect(2, 14, 3, 5, c[2]); P.rect(6, 22, 3, 7, 0x6a5a48); P.rect(11, 22, 3, 7, 0x6a5a48); P.rect(5, 29, 4, 1, K); P.rect(11, 29, 4, 1, K);
    P.px(6, 26, GRAS[2]); P.px(12, 24, GRAS[2]);                                                         // sjögräs
  } },
  gull: { w: 24, h: 18, draw(P, f) {
    P.ellips(10, 10, 7, 4, VIT[0]); P.ellips(17, 8, 4, 3, VIT[0]); P.rect(20, 8, 4, 2, GUL[1]); P.px(23, 9, GLOD[2]); eye(P, 18, 7, false); P.px(19, 7, K);
    P.rect(1, 9, 4, 3, STEN[2]); P.ellips(10, 12, 5, 2, VIT[1]);
    if (f) { P.rect(5, 2, 10, 4, STEN[1]); P.rect(5, 2, 10, 1, VIT[0]); P.rect(5, 5, 3, 1, 0x3a3a46); } else { P.rect(5, 12, 10, 4, STEN[2]); P.rect(5, 12, 10, 1, STEN[1]); P.rect(5, 15, 3, 1, 0x3a3a46); }
    P.rect(9, 14, 1, 2, GUL[2]); P.rect(12, 14, 1, 2, GUL[2]); if (f) { P.px(2, 4, BLA[0]); P.px(4, 1, BLA[0]); }
  } },
  eel: { w: 30, h: 24, draw(P, f) {
    const c = [0x9ac8f0, 0x5a90dc, 0x3d6cb8, 0x284a88], s = f ? 1 : 0;
    for (let x = 1; x < 24; x++) { const y = 12 + Math.round(Math.sin(x / 4 + s) * 4); P.rect(x, y, 1, 5, c[1]); P.px(x, y, c[0]); P.px(x, y + 4, c[2]); if (x % 3 === 0) P.px(x, y + 2, GUL[0]); }
    const hy = 12 + Math.round(Math.sin(24 / 4 + s) * 4);
    P.ellips(25, hy + 2, 4, 3, c[1]); eye(P, 25, hy, true); P.rect(27, hy + 3, 3, 1, K); P.px(28, hy + 4, VIT[0]);
    if (f) { P.linje(8, 4, 11, 8, GUL[0]); P.linje(11, 8, 9, 10, GUL[0]); P.linje(18, 2, 20, 6, GUL[1]); }
  } },
  kraken: { w: 58, h: 56, boss: true, draw(P, f) {
    const c = [0xd890c8, 0xb06aa8, 0x844c84, 0x5a3060], s = f ? 1 : 0;
    for (let k = 0; k < 6; k++) { const bx = 8 + k * 8; for (let y = 30; y < 52; y++) { const x = bx + Math.round(Math.sin(y / 4 + k + s) * 3); P.rect(x, y, 4, 1, c[k % 2 ? 2 : 1]); if (y % 4 === 0) P.px(x + 1, y, 0xf0c8e0); } }
    P.ellips(29, 18, 17, 15, c[1]); P.ellips(26, 14, 12, 10, c[0]); P.ellips(29, 30, 15, 4, c[2]);
    P.rect(28, 17, 6, 6, VIT[0]); P.rect(38, 17, 6, 6, VIT[0]); P.rect(31, 19, 3, 3, K); P.rect(41, 19, 3, 3, K); P.px(31, 19, VIT[0]); P.px(41, 19, VIT[0]);
    P.rect(26, 15, 8, 1, c[3]); P.rect(37, 15, 8, 1, c[3]); for (const [x, y] of [[18, 10], [22, 22], [14, 18]]) P.ellips(x, y, 2, 2, c[2]);
    P.linje(46, 28, 56, 18 - s * 2, c[1]); P.linje(46, 29, 56, 19 - s * 2, c[2]); P.ellips(56, 16 - s * 2, 2, 2, c[1]);
    P.rect(2, 50, 54, 6, VAT[3]); P.rect(2, 50, 54, 2, VAT[2]); for (let x = 4; x < 54; x += 6) P.rect(x + s * 2, 51, 3, 1, VAT[0]);
  } },
  // ---------------------------------------------------------------- Sotödemarken
  imp: { w: 20, h: 22, draw(P, f) {
    const c = [0xffb070, 0xf0843c, 0xd9532b, 0x9a3420], s = f ? 1 : 0;
    P.ellips(10, 13, 7, 7, c[2]); P.ellips(10, 12, 5, 5, c[1]); P.ellips(9, 11, 3, 3, c[0]);
    P.rect(4 - s, 3, 2, 5, c[1]); P.rect(9, 1 + s, 2, 5, c[0]); P.rect(14 + s, 3, 2, 4, c[1]); P.px(9, 1 + s, 0xfff0a0);   // lågor
    P.rect(5, 6, 2, 3, 0x3a2622); P.rect(14, 6, 2, 3, 0x3a2622);                                         // horn
    eye(P, 11, 11, true); eye(P, 14, 11, true); P.rect(11, 15, 4, 1, c[3]); P.px(12, 16, VIT[0]);
    if (f) { P.rect(0, 9, 3, 4, 0x6a3a3a); P.rect(17, 9, 3, 4, 0x6a3a3a); } else { P.rect(0, 12, 3, 4, 0x6a3a3a); P.rect(17, 12, 3, 4, 0x6a3a3a); }
    P.linje(4, 18, 1, 21, c[3]); P.px(0, 21, c[2]);
  } },
  magma: { w: 30, h: 32, draw(P, f) {
    const c = [0x8a7c78, 0x645858, 0x463c40, 0x2e2628], s = f ? 1 : 0;
    P.rect(6, 8, 18, 14, c[1]); P.rect(9, 2, 12, 7, c[1]); P.rect(6, 8, 18, 2, c[0]); P.rect(9, 2, 12, 1, c[0]); P.rect(22, 9, 2, 13, c[2]);
    P.linje(9, 11, 14, 17, GLOD[1]); P.linje(14, 17, 20, 12, GLOD[2]); P.px(14, 17, 0xfff0a0); P.linje(11, 4, 13, 7, GLOD[1]);
    P.rect(16, 4, 2, 2, GLOD[0]); P.rect(20, 4, 2, 2, GLOD[0]); P.px(17, 5, 0xfff8ec);
    P.rect(1, 10 - s, 5, 12, c[2]); P.rect(0, 20 - s, 6, 3, c[3]); P.rect(24, 10 + s, 5, 12, c[2]); P.rect(24, 20 + s, 6, 3, c[3]); P.px(26, 15 + s, GLOD[1]);
    P.rect(8, 22, 6, 9, c[2]); P.rect(17, 22, 6, 9, c[2]); P.rect(7, 30, 8, 2, c[3]); P.rect(16, 30, 8, 2, c[3]); P.px(10, 26, GLOD[2]);
  } },
  scorpion: { w: 30, h: 24, draw(P, f) {
    const c = [0xc8a878, 0x9a7a50, 0x74583a, 0x4e3a26], s = f ? 1 : 0;
    P.ellips(14, 16, 9, 4, c[1]); P.ellips(13, 15, 7, 2, c[0]);
    for (let i = 0; i < 5; i++) P.ellips(6 - i, 12 - i * 2.2, 2, 2, c[1 + (i % 2)]);
    P.rect(2, 1 + s, 3, 3, GLOD[2]); P.px(4, 4 + s, GLOD[0]);                                             // gadd
    P.ellips(23, 15, 4, 3, c[1]); eye(P, 24, 13, false); eye(P, 26, 13, false);
    P.ellips(28, 10 - s, 2, 2, c[1]); P.rect(27, 8 - s, 3, 1, c[0]); P.ellips(27, 19 + s, 2, 2, c[2]);
    for (let i = 0; i < 4; i++) { P.rect(8 + i * 4, 19, 1, 3 + (i + s) % 2, c[3]); P.px(7 + i * 4, 22, c[3]); }
  } },
  drake: { w: 32, h: 26, draw(P, f) {
    const c = [0xf0a070, 0xd86a3c, 0xa8482c, 0x70301e], s = f ? 1 : 0;
    P.ellips(14, 15, 8, 5, c[1]); P.ellips(13, 14, 6, 3, c[0]); P.ellips(24, 9, 5, 4, c[1]); P.rect(27, 9, 5, 3, c[1]); P.rect(27, 12, 4, 1, c[3]);
    eye(P, 25, 7, true); P.rect(22, 4, 1, 3, c[3]); P.rect(25, 3, 1, 3, c[3]); P.px(31, 10, K);
    if (s) { P.linje(10, 11, 4, 1, c[2]); P.linje(4, 1, 16, 8, c[2]); P.rect(7, 4, 6, 4, c[0]); } else { P.linje(10, 13, 2, 20, c[2]); P.linje(2, 20, 15, 16, c[2]); P.rect(5, 15, 7, 3, c[0]); }
    P.linje(6, 17, 0, 21, c[2]); P.px(0, 22, GLOD[0]); P.rect(11, 19, 2, 4, c[3]); P.rect(17, 19, 2, 4, c[3]);
    P.ellips(14, 17, 5, 1, 0xf0d090);
  } },
  dragon: { w: 60, h: 56, boss: true, draw(P, f) {
    const c = [0x9a6a72, 0x7a4a58, 0x58303e, 0x3a1e2a], s = f ? 1 : 0;
    if (s) { P.linje(22, 18, 8, 0, c[2]); P.linje(8, 0, 2, 14, c[2]); P.linje(8, 0, 30, 14, c[2]); for (let y = 4; y < 16; y++) P.rect(9 - Math.floor(y / 4), y, 10 + y, 1, y % 3 ? 0x8a5a66 : c[1]); }
    else { P.linje(22, 22, 4, 30, c[2]); P.linje(4, 30, 26, 32, c[2]); for (let y = 22; y < 31; y++) P.rect(8, y, 16, 1, y % 3 ? 0x8a5a66 : c[1]); }
    P.ellips(28, 32, 15, 11, c[1]); P.ellips(26, 30, 11, 7, c[0]); P.ellips(30, 37, 11, 5, GLOD[0]); for (let x = 22; x < 40; x += 3) P.rect(x, 35, 1, 5, GLOD[1]);
    P.rect(38, 16, 8, 14, c[1]); P.ellips(48, 14, 8, 6, c[1]); P.rect(52, 14, 8, 5, c[1]); P.rect(52, 19, 7, 2, c[2]);
    P.rect(48, 10, 3, 3, GUL[0]); P.px(50, 11, K); P.rect(44, 5, 2, 5, VIT[1]); P.rect(49, 4, 2, 5, VIT[1]); P.px(58, 15, K); for (let x = 53; x < 59; x += 2) P.px(x, 21, VIT[0]);
    for (let y = 18; y < 30; y += 3) P.rect(36, y, 2, 2, c[3]);
    P.linje(14, 38, 0, 46, c[1]); P.linje(14, 39, 1, 47, c[2]); P.rect(0, 46, 4, 3, GLOD[2]);
    P.rect(18, 40, 6, 12, c[2]); P.rect(32, 40, 6, 12, c[2]); P.rect(16, 51, 9, 3, c[3]); P.rect(31, 51, 9, 3, c[3]);
    if (f) { P.rect(58, 17, 2, 2, GLOD[1]); P.px(59, 16, 0xfff0a0); }
  } },
  // ---------------------------------------------------------------- Himlaruinerna
  sentinel: { w: 26, h: 32, draw(P, f) {
    const b = [0xf6d890, 0xd8b058, 0xa8843a, 0x7a5c28], s = f ? 1 : 0;
    P.rect(7, 2, 12, 9, b[1]); P.rect(7, 2, 12, 2, b[0]); P.rect(17, 4, 2, 7, b[2]); P.rect(9, 5, 9, 3, 0x2a3450); P.rect(14 + s * 2, 6, 3, 1, KRI[0]);
    P.rect(12, 0, 2, 2, b[2]); P.px(12, -1, ROD[1]);
    P.rect(5, 12, 16, 11, b[1]); P.rect(5, 12, 16, 2, b[0]); P.ellips(13, 17, 3, 3, b[3]); P.ellips(13, 17, 2, 2, KRI[1]); P.px(12, 16, KRI[0]);
    for (let x = 6; x < 20; x += 4) P.px(x, 21, b[3]);
    P.rect(1, 13, 4, 10, b[2]); P.rect(21, 13, 4, 6, b[2]); P.rect(22, 18 - s, 3, 4, STEN[1]); P.rect(23, 6 - s, 1, 13, STEN[0]); P.rect(22, 5 - s, 3, 1, KRI[1]);   // spjut
    P.rect(7, 23, 4, 8, b[2]); P.rect(15, 23, 4, 8, b[2]); P.rect(6, 30, 6, 2, b[3]); P.rect(14, 30, 6, 2, b[3]);
  } },
  ray: { w: 32, h: 20, draw(P, f) {
    const c = [0xc8e4ff, 0x8ab8f0, 0x5a88d0, 0x3a5ca8], s = f ? 2 : 0;
    for (let x = 0; x < 26; x++) { const half = Math.round(Math.min(x, 26 - x) * 0.45) + 1, yy = 10 + Math.round(Math.sin(x / 5 + f) * 1); P.rect(x + 3, yy - half - (x < 13 ? s : 0), 1, half * 2, x % 5 === 0 ? c[0] : c[1]); P.px(x + 3, yy + half - 1, c[2]); }
    eye(P, 22, 8, true); eye(P, 25, 9, false); P.linje(2, 10, -2, 14, c[2]); P.px(0, 14, KRI[0]);
    for (const [x, y] of [[10, 8], [15, 11], [18, 7]]) P.px(x, y, VIT[0]);
  } },
  griffin: { w: 32, h: 30, draw(P, f) {
    const b = [GUL[0], GUL[1], GUL[2], GUL[3]], w = [VIT[0], VIT[1], VIT[2]], s = f ? 1 : 0;
    if (s) { P.linje(12, 12, 6, 0, w[2]); P.linje(6, 0, 18, 8, w[2]); P.rect(7, 2, 8, 6, w[0]); P.rect(7, 2, 8, 1, VIT[0]); } else { P.linje(12, 14, 2, 22, w[2]); P.linje(2, 22, 18, 18, w[2]); P.rect(4, 17, 10, 4, w[0]); }
    P.ellips(14, 18, 9, 6, b[1]); P.ellips(13, 17, 7, 4, b[0]); P.ellips(23, 9, 5, 5, w[0]); P.ellips(22, 8, 3, 3, VIT[0]);
    P.rect(27, 9, 4, 2, GUL[2]); P.px(30, 11, GUL[3]); eye(P, 24, 7, true); P.rect(21, 3, 1, 3, w[2]);
    P.rect(9, 23, 2, 5, b[2]); P.rect(17, 23, 2, 5, b[2]); P.rect(21, 18, 2, 6, w[1]); P.px(20, 24, GUL[2]); P.linje(5, 18, 0, 14, b[2]); P.px(0, 13, b[3]);
  } },
  sprite: { w: 20, h: 20, draw(P, f) {
    const s = f ? 1 : 0;
    P.rect(9, 1 + s, 2, 18 - s * 2, GUL[1]); P.rect(1 + s, 9, 18 - s * 2, 2, GUL[1]); P.rect(5, 5, 10, 10, GUL[1]); P.rect(5, 5, 4, 4, 0xfff0a0); P.rect(11, 11, 4, 4, GUL[2]);
    P.px(9, 1 + s, 0xfff8ec); eye(P, 9, 9, false); eye(P, 12, 9, false); P.rect(10, 12, 2, 1, GUL[3]);
    if (f) { P.px(2, 2, 0xfff8ec); P.px(17, 17, 0xfff8ec); } else { P.px(17, 2, 0xfff8ec); P.px(2, 17, 0xfff8ec); }
  } },
  colossus: { w: 56, h: 60, boss: true, draw(P, f) {
    const s0 = [0xe8e0d0, 0xc8bca8, 0x9a8e7c, 0x6c6254], s = f ? 1 : 0;
    P.rect(16, 4, 24, 16, s0[1]); P.rect(16, 4, 24, 3, s0[0]); P.rect(36, 6, 4, 14, s0[2]); P.rect(20, 10, 16, 4, 0x2a3450); P.rect(26 + s * 3, 11, 6, 2, KRI[0]); P.px(28 + s * 3, 11, VIT[0]);
    P.rect(26, 0, 4, 4, GUL[1]); P.px(27, 0, GUL[0]);
    P.rect(10, 21, 36, 20, s0[1]); P.rect(10, 21, 36, 3, s0[0]); P.rect(42, 24, 4, 17, s0[2]); P.ellips(28, 30, 6, 6, s0[3]); P.ellips(28, 30, 4, 4, KRI[1]); P.ellips(27, 29, 2, 2, KRI[0]);
    for (let x = 12; x < 44; x += 6) P.rect(x, 38, 4, 1, GUL[2]); P.linje(14, 26, 20, 34, s0[3]);
    P.rect(1, 22 - s, 9, 22, s0[2]); P.rect(0, 42 - s, 10, 6, s0[3]); P.rect(46, 22 + s, 9, 22, s0[2]); P.rect(46, 42 + s, 10, 6, s0[3]); P.rect(3, 26 - s, 4, 2, GUL[2]); P.rect(48, 26 + s, 4, 2, GUL[2]);
    P.rect(14, 41, 10, 17, s0[2]); P.rect(32, 41, 10, 17, s0[2]); P.rect(12, 56, 14, 4, s0[3]); P.rect(30, 56, 14, 4, s0[3]);
    for (const [x, y] of [[4, 50], [50, 8], [44, 52]]) { P.ellips(x, y, 4, 2, VIT[0]); }
  } },
};
for (const T of [ANG, MYR, KUST, SOT, HIMMEL, GLODM]) for (const k in T) MON[k] = { ...T[k], form: true };   // de skulpterade ersätter de gamla
const cache = new Map();
export function monSpr(type, f = 0) {
  const m = MON[type] || MON.jelly, key = type + ':' + f;
  let c = cache.get(key);
  if (!c && m.make) { c = m.make(f); cache.set(key, c); }   // ett monster med ny palett (berättelsernas bossar, js/vagvy.js)
  if (!c && m.form) { const F = Form(m.w + 4, m.h + 4); F.ox = 2; F.oy = 2; m.draw(F, f); c = F.bake().canvas(); cache.set(key, c); }
  if (!c) { const P = A.Pix(m.w + 4, m.h + 4); const W = { ...P, px: (x, y, col, al) => P.px(x + 2, y + 2, col, al), rect: (x, y, w, h, col, al) => P.rect(x + 2, y + 2, w, h, col, al), ellips: (cx, cy, rx, ry, col, al) => P.ellips(cx + 2, cy + 2, rx, ry, col, al), linje: (x0, y0, x1, y1, col) => P.linje(x0 + 2, y0 + 2, x1 + 2, y1 + 2, col) }; m.draw(W, f); P.kontur(); c = P.canvas(); cache.set(key, c); }
  return c;
}
export const monSize = (type) => { const m = MON[type] || MON.jelly; return { w: m.w + 4, h: m.h + 4 }; };
void MONSTERS; void SAND; void TRA; void LILA;

export { boll, stav, gren, band };
