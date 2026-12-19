// Träningshallarna i fyra nivåer (rapporten 18 dec, s108 och a113). Samma rum växer: från ett kalt rum (nivå 1) till en
// sal med guld och magi (nivå 4), och vimplarna har sällsynthetens färg (1 grå, 2 blå, 3 lila, 4 guld) så att nivån går att
// läsa på en sekund, också genom valven i gillesalen. Här ligger bakgrunderna (cachade per plats och nivå), dockorna
// per nivå, det som rör sig i rummet och det som händer när hjälten lyckas. Scenens mått och lägen (SW, SH, FY, dockan
// vid x = 36, pulpeten vid x = 154, tavlorna) är samma på alla nivåer, eftersom träningsscenen siktar på dem.
// Allt ritas i kod i spelets egen bildpunkt: ljus uppifrån vänster, platta toner, raster i stället för toning.
import * as A from './art.js';
import { Form, ramp, brus, strimma } from './form.js';
import { TON } from './stridfx.js';
import { placeLevel } from './traning.js';

const ARK = window.ARK, TAU = Math.PI * 2, PI = Math.PI;
const SW = 204, SH = 124, FY = 100, DUM = 36;
const hs = (i, s = 0) => ARK.hash(i | 0, s | 0, 77);
const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
const css = (v) => '#' + (v & 0xffffff).toString(16).padStart(6, '0');
const WOOD = ramp(0x8e6038, 5), DARKW = ramp(0x4e3828, 5), GOLD = ramp(0xcda448, 5, { mid: 1, cool: 20, shift: 18 }), STRAW = ramp(0xd8b458, 5, { mid: 1, cool: 24, shift: 12 });
const SACK = ramp(0xb09468, 5, { cool: 300 }), ROPE = ramp(0x6a4a34, 4), STEEL = ramp(0x8c96a6, 6), CREAM = ramp(0xd8ceb6, 5, { mid: 1, cool: 280 }), WINE = ramp(0x8c3038, 5), TEAL = ramp(0x3d6a74, 5), LEATHER = ramp(0x7c5438, 5);
const VIOL = ramp(0x6a4a9c, 5), BLUE = ramp(0x3d6cb8, 5), CRYS = ramp(0x8ad8f0, 5, { mid: 1 }), IRON = ramp(0x44404c, 5), MARB = ramp(0xd8d4c8, 5, { cool: 250 }), BRICK = ramp(0x9a5a44, 5);
// sällsyntheternas färger: ljus, bas, mörk (1 Common stålgrå, 2 Rare blå, 3 Very rare lila, 4 Legendary guld)
export const RAR = [null, [0xd8dee8, 0x8c96a6, 0x4a5262], [0xb8d8ff, 0x5a90dc, 0x284a88], [0xe0b8f0, 0xa874d0, 0x52307c], [0xfff0a0, 0xf6d050, 0xa87020]];
const RAMP_RAR = [null, STEEL, BLUE, VIOL, GOLD];
const lighten = (P, x, y, col, k) => { const v = P.get(x, y); if (v >= 0) P.px(x, y, ARK.mix(v, col, k)); };
const glow = (P, cx, cy, r, col, k = 0.34, sy = 1) => { for (let y = Math.floor(cy - r / sy); y <= cy + r / sy; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const d = Math.hypot(x - cx, (y - cy) * sy); if (d < r && ARK.bayer(x, y) < (1 - d / r) * 0.8) lighten(P, x, y, col, k); } };
const BOOKC = [0x8c3038, 0x3d6a74, 0x8a6a2a, 0x4c3668, 0x556e3c, 0xb8ac90, 0x2f5a84, 0x7c5438, 0x6a3a5a, 0x9a5a34];

// nivån som ritas: 1–4. En plats som inte är byggd (0) visas som nivå 1. window.__hallLv tvingar nivån (proven).
export const hallLv = (pl) => Math.max(1, Math.min(4, (window.__hallLv | 0) || placeLevel(pl) || 1));

// ======================================================================= BAKGRUNDERNA
function himmel(P, H, T) { const n = T.length; for (let y = 0; y < H; y++) for (let x = 0; x < SW; x++) { const v = Math.pow(y / H, 0.85) * (n - 1), i = Math.floor(v), fr = v - i; P.px(x, y, fr > 0.72 || (fr > 0.42 && (x + y) % 2 === 0) ? T[Math.min(n - 1, i + 1)] : T[i]); } }
function moln(P, list) {
  const C = [0xf6f0e0, 0xe8e6de, 0xd2d8dc, 0xb6c4d0, 0x9cb0c4], F = Form(SW, 60);
  for (const [x, y, n, k] of list) { F.clip = (xx, yy) => yy <= y; for (let i = 0; i < n; i++) { const m = Math.abs(i - (n - 1) / 2), r = (9 - m * 2.4) * k; F.ell(x + (i - (n - 1) / 2) * 8 * k, y - r * 0.45, r, r * 0.8, C, { dl: 0.2, f: brus(0.12, 3, 3, 2) }); } F.clip = null; }
  F.bake({ into: P, outline: false });
}
function shelf(P, x0, y0, w, h, seed, o = {}) {
  const WD = o.guld ? [0xc8944e, 0xa4703a, 0x7c4c2a, 0x583422, 0x38221c] : [0xb07a46, 0x8e6038, 0x6c4428, 0x4e3020, 0x34201a], r = ARK.rng(seed), gap = o.gap ?? 0.08, lys = [];
  P.rect(x0, y0, w, h, 0x241828);
  for (let sy = y0 + 2; sy < y0 + h - 8; sy += 15) {
    const base = sy + 13;
    let x = x0 + 3;
    while (x < x0 + w - 4) {
      const q = r();
      if (q < gap) { x += 2 + Math.floor(r() * 4); continue; }
      if (q < gap + 0.05 && x < x0 + w - 11 && !o.enkel) {
        if (r() < 0.5) { P.rect(x + 1, base - 6, 4, 6, 0x4f9d9a); P.rect(x + 1, base - 6, 1, 5, 0x9ad4cc); P.rect(x + 2, base - 9, 2, 3, 0x9ad4cc); P.px(x + 2, base - 10, 0x8e6038); P.rect(x + 2, base - 3, 3, 3, 0x86c04a); }
        else { P.rect(x, base - 6, 6, 4, 0xe4dcc4); P.rect(x + 1, base - 7, 4, 1, 0xf4ecd8); P.rect(x + 1, base - 2, 4, 2, 0xc8bca0); P.px(x + 1, base - 4, 0x241828); P.px(x + 4, base - 4, 0x241828); P.px(x + 2, base - 1, 0x241828); }
        x += 7; continue;
      }
      const bw = 2 + Math.floor(r() * 3), bh = 8 + Math.floor(r() * 5), col = BOOKC[Math.floor(r() * BOOKC.length)];
      if (x + bw > x0 + w - 3) break;
      if (q > 0.93 && x + bh < x0 + w - 4) { P.rect(x, base - bw, bh, bw, col); P.rect(x, base - bw, bh, 1, ARK.mix(col, 0xfff0d0, 0.3)); P.rect(x + 2, base - bw, 1, bw, 0xcda448); x += bh + 1; continue; }
      P.rect(x, base - bh, bw, bh, col); P.rect(x, base - bh, 1, bh, ARK.mix(col, 0xfff0d0, 0.28)); if (bw > 2) P.rect(x + bw - 1, base - bh, 1, bh, ARK.mul(col, 0.62));
      P.px(x, base - bh, ARK.mix(col, 0xffffff, 0.45));
      if (r() < 0.65) { P.rect(x, base - bh + 2 + Math.floor(r() * 2), bw, 1, 0xcda448); if (r() < 0.4) P.rect(x, base - 3, bw, 1, 0xcda448); }
      if (o.lys && r() < o.lys) lys.push([x, base - bh, bw, bh]);
      x += bw;
    }
    P.rect(x0 + 1, base, w - 2, 2, WD[1]); P.rect(x0 + 1, base, w - 2, 1, WD[0]); P.rect(x0 + 2, base + 2, w - 4, 1, 0x160e1a);
  }
  P.rect(x0, y0, 2, h, WD[2]); P.rect(x0, y0, 1, h, WD[1]); P.rect(x0 + w - 2, y0, 2, h, WD[3]); P.rect(x0 + w - 2, y0, 1, h, WD[2]);
  P.rect(x0 - 1, y0 - 3, w + 2, 3, WD[1]); P.rect(x0 - 1, y0 - 3, w + 2, 1, WD[0]); P.rect(x0 - 1, y0, w + 2, 1, WD[4]);
  for (let y = y0 - 3; y < y0 + h; y++) for (let x = x0 - 1; x <= x0 + w; x++) lighten(P, x, y, 0x1c2044, o.guld ? 0.3 : 0.42);
  if (o.guld) { P.rect(x0 - 1, y0 - 3, w + 2, 1, 0xf6d050); P.rect(x0 - 1, y0 - 1, w + 2, 1, 0xa87020); for (let x = x0 + 3; x < x0 + w - 2; x += 6) P.px(x, y0 - 2, 0xfff0a0); }
  for (const [x, y, bw, bh] of lys) { const c = o.lysCol || 0xf6d050; P.rect(x, y, bw, bh, ARK.mix(c, 0xffffff, 0.2)); P.rect(x, y, 1, bh, 0xfffbe0); glow(P, x + bw / 2, y + bh / 2, 7, c, 0.3); }
}
// en vimpel i sällsynthetens färg
function vimpel(P, x, y, h, lv) {
  const [c0, c1, c2] = RAR[lv];
  P.rect(x - 1, y - 2, 9, 2, 0xa87020); P.rect(x - 1, y - 2, 9, 1, 0xf6d050);
  for (let j = 0; j < h; j++) { const cut = j > h - 4 ? j - (h - 4) : 0; for (let i = 0; i < 7; i++) { if (Math.abs(i - 3) < cut) continue; P.px(x + i, y + j, i === 0 ? c0 : i === 6 ? c2 : c1); } }
  P.rect(x + 2, y + 4, 3, 3, c0); P.px(x + 3, y + 5, c2);
  for (let j = 0; j < h - 3; j += 1) { P.px(x - 1, y + j, 0x1c1218); P.px(x + 7, y + j, 0x1c1218); }
}
function sken(P, sx, sy, inWin) { glow(P, sx, sy - 7, 14, 0xffb868, 0.3, 1.1); P.rect(sx - 2, sy, 5, 2, 0xa87020); P.rect(sx - 2, sy, 5, 1, 0xf6d050); P.rect(sx, sy + 2, 1, 3, 0x7c5020); P.rect(sx - 1, sy - 5, 2, 5, 0xf0e4cc); P.px(sx, sy - 5, 0xd8c8ac); }

// ---------------------------------------------------------------- Biblioteket, nivå 1–4
function library(P, lv) {
  const WL = [null, [0x6a6670, 0x5a5662, 0x4a4654, 0x3a3646, 0x2a2836], [0x4a588e, 0x3e4c7e, 0x34406e, 0x2a345c, 0x202848], [0x565294, 0x484484, 0x3a3872, 0x2e2c5e, 0x222048], [0x4e5c9c, 0x40508a, 0x344276, 0x283462, 0x1c264a]][lv];
  for (let y = 0; y < FY - 3; y++) for (let x = 0; x < SW; x++) {
    const row = Math.floor(y / 8), xx = x + (row % 2) * 8, n = ARK.hash(Math.floor(xx / 16), row, 3);
    let i = y % 8 === 7 || xx % 16 === 15 ? 3 : y % 8 === 0 ? 1 : n < 0.25 ? 3 : n > 0.8 ? 1 : 2;
    if (lv === 1 && n > 0.9) i = 4;                                 // lösa, mörka stenar
    if (y < 34 && ARK.bayer(x, y) > y / 34) i = Math.min(4, i + 1);
    P.px(x, y, WL[i]);
  }
  if (lv === 1) {   // sprickor och en fuktfläck
    for (const [x0, y0, n, s] of [[58, 4, 22, 5], [150, 30, 18, 9], [20, 20, 12, 2]]) { let x = x0; for (let j = 0; j < n; j++) { x += ARK.hash(j, s, 5) < 0.4 ? -1 : ARK.hash(j, s, 6) < 0.5 ? 1 : 0; P.px(x, y0 + j, 0x1c1a26); } }
    for (let y = 60; y < 96; y++) for (let x = 168; x < 204; x++) if (ARK.bayer(x, y) < 0.5 * (1 - Math.hypot(x - 190, (y - 80) * 1.2) / 22)) lighten(P, x, y, 0x2a3a34, 0.5);
  }
  // fönstret
  const wx = 100, SKY = [0x141c44, 0x1c2a5a, 0x283c74, 0x385690, 0x5074ac];
  const hw = [0, 8, 12, 14, 0][lv], wt = [0, 26, 12, 7, 0][lv], wb = [0, 46, 60, 62, 0][lv];
  const inWin = lv === 4
    ? (x, y, g = 0) => Math.hypot(x - wx + 0.5, y - 36) <= 24 + g
    : lv === 1 ? (x, y, g = 0) => Math.abs(x - wx + 0.5) <= hw + g && y >= wt - g && y <= wb + g
      : (x, y, g = 0) => { const dx = Math.abs(x - wx + 0.5); if (y > wb + g || y < wt - g) return false; if (y >= wt + hw) return dx <= hw + g; const dy = wt + hw - y; return dx * dx + dy * dy <= (hw + g) * (hw + g) + 3; };
  const y0w = lv === 4 ? 10 : wt - 4, y1w = lv === 4 ? 62 : wb + 3;
  for (let y = y0w - 2; y <= y1w + 2; y++) for (let x = wx - 28; x < wx + 28; x++) {
    if (inWin(x, y)) { const v = (y - y0w) / (y1w - y0w) * 4, i = Math.max(0, Math.floor(v)), fr = v - i; P.px(x, y, SKY[Math.min(4, fr > 0.55 && (x + y) % 2 ? i + 1 : i)]); }
    else if (inWin(x, y, 2)) P.px(x, y, lv === 1 ? (x < wx ? 0x8e6038 : 0x6c4428) : lv === 4 ? (x + y < wx + 36 ? 0xf6d050 : 0xa87020) : x < wx - 4 ? 0x8a94bc : x < wx + 8 ? 0x6c76a2 : 0x525a86);
  }
  if (lv === 4) {   // rosettfönster: färgat glas i tolv fält, månen i mitten
    const GL = [0xf6d050, 0xa874d0, 0x5a90dc, 0x4fb6a8, 0xe8604c, 0xa874d0];
    for (let y = 12; y <= 60; y++) for (let x = wx - 24; x < wx + 24; x++) {
      const dx = x - wx + 0.5, dy = y - 36, d = Math.hypot(dx, dy); if (d > 24) continue;
      const a = (Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2) * 12, seg = Math.floor(a), fr = a - seg;
      if (d > 11 && d < 22) { const c = GL[seg % 6]; P.px(x, y, fr < 0.1 || fr > 0.9 ? 0x2a2444 : ARK.mix(c, SKY[2], d > 17 ? 0.25 : 0.45)); if (fr > 0.2 && fr < 0.35 && d > 13 && d < 20) lighten(P, x, y, 0xffffff, 0.25); }
      else if (d >= 22 || (d > 10 && d <= 11)) P.px(x, y, 0xcda448);
    }
    P.ellips(wx, 36, 6, 6, 0xf4ecd0); P.ellips(wx + 3, 34, 5, 5, SKY[1]); P.px(wx - 4, 34, 0xfffff0);
    for (const [dx, dy] of [[-7, -5], [6, 6], [-3, 8], [8, -7]]) P.px(wx + dx, 36 + dy, 0xd8e4f4);
    glow(P, wx, 36, 40, 0xb8c8ff, 0.22);
  } else {
    if (lv > 1) { const my = wt + hw + 1; P.ellips(wx + 4, my, 4, 4, 0xf4ecd0); P.ellips(wx + 6, my - 1, 3, 3, SKY[1]); P.px(wx + 1, my - 1, 0xfffff0); }
    for (const [dx, dy] of [[-7, 9], [-4, 22], [7, 27], [-8, 34], [3, 38], [8, 6], [-11, 44], [10, 48]]) if (inWin(wx + dx, wt + dy)) P.px(wx + dx, wt + dy, 0xd8e4f4);
    for (let y = wt; y <= wb; y++) if (inWin(wx, y)) { P.px(wx - 1, y, lv === 1 ? 0x6c4428 : 0x2a2444); P.px(wx, y, lv === 1 ? 0x4e3020 : 0x1c1830); }
    for (const yy of lv === 1 ? [wt + 10] : [wt + hw, wt + hw + 16, wt + hw + 28]) for (let x = wx - hw; x < wx + hw; x++) if (inWin(x, yy)) P.px(x, yy, lv === 1 ? 0x6c4428 : 0x2a2444);
    if (lv === 3) for (let y = wt; y < wt + hw; y++) for (let x = wx - hw; x < wx + hw; x++) if (inWin(x, y) && P.get(x, y) !== 0x2a2444 && P.get(x, y) !== 0x1c1830) lighten(P, x, y, 0xa874d0, 0.4);   // lila glas i bågen
    const sw = hw + 4; P.rect(wx - sw, wb + 2, sw * 2, 3, lv === 1 ? 0x8e6038 : 0x6c76a2); P.rect(wx - sw, wb + 2, sw * 2, 1, lv === 1 ? 0xb07a46 : 0x9aa4c8); P.rect(wx - sw + 1, wb + 5, sw * 2 - 2, 1, 0x202848);
  }
  // hyllorna
  if (lv === 1) shelf(P, 8, 61, 44, 36, 31, { gap: 0.42, enkel: true });
  if (lv === 2) { shelf(P, 3, 32, 62, 65, 11); shelf(P, 142, 47, 56, 50, 23, { gap: 0.14 }); }
  if (lv === 3) { shelf(P, 3, 17, 62, 80, 11); shelf(P, 132, 9, 69, 88, 23); }
  if (lv === 4) { shelf(P, 3, 18, 62, 79, 11, { guld: true, lys: 0.07 }); shelf(P, 132, 6, 69, 91, 23, { guld: true, lys: 0.07, lysCol: 0xa8c8ff }); }
  // golvet
  const FL = lv === 1 ? [0x9a7450, 0x80603f, 0x6a4c34, 0x543a2a, 0x3c2a22] : [0xb88450, 0x9c6a3c, 0x825230, 0x683e28, 0x4c2c20], rows = [0, 3, 8, 15];
  for (let y = FY - 3; y < SH; y++) for (let x = 0; x < SW; x++) {
    const d = y - (FY - 3), row = d < 3 ? 0 : d < 8 ? 1 : d < 15 ? 2 : 3, xx = x + row * 23, pl = Math.floor(xx / 38), n = ARK.hash(pl, row, 7);
    let col;
    if (lv === 4) {   // polerad sten i två toner med guldfog
      const M = [0x6a78b4, 0x5564a0, 0x44508a, 0x343e70, 0x262c54], odd = (pl + row) % 2;
      col = d === 0 ? 0x1c1424 : rows.includes(d) ? 0xcda448 : xx % 38 === 37 ? 0xa87020 : odd ? (n > 0.5 ? M[1] : M[2]) : (n > 0.5 ? M[2] : M[3]);
      if (d > 0 && !rows.includes(d) && ARK.hash(Math.floor(x / 5), y, 9) < 0.07) col = ARK.mix(col, 0xffffff, 0.14);
    } else {
      col = d === 0 ? 0x1c1424 : rows.includes(d) ? FL[0] : rows.includes(d + 1) || xx % 38 === 37 ? FL[3] : n > 0.55 ? FL[1] : FL[2];
      if (d > 0 && !rows.includes(d) && ARK.hash(Math.floor(x / 6), y, 9) < 0.1) col = FL[3];
      if (lv === 1 && d > 3 && ARK.hash(pl, row, 21) < 0.16 && xx % 38 > 8 && xx % 38 < 20 && !rows.includes(d) && !rows.includes(d + 1)) col = 0x1c1424;   // hål i plankorna
    }
    P.px(x, y, col);
  }
  if (lv > 1) for (let y = FY - 2; y < SH; y++) for (let x = 0; x < SW; x++) { const k = (y - FY) * 0.9, a = wx - 10 + k, b = wx + 14 + k * 1.5; if (x > a && x < b && ARK.bayer(x, y) < 0.42) lighten(P, x, y, 0xa8c0f0, lv === 4 ? 0.22 : 0.32); }
  // mattan
  if (lv > 1) {
    const rx0 = lv === 2 ? 70 : 56, rx1 = lv === 2 ? 128 : 140, ry0 = FY + 4, ry1 = FY + 17, MC = [null, null, [0x4a1820, 0x5c2028, 0x9a3c44, 0x7a2c34], [0x2c1848, 0x4a2a78, 0x7c50b0, 0x623c94], [0x1c2a5c, 0x2a3c7c, 0x4a64b0, 0x384c94]][lv];
    for (let y = ry0; y <= ry1; y++) for (let x = rx0; x <= rx1; x++) {
      const e = y === ry0 || y === ry1 || x === rx0 || x === rx1, e2 = y === ry0 + 2 || y === ry1 - 2 || x === rx0 + 3 || x === rx1 - 3;
      const dm = (Math.abs(((x - rx0) % 14) - 7) + Math.abs(y - (ry0 + ry1) / 2) * 1.6) < 5;
      P.px(x, y, e ? MC[0] : e2 ? (lv === 4 ? 0xf6d050 : 0xcda448) : dm ? (lv === 4 ? 0xcda448 : MC[1]) : y < ry0 + 3 ? MC[2] : MC[3]);
    }
    for (let y = ry0 + 1; y < ry1; y += 2) { P.px(rx0 - 1, y, 0xd8ceb6); P.px(rx1 + 1, y, 0xd8ceb6); }
  }
  // övningsringen runt dockan: inlagd i golvet från nivå 3, lyser på nivå 4
  if (lv >= 3) {
    const cx = 36, cy = FY + 3, c = lv === 4 ? 0xf6d050 : 0xa874d0;
    for (let a = 0; a < 360; a += 2) { const r = a * Math.PI / 180, x = Math.round(cx + Math.cos(r) * 21), y = Math.round(cy + Math.sin(r) * 5); if (y > FY - 3) P.px(x, y, (a / 2) % 6 < 4 ? c : ARK.mul(c, 0.6)); const x2 = Math.round(cx + Math.cos(r) * 16), y2 = Math.round(cy + Math.sin(r) * 3.6); if (y2 > FY - 3 && (a / 2) % 3 === 0) P.px(x2, y2, ARK.mix(c, 0xffffff, 0.3)); }
    if (lv === 4) glow(P, cx, cy, 26, 0xfff0a0, 0.3, 3.4);
  }
  // ljus
  if (lv === 2 || lv === 3) for (const sx of lv === 2 ? [76, 124] : [74, 126]) sken(P, sx, 44, inWin);
  if (lv === 4) for (const [sx, sy] of [[70, 30], [130, 30], [72, 70], [128, 70]]) glow(P, sx, sy, 12, 0xfff0a0, 0.32);   // lyktorna själva svävar (hallAmbient)
  if (lv === 3) {   // ljuskrona i kedja
    for (let y = 0; y < 14; y++) P.px(wx + 36, y, y % 2 ? 0x8a6a2a : 0xcda448);
    P.rect(wx + 27, 14, 19, 2, 0xa87020); P.rect(wx + 27, 14, 19, 1, 0xf6d050);
    for (const dx of [28, 34, 39, 44]) P.rect(wx + dx, 10, 1, 4, 0xf0e4cc);
    glow(P, wx + 36, 10, 18, 0xffb868, 0.28);
  }
  // vimplar i sällsynthetens färg (nivå 1 grå, 2 blå, 3 lila, 4 guld; tidigare nivåers hänger kvar)
  if (lv === 1) { vimpel(P, 72, 5, 13, 1); vimpel(P, 122, 5, 13, 1); }
  if (lv === 2) { vimpel(P, 69, 6, 17, 2); vimpel(P, 125, 6, 17, 2); }
  if (lv === 3) { vimpel(P, 70, 4, 20, 3); vimpel(P, 78, 4, 14, 2); vimpel(P, 119, 4, 14, 2); }
  if (lv === 4) { vimpel(P, 68, 0, 16, 4); vimpel(P, 126, 0, 16, 4); }
  // möblerna
  const F = Form(SW, SH);
  if (lv === 1) {
    // en packlåda som bord, en pall, ett ljus i en flaska och en hink under droppet
    F.part(); F.rect(166, FY - 13, 24, 13, WOOD, { l: 0.2, bev: 0.25 }); F.rect(166, FY - 14, 24, 2, WOOD, { l: 0.5 }); F.line(170, FY - 11, 186, FY - 2, DARKW, -0.2); F.line(186, FY - 11, 170, FY - 2, DARKW, -0.2);
    F.part(); F.rect(170, FY - 17, 11, 3, CREAM, { l: 0.5 }); F.line(175, FY - 17, 175, FY - 15, DARKW, -0.3);
    F.part(); F.rect(184, FY - 19, 3, 5, TEAL, { l: 0.3 }); F.rect(185, FY - 23, 1, 4, CREAM, { l: 0.6 });
    F.part(); F.rect(146, FY - 8, 12, 2, WOOD, { l: 0.5 }); F.cap(148, FY - 6, 147, FY - 1, 0.8, 0.8, DARKW); F.cap(156, FY - 6, 157, FY - 1, 0.8, 0.8, DARKW);
    F.part(); F.poly([[193, FY - 8], [201, FY - 8], [200, FY - 1], [194, FY - 1]], STEEL, { l: 0.2, bev: 0.3 }); F.rect(193, FY - 9, 9, 1, STEEL, { l: 0.6 });
  } else {
    // läspulpet, ljusstake och bokhög (som i spelet)
    F.part(); F.ell(181, FY - 1, 6, 2, lv === 4 ? GOLD : DARKW); F.cap(181, FY - 2, 181, FY - 19, 1.8, 1.5, lv === 4 ? GOLD : WOOD, { f: strimma(0.3, 3, 4, true) });
    F.part(); F.poly([[171, FY - 20], [191, FY - 28], [191, FY - 25], [171, FY - 17]], lv === 4 ? GOLD : WOOD, { l: 0.5, bev: 0.3 }); F.rect(170, FY - 19, 2, 3, DARKW, { l: 0.2 });
    F.part(); F.ell(197, FY - 1, 3.5, 1.5, DARKW); F.cap(197, FY - 2, 197, FY - 31, 0.8, 0.8, lv === 4 ? GOLD : DARKW); F.rect(194, FY - 33, 7, 2, GOLD, { l: 0.5 }); F.rect(196, FY - 39, 3, 6, CREAM, { l: 0.6, bev: 0.2 });
    F.part(); F.rect(112, FY - 3, 13, 3, WINE, { l: 0.3 }); F.rect(113, FY - 6, 11, 3, TEAL, { l: 0.4 }); F.rect(111, FY - 9, 12, 3, ramp(0x8a6a2a, 5), { l: 0.4 }); F.pxs(0xcda448, 114, FY - 2, 121, FY - 5, 113, FY - 8);
  }
  if (lv >= 3) {
    // stegen mot vänstra hyllan
    F.part(); F.cap(66, FY - 1, 60, 20, 0.9, 0.9, WOOD); F.cap(74, FY - 1, 68, 20, 0.9, 0.9, WOOD, { dl: -0.2 });
    const top = 20; for (let k = 0; k < 8; k++) { const t = k / 8 + 0.06; F.cap(66 - 6 * t, FY - 1 - (FY - 1 - top) * t, 74 - 6 * t, FY - 1 - (FY - 1 - top) * t, 0.7, 0.7, DARKW); }
    // stjärnglob på fot vid fönstret
    F.part(); F.ell(128, FY - 1, 5, 1.6, DARKW); F.cap(128, FY - 2, 128, FY - 12, 1, 1, lv === 4 ? GOLD : DARKW); F.ell(128, FY - 18, 6, 6, lv === 4 ? CRYS : BLUE, { f: brus(0.18, 4, 2, 2) });
    F.part({ shadow: false }); F.line(121, FY - 16, 135, FY - 20, GOLD, 0.6); F.line(122, FY - 21, 134, FY - 15, GOLD, 0.2);
  }
  if (lv === 4) {
    // guldugglan på hyllan och kristallen på sockel
    F.part(); F.ell(20, 9, 5, 6, GOLD); F.ell(20, 3, 4, 3.5, GOLD); F.pxs(0x1c1218, 18, 3, 22, 3); F.pxs(0xf0843c, 20, 5);
    F.part(); F.rect(84, FY - 9, 10, 9, STEEL, { l: 0.2, bev: 0.3 }); F.rect(83, FY - 10, 12, 2, GOLD, { l: 0.5 });
    F.part(); F.poly([[89, FY - 27], [94, FY - 19], [89, FY - 11], [84, FY - 19]], CRYS, { l: 0.5, bev: 0.5 });
  }
  F.bake({ into: P });
  if (lv === 4) {
    glow(P, 89, FY - 19, 16, 0x8ad8f0, 0.42);
    for (const [bx, by] of [[118, 22], [84, 14], [124, 52]]) glow(P, bx + 4, by + 2, 9, 0xfff0a0, 0.3);   // böckerna svävar (hallAmbient)
  }
  if (lv === 1) glow(P, 185, FY - 22, 9, 0xffb868, 0.36);
  if (lv >= 2) glow(P, 197, FY - 42, 9, 0xffb868, 0.36);
}
// ---------- alkemistverkstaden: flaskhyllor, arbetsbänk med glaskolvar och den stora kitteln ----------
const GLASS = [0x7cd44c, 0x4fc8b4, 0x5aa4ec, 0xf07a3c, 0xf4d860, 0xc060d0, 0xe8604c];
function bottle(P, x, base, kind, col) {   // rund kolv, hög flaska eller burk; ger bredden
  const g = 0xbfe4dc, d = ARK.mul(col, 0.7), l = ARK.mix(col, 0xffffff, 0.45);
  if (kind === 0) { P.rect(x, base - 5, 5, 5, g); P.rect(x + 1, base - 8, 3, 3, g); P.rect(x + 1, base - 3, 3, 3, col); P.px(x + 3, base - 1, d); P.px(x + 1, base - 3, l); P.px(x + 2, base - 9, 0x8e6038); P.px(x, base - 5, 0x2a1c22); P.px(x + 4, base - 5, 0x2a1c22); return 6; }
  if (kind === 1) { P.rect(x, base - 9, 3, 9, g); P.rect(x, base - 6, 3, 6, col); P.rect(x + 2, base - 6, 1, 6, d); P.px(x, base - 6, l); P.px(x + 1, base - 10, 0x8e6038); return 4; }
  P.rect(x, base - 6, 6, 6, g); P.rect(x + 1, base - 4, 4, 4, col); P.rect(x + 4, base - 4, 1, 4, d); P.px(x + 1, base - 4, l); P.rect(x, base - 7, 6, 1, 0xb8ac90); return 7;
}
function flaskShelf(P, x0, y0, w, h, seed, o = {}) {
  const WD = o.guld ? [0xfff0a0, 0xf6d050, 0xcda448, 0xa87020, 0x5c3c14] : [0xb07a46, 0x8e6038, 0x6c4428, 0x4e3020, 0x34201a], r = ARK.rng(seed);
  P.rect(x0, y0, w, h, 0x2a1c22);
  for (let sy = y0 + 2; sy < y0 + h - 8; sy += 15) {
    const base = sy + 13; let x = x0 + 3;
    while (x < x0 + w - 9) { const q = r(); if (q < 0.15) { x += 2 + Math.floor(r() * 4); continue; } x += bottle(P, x, base, Math.floor(r() * 3), GLASS[Math.floor(r() * GLASS.length)]); }
    P.rect(x0 + 1, base, w - 2, 2, WD[1]); P.rect(x0 + 1, base, w - 2, 1, WD[0]); P.rect(x0 + 2, base + 2, w - 4, 1, 0x160e1a);
  }
  P.rect(x0, y0, 2, h, WD[2]); P.rect(x0, y0, 1, h, WD[1]); P.rect(x0 + w - 2, y0, 2, h, WD[3]); P.rect(x0 + w - 2, y0, 1, h, WD[2]);
  P.rect(x0 - 1, y0 - 3, w + 2, 3, WD[1]); P.rect(x0 - 1, y0 - 3, w + 2, 1, WD[0]); P.rect(x0 - 1, y0, w + 2, 1, WD[4]);
  for (let y = y0 - 3; y < y0 + h; y++) for (let x = x0 - 1; x <= x0 + w; x++) lighten(P, x, y, 0x2a1c30, 0.3);
}
function workshop(P, lv) {
  if (lv === 1) return workshop1(P);
  if (lv === 4) return workshop4(P);
  const WL = [0x8a7460, 0x786252, 0x665248, 0x54423e, 0x403232];
  for (let y = 0; y < FY - 3; y++) for (let x = 0; x < SW; x++) {
    const row = Math.floor(y / 8), xx = x + (row % 2) * 8, n = ARK.hash(Math.floor(xx / 16), row, 5);
    let i = y % 8 === 7 || xx % 16 === 15 ? 3 : y % 8 === 0 ? 1 : n < 0.25 ? 3 : n > 0.8 ? 1 : 2;
    if (y < 30 && ARK.bayer(x, y) > y / 30) i = Math.min(4, i + 1);
    P.px(x, y, WL[i]);
  }
  // det runda fönstret med kvällshimmel
  const wx = 100, wy = 30, SKY = [0x2a2c5c, 0x4c3c78, 0x8c4c7c, 0xd0705c, 0xf0a860];
  for (let y = wy - 14; y <= wy + 14; y++) for (let x = wx - 14; x < wx + 14; x++) {
    const dd = Math.hypot(x - wx + 0.5, y - wy);
    if (dd <= 11) { const v = (y - (wy - 11)) / 22 * 4, i = Math.floor(v), fr = v - i; P.px(x, y, SKY[Math.min(4, fr > 0.55 && (x + y) % 2 ? i + 1 : i)]); }
    else if (dd <= 13) P.px(x, y, x < wx - 3 ? 0x8e6038 : x < wx + 7 ? 0x6c4428 : 0x4e3020);
  }
  for (let k = -11; k <= 11; k++) { P.px(wx + k, wy, 0x4e3020); P.px(wx, wy + k, 0x4e3020); P.px(wx - 1, wy + k, 0x6c4428); }
  flaskShelf(P, 3, 17, 62, FY - 3 - 17, 31); flaskShelf(P, 132, 9, 69, 49, 47);
  // örtknippen som hänger på tork
  for (const [hx, col] of [[88, 0x6c8a40], [96, 0x8a5a9a], [116, 0x6c8a40], [108, 0xb89a48]]) { P.rect(hx, 0, 1, 5, 0x6a4a34); P.rect(hx - 2, 5, 5, 7, col); P.rect(hx - 1, 12, 3, 2, ARK.mul(col, 0.75)); P.rect(hx - 2, 5, 1, 6, ARK.mix(col, 0xffffff, 0.25)); P.rect(hx - 2, 4, 5, 1, 0xc4a878); }
  // stengolvet och eldskenet från kitteln
  const FL = [0xa49688, 0x8c7e72, 0x74665e, 0x5c504c, 0x443a3a], rows = [0, 3, 8, 15];
  for (let y = FY - 3; y < SH; y++) for (let x = 0; x < SW; x++) {
    const d = y - (FY - 3), row = d < 3 ? 0 : d < 8 ? 1 : d < 15 ? 2 : 3, xx = x + row * 17, pl = Math.floor(xx / 26), n = ARK.hash(pl, row, 7);
    let col = d === 0 ? 0x1c1424 : rows.includes(d) ? FL[0] : rows.includes(d + 1) || xx % 26 === 25 ? FL[3] : n > 0.55 ? FL[1] : FL[2];
    if (d > 0 && !rows.includes(d) && ARK.hash(Math.floor(x / 5), y, 9) < 0.08) col = FL[3];
    P.px(x, y, col);
  }
  for (let y = 40; y < SH; y++) for (let x = 140; x < SW; x++) { const d = Math.hypot(x - 184, (y - (FY - 4)) * 1.2); if (d < 42 && ARK.bayer(x, y) < (1 - d / 42) * 0.7) lighten(P, x, y, 0xffa858, 0.3); }
  const IRON = ramp(0x44404c, 5), GL = ramp(0xbfe4dc, 5, { mid: 1 }), F = Form(SW, SH);
  // arbetsbänken med destillationsapparaten
  F.part(); F.rect(104, FY - 17, 2, 17, DARKW, { l: 0.1 }); F.rect(134, FY - 17, 2, 17, DARKW, { l: -0.2 }); F.rect(106, FY - 8, 28, 2, DARKW, { l: -0.1 });
  F.part(); F.rect(101, FY - 20, 38, 3, WOOD, { l: 0.4 });
  F.part(); F.rect(108, FY - 23, 5, 3, IRON, { l: 0.2 }); F.ell(110, FY - 28, 4.4, 4.4, GL, { dl: 0.1 }); F.cap(110, FY - 32, 110, FY - 36, 1.2, 1, GL);
  F.part({ shadow: false }); F.cap(110, FY - 36, 120, FY - 38, 0.7, 0.7, GL); F.cap(120, FY - 38, 127, FY - 27, 0.7, 0.7, GL, { dl: -0.2 });
  F.part(); F.ell(128, FY - 23.5, 3, 3, GL); F.cap(128, FY - 27, 128, FY - 28, 1, 1, GL);
  F.part(); F.rect(117, FY - 25, 4, 5, ramp(0x8a6a2a, 5), { l: 0.3 }); F.rect(133, FY - 26, 3, 6, ramp(0x8c3038, 5), { l: 0.3 });
  // kitteln på sin trefot, med ved under
  F.part(); F.rect(175, FY - 2, 18, 2, WOOD, { l: 0.2 }); F.rect(178, FY - 4, 12, 2, DARKW, { l: 0.2 });
  F.part(); F.cap(174, FY - 12, 172, FY - 1, 1, 0.8, IRON); F.cap(194, FY - 12, 196, FY - 1, 1, 0.8, IRON, { dl: -0.2 });
  F.part(); F.ell(184, FY - 13, 12.5, 9.5, IRON, { dl: 0.05 }); F.part(); F.ell(184, FY - 21, 12.5, 2.8, IRON, { dl: 0.25 });
  F.part({ shadow: false, line: false }); F.ell(184, FY - 21, 10.5, 1.6, ramp(0x7cd44c, 5, { mid: 1 }), { flat: 0.6 });
  F.pxs(0xf8ffc0, 178, FY - 21, 186, FY - 22, 190, FY - 21); F.pxs(0x8a8494, 176, FY - 16, 177, FY - 17, 176, FY - 12);
  if (lv === 3) workshop3(P, F);
  F.bake({ into: P });
  P.px(110, FY - 27, 0xa0d838); P.rect(108, FY - 27, 5, 3, 0x7cd44c); P.rect(108, FY - 27, 5, 1, 0xd8f460); P.rect(127, FY - 23, 3, 2, 0x5aa4ec); P.px(109, FY - 30, 0xffffff);
  workshopAfter(P, lv);
}
const JORD = [0xc8ac7c, 0xb49864, 0x9c7e50, 0x806644, 0x624e38];
function stenmur(P, y0, y1, seed) {
  const ST = [0xbcb4a2, 0xa49c8c, 0x8c8476, 0x726c62, 0x56504c];
  for (let y = y0; y < y1; y++) for (let x = 0; x < SW; x++) {
    const row = Math.floor((y - y0) / 7), xx = x + (row % 2) * 7, n = ARK.hash(Math.floor(xx / 14), row, seed), d = (y - y0) % 7;
    let i = d === 6 || xx % 14 === 13 ? 3 : d === 0 ? 0 : n < 0.22 ? 2 : n > 0.82 ? 0 : 1;
    if (y > y1 - 4) i = Math.min(4, i + 1);
    P.px(x, y, ST[i]);
    if (ARK.hash(Math.floor(x / 3), Math.floor(y / 2), seed + 4) < 0.05 && i < 3) P.px(x, y, ST[2]);
  }
}
function yard(P, lv) {
  if (lv === 1) return yard1(P);
  if (lv === 4) return yard4(P);
  himmel(P, 44, [0x7ea4c8, 0x92b4d0, 0xa8c4d6, 0xc0d0d4, 0xd8d8c8, 0xe8dcc0]);
  moln(P, [[40, 20, 4, 1], [150, 14, 5, 1.1], [100, 30, 3, 0.6]]);
  // tornet bakom muren
  const TW = ramp(0xa8a498, 5, { cool: 250 }), ROOF = ramp(0x8c3038, 5), F0 = Form(SW, SH);
  F0.part(); F0.rect(148, 12, 22, 34, TW, { rund: 'x' }); F0.part(); F0.poly([[145, 13], [159, -4], [173, 13]], ROOF, { l: 0.3, bev: 0.3, f: (x) => (x > 159 ? -0.35 : 0) }); F0.rect(157, 20, 4, 7, ramp(0x2a2630, 4), { l: -0.6, bev: 0 });
  F0.bake({ into: P, outline: false });
  // muren med tinnar
  const top = 40, base = FY - 7;
  stenmur(P, top, base, 5);
  for (let x = 0; x < SW; x++) { const m = (x + 3) % 18 < 11; if (m) for (let y = top - 7; y < top; y++) P.px(x, y, y === top - 7 ? 0xbcb4a2 : (x + 3) % 18 === 10 ? 0x726c62 : (x + 3) % 18 === 0 ? 0xbcb4a2 : ARK.hash(x >> 2, y >> 1, 8) < 0.3 ? 0x8c8476 : 0xa49c8c); else P.px(x, top, 0x726c62); }
  for (let y = top; y < base; y++) for (let x = 0; x < SW; x++) { const n = ARK.hash(Math.floor(x / 5), Math.floor(y / 4), 31) * 0.6 + ARK.hash(Math.floor(x / 11), Math.floor(y / 9), 32) * 0.4; if (n > 0.72 && (y > base - 16 || y < top + 9)) P.px(x, y, ARK.bayer(x, y) < 0.5 ? 0x6c8a40 : 0x567436); }
  // marken: packad jord med grus och halmstrån
  for (let y = base; y < SH; y++) for (let x = 0; x < SW; x++) {
    const n = ARK.hash(Math.floor(x / 7), Math.floor(y / 3), 41) * 0.55 + ARK.hash(Math.floor(x / 3), y, 42) * 0.45;
    P.px(x, y, y === base ? JORD[4] : y < base + 3 ? JORD[n > 0.5 ? 2 : 3] : n > 0.78 ? JORD[0] : n < 0.24 ? JORD[2] : JORD[1]);
  }
  for (let i = 0; i < 46; i++) { const x = Math.floor(hs(i, 1) * SW), y = base + 4 + Math.floor(hs(i, 2) * (SH - base - 5)); if (i % 3 === 0) { P.px(x, y, 0x8c8476); P.px(x + 1, y, 0x56504c); } else if (i % 3 === 1) { P.px(x, y, 0xe8c868); P.px(x + 1, y - 1, 0xd8b458); } else P.px(x, y, JORD[3]); }
  for (let i = 0; i < 26; i++) { const x = 3 + Math.floor(hs(i, 5) * (SW - 6)); P.px(x, base - 1, 0x567436); P.px(x, base - 2, 0x86a04e); P.px(x + 1, base - 1, 0x6c8a40); if (i % 3 === 0) P.px(x - 1, base - 3, 0x86a04e); }
  const F = Form(SW, SH);
  // fanan på muren
  F.part(); F.rect(100, top + 4, 18, 2, DARKW, { l: 0.3 }); F.part(); F.poly([[102, top + 6], [116, top + 6], [116, top + 30], [109, top + 25], [102, top + 30]], RAMP_RAR[lv], { l: 0.3, bev: 0.25, f: (x) => [0.15, 0, -0.2, 0.05][(x + 40) % 4] });
  F.pxs(0xf6d050, 108, top + 12, 109, top + 11, 110, top + 12, 109, top + 13, 109, top + 12, 109, top + 15, 109, top + 16, 108, top + 17, 110, top + 17);
  for (let y = top + 7; y < top + 26; y++) { F.px(103, y, 0xcda448); F.px(115, y, 0xa87020); }
  // vapenstället
  F.part(); F.cap(84, FY - 4, 84, FY - 32, 1.3, 1.3, WOOD); F.cap(122, FY - 4, 122, FY - 32, 1.3, 1.3, WOOD, { dl: -0.2 }); F.cap(83, FY - 30, 123, FY - 30, 1, 1, DARKW); F.cap(83, FY - 12, 123, FY - 12, 1, 1, DARKW);
  const BL = ramp(0xc4ccd8, 5, { mid: 1 });
  F.part(); F.cap(90, FY - 6, 91, FY - 14, 0.8, 0.8, DARKW); F.rect(88, FY - 16, 6, 2, GOLD, { l: 0.4 }); F.poly([[90, FY - 16], [93, FY - 16], [93, FY - 38], [91.5, FY - 41], [90, FY - 38]], BL, { l: 0.45, bev: 0, f: (x) => (x > 91 ? -0.35 : 0.3) });   // svärd
  F.part(); F.cap(99, FY - 5, 99, FY - 42, 0.8, 0.8, WOOD); F.poly([[98, FY - 42], [101, FY - 42], [100, FY - 50]], BL, { l: 0.4 });                                                                                              // spjut
  F.part(); F.cap(107, FY - 5, 107, FY - 36, 0.9, 0.9, WOOD); F.poly([[108, FY - 38], [114, FY - 41], [115, FY - 33], [108, FY - 31]], STEEL, { l: 0.3, bev: 0.3 }); F.addLine(113, FY - 40, 114, FY - 34, 0.5);                    // yxa
  F.part(); F.cap(116, FY - 5, 116, FY - 30, 0.9, 0.9, DARKW); F.ell(116, FY - 33, 3, 3, ramp(0x6a6068, 5)); F.pxs(0xd8d0c0, 114, FY - 35, 118, FY - 31);                                                                             // klubba
  // tavlan med rörelserna
  F.part(); F.cap(168, FY - 2, 170, FY - 24, 1, 1, WOOD); F.cap(194, FY - 2, 192, FY - 24, 1, 1, WOOD, { dl: -0.2 });
  F.part(); F.rect(164, FY - 54, 34, 30, WOOD, { l: 0.4, bev: 0.3 }); F.rect(166, FY - 52, 30, 26, CREAM, { l: 0.55, bev: 0.12, f: brus(0.1, 6, 3, 2) });
  const ink = 0x3a2622, red = 0xb84a40;
  for (const [bx, k] of [[171, 0], [181, 1], [191, 2]]) {   // tre streckgubbar: sats, hugg, genomslag
    const by = FY - 34; F.pxs(ink, bx, by - 9, bx - 1, by - 8, bx + 1, by - 8, bx, by - 7, bx, by - 6, bx, by - 5, bx, by - 4, bx - 1, by - 3, bx + 1, by - 3, bx - 2, by - 2, bx + 2, by - 2, bx - 2, by - 1, bx + 2, by - 1);
    if (k === 0) F.pxs(ink, bx + 1, by - 6, bx + 2, by - 7, bx + 2, by - 8, bx + 3, by - 9, bx + 3, by - 10, bx + 4, by - 11);
    else if (k === 1) F.pxs(ink, bx - 1, by - 6, bx - 2, by - 7, bx - 3, by - 8, bx - 4, by - 9);
    else F.pxs(ink, bx - 1, by - 5, bx - 2, by - 4, bx - 3, by - 3, bx - 4, by - 2);
  }
  F.pxs(red, 175, FY - 46, 176, FY - 47, 177, FY - 46, 185, FY - 46, 186, FY - 47, 187, FY - 46, 177, FY - 47, 187, FY - 47, 170, FY - 30, 172, FY - 30, 174, FY - 30, 180, FY - 30, 182, FY - 30, 190, FY - 30, 192, FY - 30);
  // bänken med en skriftrulle, halmbalar och en tunna med träsvärd
  F.part(); F.rect(174, FY - 9, 26, 3, WOOD, { l: 0.5 }); F.rect(176, FY - 6, 2, 6, DARKW, { l: 0.1 }); F.rect(196, FY - 6, 2, 6, DARKW, { l: -0.1 });
  F.part(); F.cap(180, FY - 11, 189, FY - 11, 1.6, 1.6, CREAM); F.rect(184, FY - 13, 2, 4, WINE, { l: 0.3 }); F.px(180, FY - 11, 0xa89878);
  F.part(); F.rect(2, FY - 18, 22, 15, STRAW, { l: 0.3, bev: 0.3, f: strimma(0.5, 4, 5) }); F.rect(8, FY - 18, 1, 15, ROPE, { l: 0 }); F.rect(17, FY - 18, 1, 15, ROPE, { l: 0 });
  F.part(); F.rect(134, FY - 16, 13, 14, WOOD, { rund: 'x', f: strimma(0.25, 2, 6, true) }); F.rect(134, FY - 14, 13, 1, STEEL, { l: 0 }); F.rect(134, FY - 6, 13, 1, STEEL, { l: 0 });
  F.part({ shadow: false }); F.cap(138, FY - 16, 136, FY - 26, 0.8, 0.8, WOOD); F.cap(142, FY - 16, 143, FY - 28, 0.8, 0.8, WOOD, { dl: 0.2 }); F.rect(134, FY - 25, 5, 1, DARKW, { l: 0 }); F.rect(141, FY - 26, 5, 1, DARKW, { l: 0 });
  if (lv === 3) yard3(P, F, top);
  F.bake({ into: P });
  if (lv === 3) yard3b(P, top);
}
const GRAS = [0xa4b660, 0x86a04e, 0x6c8a40, 0x567436, 0x435e30];
function range(P, lv) {
  himmel(P, 56, [0x86a8c4, 0x98b6cc, 0xacc4d2, 0xc0d0d4, 0xd2d8d0, 0xe2dcc4]);
  moln(P, [[52, 18, 5, 1], [168, 24, 4, 0.9], [112, 12, 3, 0.6]]);
  const T = TAU / SW, h1 = (x) => 20 + Math.sin(x * T * 2 + 0.6) * 7 + Math.sin(x * T * 5 + 1) * 3, h2 = (x) => 12 + Math.sin(x * T * 3 + 2) * 4 + Math.sin(x * T * 9) * 1.5 + (ARK.hash(Math.floor(x / 3), 0, 5) - 0.5) * 4;
  const B = [0xa8bcbc, 0x98b0b2, 0x8aa4a8], Fg = [0x86a078, 0x74926c, 0x648462, 0x56765a];
  for (let x = 0; x < SW; x++) { const tp = Math.round(60 - h1(x)), lit = h1(x + 1) > h1(x - 1); for (let y = tp; y < 62; y++) P.px(x, y, y - tp < 1 ? B[0] : lit ? B[1] : ARK.bayer(x, y) < 0.4 ? B[1] : B[2]); }
  for (let x = 0; x < SW; x++) { const tp = Math.round(62 - h2(x)), lit = h2(x + 2) > h2(x - 2); for (let y = tp; y < 64; y++) { const d = y - tp, n = ARK.hash(Math.floor(x / 2), Math.floor(y / 2), 9); P.px(x, y, d < 2 ? (lit ? Fg[0] : Fg[1]) : n < 0.25 ? Fg[3] : d < 6 ? Fg[1] : Fg[2]); } }
  // gräset: ljusare klippt bana där man skjuter
  for (let y = 62; y < SH; y++) for (let x = 0; x < SW; x++) {
    const n = ARK.hash(Math.floor(x / 6), Math.floor(y / 3), 51) * 0.5 + ARK.hash(Math.floor(x / 2), y, 52) * 0.5, lane = y > FY - 8 && y < FY + 10;
    let i = n > 0.74 ? 1 : n < 0.22 ? 3 : 2; if (lane) i = Math.max(0, i - 1); if (y < 66) i = Math.min(4, i + 1);
    P.px(x, y, GRAS[i]);
  }
  for (let i = 0; i < 40; i++) { const x = Math.floor(hs(i, 11) * SW), y = 68 + Math.floor(hs(i, 12) * (SH - 70)); if (i % 4 === 0) { P.px(x, y, 0xf4ecd0); P.px(x, y + 1, GRAS[3]); } else if (i % 4 === 1) { P.px(x, y, 0xe8c868); } else { P.px(x, y, GRAS[4]); P.px(x, y - 1, GRAS[0]); } }
  const F = Form(SW, SH);
  if (lv === 1) { range1(P, F); F.bake({ into: P }); rangeVimplar(P, 1); return; }
  // staketet längst bak
  for (let x = 4; x < SW; x += 18) { F.part({ shadow: false }); F.rect(x, 58, 2, 10, WOOD, { l: 0.3 }); }
  F.part({ shadow: false }); F.rect(0, 60, SW, 1, WOOD, { l: 0.5, bev: 0 }); F.rect(0, 64, SW, 1, DARKW, { l: 0.3, bev: 0 });
  // halmbalar som pilfång bakom den närmaste tavlan
  for (const [bx, by] of [[1, FY - 13], [1, FY - 27], [1, FY - 41], [24, FY - 13], [24, FY - 27]]) { F.part(); F.rect(bx, by, 22, 14, STRAW, { l: 0.3, bev: 0.3, f: strimma(0.5, bx + by, 5) }); F.rect(bx + 6, by, 1, 14, ROPE, { l: 0 }); F.rect(bx + 15, by, 1, 14, ROPE, { l: 0 }); }
  // tunnan, stolpen för vimpeln, bänken med kogret
  F.part(); F.rect(104, FY - 15, 13, 15, WOOD, { rund: 'x', f: strimma(0.25, 2, 6, true) }); F.rect(104, FY - 13, 13, 1, STEEL, { l: 0 }); F.rect(104, FY - 5, 13, 1, STEEL, { l: 0 }); F.ell(110, FY - 15, 6, 1.5, DARKW, { dl: 0.2 });
  F.part(); F.cap(72, 66, 72, 26, 0.8, 0.8, DARKW);
  F.part(); F.rect(170, FY - 9, 30, 3, WOOD, { l: 0.5 }); F.rect(172, FY - 6, 2, 6, DARKW, { l: 0.1 }); F.rect(196, FY - 6, 2, 6, DARKW, { l: -0.1 });
  F.part(); F.cap(192, FY - 10, 194, FY - 22, 2.6, 2.6, LEATHER); F.rect(190, FY - 16, 7, 1, GOLD, { l: 0.3 });
  F.part({ shadow: false }); for (const [dx, col] of [[-2, 0xb84a40], [0, 0xf4ecd0], [2, 0xb84a40], [4, 0xf4ecd0]]) { F.cap(194 + dx * 0.6, FY - 23, 195 + dx, FY - 30, 0.4, 0.4, WOOD); F.px(195 + dx, FY - 31, col); F.px(196 + dx, FY - 30, col); }
  F.part(); F.cap(176, FY - 10, 186, FY - 11, 1.4, 1.4, CREAM); F.px(176, FY - 10, 0xa89878);
  // skjutlinjen: vita pinnar med ett rep
  for (let k = 0; k < 5; k++) { const x = 146 + k * 2, y = FY - 3 + k * 5; F.part({ shadow: false }); F.rect(x, y - 2, 1, 3, CREAM, { l: 0.7, bev: 0 }); }
  if (lv >= 3) range34(P, F, lv);
  F.bake({ into: P });
  rangeAfter(P, lv);
  rangeVimplar(P, lv);
}

// ======================================================================= VAPENGÅRDEN, nivå 1, 3 och 4 (nivå 2 = yard ovan)
// streckgubbarna som visar rörelserna: sats, hugg, genomslag
function gubbar(F, x0, by, ink, step = 10) {
  [0, 1, 2].forEach((k) => {
    const bx = x0 + k * step;
    F.pxs(ink, bx, by - 9, bx - 1, by - 8, bx + 1, by - 8, bx, by - 7, bx, by - 6, bx, by - 5, bx, by - 4, bx - 1, by - 3, bx + 1, by - 3, bx - 2, by - 2, bx + 2, by - 2, bx - 2, by - 1, bx + 2, by - 1);
    if (k === 0) F.pxs(ink, bx + 1, by - 6, bx + 2, by - 7, bx + 2, by - 8, bx + 3, by - 9, bx + 3, by - 10, bx + 4, by - 11);
    else if (k === 1) F.pxs(ink, bx - 1, by - 6, bx - 2, by - 7, bx - 3, by - 8, bx - 4, by - 9);
    else F.pxs(ink, bx - 1, by - 5, bx - 2, by - 4, bx - 3, by - 3, bx - 4, by - 2);
  });
}
// en ring inlagd i marken runt dockan (från nivå 3), som lyser på nivå 4
function markring(P, cx, cy, rx, ry, lv, y0 = 0) {
  const c = lv === 4 ? 0xf6d050 : 0xa874d0;
  for (let a = 0; a < 360; a += 2) { const r = a * PI / 180, x = Math.round(cx + Math.cos(r) * rx), y = Math.round(cy + Math.sin(r) * ry); if (y > y0) P.px(x, y, (a / 2) % 6 < 4 ? c : ARK.mul(c, 0.6)); const x2 = Math.round(cx + Math.cos(r) * (rx - 5)), y2 = Math.round(cy + Math.sin(r) * (ry - 1.4)); if (y2 > y0 && (a / 2) % 3 === 0) P.px(x2, y2, ARK.mix(c, 0xffffff, 0.3)); }
  if (lv === 4) glow(P, cx, cy, rx + 5, 0xfff0a0, 0.3, rx / ry * 0.8);
}
function yard1(P) {
  himmel(P, 52, [0x8e98a8, 0x9ca4b0, 0xacb2b8, 0xbcbfc0, 0xcac9c2, 0xd6d0c0]);
  moln(P, [[36, 22, 5, 1.1], [120, 14, 5, 1.2], [176, 28, 4, 0.9]]);
  // hustak bakom planket
  const F0 = Form(SW, SH);
  F0.part(); F0.rect(50, 20, 6, 16, ramp(0x7c7068, 4)); F0.part(); F0.poly([[14, 50], [42, 24], [74, 50]], ramp(0x6e5048, 4), { l: 0.2, bev: 0.3, f: strimma(0.3, 3, 5) });
  F0.part(); F0.poly([[124, 52], [156, 30], [194, 52]], ramp(0x5c5a64, 4), { l: 0.2, bev: 0.3, f: strimma(0.3, 5, 5) });
  F0.bake({ into: P, outline: false });
  // planket: ojämna brädor, en saknas
  const base = FY - 7, PL = [0xa88458, 0x8e6c46, 0x745638, 0x5c422e, 0x443024];
  for (let x = 0; x < SW; x++) {
    const b = Math.floor(x / 9), e = x % 9, gap = b === 13, top = 43 + Math.floor(ARK.hash(b, 1, 3) * 6) + (b % 5 === 2 ? 3 : 0);
    for (let y = top; y < base; y++) {
      if (gap) { if (y > 60) P.px(x, y, ARK.bayer(x, y) < 0.5 ? 0x4c463e : 0x403a36); continue; }
      const n = ARK.hash(b, Math.floor(y / 6), 9);
      let i = e === 8 ? 4 : e === 0 ? 0 : n > 0.75 ? 1 : n < 0.2 ? 3 : 2; if (y === top) i = 0; if (y > base - 5) i = Math.min(4, i + 1);
      P.px(x, y, PL[i]);
    }
    if (!gap && e === 4 && ARK.hash(b, 2, 5) < 0.4) { const ky = 60 + Math.floor(ARK.hash(b, 3, 5) * 24); P.px(x, ky, PL[4]); P.px(x + 1, ky, PL[3]); }
  }
  for (const yy of [57, 81]) for (let x = 0; x < SW; x++) { P.px(x, yy, PL[1]); P.px(x, yy + 1, PL[1]); P.px(x, yy + 2, PL[4]); if (x % 9 === 4) P.px(x, yy + 1, 0x2a2428); }
  // lerig mark med pölar
  const MUD = [0xa08a6c, 0x8a745a, 0x745e4a, 0x5e4a3c, 0x483830];
  for (let y = base; y < SH; y++) for (let x = 0; x < SW; x++) {
    const n = ARK.hash(Math.floor(x / 8), Math.floor(y / 3), 41) * 0.55 + ARK.hash(Math.floor(x / 3), y, 42) * 0.45;
    P.px(x, y, y === base ? MUD[4] : y < base + 3 ? MUD[n > 0.5 ? 3 : 4] : n > 0.8 ? MUD[1] : n < 0.3 ? MUD[3] : MUD[2]);
  }
  for (const [cx, cy, rx, ry] of [[84, FY + 9, 13, 3], [132, FY + 17, 16, 3], [176, FY + 6, 9, 2], [14, FY + 16, 10, 2]]) { P.ellips(cx, cy, rx + 1, ry + 1, MUD[4]); P.ellips(cx, cy, rx, ry, 0x6a7a88); P.rect(cx - rx + 3, cy - 1, Math.round(rx * 0.8), 1, 0x9aacbc); P.px(cx + 2, cy + 1, 0x54626e); P.px(cx + 4, cy + 1, 0x54626e); }
  for (let i = 0; i < 30; i++) { const x = 3 + Math.floor(hs(i, 5) * (SW - 6)); if (Math.floor(x / 9) === 13) continue; P.px(x, base - 1, 0x566436); P.px(x, base - 2, 0x76864a); if (i % 3 === 0) { P.px(x + 1, base - 3, 0x76864a); P.px(x - 1, base - 1, 0x566436); } }
  for (let i = 0; i < 30; i++) { const x = Math.floor(hs(i, 1) * SW), y = base + 4 + Math.floor(hs(i, 2) * (SH - base - 5)); P.px(x, y, i % 2 ? MUD[4] : MUD[0]); if (i % 4 === 0) P.px(x + 1, y, 0x7c7468); }
  const F = Form(SW, SH), ink = 0x3a2622;
  // lappen med rörelserna, spikad på planket
  F.part(); F.poly([[167, 60], [193, 58], [194, 80], [168, 81]], CREAM, { l: 0.5, bev: 0.12, f: brus(0.14, 6, 3, 2) }); gubbar(F, 172, 77, ink, 8); F.pxs(0x8a8494, 168, 61, 192, 59, 193, 79);
  // en låda med en skriftrulle, en hink och en huggkubbe med träsvärd
  F.part(); F.rect(176, FY - 11, 22, 11, WOOD, { l: 0.2, bev: 0.25, f: strimma(0.25, 4, 6) }); F.rect(176, FY - 12, 22, 2, WOOD, { l: 0.5 }); F.line(179, FY - 9, 195, FY - 2, DARKW, -0.2);
  F.part(); F.cap(181, FY - 14, 190, FY - 14, 1.5, 1.5, CREAM); F.px(181, FY - 14, 0xa89878);
  F.part(); F.rect(134, FY - 9, 13, 9, WOOD, { rund: 'x', f: strimma(0.25, 2, 6, true) }); F.ell(140, FY - 9, 6, 1.6, ramp(0xc8a070, 4), { dl: 0.2 });
  F.part({ shadow: false }); F.cap(90, FY - 4, 96, FY - 30, 0.9, 0.9, WOOD); F.cap(90, FY - 20, 98, FY - 22, 0.8, 0.8, DARKW);
  F.part({ shadow: false }); F.cap(100, FY - 4, 103, FY - 26, 0.9, 0.9, WOOD, { dl: -0.15 }); F.cap(98, FY - 18, 106, FY - 19, 0.8, 0.8, DARKW);
  F.part(); F.rect(4, FY - 18, 15, 16, WOOD, { rund: 'x', f: strimma(0.25, 2, 6, true) }); F.rect(4, FY - 15, 15, 1, IRON, { l: 0 }); F.rect(4, FY - 6, 15, 1, IRON, { l: 0 }); F.ell(11, FY - 18, 7, 1.6, ramp(0x6a7a88, 4), { dl: 0.2 });
  F.part(); F.rect(52, FY - 4, 24, 2, WOOD, { l: 0.4 }); F.rect(55, FY - 6, 22, 2, DARKW, { l: 0.3 }); F.rect(50, FY - 2, 25, 2, WOOD, { l: 0.2 });
  F.bake({ into: P });
  vimpel(P, 64, 54, 13, 1); vimpel(P, 128, 54, 13, 1);   // nivåns vimplar, spikade på planket
}
// nivå 3 ovanpå nivå 2: fanstänger på muren, fler dockor, en ring av sten och fackelställ
function yard3(P, F, top) {
  for (const x of [30, 64, 140]) { F.part({ shadow: false }); F.cap(x, top - 6, x, top - 26, 0.7, 0.7, DARKW); F.px(x, top - 27, 0xf6d050); }
  // två dockor till längre bak
  for (const [x, gy] of [[60, FY - 3], [158, FY - 4]]) {
    F.part(); F.cap(x, gy, x, gy - 18, 1, 1, DARKW); F.cap(x - 7, gy - 15, x + 7, gy - 15, 1, 1, DARKW);
    F.part(); F.ell(x, gy - 12, 4, 5, SACK, { f: strimma(0.3, 7, 3, true), dl: -0.1 }); F.ell(x, gy - 20, 3, 3, STEEL, { dl: -0.1 }); F.px(x, gy - 13, 0xb84a40);
  }
  // fackelställ
  for (const x of [76, 128]) { F.part(); F.ell(x, FY - 1, 3, 1, IRON); F.cap(x, FY - 2, x, FY - 24, 0.7, 0.7, IRON); F.poly([[x - 3, FY - 28], [x + 4, FY - 28], [x + 2, FY - 23], [x - 1, FY - 23]], IRON, { l: 0.2, bev: 0.3 }); }
}
function yard3b(P, top) {
  const ST = [0xbcb4a2, 0x8c8476, 0x56504c];
  for (let a = 0; a < 360; a += 9) { const r = a * PI / 180, x = Math.round(DUM + Math.cos(r) * 24), y = Math.round(FY + 4 + Math.sin(r) * 6); if (y < FY - 5) continue; P.rect(x - 1, y, 3, 2, ST[1]); P.px(x - 1, y, ST[0]); P.px(x, y, ST[0]); P.px(x + 1, y + 1, ST[2]); }
  for (const x of [76, 128]) glow(P, x, FY - 30, 15, 0xffb868, 0.3);
  vimpel(P, 14, top + 3, 16, 3); vimpel(P, 44, top + 3, 13, 2);
}
function gubbe(put, x, y, col, sk, hair, up, arms) {
  const b = up ? 1 : 0;
  put(x, y - 4 - b, 6, 4 + b, col); put(x, y - 4 - b, 1, 4 + b, ARK.mix(col, 0xffffff, 0.25)); put(x + 5, y - 3 - b, 1, 3 + b, ARK.mul(col, 0.7));
  put(x + 1, y - 8 - b, 4, 4, sk); put(x + 1, y - 8 - b, 4, 1, hair); put(x + 1, y - 7 - b, 1, 1, hair); put(x + 4, y - 6 - b, 1, 2, ARK.mul(sk, 0.8));
  if (arms) { put(x - 1, y - 9, 1, 4, sk); put(x + 6, y - 9, 1, 4, sk); }
}
// läktarens åskådare: samma lägen i bakgrunden och när de hejar. Ger [x, y (fötterna), färg, hy]
const CROWD = (() => {
  const out = [], CO = [0x8c3038, 0x3d6a74, 0x8a6a2a, 0x4c3668, 0x556e3c, 0xd8ceb6, 0x2f5a84, 0xb84a40, 0xcda448], SK = [0xf4c098, 0xd8986e, 0xa86a40, 0xffe0c0];
  for (let k = 0; k < 4; k++) for (let x = 2 + (k % 2) * 4; x < SW - 6; x += 8) { if (ARK.hash(x, k, 61) < 0.14) continue; out.push([x, 26 + k * 10, CO[Math.floor(ARK.hash(x, k, 62) * CO.length)], SK[Math.floor(ARK.hash(x, k, 63) * SK.length)], [0x4a3020, 0x2a2630, 0xc89c50, 0x8c4a2c][Math.floor(ARK.hash(x, k, 64) * 4)]]); }
  return out;
})();
function yard4(P) {
  himmel(P, 18, [0x6a78b8, 0x8a8cc4, 0xb8a0c0, 0xe0b4a8, 0xf4cc98, 0xfce4b0]);
  // läktaren: fyra trappsteg av ljus sten med åskådare
  const ST = [0xf0e8d8, 0xdcd2c0, 0xc4b8a6, 0xa89c8c, 0x887c70];
  for (let y = 12; y < 58; y++) for (let x = 0; x < SW; x++) { const k = Math.floor((y - 18) / 10), d = (y - 18) % 10; P.px(x, y, y < 15 ? (y === 12 ? 0xfff0a0 : y === 13 ? 0xf6d050 : 0xa87020) : y < 18 ? ST[2] : d === 9 ? ST[0] : d === 8 ? ST[1] : (x + k * 5) % 17 === 0 ? ST[4] : ST[3]); }
  for (const [x, y, col, sk, hair] of CROWD) gubbe((a, b, w, h, v) => P.rect(a, b, w, h, v), x, y, col, sk, hair, false, false);
  for (let x = 20; x < SW; x += 42) { P.rect(x, 2, 1, 11, 0x7c5020); P.px(x, 1, 0xfff0a0); }
  // arenans mur: ljus sten med guldlist
  const top = 58, base = FY - 7, WL = [0xe8dcc4, 0xd4c6ac, 0xbcae96, 0xa0927e, 0x807464];
  for (let y = top; y < base; y++) for (let x = 0; x < SW; x++) {
    const row = Math.floor((y - top) / 9), xx = x + (row % 2) * 11, n = ARK.hash(Math.floor(xx / 22), row, 5), d = (y - top) % 9;
    let i = d === 8 || xx % 22 === 21 ? 3 : d === 0 ? 0 : n < 0.22 ? 2 : n > 0.8 ? 0 : 1; if (y > base - 4) i = Math.min(4, i + 1);
    P.px(x, y, y === top ? 0xfff0a0 : y === top + 1 ? 0xf6d050 : y === top + 2 ? 0xa87020 : WL[i]);
  }
  for (let x = 6; x < SW; x += 12) { P.px(x, top + 1, 0xfffbe0); }
  // sanden med guldring runt dockan
  const SA = [0xf4e2b4, 0xe4cc98, 0xd0b47e, 0xb49866, 0x8c7450];
  for (let y = base; y < SH; y++) for (let x = 0; x < SW; x++) {
    const n = ARK.hash(Math.floor(x / 9), Math.floor(y / 2), 41) * 0.6 + ARK.hash(Math.floor(x / 3), y, 42) * 0.4;
    P.px(x, y, y === base ? SA[4] : y < base + 2 ? SA[3] : (y - base) % 6 === 5 && (x + y) % 13 < 9 ? SA[2] : n > 0.8 ? SA[0] : n < 0.2 ? SA[2] : SA[1]);
  }
  markring(P, DUM, FY + 4, 25, 6, 4, base);
  const F = Form(SW, SH), BL = ramp(0xc4ccd8, 5, { mid: 1 });
  // den stora fanan och två mindre
  F.part(); F.rect(99, top + 4, 20, 2, GOLD, { l: 0.3 }); F.part(); F.poly([[102, top + 6], [116, top + 6], [116, top + 30], [109, top + 25], [102, top + 30]], GOLD, { l: 0.25, bev: 0.25, f: (x) => [0.15, 0, -0.2, 0.05][(x + 40) % 4] });
  F.pxs(0xffffff, 109, top + 11, 108, top + 13, 110, top + 13, 109, top + 12, 109, top + 13, 109, top + 14, 107, top + 16, 111, top + 16, 109, top + 16, 109, top + 18);
  // statyer på socklar
  for (const [x, fl] of [[64, 1], [142, -1]]) {
    F.part(); F.rect(x - 7, FY - 15, 14, 12, MARB, { l: 0.2, bev: 0.3 }); F.rect(x - 8, FY - 17, 16, 3, GOLD, { l: 0.4 }); F.rect(x - 8, FY - 4, 16, 2, MARB, { l: 0.1 });
    F.part(); F.cap(x - 2, FY - 18, x - 2, FY - 27, 1.6, 1.6, MARB); F.cap(x + 2, FY - 18, x + 2, FY - 27, 1.6, 1.6, MARB, { dl: -0.15 }); F.ell(x, FY - 32, 4.4, 6, MARB); F.ell(x, FY - 41, 3, 3, MARB);
    F.part(); F.cap(x + fl * 4, FY - 34, x + fl * 8, FY - 40, 1.2, 1, MARB); F.cap(x + fl * 8, FY - 38, x + fl * 8, FY - 54, 0.6, 0.5, GOLD); F.rect(x + fl * 8 - 2, FY - 41, 5, 1, GOLD, { l: 0.2 });
    F.part(); F.ell(x - fl * 5, FY - 31, 3, 4, GOLD);
  }
  // eldfaten (lågorna ritas levande)
  for (const x of [80, 126]) { F.part(); F.ell(x, FY - 1, 4, 1.2, IRON); F.cap(x - 3, FY - 1, x, FY - 14, 0.7, 0.7, IRON); F.cap(x + 3, FY - 1, x, FY - 14, 0.7, 0.7, IRON, { dl: -0.2 }); F.part(); F.poly([[x - 6, FY - 20], [x + 7, FY - 20], [x + 4, FY - 14], [x - 3, FY - 14]], GOLD, { l: 0.25, bev: 0.3 }); F.rect(x - 7, FY - 21, 15, 2, GOLD, { l: 0.5 }); }
  // förgyllt vapenställ
  F.part(); F.cap(90, FY - 4, 90, FY - 30, 1.2, 1.2, GOLD); F.cap(116, FY - 4, 116, FY - 30, 1.2, 1.2, GOLD, { dl: -0.2 }); F.cap(89, FY - 28, 117, FY - 28, 0.9, 0.9, GOLD); F.cap(89, FY - 11, 117, FY - 11, 0.9, 0.9, GOLD);
  F.part(); F.cap(95, FY - 6, 96, FY - 14, 0.8, 0.8, DARKW); F.rect(93, FY - 16, 6, 2, GOLD, { l: 0.4 }); F.poly([[95, FY - 16], [98, FY - 16], [98, FY - 38], [96.5, FY - 41], [95, FY - 38]], BL, { l: 0.45, bev: 0, f: (x) => (x > 96 ? -0.35 : 0.3) });
  F.part(); F.cap(103, FY - 5, 103, FY - 42, 0.8, 0.8, WOOD); F.poly([[102, FY - 42], [105, FY - 42], [104, FY - 50]], BL, { l: 0.4 });
  F.part(); F.cap(110, FY - 5, 110, FY - 36, 0.9, 0.9, WOOD); F.poly([[111, FY - 38], [117, FY - 41], [118, FY - 33], [111, FY - 31]], GOLD, { l: 0.3, bev: 0.3 });
  // tavlan med rörelserna i guldram
  F.part(); F.cap(168, FY - 2, 170, FY - 24, 1, 1, GOLD); F.cap(194, FY - 2, 192, FY - 24, 1, 1, GOLD, { dl: -0.2 });
  F.part(); F.rect(164, FY - 54, 34, 30, GOLD, { l: 0.4, bev: 0.3 }); F.rect(166, FY - 52, 30, 26, CREAM, { l: 0.55, bev: 0.12, f: brus(0.1, 6, 3, 2) }); gubbar(F, 171, FY - 34, 0x3a2622);
  F.pxs(0xb84a40, 175, FY - 46, 176, FY - 47, 177, FY - 46, 185, FY - 46, 186, FY - 47, 187, FY - 46, 177, FY - 47, 187, FY - 47, 170, FY - 30, 172, FY - 30, 174, FY - 30, 180, FY - 30, 182, FY - 30, 190, FY - 30, 192, FY - 30);
  F.part(); F.rect(174, FY - 9, 26, 3, MARB, { l: 0.4 }); F.rect(176, FY - 6, 2, 6, GOLD, { l: 0.1 }); F.rect(196, FY - 6, 2, 6, GOLD, { l: -0.1 });
  F.part(); F.cap(180, FY - 11, 189, FY - 11, 1.6, 1.6, CREAM); F.rect(184, FY - 13, 2, 4, GOLD, { l: 0.3 }); F.px(180, FY - 11, 0xa89878);
  // kistan med träningsvapen
  F.part(); F.rect(3, FY - 13, 21, 12, WINE, { l: 0.2, bev: 0.3 }); F.rect(3, FY - 16, 21, 4, WINE, { rund: 'y' }); F.rect(3, FY - 13, 21, 1, GOLD, { l: 0.4, bev: 0 }); F.rect(5, FY - 16, 2, 15, GOLD, { l: 0.2, bev: 0 }); F.rect(20, FY - 16, 2, 15, GOLD, { l: 0, bev: 0 }); F.rect(12, FY - 13, 3, 4, GOLD, { l: 0.5 });
  F.bake({ into: P });
  for (const x of [80, 126]) glow(P, x, FY - 26, 16, 0x8ad8f0, 0.34);
  vimpel(P, 38, top + 4, 16, 4); vimpel(P, 150, top + 4, 16, 4);
}

// ======================================================================= SKJUTBANAN, tillägg per nivå
// nivå 1: en äng. En höbal bakom den närmaste tavlan, en stock att sitta på och pinnar för repet (repet ritas levande)
function range1(P, F) {
  F.part(); F.rect(12, FY - 12, 26, 14, STRAW, { l: 0.3, bev: 0.3, f: strimma(0.5, 9, 5) }); F.rect(19, FY - 12, 1, 14, ROPE, { l: 0 }); F.rect(30, FY - 12, 1, 14, ROPE, { l: 0 });
  for (const x of ROPE_X) { F.part({ shadow: false }); F.rect(x, 57, 2, 10, WOOD, { l: 0.3 }); }
  F.part(); F.cap(172, FY - 4, 198, FY - 4, 3.6, 3.6, WOOD, { f: strimma(0.3, 4, 5) }); F.ell(172, FY - 4, 1.8, 3.4, ramp(0xc8a070, 4), { flat: 0.6 }); F.cap(180, FY - 7, 178, FY - 11, 0.8, 0.5, DARKW);
  F.part(); F.cap(192, FY - 8, 194, FY - 20, 2.6, 2.6, LEATHER);
  F.part({ shadow: false }); for (const [dx, col] of [[-2, 0xb84a40], [0, 0xf4ecd0], [2, 0xb84a40]]) { F.cap(194 + dx * 0.6, FY - 21, 195 + dx, FY - 28, 0.4, 0.4, WOOD); F.px(195 + dx, FY - 29, col); F.px(196 + dx, FY - 28, col); }
  for (const [x, y] of [[146, FY - 3], [154, FY + 17]]) { F.part({ shadow: false }); F.rect(x, y - 4, 1, 5, WOOD, { l: 0.5, bev: 0 }); }
}
const ROPE_X = [8, 46, 84, 122, 160, 198];
// nivåns vimplar på skjutbanan: två stänger med tvärslå längst bak (på nivå 1 två av repets pinnar som är längre)
function rangeVimplar(P, lv) {
  for (const x of lv === 1 ? [84, 160] : [10, 162]) {
    const top = lv === 1 ? 38 : 34, WD = lv === 4 ? [0xfff0a0, 0xcda448, 0xa87020] : [0xb07a46, 0x8e6038, 0x4e3020];
    for (let y = top; y < 60; y++) { P.px(x, y, WD[1]); P.px(x + 1, y, WD[2]); } P.px(x, top, WD[0]); P.px(x - 1, top + 3, 0x1c1218);
    vimpel(P, x + 3, top + 4, lv === 1 ? 12 : 15, lv);
  }
}
function tree(F, x, gy, r, seed) {
  const LEAF = ramp(0x4c7a3c, 5);
  F.part(); F.cap(x, gy, x, gy - r - 6, 2, 1.4, DARKW, { f: strimma(0.3, seed, 4, true) });
  F.part(); F.ell(x - r * 0.5, gy - r - 8, r * 0.7, r * 0.6, LEAF, { f: brus(0.3, seed, 2, 2) }); F.ell(x + r * 0.5, gy - r - 9, r * 0.7, r * 0.65, LEAF, { f: brus(0.3, seed + 1, 2, 2), dl: -0.1 }); F.ell(x, gy - r - 14, r * 0.8, r * 0.7, LEAF, { f: brus(0.3, seed + 2, 2, 2) });
}
function litenTavla(P, x, y, guld) { P.ellips(x, y, 4, 4, guld ? 0xa87020 : 0x4e3828); P.ellips(x, y, 3, 3, 0xf0e4cc); P.ellips(x, y, 2, 2, 0xc23e3a); P.px(x, y, 0xf6d050); P.px(x - 2, y - 2, 0xffffff); if (guld) { P.px(x - 4, y, 0xfff0a0); P.px(x, y - 4, 0xfff0a0); } }
// nivå 3 och 4: träd med tavlor, skyttetornet, rälsen (3) och den stenlagda banan (4)
function range34(P, F, lv) {
  tree(F, 44, 66, 13, 3); tree(F, 146, 65, 11, 7);
  // skyttetornet
  const TW = lv === 4 ? MARB : WOOD, RF = lv === 4 ? GOLD : WINE;
  if (lv === 4) { F.part(); F.rect(180, 30, 20, 36, MARB, { rund: 'x', f: brus(0.12, 4, 5, 4) }); F.rect(187, 50, 6, 16, ramp(0x2a2630, 4), { l: -0.6, bev: 0 }); }
  else { F.part(); F.cap(181, 66, 183, 32, 1.1, 1.1, DARKW); F.cap(199, 66, 197, 32, 1.1, 1.1, DARKW, { dl: -0.2 }); F.line(182, 60, 198, 44, DARKW, -0.2); F.line(198, 60, 182, 44, DARKW, -0.2); for (let y = 36; y < 66; y += 5) F.rect(188, y, 5, 1, WOOD, { l: 0.3, bev: 0 }); F.cap(188, 66, 188, 34, 0.6, 0.6, WOOD); F.cap(193, 66, 193, 34, 0.6, 0.6, WOOD); }
  F.part(); F.rect(177, 28, 26, 3, TW, { l: 0.5 }); F.rect(178, 20, 1, 8, TW, { l: 0.3, bev: 0 }); F.rect(201, 20, 1, 8, TW, { l: 0, bev: 0 }); F.rect(178, 23, 24, 1, TW, { l: 0.4, bev: 0 });
  F.part(); F.poly([[174, 20], [190, 6], [206, 20]], RF, { l: 0.3, bev: 0.3, f: (x) => (x > 190 ? -0.35 : 0) }); F.px(190, 5, 0xfff0a0); F.px(190, 4, 0xf6d050);
  if (lv === 3) { for (let x = 92; x < 172; x += 6) { F.part({ shadow: false }); F.rect(x, 69, 3, 4, DARKW, { l: 0.1, bev: 0.2 }); } F.part({ shadow: false }); F.rect(90, 69, 84, 1, STEEL, { l: 0.5, bev: 0 }); F.rect(90, 72, 84, 1, STEEL, { l: 0.2, bev: 0 }); F.rect(88, 66, 2, 7, DARKW, { l: 0.2 }); F.rect(174, 66, 2, 7, DARKW, { l: 0.2 }); }
}
function rangeAfter(P, lv) {
  if (lv >= 3) { litenTavla(P, 40, 44, lv === 4); litenTavla(P, 150, 45, lv === 4); }
  if (lv === 4) {
    // stenlagd bana med guldkant där man skjuter, guldknoppar på staketet och ljus i gräset
    const M = [0xe0d8c8, 0xc8bea8, 0xb0a48e, 0x94887a];
    for (let y = FY - 7; y < FY + 11; y++) for (let x = 96; x < SW; x++) { const d = y - (FY - 7), row = Math.floor(d / 6), xx = x + row * 9; P.px(x, y, d === 0 || d === 17 ? 0xf6d050 : d === 1 ? 0xfff0a0 : d === 16 ? 0xa87020 : d % 6 === 0 || xx % 18 === 0 ? M[3] : ARK.hash(Math.floor(xx / 18), row, 4) > 0.5 ? M[1] : M[2]); }
    for (let y = FY - 7; y < FY + 11; y++) { P.px(96, y, 0xf6d050); P.px(97, y, 0xa87020); }
    for (let x = 4; x < SW; x += 18) { P.rect(x, 56, 2, 2, 0xf6d050); P.px(x, 56, 0xfff0a0); }
    for (const [x, y] of [[118, FY - 24], [100, FY - 31]]) glow(P, x, y, 11, 0xfff0a0, 0.3);
    for (const [x, y] of [[112, 38], [138, 30], [168, 46]]) glow(P, x, y, 9, 0xfff0a0, 0.22);
    for (let i = 0; i < 26; i++) { const x = Math.floor(hs(i, 31) * SW), y = 68 + Math.floor(hs(i, 32) * 22); P.px(x, y, 0xfff0a0); P.px(x, y + 1, GRAS[3]); }
  }
}

// ======================================================================= ALKEMISTVERKSTADEN, nivå 1, 3 och 4
function golvsten(P, FL, seed = 7, bw = 26) {
  const rows = [0, 3, 8, 15];
  for (let y = FY - 3; y < SH; y++) for (let x = 0; x < SW; x++) {
    const d = y - (FY - 3), row = d < 3 ? 0 : d < 8 ? 1 : d < 15 ? 2 : 3, xx = x + row * 17, pl = Math.floor(xx / bw), n = ARK.hash(pl, row, seed);
    let col = d === 0 ? 0x1c1424 : rows.includes(d) ? FL[0] : rows.includes(d + 1) || xx % bw === bw - 1 ? FL[3] : n > 0.55 ? FL[1] : FL[2];
    if (d > 0 && !rows.includes(d) && ARK.hash(Math.floor(x / 5), y, 9) < 0.08) col = FL[3];
    P.px(x, y, col);
  }
}
function workshop1(P) {
  // ett kök: putsad vägg med timmer, ett litet fönster, en bräda med tre flaskor och en gryta över öppen eld
  const WL = [0xb4a892, 0xa09480, 0x8c806e, 0x766a5c, 0x5e544a];
  for (let y = 0; y < FY - 3; y++) for (let x = 0; x < SW; x++) {
    const n = ARK.hash(Math.floor(x / 9), Math.floor(y / 6), 5) * 0.6 + ARK.hash(Math.floor(x / 3), Math.floor(y / 2), 6) * 0.4;
    let i = n > 0.78 ? 1 : n < 0.2 ? 3 : 2; if (y < 26 && ARK.bayer(x, y) > y / 26) i = Math.min(4, i + 1); if (y > FY - 14) i = Math.min(4, i + 1);
    P.px(x, y, WL[i]);
  }
  for (const [x0, y0, n, s] of [[40, 16, 16, 5], [150, 20, 14, 9]]) { let x = x0; for (let j = 0; j < n; j++) { x += ARK.hash(j, s, 5) < 0.4 ? -1 : ARK.hash(j, s, 6) < 0.5 ? 1 : 0; P.px(x, y0 + j, WL[4]); } }
  const TB = [0x7c5a3c, 0x664830, 0x503826, 0x3c2a1e];
  const beam = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P.px(x + i, y + j, i === 0 || j === 0 ? TB[0] : i === w - 1 || j === h - 1 ? TB[3] : ARK.hash(w > h ? Math.floor((x + i) / 7) : x + i, w > h ? y + j : Math.floor((y + j) / 7), 3) > 0.6 ? TB[1] : TB[2]); };
  beam(0, 10, SW, 5); beam(64, 15, 4, FY - 18); beam(136, 15, 4, FY - 18);
  // fönstret
  const SKY = [0x4c4870, 0x7c5c80, 0xb87478, 0xe09868];
  for (let y = 24; y < 44; y++) for (let x = 90; x < 110; x++) { const e = x === 90 || x === 109 || y === 24 || y === 43 || x === 99 || x === 100 || y === 33; P.px(x, y, e ? (x < 100 && y < 34 ? TB[0] : TB[2]) : SKY[Math.min(3, Math.floor((y - 24) / 5))]); }
  P.rect(88, 44, 24, 2, TB[0]); P.rect(88, 46, 24, 1, TB[3]);
  // brädan med tre flaskor, och stekpannorna
  P.rect(6, 52, 50, 2, TB[0]); P.rect(6, 54, 50, 1, TB[3]); P.rect(10, 55, 2, 4, TB[2]); P.rect(50, 55, 2, 4, TB[2]);
  bottle(P, 13, 52, 0, GLASS[0]); bottle(P, 27, 52, 1, GLASS[3]); bottle(P, 39, 52, 2, GLASS[2]);
  for (const [x, y, r] of [[22, 72, 5], [40, 70, 4]]) { P.rect(x, y - r - 7, 1, 7, 0x2a2630); P.ellips(x, y, r, r, 0x34303a); P.ellips(x, y, r - 1, r - 1, 0x4c4854); P.ellips(x - 1, y - 1, r - 3, r - 3, 0x6a6672); P.px(x, y - r - 8, 0x8a8494); }
  for (const [hx, col] of [[76, 0xd8c8a0], [84, 0xc87848], [122, 0x6c8a40]]) { P.rect(hx, 15, 1, 4, 0x6a4a34); for (let k = 0; k < 4; k++) { P.rect(hx - 1, 19 + k * 4, 3, 3, col); P.px(hx - 1, 19 + k * 4, ARK.mix(col, 0xffffff, 0.3)); } }
  // plankgolvet och eldskenet
  golvsten(P, [0x9a7450, 0x80603f, 0x6a4c34, 0x543a2a, 0x3c2a22], 7, 38);
  // den öppna spisen: murad kåpa, sotig öppning
  const SP = [0x9c948a, 0x847c74, 0x6c6460, 0x54504e, 0x3c3a3c];
  for (let y = 30; y < FY - 3; y++) for (let x = 162; x < SW; x++) {
    const hood = y < 58, x0 = hood ? 162 + Math.round((58 - y) * 0.36) : 162; if (x < x0) continue;
    const open = !hood && x > 167 && y > 62, row = Math.floor(y / 6), xx = x + (row % 2) * 6;
    P.px(x, y, open ? (ARK.bayer(x, y) < 0.3 ? 0x2a2428 : 0x1c181c) : y % 6 === 5 || xx % 12 === 11 ? SP[3] : x === x0 ? SP[0] : ARK.hash(Math.floor(xx / 12), row, 8) > 0.6 ? SP[1] : SP[2]);
  }
  P.rect(160, 57, 44, 3, SP[0]); P.rect(160, 60, 44, 1, SP[4]);
  for (let y = 40; y < SH; y++) for (let x = 130; x < SW; x++) { const d = Math.hypot(x - 184, (y - (FY - 6)) * 1.2); if (d < 44 && ARK.bayer(x, y) < (1 - d / 44) * 0.7) lighten(P, x, y, 0xffa858, 0.3); }
  const F = Form(SW, SH);
  // bordet med skärbräda, skål och mortel
  F.part(); F.rect(104, FY - 16, 3, 16, DARKW, { l: 0.1 }); F.rect(134, FY - 16, 3, 16, DARKW, { l: -0.2 });
  F.part(); F.rect(100, FY - 19, 40, 3, WOOD, { l: 0.4, f: strimma(0.2, 4, 7) });
  F.part(); F.rect(105, FY - 21, 12, 2, ramp(0xc8a070, 4), { l: 0.4 }); F.pxs(0x6c8a40, 108, FY - 22, 109, FY - 22, 111, FY - 22); F.pxs(0xc23e3a, 113, FY - 22);
  F.part(); F.ell(124, FY - 21.5, 4, 2.6, CREAM, { flat: 0.3 }); F.part(); F.rect(131, FY - 24, 5, 5, ramp(0x8a8278, 4), { rund: 'x' }); F.cap(134, FY - 25, 137, FY - 29, 0.7, 0.7, WOOD);
  // grytan i sin kedja, ved under
  F.part(); F.rect(175, FY - 2, 18, 2, WOOD, { l: 0.2 }); F.rect(178, FY - 4, 12, 2, DARKW, { l: 0.2 });
  F.part({ shadow: false }); for (let y = 62; y < FY - 20; y += 2) F.px(184, y, y % 4 ? 0x6a6672 : 0x34303a);
  F.part(); F.ell(184, FY - 13, 9, 7, IRON, { dl: 0.05 }); F.part(); F.ell(184, FY - 19, 9, 2.2, IRON, { dl: 0.25 });
  F.part({ shadow: false, line: false }); F.ell(184, FY - 19, 7.4, 1.2, ramp(0xa89060, 4, { mid: 1 }), { flat: 0.6 });
  F.pxs(0xf4ecd0, 180, FY - 19, 187, FY - 19);
  // en säck mjöl och en korg
  F.part(); F.ell(150, FY - 6, 5, 6, SACK, { f: brus(0.2, 4) }); F.rect(147, FY - 12, 6, 1, ROPE, { l: 0 });
  F.part(); F.rect(70, FY - 8, 14, 8, STRAW, { l: 0.2, bev: 0.3, f: strimma(0.5, 2, 3) }); F.rect(69, FY - 9, 16, 2, STRAW, { l: 0.5 }); F.pxs(0xc23e3a, 73, FY - 10, 77, FY - 10, 80, FY - 10); F.pxs(0x6c8a40, 75, FY - 10);
  F.bake({ into: P });
  vimpel(P, 46, 17, 13, 1); vimpel(P, 146, 17, 13, 1);   // nivåns vimplar under takbjälken
}
// nivå 3 ovanpå nivå 2: ugnen med skorstensrör, glasrören längs taket och en kittel till
function workshop3(P, F) {
  F.part(); F.rect(64, FY - 30, 22, 30, BRICK, { l: 0.2, bev: 0.3, f: (x, y) => (y % 5 === 4 || (x + (Math.floor(y / 5) % 2) * 4) % 8 === 7 ? -0.4 : 0) }); F.rect(63, FY - 32, 24, 3, STEEL, { l: 0.3 });
  F.part({ line: false, shadow: false }); F.poly([[69, FY - 2], [69, FY - 12], [72, FY - 16], [78, FY - 16], [81, FY - 12], [81, FY - 2]], ramp(0x2a1a1c, 3), { l: -0.6, bev: 0 });
  F.part(); F.rect(79, 6, 4, FY - 38, IRON, { rund: 'x' }); F.rect(78, FY - 50, 6, 2, IRON, { l: 0.5 });
  F.part(); F.ell(93, FY - 7, 6.5, 5.5, IRON, { dl: 0.05 }); F.part(); F.ell(93, FY - 12, 6.5, 1.8, IRON, { dl: 0.25 }); F.part({ shadow: false, line: false }); F.ell(93, FY - 12, 5, 1, ramp(0xc060d0, 4, { mid: 1 }), { flat: 0.6 });
}
// ett glasrör med vätska: vågrätt eller lodrätt, med skarvar i mässing eller guld
function glasror(P, x, y, len, lodrat, col, skarv = 0xcda448) {
  for (let i = 0; i < len; i++) {
    const j = i % 17 === 8, a = lodrat ? x : x + i, b = lodrat ? y + i : y;
    for (let k = 0; k < 3; k++) { const px = lodrat ? a + k : a, py = lodrat ? b : b + k; P.px(px, py, j ? (k === 0 ? ARK.mix(skarv, 0xffffff, 0.4) : k === 1 ? skarv : ARK.mul(skarv, 0.6)) : k === 0 ? 0xe4f4f0 : k === 1 ? col : ARK.mul(col, 0.7)); }
  }
}
function workshopAfter(P, lv) {
  if (lv === 3) {
    glasror(P, 83, 2, 49, false, 0xc060d0); glasror(P, 129, 5, 5, true, 0xc060d0);
    glow(P, 75, FY - 8, 14, 0xffa858, 0.4); glow(P, 93, FY - 16, 9, 0xc060d0, 0.3);
    P.rect(72, FY - 8, 7, 6, 0xf07a3c); P.rect(73, FY - 6, 5, 4, 0xf4d860); P.px(75, FY - 4, 0xfffbe0);
  }
  vimpel(P, 67, 4, lv === 3 ? 18 : 16, lv); vimpel(P, 121, 4, lv === 3 ? 18 : 16, lv);
}
function workshop4(P) {
  // glastornet: blågrön sten, en hög glasvägg mot natten, rör i taket, guldkittel och marmorgolv
  const WL = [0x52808e, 0x466e7c, 0x3a5c6a, 0x2e4a58, 0x223846];
  for (let y = 0; y < FY - 3; y++) for (let x = 0; x < SW; x++) {
    const row = Math.floor(y / 8), xx = x + (row % 2) * 8, n = ARK.hash(Math.floor(xx / 16), row, 5);
    let i = y % 8 === 7 || xx % 16 === 15 ? 3 : y % 8 === 0 ? 1 : n < 0.25 ? 3 : n > 0.8 ? 1 : 2;
    if (y < 30 && ARK.bayer(x, y) > y / 30) i = Math.min(4, i + 1);
    P.px(x, y, WL[i]);
  }
  const wx = 100, hw = 21, wt = 10, wb = 78, SKY = [0x1a1c48, 0x24306a, 0x2e4a84, 0x3a6a98, 0x58909c];
  const inWin = (x, y, g = 0) => { const dx = Math.abs(x - wx + 0.5); if (y > wb + g || y < wt - g) return false; if (y >= wt + hw) return dx <= hw + g; const dy = wt + hw - y; return dx * dx + dy * dy <= (hw + g) * (hw + g) + 3; };
  for (let y = wt - 3; y <= wb + 3; y++) for (let x = wx - hw - 3; x < wx + hw + 3; x++) {
    if (inWin(x, y)) { const v = (y - wt) / (wb - wt) * 4, i = Math.floor(v), fr = v - i, lat = (x - wx + 100) % 10 === 0 || (y - wt) % 12 === 11; P.px(x, y, lat ? 0xa87020 : SKY[Math.min(4, fr > 0.55 && (x + y) % 2 ? i + 1 : i)]); }
    else if (inWin(x, y, 2)) P.px(x, y, x + y < wx + 40 ? 0xf6d050 : 0xa87020);
  }
  for (const [dx, dy] of [[-14, 14], [-6, 6], [5, 12], [13, 22], [-12, 34], [8, 40], [-4, 26], [15, 50], [-16, 56], [3, 58]]) if (inWin(wx + dx, wt + dy) && P.get(wx + dx, wt + dy) !== 0xa87020) P.px(wx + dx, wt + dy, 0xd8f4f4);
  P.ellips(wx + 9, wt + 16, 3, 3, 0xf4ecd0); P.ellips(wx + 10, wt + 15, 2, 2, SKY[0]);
  P.rect(wx - hw - 3, wb + 2, hw * 2 + 6, 3, 0xcda448); P.rect(wx - hw - 3, wb + 2, hw * 2 + 6, 1, 0xfff0a0); P.rect(wx - hw - 2, wb + 5, hw * 2 + 4, 1, 0x223846);
  glow(P, wx, 44, 40, 0x8ad8f0, 0.16);
  flaskShelf(P, 3, 17, 62, FY - 3 - 17, 31, { guld: true }); flaskShelf(P, 132, 13, 69, 49, 47, { guld: true });
  // marmorgolvet med guldfog
  const rows = [0, 3, 8, 15], M = [0x7aa4a8, 0x62908e, 0x4e7a7c, 0x3c6468, 0x2a4c52];
  for (let y = FY - 3; y < SH; y++) for (let x = 0; x < SW; x++) {
    const d = y - (FY - 3), row = d < 3 ? 0 : d < 8 ? 1 : d < 15 ? 2 : 3, xx = x + row * 17, pl = Math.floor(xx / 30), n = ARK.hash(pl, row, 7), odd = (pl + row) % 2;
    let col = d === 0 ? 0x1c1424 : rows.includes(d) ? 0xcda448 : xx % 30 === 29 ? 0xa87020 : odd ? (n > 0.5 ? M[1] : M[2]) : (n > 0.5 ? M[2] : M[3]);
    if (d > 0 && !rows.includes(d) && ARK.hash(Math.floor(x / 5), y, 9) < 0.07) col = ARK.mix(col, 0xffffff, 0.14);
    P.px(x, y, col);
  }
  markring(P, DUM, FY + 3, 21, 5, 4, FY - 3);
  for (let y = 40; y < SH; y++) for (let x = 140; x < SW; x++) { const d = Math.hypot(x - 184, (y - (FY - 4)) * 1.2); if (d < 42 && ARK.bayer(x, y) < (1 - d / 42) * 0.7) lighten(P, x, y, 0x8af0d8, 0.3); }
  const GL = ramp(0xbfe4dc, 5, { mid: 1 }), F = Form(SW, SH);
  // arbetsbänken i marmor med guldben och destillationsapparaten
  F.part(); F.rect(104, FY - 17, 2, 17, GOLD, { l: 0.1 }); F.rect(134, FY - 17, 2, 17, GOLD, { l: -0.2 }); F.rect(106, FY - 8, 28, 2, GOLD, { l: -0.1 });
  F.part(); F.rect(101, FY - 20, 38, 3, MARB, { l: 0.4 });
  F.part(); F.rect(108, FY - 23, 5, 3, GOLD, { l: 0.2 }); F.ell(110, FY - 28, 4.4, 4.4, GL, { dl: 0.1 }); F.cap(110, FY - 32, 110, FY - 36, 1.2, 1, GL);
  F.part({ shadow: false }); F.cap(110, FY - 36, 120, FY - 38, 0.7, 0.7, GL); F.cap(120, FY - 38, 127, FY - 27, 0.7, 0.7, GL, { dl: -0.2 });
  F.part(); F.ell(128, FY - 23.5, 3, 3, GL); F.cap(128, FY - 27, 128, FY - 28, 1, 1, GL);
  F.part(); F.poly([[119, FY - 20], [122, FY - 27], [125, FY - 20]], CRYS, { l: 0.5, bev: 0.4 }); F.rect(133, FY - 26, 3, 6, VIOL, { l: 0.3 });
  // guldkitteln på sin trefot
  F.part(); F.rect(175, FY - 2, 18, 2, WOOD, { l: 0.2 }); F.rect(178, FY - 4, 12, 2, DARKW, { l: 0.2 });
  F.part(); F.cap(174, FY - 12, 172, FY - 1, 1, 0.8, GOLD); F.cap(194, FY - 12, 196, FY - 1, 1, 0.8, GOLD, { dl: -0.2 });
  F.part(); F.ell(184, FY - 13, 12.5, 9.5, GOLD, { dl: 0.05 }); F.part(); F.ell(184, FY - 21, 12.5, 2.8, GOLD, { dl: 0.25 });
  F.part({ shadow: false, line: false }); F.ell(184, FY - 21, 10.5, 1.6, ramp(0x4fe0c8, 5, { mid: 1 }), { flat: 0.6 });
  F.pxs(0xffffff, 178, FY - 21, 186, FY - 22, 190, FY - 21); F.pxs(0xfffbe0, 176, FY - 16, 177, FY - 17, 176, FY - 12);
  F.bake({ into: P });
  P.rect(108, FY - 27, 5, 3, 0x4fe0c8); P.rect(108, FY - 27, 5, 1, 0xc8fff0); P.rect(127, FY - 23, 3, 2, 0xc060d0); P.px(109, FY - 30, 0xffffff);
  // rören i taket och ner mot hyllorna
  glasror(P, 0, 2, SW, false, 0x4fe0c8, 0xf6d050); glasror(P, 67, 5, 30, true, 0x4fe0c8, 0xf6d050); glasror(P, 134, 5, 5, true, 0xc060d0, 0xf6d050);
  for (const [x, y] of FLASKOR) glow(P, x, y, 10, 0xfff0a0, 0.3);
  vimpel(P, 71, 12, 16, 4); vimpel(P, 123, 12, 16, 4);
}
const FLASKOR = [[80, 50, 0x7cd44c], [122, 42, 0xc060d0], [150, 34, 0x5aa4ec]];

// ======================================================================= MUSIKSALEN, nivå 1–4 (rapporten s116)
// Bardens plats. Notstället står där bibliotekets pulpet står (notbladet ritas levande i scenen), klockspelet hänger mitt
// i rummet (klockorna ritas levande, så att de kan gunga och ringa med) och ekot bor bakom dockan: en tunna på nivå 1,
// en nisch i väggen på nivå 2 och en snäcka på nivå 3 och 4. Nivå 1 är en vindskammare med flaskor i ett snöre, nivå 2
// ett musikrum, nivå 3 en konsertsal med orgel och nivå 4 den gyllene salen där kristallklockorna svävar.
// klockorna per nivå: [x, y (där den hänger), storlek 0–3]
const KLOCKOR = [null,
  [[84, 19, 1], [93, 20, 0], [103, 21, 2], [113, 20, 0], [122, 19, 1]],
  [[84, 22, 3], [95, 22, 2], [105, 22, 2], [114, 22, 1], [122, 22, 1]],
  [[82, 22, 2], [92, 22, 2], [101, 22, 1], [109, 22, 1], [117, 22, 1], [124, 22, 0], [130, 22, 0]],
  [[80, 31, 3], [90, 24, 2], [99, 20, 2], [108, 20, 1], [117, 24, 1], [126, 31, 0]]];
const EKO = [null, [25, FY - 13], [36, 70], [36, 68], [36, 68]];   // där ekot kommer ut
const NOTER4 = [[70, 38], [138, 40], [66, 22]];                     // de svävande guldnoterna i den gyllene salen
const HONEY = ramp(0xc88c48, 5);
const bage = (cx, hw, wt, wb) => (x, y, g = 0) => { const dx = Math.abs(x - cx + 0.5); if (y > wb + g || y < wt - g) return false; if (y >= wt + hw) return dx <= hw + g; const dy = wt + hw - y; return dx * dx + dy * dy <= (hw + g) * (hw + g) + 3; };
function plankvagg(P, PL, y1, seed) {
  for (let y = 0; y < y1; y++) for (let x = 0; x < SW; x++) {
    const b = Math.floor(x / 11), e = x % 11, n = ARK.hash(b, Math.floor((y + b * 7) / 13), seed);
    let i = e === 10 ? 4 : e === 0 ? 0 : n > 0.75 ? 1 : n < 0.2 ? 3 : 2;
    if (y < 26 && ARK.bayer(x, y) > y / 26) i = Math.min(4, i + 1); if (y > y1 - 5) i = Math.min(4, i + 1);
    if (e === 5 && (y + b * 7) % 13 === 6 && ARK.hash(b, y, seed + 1) < 0.5) i = 4;   // kvistar
    P.px(x, y, PL[i]);
  }
}
// tapet med rutmönster (guld = guldprickar i rutornas hörn)
function tapet(P, W, y1, guld) {
  for (let y = 0; y < y1; y++) for (let x = 0; x < SW; x++) {
    const q = Math.abs(((x + 6) % 12) - 6) + Math.abs(((y + 8) % 16) - 8) * 0.75;
    let i = Math.abs(q - 6) < 0.6 ? 3 : q < 1.2 || q > 10.8 ? 1 : 2;
    if (y < 30 && ARK.bayer(x, y) > y / 30) i = Math.min(4, i + 1);
    P.px(x, y, guld && (q < 0.8 || q > 11.2) ? 0xcda448 : W[i]);
  }
}
// bröstpanel: fält med försänkt spegel och en list överst
function brostpanel(P, y0, y1, WD, list) {
  const H = y1 - y0;
  for (let y = y0; y < y1; y++) for (let x = 0; x < SW; x++) {
    const e = x % 24, d = y - y0, n = ARK.hash(Math.floor(x / 24), Math.floor(y / 5), 13), inX = e >= 4 && e <= 20, inY = d >= 6 && d <= H - 5;
    let i = d < 2 ? 0 : d === 2 ? 4 : e === 0 ? 4 : e === 1 ? 0 : inX && inY && (e === 4 || d === 6) ? 3 : inX && inY && (e === 20 || d === H - 5) ? 0 : n > 0.7 ? 1 : 2;
    if (y > y1 - 3) i = Math.min(4, i + 1);
    P.px(x, y, d < 2 && list ? (d ? ARK.mul(list, 0.72) : list) : WD[i]);
  }
}
function bagfonster(P, wx, hw, wt, wb, SKY, FR) {
  const inWin = bage(wx, hw, wt, wb), n = SKY.length - 1;
  for (let y = wt - 3; y <= wb + 3; y++) for (let x = wx - hw - 3; x < wx + hw + 3; x++) {
    if (inWin(x, y)) { const v = (y - wt) / (wb - wt) * n, i = Math.floor(v), fr = v - i; P.px(x, y, SKY[Math.min(n, fr > 0.55 && (x + y) % 2 ? i + 1 : i)]); }
    else if (inWin(x, y, 2)) P.px(x, y, x < wx - 4 ? FR[0] : x < wx + 6 ? FR[1] : FR[2]);
  }
  for (let y = wt; y <= wb; y++) if (inWin(wx, y)) { P.px(wx - 1, y, FR[1]); P.px(wx, y, FR[2]); }
  for (const yy of [wt + hw, wt + hw + 14]) for (let x = wx - hw; x < wx + hw; x++) if (yy < wb && inWin(x, yy)) P.px(x, yy, FR[2]);
  const sw = hw + 4; P.rect(wx - sw, wb + 2, sw * 2, 3, FR[1]); P.rect(wx - sw, wb + 2, sw * 2, 1, FR[0]); P.rect(wx - sw + 1, wb + 5, sw * 2 - 2, 1, 0x2a1c22);
}
// ekonischen: ett valv murat i väggen, mörkare ju längre in
function nisch(P, cx, hw, wt, wb) {
  const ST = [0xd0c4b0, 0xb0a494, 0x8c8078, 0x665c5c, 0x463e48, 0x2e2836], inN = bage(cx, hw, wt, wb);
  for (let y = wt - 4; y <= wb; y++) for (let x = cx - hw - 4; x < cx + hw + 4; x++) {
    if (inN(x, y)) {
      const dx = Math.abs(x - cx + 0.5), k = (y < wt + hw ? Math.hypot(dx, wt + hw - y) : dx) / hw;
      P.px(x, y, k > 0.84 ? (x > cx ? ST[2] : ST[3]) : k > 0.62 ? ST[4] : k > 0.4 && ARK.bayer(x, y) < 0.5 ? ST[4] : ST[5]);
    } else if (inN(x, y, 3)) { const a = Math.floor((Math.atan2(y - wt - hw, x - cx) + PI) * 4.2 + (y >= wt + hw ? y / 7 : 0)); P.px(x, y, ARK.hash(a, 0, 3) < 0.3 ? ST[2] : x < cx - 4 ? ST[0] : x < cx + 8 ? ST[1] : ST[2]); }
    else if (inN(x, y, 4)) P.px(x, y, 0x2a1c22);
  }
}
// ekosnäckan: en solfjäder av ribbor med vågig kant
function snacka(P, cx, by, rx, ry, C, rim) {
  for (let y = by - ry - 4; y < by; y++) for (let x = cx - rx - 4; x <= cx + rx + 4; x++) {
    const dx = (x - cx + 0.5) / rx, dy = (by - y) / ry, q = Math.hypot(dx, dy), a = Math.atan2(dy, dx) / PI * 9, seg = Math.floor(a), fr = a - seg, qm = 1 + 0.07 * Math.sin(fr * PI);
    if (q > qm) { if (q < qm + 0.06) P.px(x, y, 0x241828); continue; }
    let i = fr < 0.14 ? 3 : fr > 0.62 ? 2 : 1; if (seg >= 5) i = Math.max(0, i - 1); if (q < 0.46) i = Math.min(4, i + 1);
    P.px(x, y, q > qm - 0.08 ? rim[fr < 0.5 ? 0 : 1] : q < 0.26 ? (ARK.bayer(x, y) < 0.5 ? C[4] : 0x241828) : C[i]);
  }
}
// balken som klockorna hänger i: två kedjor från taket
function klockbalk(P, xa, xb, y, WD, knopp) {
  for (const x of [xa + 5, xb - 6]) for (let yy = 0; yy < y; yy++) P.px(x, yy, yy % 2 ? 0x8a8494 : 0x34303a);
  P.rect(xa - 1, y - 1, xb - xa + 2, 5, 0x241828); P.rect(xa, y, xb - xa, 3, WD[1]); P.rect(xa, y, xb - xa, 1, WD[0]); P.rect(xa, y + 2, xb - xa, 1, WD[3]);
  P.rect(xa - 2, y - 2, 4, 7, 0x241828); P.rect(xb - 2, y - 2, 4, 7, 0x241828); P.rect(xa - 1, y - 1, 2, 5, knopp[1]); P.rect(xb - 1, y - 1, 2, 5, knopp[2]); P.px(xa - 1, y - 1, knopp[0]); P.px(xb - 1, y - 1, knopp[0]);
}
// draperiet längs taket: bågar med guldfrans
function kappa(P, C) {
  for (let x = 0; x < SW; x++) {
    const u = (x % 34) / 34, h = 6 + Math.round(Math.sin(u * PI) * 7), f = Math.sin(u * PI * 5 + 0.6);
    for (let y = 0; y < h; y++) P.px(x, y, C[f > 0.45 ? 0 : f < -0.45 ? 2 : 1]);
    P.px(x, h - 1, 0xf6d050); P.px(x, h, x % 2 ? 0xa87020 : 0x241828); if (ARK.bayer(x, h + 1) < 0.5) lighten(P, x, h + 1, 0x241828, 0.5);
  }
  for (let x = 0; x <= SW; x += 34) { P.rect(x - 2, 3, 4, 4, 0xa87020); P.rect(x - 1, 3, 2, 2, 0xfff0a0); P.rect(x - 1, 7, 2, 4, 0xf6d050); }
}
// orgelpiporna: högst i mitten, på ett spelbord
function orgel(F, x0, n, MET, CASE, top0) {
  const MUN = ramp(0x2a2630, 4);
  for (let k = 0; k < n; k++) { const top = top0 + Math.round(Math.abs(k - (n - 1) / 2) * 3.6), x = x0 + k * 6; F.part({ shadow: false }); F.rect(x, top, 5, 56 - top, MET, { rund: 'x' }); F.rect(x + 1, 46, 3, 2, MUN, { l: -0.6, bev: 0 }); F.poly([[x, 53], [x + 5, 53], [x + 3, 56], [x + 2, 56]], MET, { l: -0.2, bev: 0 }); }
  F.part(); F.rect(x0 - 3, 55, n * 6 + 5, 7, CASE, { l: 0.2, bev: 0.3 }); F.rect(x0 - 3, 55, n * 6 + 5, 1, GOLD, { l: 0.4, bev: 0 });
}
// harpan: pelare, hals och klanglåda. Strängarna dras efteråt (harpStr), så att de kan glittra på nivå 4.
function harpa(F, x, MAT) {
  F.part(); F.ell(x + 7, FY - 1, 8, 1.8, DARKW);
  F.part(); F.cap(x, FY - 2, x, FY - 36, 1.3, 1.1, MAT); F.cap(x, FY - 36, x + 8, FY - 33, 1.2, 1, MAT); F.cap(x + 8, FY - 33, x + 15, FY - 38, 1, 1.3, MAT); F.cap(x + 15, FY - 38, x + 7, FY - 2, 1.3, 2.2, MAT, { dl: -0.15 }); F.ell(x, FY - 37, 2, 2, GOLD);
}
const harpStr = (x) => [3, 5, 7, 9, 11].map((d) => [x + d, FY - 32 - Math.max(0, d - 8), Math.min(FY - 4, FY - 38 + Math.round((15 - d) / 8 * 36) - 2)]);
function luta(F, x, y, lutar) {
  F.part(); F.cap(x, y - 5, x + (lutar ? 6 : 0), y - 22, 1, 0.9, DARKW); F.rect(x + (lutar ? 5 : -2), y - 25, 5, 3, DARKW, { l: 0.3 });
  F.part(); F.ell(x, y, 5, 6, HONEY); F.ell(x, y - 1, 1.6, 1.6, ramp(0x3a2622, 3), { flat: 0.8 }); F.pxs(0xf4ecd8, x + (lutar ? 1 : 0), y - 8, x + (lutar ? 2 : 0), y - 12);
}
function mattaM(P, rx0, rx1, MC, g) {
  const ry0 = FY + 4, ry1 = FY + 17;
  for (let y = ry0; y <= ry1; y++) for (let x = rx0; x <= rx1; x++) {
    const e = y === ry0 || y === ry1 || x === rx0 || x === rx1, e2 = y === ry0 + 2 || y === ry1 - 2 || x === rx0 + 3 || x === rx1 - 3, dm = (Math.abs(((x - rx0) % 14) - 7) + Math.abs(y - (ry0 + ry1) / 2) * 1.6) < 5;
    P.px(x, y, e ? MC[0] : e2 ? (g ? 0xf6d050 : 0xcda448) : dm ? (g ? 0xcda448 : MC[1]) : y < ry0 + 3 ? MC[2] : MC[3]);
  }
  for (let y = ry0 + 1; y < ry1; y += 2) { P.px(rx0 - 1, y, 0xd8ceb6); P.px(rx1 + 1, y, 0xd8ceb6); }
}
function marmorgolv(P, M, bw = 30) {
  const rows = [0, 3, 8, 15];
  for (let y = FY - 3; y < SH; y++) for (let x = 0; x < SW; x++) {
    const d = y - (FY - 3), row = d < 3 ? 0 : d < 8 ? 1 : d < 15 ? 2 : 3, xx = x + row * 17, pl = Math.floor(xx / bw), n = ARK.hash(pl, row, 7), odd = (pl + row) % 2;
    let col = d === 0 ? 0x1c1424 : rows.includes(d) ? 0xcda448 : xx % bw === bw - 1 ? 0xa87020 : odd ? (n > 0.5 ? M[1] : M[2]) : (n > 0.5 ? M[2] : M[3]);
    if (d > 0 && !rows.includes(d) && ARK.hash(Math.floor(x / 5), y, 9) < 0.07) col = ARK.mix(col, 0xffffff, 0.14);
    P.px(x, y, col);
  }
}
function music(P, lv) {
  if (lv === 1) return music1(P);
  // väggen: vinröd tapet över en bröstpanel
  const WALL = [null, null, [0xb0545c, 0x9c4450, 0x883844, 0x702c3a, 0x54202e], [0x94486a, 0x803a5c, 0x6c2e50, 0x582444, 0x401a34], [0x9c3450, 0x882846, 0x741e3c, 0x5c1632, 0x420e26]][lv];
  const PAN = [null, null, [0xb88450, 0x9c6a3c, 0x825230, 0x683e28, 0x4c2c20], [0x8e6444, 0x765036, 0x60402c, 0x4c3024, 0x38221c], [0xf4ecdc, 0xe0d4c0, 0xc8baa8, 0xa89c90, 0x847a78]][lv];
  tapet(P, WALL, 64, lv === 4);
  brostpanel(P, 64, FY - 3, PAN, lv >= 3 ? 0xf6d050 : 0);
  if (lv === 2) bagfonster(P, 164, 11, 12, 52, [0x4c4884, 0x7c5890, 0xb86c84, 0xe89470, 0xf8c478], [0xd8b888, 0xb08c5c, 0x80603c]);
  if (lv === 4) {   // det runda fönstret mot natten, bakom kristallklockorna
    const wx = 103, wy = 34, SKY = [0x141c44, 0x1c2a5a, 0x283c74, 0x385690, 0x5074ac];
    for (let y = wy - 25; y <= wy + 25; y++) for (let x = wx - 25; x < wx + 25; x++) {
      const d = Math.hypot(x - wx + 0.5, y - wy);
      if (d <= 20) { const v = (y - (wy - 20)) / 40 * 4, i = Math.floor(v), fr = v - i; P.px(x, y, SKY[Math.min(4, fr > 0.55 && (x + y) % 2 ? i + 1 : i)]); }
      else if (d <= 23) P.px(x, y, d > 22 ? 0xa87020 : x + y < wx + wy - 4 ? 0xfff0a0 : x + y < wx + wy + 14 ? 0xf6d050 : 0xcda448);
      else if (d <= 24) P.px(x, y, 0x2a1020);
    }
    for (const [dx, dy] of STJARNOR) P.px(wx + dx, wy + dy, 0xd8e4f4);
    P.ellips(wx + 9, wy + 9, 4, 4, 0xf4ecd0); P.ellips(wx + 11, wy + 8, 3, 3, SKY[3]); P.px(wx + 6, wy + 8, 0xfffff0);
    for (let a = 0; a < 12; a++) { const r = a / 12 * TAU; P.rect(Math.round(wx + Math.cos(r) * 27) - 1, Math.round(wy + Math.sin(r) * 27) - 1, 2, 2, a % 3 ? 0xcda448 : 0xfff0a0); }
    glow(P, wx, wy, 42, 0xb8c8ff, 0.2);
  }
  if (lv === 3) kappa(P, [0xa874d0, 0x7c50b0, 0x52307c]);
  if (lv === 2) nisch(P, 35, 22, 36, FY - 4);
  else snacka(P, 35, FY - 3, 30, 46, lv === 4 ? [0xfff0a0, 0xf6d050, 0xd8a030, 0xa87020, 0x6c4418] : [0xe8dcd2, 0xccbcbe, 0xac98ac, 0x846e94, 0x503c64], lv === 4 ? [0xffffff, 0xfff0a0] : [0xf6d050, 0xa87020]);
  if (lv < 4) klockbalk(P, lv === 2 ? 77 : 76, lv === 2 ? 130 : 134, 18, lv === 2 ? [0xb07a46, 0x8e6038, 0x6c4428, 0x4e3020] : [0x6c4a38, 0x543828, 0x40281e, 0x2c1c18], lv === 2 ? [0xb07a46, 0x8e6038, 0x4e3020] : [0xfff0a0, 0xf6d050, 0xa87020]);
  // golvet
  if (lv === 4) marmorgolv(P, [0xf0e4d0, 0xdccdb8, 0xc6b4a2, 0xac9a8e, 0x8a7a78]);
  else golvsten(P, lv === 2 ? [0xc8945c, 0xac7844, 0x905e36, 0x72462c, 0x523222] : [0xb47c58, 0x986248, 0x7e4e3c, 0x643c32, 0x482a28], 11, lv === 2 ? 34 : 22);
  mattaM(P, lv === 2 ? 72 : 62, lv === 2 ? 130 : 140, [null, null, [0x1c3a40, 0x2a5058, 0x4a8c8c, 0x3a7074], [0x2c1848, 0x4a2a78, 0x7c50b0, 0x623c94], [0x1c2a5c, 0x2a3c7c, 0x4a64b0, 0x384c94]][lv], lv === 4);
  if (lv >= 3) markring(P, DUM, FY + 3, 21, 5, lv, FY - 3);
  if (lv < 4) for (const sx of [70, 139]) sken(P, sx, 52);
  // vimplar i nivåns färg
  if (lv === 2) { vimpel(P, 65, 6, 17, 2); vimpel(P, 134, 6, 17, 2); }
  if (lv === 3) { vimpel(P, 60, 17, 18, 3); vimpel(P, 68, 17, 13, 2); vimpel(P, 137, 17, 18, 3); }
  if (lv === 4) { vimpel(P, 66, 2, 16, 4); vimpel(P, 134, 2, 16, 4); }
  const F = Form(SW, SH), mat = lv === 4 ? GOLD : lv === 3 ? DARKW : WOOD;
  if (lv >= 3) orgel(F, 148, 9, lv === 4 ? GOLD : STEEL, lv === 4 ? WINE : DARKW, lv === 4 ? 5 : 10);
  // notstället, ljusstaken, harpan och lutan på väggen
  F.part(); F.cap(181, FY - 6, 175, FY - 1, 0.8, 0.7, mat); F.cap(181, FY - 6, 187, FY - 1, 0.8, 0.7, mat, { dl: -0.2 }); F.cap(181, FY - 2, 181, FY - 19, 1.1, 1, mat);
  F.part(); F.poly([[171, FY - 20], [191, FY - 28], [191, FY - 25], [171, FY - 17]], mat, { l: 0.5, bev: 0.3 }); F.rect(170, FY - 19, 2, 3, lv === 4 ? GOLD : DARKW, { l: 0.2 });
  F.part(); F.ell(197, FY - 1, 3.5, 1.5, DARKW); F.cap(197, FY - 2, 197, FY - 31, 0.8, 0.8, lv === 4 ? GOLD : DARKW); F.rect(194, FY - 33, 7, 2, GOLD, { l: 0.5 }); F.rect(196, FY - 39, 3, 6, CREAM, { l: 0.6, bev: 0.2 });
  harpa(F, 116, lv === 4 ? GOLD : lv === 3 ? ramp(0x6c4a38, 5) : HONEY);
  if (lv === 2) luta(F, 190, 42, false);
  if (lv >= 3) {   // cellon lutad mot väggen och en trumma
    F.part(); F.cap(73, FY - 16, 75, FY - 38, 1, 0.8, DARKW); F.rect(73, FY - 41, 4, 3, DARKW, { l: 0.3 });
    F.part(); F.ell(73, FY - 15, 4.4, 4.6, HONEY); F.ell(73, FY - 7, 5.6, 6.4, HONEY); F.pxs(0x3a2622, 71, FY - 9, 75, FY - 9, 71, FY - 8, 75, FY - 8); F.rect(73, FY - 20, 1, 16, ramp(0xf4ecd8, 3), { l: 0.2, bev: 0 });
    F.part(); F.rect(140, FY - 9, 12, 9, lv === 4 ? GOLD : WINE, { rund: 'x' }); F.ell(146, FY - 9, 6, 1.6, CREAM, { dl: 0.2 }); F.rect(140, FY - 7, 12, 1, GOLD, { l: 0.2, bev: 0 }); F.rect(140, FY - 3, 12, 1, GOLD, { l: 0, bev: 0 });
  }
  F.bake({ into: P });
  for (const [sx, ya, yb] of harpStr(116)) for (let y = ya; y <= yb; y++) P.px(sx, y, lv === 4 ? (y % 3 ? 0xfff0a0 : 0xf6d050) : y % 3 ? 0xe8dcc0 : 0xb8a888);
  glow(P, 197, FY - 42, 9, 0xffb868, 0.36);
  if (lv === 4) {
    glow(P, 35, 70, 24, 0xfff0a0, 0.3);
    for (const [x, y] of KLOCKOR[4]) glow(P, x, y + 6, 9, 0x8ad8f0, 0.3);
    for (const [x, y] of NOTER4) glow(P, x + 2, y, 9, 0xfff0a0, 0.3);
  }
}
const STJARNOR = [[-12, -8], [-5, -14], [4, -10], [12, -4], [-15, 3], [-8, 10], [2, 14], [-2, -3], [15, 5], [7, -16], [-10, -15]];
// nivå 1: en vindskammare. Flaskor och plåtmuggar i ett snöre, en tunna som eko och en packlåda som notställ.
function music1(P) {
  plankvagg(P, [0xa88c6c, 0x90765a, 0x78604a, 0x604c3c, 0x48382e], FY - 3, 5);
  const TB = [0x7c5a3c, 0x664830, 0x503826, 0x3c2a1e];
  for (let y = 7; y < 14; y++) for (let x = 0; x < SW; x++) P.px(x, y, y === 7 ? TB[0] : y === 13 ? TB[3] : ARK.hash(Math.floor(x / 9), y, 3) > 0.6 ? TB[1] : TB[2]);
  for (let x = 0; x < SW; x++) if (ARK.bayer(x, 14) < 0.6) lighten(P, x, 14, 0x241828, 0.5);
  // snöret mellan två spikar
  for (let x = 78; x <= 128; x++) P.px(x, 17 + Math.round(Math.sin((x - 78) / 50 * PI) * 3), x % 3 ? 0xb09468 : 0x8a7050);
  P.rect(77, 15, 2, 2, 0x8a8494); P.rect(128, 15, 2, 2, 0x8a8494);
  // det lilla fönstret
  const SKY = [0x8eb4d0, 0xa8c8d8, 0xc4d8d8, 0xe0e0c8];
  for (let y = 24; y < 46; y++) for (let x = 152; x < 174; x++) { const e = x === 152 || x === 173 || y === 24 || y === 45 || x === 162 || x === 163 || y === 34; P.px(x, y, e ? (x < 163 && y < 35 ? TB[0] : TB[2]) : SKY[Math.min(3, Math.floor((y - 24) / 6))]); }
  P.rect(150, 46, 26, 2, TB[0]); P.rect(150, 48, 26, 1, TB[3]);
  // notblad spikade på väggen, och hyllan med ljuset
  for (const [x, y] of [[178, 52], [187, 50]]) { P.rect(x, y, 8, 10, 0x241828); P.rect(x, y, 7, 9, 0xe8dcc0); for (let k = 0; k < 3; k++) P.rect(x + 1, y + 2 + k * 2, 5, 1, 0xa89878); P.px(x + 2, y + 3, 0x3a2622); P.px(x + 4, y + 5, 0x3a2622); P.px(x + 3, y, 0x8a8494); }
  P.rect(190, FY - 42, 12, 2, TB[0]); P.rect(190, FY - 40, 12, 1, TB[3]); P.rect(192, FY - 39, 1, 3, TB[2]);
  P.rect(196, FY - 46, 3, 4, 0x4f9d9a); P.px(196, FY - 46, 0x9ad4cc); P.rect(197, FY - 49, 1, 3, 0xf0e4cc);
  golvsten(P, [0x9a7450, 0x80603f, 0x6a4c34, 0x543a2a, 0x3c2a22], 7, 38);
  for (let y = FY - 2; y < SH; y++) for (let x = 0; x < SW; x++) { const k = (y - FY) * 0.9, a = 148 + k, b = 172 + k * 1.5; if (x > a && x < b && ARK.bayer(x, y) < 0.35) lighten(P, x, y, 0xf4e8c0, 0.3); }
  const F = Form(SW, SH);
  // ekotunnan: ligger på sidan med öppningen mot rummet
  F.part(); F.rect(2, FY - 25, 22, 24, WOOD, { rund: 'y', f: strimma(0.25, 3, 5) }); F.rect(6, FY - 25, 2, 24, IRON, { l: 0, bev: 0 }); F.rect(16, FY - 25, 2, 24, IRON, { l: -0.2, bev: 0 });
  F.part(); F.ell(24, FY - 13, 4.5, 12, WOOD, { dl: 0.2 });
  F.part(); F.rect(0, FY - 2, 8, 2, DARKW, { l: 0.2 }); F.rect(18, FY - 2, 8, 2, DARKW, { l: 0 });
  // packlådan med en bräda som notställ
  F.part(); F.rect(170, FY - 15, 22, 15, WOOD, { l: 0.2, bev: 0.25, f: strimma(0.25, 4, 6) }); F.rect(170, FY - 16, 22, 2, WOOD, { l: 0.5 }); F.line(173, FY - 13, 189, FY - 2, DARKW, -0.2); F.line(189, FY - 13, 173, FY - 2, DARKW, -0.2);
  F.part(); F.cap(189, FY - 16, 190, FY - 25, 0.8, 0.8, DARKW); F.poly([[171, FY - 20], [191, FY - 28], [191, FY - 25], [171, FY - 17]], WOOD, { l: 0.5, bev: 0.3 }); F.rect(170, FY - 19, 2, 3, DARKW, { l: 0.2 });
  // en luta lutad mot väggen, en handtrumma och en pall
  luta(F, 122, FY - 7, true);
  F.part(); F.rect(64, FY - 7, 12, 7, WINE, { rund: 'x' }); F.ell(70, FY - 7, 6, 1.6, CREAM, { dl: 0.2 }); F.pxs(0xd8ceb6, 66, FY - 5, 69, FY - 3, 72, FY - 5, 75, FY - 3);
  F.part(); F.rect(140, FY - 8, 12, 2, WOOD, { l: 0.5 }); F.cap(142, FY - 6, 141, FY - 1, 0.8, 0.8, DARKW); F.cap(150, FY - 6, 151, FY - 1, 0.8, 0.8, DARKW);
  F.bake({ into: P });
  P.ellips(25, FY - 13, 3, 10, 0x34222a); P.ellips(26, FY - 12, 2, 8, 0x1c1218);   // tunnans mörka mun
  glow(P, 197, FY - 50, 9, 0xffb868, 0.36);
  vimpel(P, 62, 17, 13, 1); vimpel(P, 137, 17, 13, 1);   // nivåns vimplar under takbjälken
}

// ======================================================================= ALLA BAKGRUNDER
const BG = { library, yard, range, workshop, music };
export const hallBg = (pl, lv = hallLv(pl)) => A.spr(`trn:${BG[pl] ? pl : 'yard'}:${lv}`, SW, SH, (P) => (BG[pl] || yard)(P, lv), false);

// ======================================================================= DOCKORNA PER NIVÅ (40×54, foten vid 20, 51)
// nivå 1 i biblioteket och verkstaden: en säck på en påle med ett målat ansikte. Pålen står, säcken gungar.
export const sackPost = () => A.spr('trn:d1:pale', 40, 54, (P) => { const F = Form(40, 54); F.part(); F.ell(20, 51, 6, 1.8, DARKW); F.cap(20, 50, 20, 22, 1.2, 1.2, WOOD, { f: strimma(0.3, 2, 4, true) }); F.bake({ into: P }); }, false);
export const sackBag = () => A.spr('trn:d1:sack', 40, 54, (P) => {
  const F = Form(40, 54), cx = 20;
  F.part(); F.ell(cx, 30, 7, 9, SACK, { f: brus(0.16, 2, 2, 1) }); F.pxs(0x1c1218, cx - 3, 27, cx + 2, 27, cx - 2, 32, cx - 1, 33, cx, 33, cx + 1, 32);
  F.part(); F.cap(cx - 4, 21, cx + 4, 21, 1.1, 1.1, ROPE); F.part({ shadow: false }); F.cap(cx - 2, 19, cx - 4, 16, 0.8, 0.4, SACK); F.cap(cx + 2, 19, cx + 4, 15, 0.8, 0.4, SACK);
  F.bake({ into: P });
}, false);
// nivå 3: hjälm och sköld som sätts på halmdockan
export const dummyGear = () => A.spr('trn:d3:rustning', 40, 54, (P) => {
  const F = Form(40, 54), ox = 20, gy = 51;
  F.part(); F.ell(ox, gy - 43, 6.2, 4.6, STEEL); F.rect(ox - 6, gy - 42, 13, 2, STEEL, { l: 0.2 }); F.rect(ox - 1, gy - 42, 2, 4, STEEL, { l: 0.5 }); F.cap(ox, gy - 48, ox + 3, gy - 52, 1, 0.5, VIOL);
  F.part(); F.ell(ox - 12, gy - 27, 5, 6, VIOL); F.ell(ox - 12, gy - 27, 2, 2.5, GOLD);
  F.bake({ into: P });
}, false);
// nivå 4: en förtrollad rustning som svävar
export const armorDummy = () => A.spr('trn:d4', 40, 54, (P) => {
  const F = Form(40, 54), cx = 20, B = 49;   // B = där fötterna skulle ha varit (den svävar 3 över golvet)
  F.part(); F.ell(cx, B - 22, 8, 9, STEEL); F.rect(cx - 8, B - 24, 17, 2, GOLD, { l: 0.5 }); F.rect(cx - 1, B - 30, 2, 15, GOLD, { l: 0.4 });
  F.part(); F.ell(cx - 10, B - 28, 4, 3.5, STEEL); F.ell(cx + 10, B - 28, 4, 3.5, STEEL); F.cap(cx - 12, B - 26, cx - 14, B - 16, 2, 1.6, STEEL); F.cap(cx + 12, B - 26, cx + 14, B - 16, 2, 1.6, STEEL);
  F.part(); F.ell(cx, B - 38, 6, 6, STEEL); F.rect(cx - 5, B - 39, 11, 3, ramp(0x1c1830, 3), { l: -0.4 }); F.cap(cx, B - 44, cx - 4, B - 49, 1.2, 0.5, GOLD);
  F.part(); F.poly([[cx - 6, B - 13], [cx + 6, B - 13], [cx + 3, B - 6], [cx - 3, B - 6]], STEEL, { l: 0.1, bev: 0.3 });
  F.pxs(0x8ad8f0, cx - 3, B - 38, cx + 2, B - 38); F.pxs(0xffffff, cx - 2, B - 38, cx + 3, B - 38);
  F.bake({ into: P });
}, false);
// vapengården nivå 1: en påle med galge. Halmsäcken hänger i ett rep och ritas för sig, så att den kan gunga.
export const yardPost = () => A.spr('trn:q1:pale', 40, 54, (P) => { const F = Form(40, 54); F.part(); F.ell(31, 51, 6, 2, DARKW); F.cap(31, 50, 31, 6, 1.6, 1.4, WOOD, { f: strimma(0.3, 2, 4, true) }); F.cap(32, 7, 19, 7, 1.3, 1.1, WOOD); F.cap(31, 17, 25, 8, 0.8, 0.8, DARKW); F.bake({ into: P }); }, false);
export const yardSack = () => A.spr('trn:q1:sack', 22, 34, (P) => {
  const F = Form(22, 34), cx = 11;
  F.part({ shadow: false }); F.cap(cx, 0, cx, 10, 0.5, 0.5, ROPE);
  F.part(); F.ell(cx, 20, 7, 10, SACK, { f: strimma(0.35, 7, 3, true) }); F.rect(cx - 4, 10, 8, 1, ROPE, { l: 0 }); F.pxs(0xb84a40, cx - 1, 19, cx, 18, cx + 1, 19, cx, 20, cx - 2, 19, cx + 2, 19, cx, 17, cx, 21);
  F.part({ shadow: false }); for (let i = 0; i < 4; i++) F.cap(cx - 4 + i * 2.6, 29, cx - 5 + i * 3.2, 32 - (i % 2), 0.9, 0.3, STRAW);
  F.bake({ into: P });
}, false);
// vapengården nivå 4: den snurrande dockan i förgylld rustning, och dess sköld
export const goldQuintain = () => A.spr('trn:q4', 40, 54, (P) => {
  const F = Form(40, 54), ox = 20, gy = 51;
  F.part(); F.ell(ox, gy, 8, 2, DARKW); F.cap(ox - 7, gy, ox, gy - 6, 1, 1, GOLD); F.cap(ox + 7, gy, ox, gy - 6, 1, 1, GOLD, { dl: -0.2 }); F.cap(ox, gy, ox, gy - 34, 1.8, 1.6, DARKW, { f: strimma(0.3, 2, 4, true) });
  F.part(); F.poly([[ox - 6, gy - 16], [ox + 6, gy - 16], [ox + 4, gy - 9], [ox - 4, gy - 9]], GOLD, { l: 0.1, bev: 0.3 });
  F.part(); F.ell(ox, gy - 23, 6.8, 8.2, GOLD); F.rect(ox - 6, gy - 18, 13, 2, WINE, { l: 0.2 }); F.rect(ox - 1, gy - 30, 2, 12, ramp(0xfff0a0, 3), { l: 0.3, bev: 0 });
  F.pxs(0x8ad8f0, ox - 3, gy - 25, ox + 3, gy - 25);
  F.part(); F.ell(ox, gy - 39, 5.6, 5.4, GOLD); F.rect(ox - 6, gy - 36, 12, 2, GOLD, { l: 0.5 }); F.rect(ox - 4, gy - 40, 8, 1, ramp(0x2a2630, 4), { l: -0.6, bev: 0 }); F.px(ox, gy - 44, 0xfff0a0);
  F.part({ shadow: false }); F.kedja([[ox, gy - 44, 1.2], [ox + 3, gy - 48, 1.6], [ox + 7, gy - 46, 0.8]], BLUE);
  F.bake({ into: P });
}, false);
export const goldShield = () => A.spr('trn:q4:skold', 13, 13, (P) => { const F = Form(13, 13); F.part(); F.ell(6, 6, 5.2, 5.2, GOLD, { flat: 0.5 }); F.ell(6, 6, 3.4, 3.4, WINE, { flat: 0.6 }); F.ell(6, 6, 1.6, 1.6, GOLD, { flat: 0.5 }); F.px(5, 5, 0xfffbe0); F.bake({ into: P }); }, false);
// skjutbanan nivå 4: tavlorna svävar. En rund tavla med guldkant och en ädelsten under. Mitten ligger i (_cx, _cy).
export function floatTarget(rx, ry) {
  const w = rx * 2 + 5, h = ry * 2 + 9;
  const c = A.spr(`trn:svavtavla:${rx}:${ry}`, w, h, (P) => {
    const cx = rx + 2, cy = ry + 2, RING = [0xf6d050, 0xc23e3a, 0xf0e4cc, 0x3d6a74, 0xf0e4cc];
    P.ellips(cx, cy, rx + 1, ry + 1, 0xcda448);
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const q = Math.sqrt((x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5)); if (q > 1) continue; let col = RING[Math.min(4, Math.floor(q * 5))]; if (x > rx * 0.3) col = ARK.mul(col, 0.84); else if (x < -rx * 0.4 && y < 0) col = ARK.mix(col, 0xffffff, 0.2); P.px(cx + x, cy + y, col); }
    P.px(cx - rx, cy - 2, 0xfff0a0); P.px(cx - rx + 1, cy - ry + 1, 0xfff0a0); P.px(cx + rx, cy + 2, 0xa87020);
    P.rect(cx - 1, cy + ry + 2, 3, 3, 0x8ad8f0); P.px(cx, cy + ry + 5, 0x4c98d8); P.px(cx - 1, cy + ry + 2, 0xffffff);
  });
  c._cx = rx + 2; c._cy = ry + 2;
  return c;
}

// ======================================================================= DET SOM RÖR SIG
function flameAt(c, x, y, t, s = 0, T = TON.fire) {
  const fr = Math.floor(t * 9 + s) % 3;
  R(c, x - 1, y - 3 - (fr === 1 ? 1 : 0), 3, 4, T[3]); R(c, x, y - 4 - (fr === 1 ? 1 : 0), 1, 4 + (fr === 1 ? 1 : 0), T[2]); R(c, x, y - 2, 1, 2, T[0]); if (fr === 2) R(c, x + 1, y - 5, 1, 1, T[2]); if (fr === 0) R(c, x - 1, y - 4, 1, 1, T[3]);
}
// en större låga (facklor och eldfat): tre tungor som byter höjd
function bigFlame(c, x, y, t, s, T) {
  const fr = Math.floor(t * 8 + s) % 4;
  for (let i = -2; i <= 2; i++) { const h = 4 + ((i * 3 + fr * 2 + s + 8) % 4) - Math.abs(i); if (h <= 0) continue; R(c, x + i, y - h, 1, h, T[3]); if (h > 2) R(c, x + i, y - h + 2, 1, h - 2, T[2]); if (Math.abs(i) < 2 && h > 3) R(c, x + i, y - 2, 1, 2, T[i === 0 ? 0 : 1]); }
  R(c, x - 1 + (fr % 3), y - 8 - (fr & 1), 1, 1, T[2]);
}
// en flagga som fladdrar (stången står i bakgrunden)
function flagga(c, x, y, w, h, cols, t, s = 0) {
  const fr = Math.floor(t * 5 + s) % 4;
  for (let i = 0; i < w; i++) { const yy = Math.round(Math.sin((i + fr * 1.6) * 0.9) * (i / 5)); R(c, x + i, y + yy, 1, Math.max(1, h - Math.floor(i / 4)), css(cols[i < w / 3 ? 0 : i < w * 0.7 ? 1 : 2])); }
  R(c, x, y - 1, w - 2, 1, '#2a1c1e');
}
const lit = (st) => !!st && st.ph === 'react' && st.lvl >= 2;   // hjälten lyckades nyss
// en klocka i klockspelet (musiksalen). (x, y) = där den hänger, s = storlek 0–3, sw = hur långt den har svängt.
// Nivå 1: flaskor och plåtmuggar i snören. Nivå 2 mässing, 3 silver, 4 kristall som svävar.
const BELL = [null, null, ['#fff0a0', '#cda448', '#8a6a2a'], ['#f4f8ff', '#a8b4c8', '#5a6478'], ['#ffffff', '#8ad8f0', '#3c88c8']];
function klocka(c, x, y, s, lv, i, sw, ring, t) {
  const K = '#2a1c1e', o = Math.round(sw);
  if (lv === 1) {
    const len = 3 + (i % 2) * 3 + (i === 2 ? 2 : 0), px = x + Math.round(o * 0.7), by = y + len;
    for (let j = 0; j < len; j++) R(c, x + Math.round((px - x) * j / len), y + j, 1, 1, '#b09468');
    if (i % 2 === 0) { const G = [['#b8e4a0', '#6cac5c', '#3c7040'], ['#bfe4dc', '#4f9d9a', '#2c6468'], ['#f0d8a0', '#c89848', '#8a5c28']][(i / 2) % 3], h = 6 + s; R(c, px - 1, by - 1, 3, 4, K); R(c, px - 2, by + 2, 5, h + 2, K); R(c, px, by, 1, 3, G[0]); R(c, px - 1, by + 3, 3, h, G[1]); R(c, px - 1, by + 3, 1, h - 1, G[0]); R(c, px + 1, by + 4, 1, h - 1, G[2]); }
    else { R(c, px - 3, by, 7, 6, K); R(c, px + 3, by + 1, 2, 4, K); R(c, px - 2, by + 1, 5, 4, '#a8b4c8'); R(c, px - 2, by + 1, 1, 4, '#f4f8ff'); R(c, px + 2, by + 1, 1, 4, '#5a6478'); R(c, px - 2, by + 1, 5, 1, '#d8dee8'); R(c, px + 3, by + 2, 1, 2, '#8c96a6'); }
    if (ring) { R(c, px - 5, by + 4, 1, 1, '#ffffff'); R(c, px + 5, by + 2, 1, 1, '#ffffff'); }
    return;
  }
  const B = BELL[lv], W = 2 + s, h = 5 + s * 2, hw = (j) => (j === h - 1 ? W : Math.max(1, Math.round((W - 1) * (0.35 + 0.65 * Math.sqrt(j / (h - 1)))))), ox = (j) => Math.round(o * j / h);
  if (lv === 4) { R(c, x - 1, y - 3, 3, 3, K); R(c, x, y - 2, 1, 1, '#fff0a0'); } else { R(c, x, y - 1, 1, 2, '#6a4a34'); }
  R(c, x - 1, y, 3, 1, K);
  for (let j = 0; j < h; j++) R(c, x - hw(j) - 1 + ox(j), y + 1 + j, hw(j) * 2 + 3, 1, K);
  R(c, x - W + ox(h), y + 1 + h, W * 2 + 1, 1, K);
  for (let j = 0; j < h; j++) { const w = hw(j), xx = x + ox(j), yy = y + 1 + j; R(c, xx - w, yy, w * 2 + 1, 1, B[1]); R(c, xx - w, yy, w > 2 ? 2 : 1, 1, B[0]); R(c, xx + w, yy, 1, 1, B[2]); if (j === h - 1) R(c, xx - w + 1, yy, w * 2, 1, B[2]); if (j === h - 3 && W > 2) R(c, xx - w + 1, yy, w * 2 - 1, 1, B[0]); }
  const kx = x + ox(h) - Math.sign(o); R(c, kx - 1, y + 1 + h, 3, 3, K); R(c, kx, y + 1 + h, 1, 2, B[lv === 4 ? 0 : 2]);
  if (ring || (lv === 4 && Math.floor(t * 3 + i) % 5 === 0)) { R(c, x - W - 3, y + 2 + (i % 3), 1, 1, B[0]); R(c, x + W + 3, y + h - 1 - (i % 2), 1, 1, B[0]); if (ring) { R(c, x - W - 4, y + h, 1, 1, B[1]); R(c, x + W + 4, y + 3, 1, 1, B[1]); } }
}
// en ring av ekot: en båge som öppnar sig mot rummet (gles = varje n:te punkt)
function ekoring(c, cx, cy, r, col, gles) { const n = Math.max(6, Math.round(r * 1.5)); for (let k = 0; k <= n; k++) { if (gles > 1 && k % gles) continue; const a = -1 + 2 * k / n; R(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, 1, 1, col); } }
// en liten not (stor = med flagga)
function not(c, x, y, col, stor) { R(c, x, y + 4, 3, 2, col); R(c, x + 2, y, 1, 5, col); if (stor) { R(c, x + 3, y, 2, 1, col); R(c, x + 4, y + 1, 1, 1, col); } }
// allt som rör sig bakom hjälten. st = slingans läge (eller null): ringarna lyser när en pil flyger, publiken hejar
export function hallAmbient(c, x0, y0, pl, lv, t, st) {
  const X = (x) => x0 + x, Y = (y) => y0 + y, won = lit(st);
  if (pl === 'library') {
    if (lv === 1) {   // droppar faller i hinken, ljuset i flaskan fladdrar
      const ph = (t * 0.7) % 1, dy = 62 + Math.round(ph * ph * (FY - 9 - 62));
      if (ph < 0.92) { R(c, X(197), Y(dy), 1, 2, '#9ad4f0'); R(c, X(197), Y(dy + 2), 1, 1, '#6cc4e4'); } else { R(c, X(195), Y(FY - 10), 1, 1, '#d8f0ff'); R(c, X(199), Y(FY - 10), 1, 1, '#d8f0ff'); R(c, X(197), Y(FY - 11), 1, 1, '#ffffff'); }
      if (Math.floor(t * 0.7) % 2) R(c, X(197), Y(60), 1, 1, '#9ad4f0');
      flameAt(c, X(185), Y(FY - 23), t, 1);
      return;
    }
    if (lv === 2 || lv === 3) for (const [i, sx] of (lv === 2 ? [76, 124] : [74, 126]).entries()) flameAt(c, X(sx), Y(39), t, i);
    flameAt(c, X(197), Y(FY - 39), t, 2);
    if (lv === 3) for (const [i, dx] of [28, 34, 39, 44].entries()) flameAt(c, X(100 + dx), Y(10), t, i + 3);
    // damm i månljuset
    const dc = lv === 4 ? ['#fff0a0', '#f6d050'] : ['#d8e4f4', '#a8c0f0'];
    for (let i = 0; i < (lv === 2 ? 4 : 7); i++) { const ph = (t * 0.12 + i * 0.143) % 1, px = 92 + i * 5 + Math.sin(ph * 6 + i) * 4 + ph * 16, py = 62 + ph * 44; if ((Math.floor(t * 3 + i) % 4) < 3) R(c, X(px), Y(py), 1, 1, dc[i % 2]); }
    if (lv === 3) {   // en bok glider ut ur hyllan och tillbaka
      const k = (t % 7) / 7, out = k < 0.12 ? Math.round(k / 0.12 * 3) : k < 0.3 ? 3 : k < 0.42 ? Math.round((0.42 - k) / 0.12 * 3) : 0;
      if (out) { R(c, X(151), Y(36 + out), 3, 10, '#2a1c1e'); R(c, X(151), Y(37 + out), 3, 9, '#8c3038'); R(c, X(151), Y(37 + out), 1, 9, '#b85a5c'); R(c, X(151), Y(39 + out), 3, 1, '#cda448'); }
    }
    if (lv === 4) {
      // svävande böcker med gnistspår, lyktor, ugglan som blinkar och kristallen som pulserar
      [[118, 22, 0x8c3038], [84, 14, 0x3d6a74], [124, 52, 0x4c3668]].forEach(([bx, by, col], i) => {
        const b = Math.round(Math.sin(t * 1.4 + i * 2.1) * 2.4), x = X(bx), y = Y(by + b), flap = Math.floor(t * 3 + i) % 4 === 0 ? 1 : 0;
        R(c, x - 1, y - 1 - flap, 11, 6 + flap, '#1c1218'); R(c, x, y - flap, 4, 4 + flap, css(col)); R(c, x + 5, y - flap, 4, 4 + flap, css(col)); R(c, x + 1, y - flap, 3, 3 + flap, '#fff4dc'); R(c, x + 5, y - flap, 3, 3 + flap, '#f2e0b8'); R(c, x + 4, y + 3, 1, 1, '#cda448');
        for (let k = 1; k < 5; k++) if ((Math.floor(t * 6) + k + i) % 3) R(c, x - k * 2, y + 4 + k, 1, 1, k % 2 ? '#fff0a0' : '#f6d050');
      });
      [[70, 30], [130, 30], [72, 70], [128, 70]].forEach(([sx, sy], i) => {
        const b = Math.round(Math.sin(t * 1.1 + i * 1.7) * 1.6), x = X(sx), y = Y(sy + b), big = Math.floor(t * 4 + i) % 3 === 0;
        R(c, x - 1, y - 2, 3, 5, '#fff0a0'); R(c, x - 2, y - 1, 5, 3, '#fff0a0'); R(c, x, y, 1, 1, '#ffffff');
        for (const [dx, dy] of [[0, -4], [0, 4], [-4, 0], [4, 0]]) R(c, x + dx, y + dy, 1, 1, '#f6d050'); if (big) for (const [dx, dy] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) R(c, x + dx, y + dy, 1, 1, '#f6d050');
      });
      if ((t % 4.2) < 0.16) { R(c, X(18), Y(3), 1, 1, '#cda448'); R(c, X(22), Y(3), 1, 1, '#cda448'); }
      const p = Math.floor(t * 3) % 4, cx = X(89), cy = Y(FY - 19);
      R(c, cx - 1, cy - 4, 2, 6, p % 2 ? '#ffffff' : '#d0f4ff'); if (p >= 2) for (const [dx, dy] of [[-8, 0], [8, 0], [0, -11], [-6, -7], [6, -7]]) R(c, cx + dx, cy + dy, 1, 1, '#d0f4ff'); if (p === 3) for (const [dx, dy] of [[-10, 0], [10, 0], [0, -13]]) R(c, cx + dx, cy + dy, 1, 1, '#8cd4f4');
    }
  } else if (pl === 'yard') {
    // fåglar över gården
    for (let i = 0; i < (lv === 1 ? 2 : 3); i++) { const ph = (t * 0.07 + i * 0.37) % 1, yy = (lv === 4 ? 6 : 30) - i * (lv === 4 ? 2 : 7) + Math.round(Math.sin(ph * 20 + i) * 2); R(c, X(ph * (SW + 20) - 10), Y(yy), 2, 1, '#3a3038'); R(c, X(ph * (SW + 20) - 9), Y(yy - 1 - (Math.floor(t * 6 + i) % 2)), 1, 1, '#3a3038'); }
    if (lv === 1) { const k = Math.floor(t * 1.5) % 6; if (k < 2) R(c, X(84 - 4 + k * 5), Y(FY + 9), 3 + k * 2, 1, '#9aacbc'); return; }   // en ring i pölen
    const fr = Math.floor(t * 3) % 3, dk = css(RAR[lv][2]); if (fr && lv < 4) { R(c, X(102 + fr), Y(69), 2, 1, dk); R(c, X(113 - fr), Y(69), 2, 1, dk); }
    if (lv === 3) {
      [30, 64, 140].forEach((x, i) => flagga(c, X(x + 1), Y(15), 11, 7, RAR[i === 1 ? 2 : 3], t, i));
      for (const [i, x] of [76, 128].entries()) { bigFlame(c, X(x), Y(FY - 28), t, i * 2, TON.fire); const ph = (t * 0.9 + i * 0.5) % 1; R(c, X(x - 2 + Math.round(Math.sin(ph * 7) * 2)), Y(FY - 36 - ph * 12), 1, 1, ph < 0.5 ? '#ffe070' : '#e85a24'); }
    }
    if (lv === 4) {
      for (let x = 20, i = 0; x < SW; x += 42, i++) flagga(c, X(x + 1), Y(2), 9, 6, RAR[4], t, i);
      // eldfaten brinner blått
      for (const [i, x] of [80, 126].entries()) { bigFlame(c, X(x), Y(FY - 21), t, i * 2, TON.ice); bigFlame(c, X(x - 3), Y(FY - 21), t, i * 2 + 1, TON.ice); bigFlame(c, X(x + 3), Y(FY - 21), t, i * 2 + 3, TON.ice); const ph = (t * 0.8 + i * 0.5) % 1; R(c, X(x - 2 + Math.round(Math.sin(ph * 7) * 3)), Y(FY - 30 - ph * 14), 1, 1, ph < 0.5 ? '#d0f4ff' : '#4c98d8'); }
      // publiken: någon rör sig då och då, och alla hejar när hjälten lyckas
      CROWD.forEach(([x, y, col, sk, hair], i) => {
        const up = won ? (Math.floor(st.t * 7 + i * 0.6) % 2 === 0) : Math.floor(t * 1.2 + i * 0.37) % 23 === 0;
        if (!up) return;
        gubbe((a, b, w, h, v) => R(c, X(a), Y(b), w, h, css(v)), x, y, col, sk, hair, true, won);
      });
    }
  } else if (pl === 'workshop') {
    const G2 = lv === 1 ? TON.dust : lv === 4 ? TON.water : TON.acid, top = lv === 1 ? FY - 20 : FY - 22;
    flameAt(c, X(179), Y(FY - 3), t, 0); flameAt(c, X(184), Y(FY - 2), t, 1); flameAt(c, X(189), Y(FY - 3), t, 2);
    for (let i = 0; i < (lv === 1 ? 2 : 4); i++) { const ph = (t * 0.7 + i * 0.27) % 1, px = (lv === 1 ? 180 : 177) + i * 4 + Math.round(Math.sin(ph * 5 + i)), py = top - ph * (lv === 1 ? 6 : 13); if (ph < 0.8) { R(c, X(px), Y(py), 2, 2, G2[ph < 0.4 ? 1 : 2]); R(c, X(px), Y(py), 1, 1, G2[0]); } }
    // ångan (röken i köket går upp i kåpan)
    for (let i = 0; i < 3; i++) { const ph = (t * 0.25 + i * 0.33) % 1; c.globalAlpha = ph < 0.5 ? 0.4 : 0.2; R(c, X(180 + i * 4 + Math.round(Math.sin(ph * 6 + i) * 3)), Y(FY - 32 - ph * 26), 3, 2, lv === 1 ? '#c8c0b8' : lv === 3 ? '#e0b8f0' : lv === 4 ? '#c8fff0' : '#d8f0d0'); } c.globalAlpha = 1;
    if (lv === 1) return;
    const fr = Math.floor(t * 4) % 3; R(c, X(109 + fr), Y(FY - 28 - fr), 1, 1, '#ffffff'); R(c, X(111 - fr), Y(FY - 26), 1, 1, lv === 4 ? '#c8fff0' : '#f8ffc0'); if (fr === 2) R(c, X(128), Y(FY - 26), 1, 1, lv === 4 ? '#e0b8f0' : '#5aa4ec');
    flameAt(c, X(110), Y(FY - 20), t, 1, lv === 4 ? TON.ice : TON.fire);
    if (lv === 3) {   // ugnen glöder, lila ånga ur rören och den lilla kitteln
      flameAt(c, X(73), Y(FY - 3), t, 3); flameAt(c, X(77), Y(FY - 3), t, 5);
      if (Math.floor(t * 5) % 3) R(c, X(72), Y(FY - 9), 7, 1, '#ffe070');
      for (let i = 0; i < 5; i++) { const ph = (t * 0.3 + i * 0.2) % 1, src = i < 3 ? [129, 12] : [93, FY - 14], dir = i < 3 ? 1 : -1; c.globalAlpha = ph < 0.4 ? 0.65 : ph < 0.7 ? 0.4 : 0.2; R(c, X(src[0] + Math.round(Math.sin(ph * 6 + i) * 3) - 1), Y(src[1] + dir * ph * (i < 3 ? 14 : 22)), ph < 0.5 ? 3 : 4, 2, i % 2 ? '#e0b8f0' : '#a874d0'); } c.globalAlpha = 1;
      for (let i = 0; i < 2; i++) { const ph = (t * 0.9 + i * 0.5) % 1; if (ph < 0.7) R(c, X(91 + i * 4), Y(FY - 13 - ph * 5), 1, 1, '#f0b8ff'); }
      for (let i = 0; i < 4; i++) { const ph = (t * 0.25 + i * 0.25) % 1; R(c, X(78 + ph * 52), Y(3), 2, 1, '#f8e0ff'); }
    }
    if (lv === 4) {
      // bubblor stiger i glasrören, flaskorna svävar och lyser, gnistor ur guldkitteln
      for (let i = 0; i < 9; i++) { const ph = (t * 0.22 + i * 0.111) % 1; R(c, X(ph * SW), Y(3), 2, 1, '#ffffff'); }
      for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i * 0.33) % 1; R(c, X(68), Y(34 - ph * 28), 1, 2, '#ffffff'); }
      FLASKOR.forEach(([fx, fy, col], i) => {
        const b = Math.round(Math.sin(t * 1.3 + i * 2.2) * 2.4), x = X(fx), y = Y(fy + b), on = Math.floor(t * 3 + i) % 4;
        R(c, x - 3, y - 2, 7, 7, '#1c1218'); R(c, x - 2, y - 6, 5, 4, '#1c1218'); R(c, x - 2, y - 1, 5, 5, '#bfe4dc'); R(c, x - 1, y - 5, 3, 4, '#bfe4dc'); R(c, x - 2, y + 1, 5, 3, css(col)); R(c, x - 2, y + 1, 5, 1, css(ARK.mix(col, 0xffffff, 0.5))); R(c, x - 1, y - 6, 3, 1, '#cda448'); R(c, x - 2, y - 1, 1, 2, '#ffffff');
        if (on < 3) for (const [dx, dy] of [[-5, 1], [5, 1], [0, -9], [0, 7]]) R(c, x + dx, y + dy, 1, 1, on === 0 ? '#ffffff' : '#fff0a0');
      });
      for (let i = 0; i < 4; i++) { const ph = (t * 0.6 + i * 0.25) % 1; R(c, X(176 + i * 5 + Math.round(Math.sin(ph * 6 + i) * 2)), Y(FY - 24 - ph * 22), 1, 1, ph < 0.5 ? '#fff0a0' : '#f6d050'); }
    }
  } else if (pl === 'music') {
    // klockspelet gungar stilla, och ringer med när barden sjunger och när den lyckas
    const tr = st && st.ph === 'try' ? st.t : -1, sing = (tr >= 0.1 && tr < 1.7) || (won && st.t < 1.3), rt = sing ? (tr >= 0 ? tr : st.t) : 0;
    KLOCKOR[lv].forEach(([bx, by, s], i) => {
      const hit = sing ? Math.max(0, 1 - Math.abs(rt - 0.3 - i * 0.14) / 0.5) : 0, sw = sing ? Math.sin(rt * 17 + i * 1.3) * (1 + hit * 1.8) : Math.sin(t * 1.3 + i * 0.9) * (lv === 1 ? 1.2 : 0.8);
      klocka(c, X(bx), Y(by + (lv === 4 ? Math.round(Math.sin(t * 1.2 + i * 1.1) * 1.6) : 0)), s, lv, i, sw, sing && hit > 0.4, t);
    });
    // ekot svarar när sången har gått fram: ringar ut ur tunnan, nischen eller snäckan
    const [ex, ey] = EKO[lv], EC = lv === 4 ? ['#ffffff', '#fff0a0', '#f6d050'] : ['#fff8ec', '#f0e0c0', '#c8b898'];
    if (tr >= 1.5 && st.lvl > 0) for (let k = 0; k < (st.lvl >= 2 ? 3 : 2); k++) { const r = (tr - 1.5 - k * 0.2) * 44; if (r > 4 && r < 44) ekoring(c, X(ex), Y(ey), r, EC[r < 15 ? 0 : r < 30 ? 1 : 2], 1); }
    else if (lv === 4) for (let k = 0; k < 2; k++) ekoring(c, X(ex), Y(ey), 8 + ((t * 0.3 + k * 0.5) % 1) * 26, '#f6d050', 3);
    if (lv === 1) {   // ljuset på hyllan, damm i ljuset från fönstret och en fluga
      flameAt(c, X(197), Y(FY - 49), t, 1);
      for (let i = 0; i < 3; i++) { const ph = (t * 0.1 + i * 0.33) % 1; if (Math.floor(t * 3 + i) % 4 < 3) R(c, X(156 + i * 6 + ph * 14 + Math.sin(ph * 6 + i) * 3), Y(50 + ph * 46), 1, 1, i % 2 ? '#f4ecd0' : '#e0d0a8'); }
      const fa = t * 0.9, fx = 110 + Math.sin(fa) * 14 + Math.sin(fa * 2.7) * 5, fy = 44 + Math.sin(fa * 1.6) * 7; R(c, X(fx), Y(fy), 1, 1, '#2a1c1e'); if (Math.floor(t * 12) % 2) R(c, X(fx) - 1, Y(fy) - 1, 1, 1, '#d8d0c0');
      return;
    }
    flameAt(c, X(197), Y(FY - 39), t, 2);
    if (lv < 4) { flameAt(c, X(70), Y(47), t, 0); flameAt(c, X(139), Y(47), t, 1); }
    if (lv === 2) {   // damm i kvällsljuset, och metronomens takt som en glimt i harpan
      for (let i = 0; i < 4; i++) { const ph = (t * 0.11 + i * 0.25) % 1; if (Math.floor(t * 3 + i) % 4 < 3) R(c, X(150 + i * 6 + ph * 12 + Math.sin(ph * 6 + i) * 3), Y(56 + ph * 46), 1, 1, i % 2 ? '#ffe0b0' : '#f8c478'); }
      const S = harpStr(116)[Math.floor(t * 1.5) % 5]; if ((t * 1.5) % 1 < 0.3) R(c, X(S[0]), Y(S[1] + 6 + Math.floor(((t * 1.5) % 1) * 30)), 1, 2, '#fffbe0');
    }
    if (lv === 3) {   // orgeln andas: små toner stiger ur piporna, och snäckans kant glimmar
      for (let i = 0; i < 3; i++) { const q = t * 0.33 + i * 0.33, ph = q % 1, k = (Math.floor(q) * 4 + i * 3) % 9, top = 10 + Math.round(Math.abs(k - 4) * 3.6); if (ph < 0.8) not(c, X(150 + k * 6 + Math.round(Math.sin(ph * 6 + i) * 2)), Y(top - 4 - ph * 9), ph < 0.5 ? '#e0b8f0' : '#a874d0'); }
      const a = ((t * 0.25) % 1) * PI; R(c, X(35 + Math.cos(a) * 30), Y(FY - 3 - Math.sin(a) * 46), 2, 2, '#ffffff');
    }
    if (lv === 4) {
      // stjärnorna blinkar, harpan spelar av sig själv, guldnoter svävar och orgeln glimmar
      STJARNOR.forEach(([dx, dy], i) => { if (Math.floor(t * 2 + i * 0.7) % 5 === 0) { R(c, X(103 + dx - 1), Y(34 + dy), 3, 1, '#ffffff'); R(c, X(103 + dx), Y(34 + dy - 1), 1, 3, '#ffffff'); } });
      harpStr(116).forEach(([sx, ya, yb], i) => { const ph = (t * 1.6 + i * 0.37) % 1.4; if (ph < 1) { const y = ya + Math.floor(ph * (yb - ya)); R(c, X(sx), Y(y), 1, 3, '#ffffff'); if (ph < 0.2) R(c, X(sx - 1), Y(ya), 3, 1, '#fff0a0'); } });
      NOTER4.forEach(([nx, ny], i) => { const b = Math.round(Math.sin(t * 1.2 + i * 2.1) * 2.4), x = X(nx), y = Y(ny + b); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) not(c, x + dx, y + dy, '#2a1c1e', true); not(c, x, y, Math.floor(t * 3 + i) % 4 ? '#f6d050' : '#fff0a0', true); if (Math.floor(t * 4 + i) % 3 === 0) { R(c, x - 3, y - 4, 1, 1, '#fff0a0'); R(c, x + 7, y + 1, 1, 1, '#fff0a0'); } });
      for (let i = 0; i < 3; i++) { const q = t * 0.5 + i * 0.33, k = (Math.floor(q) * 4 + i * 3) % 9, top = 5 + Math.round(Math.abs(k - 4) * 3.6), ph = q % 1; if (ph < 0.5) { R(c, X(150 + k * 6), Y(top + 2 + Math.floor(ph * 60)), 1, 3, '#ffffff'); } }
    }
  } else {
    // skjutbanan: vinden
    for (let i = 0; i < 3; i++) { const ph = (t * 0.35 + i * 0.33) % 1; if (ph < 0.5) R(c, X(SW - ph * 2 * (SW + 20)), Y(72 + i * 14), 5, 1, lv === 4 ? '#f0e8a0' : '#c4d498'); }
    if (lv === 1) {   // repet gungar i vinden
      const sw = Math.sin(t * 1.7) * 1.5;
      for (let k = 0; k < ROPE_X.length - 1; k++) { const xa = ROPE_X[k] + 1, xb = ROPE_X[k + 1]; for (let x = xa; x <= xb; x++) { const q = (x - xa) / (xb - xa), sag = Math.sin(q * PI) * (3 + ((k + Math.floor(t * 1.7 / PI)) % 2 ? sw : -sw) * 0.6); R(c, X(x), Y(58 + Math.round(sag)), 1, 1, x % 3 ? '#b09468' : '#8a7050'); } }
      for (let i = 0; i < 2; i++) { const ph = (t * 0.2 + i * 0.5) % 1, bx = 60 + i * 70 + Math.sin(ph * 9) * 10, by = 80 - Math.sin(ph * 13 + i) * 6; R(c, X(bx), Y(by), 1, 1, i ? '#f4ecd0' : '#f6d050'); if (Math.floor(t * 8) % 2) R(c, X(bx + 1), Y(by - 1), 1, 1, i ? '#f4ecd0' : '#f6d050'); }
      return;
    }
    flagga(c, X(73), Y(27), 12, 6, RAR[lv], t);
    // vindflöjeln vrider sig: en pil på en stolpe
    const wf = [0, 1, 2, 1, 0, 0, 3, 0][Math.floor(t * 1.3) % 8], vx = X(128), vy = Y(36), VC = lv === 4 ? '#f6d050' : '#8c96a6', VD = lv === 4 ? '#a87020' : '#4a5262';
    R(c, vx, vy, 1, 30, '#4e3828'); R(c, vx - 1, vy + 1, 3, 1, VD);
    if (wf === 0) { R(c, vx - 6, vy - 2, 13, 1, VC); R(c, vx - 7, vy - 3, 2, 3, VC); R(c, vx + 5, vy - 4, 2, 5, VD); }
    else if (wf === 1) { R(c, vx - 4, vy - 2, 9, 1, VC); R(c, vx - 5, vy - 3, 2, 3, VC); R(c, vx + 3, vy - 4, 2, 5, VD); }
    else if (wf === 2) { R(c, vx - 1, vy - 2, 3, 1, VC); R(c, vx, vy - 4, 1, 5, VD); }
    else { R(c, vx - 6, vy - 2, 13, 1, VC); R(c, vx + 5, vy - 3, 2, 3, VC); R(c, vx - 7, vy - 4, 2, 5, VD); }
    R(c, vx, vy - 5, 1, 2, VC);
    if (lv === 3) {   // en tavla åker fram och tillbaka på rälsen
      const k = (t * 0.22) % 2, q = k < 1 ? k : 2 - k, cx = X(100 + Math.round(q * 62)), cy = Y(60);
      R(c, cx - 4, cy + 7, 9, 2, '#4e3828'); R(c, cx - 3, cy + 9, 2, 2, '#2a2630'); R(c, cx + 2, cy + 9, 2, 2, '#2a2630'); R(c, cx, cy + 2, 1, 5, '#8e6038');
      R(c, cx - 4, cy - 5, 9, 9, '#2a1c1e'); R(c, cx - 3, cy - 4, 7, 7, '#f0e4cc'); R(c, cx - 2, cy - 3, 5, 5, '#c23e3a'); R(c, cx - 1, cy - 2, 3, 3, '#f0e4cc'); R(c, cx, cy - 1, 1, 1, '#f6d050');
    }
    if (lv === 4) {
      // svävande tavlor som rör sig långt bak, och lysande ringar att skjuta igenom
      [[112, 38], [138, 30], [168, 46]].forEach(([tx, ty], i) => {
        const cx = X(tx + Math.round(Math.sin(t * 0.5 + i * 2) * 6)), cy = Y(ty + Math.round(Math.sin(t * 1.2 + i * 1.3) * 2));
        R(c, cx - 4, cy - 3, 9, 7, '#a87020'); R(c, cx - 3, cy - 4, 7, 9, '#a87020'); R(c, cx - 3, cy - 3, 7, 7, '#f0e4cc'); R(c, cx - 2, cy - 2, 5, 5, '#c23e3a'); R(c, cx - 1, cy - 1, 3, 3, '#f0e4cc'); R(c, cx, cy, 1, 1, '#f6d050'); R(c, cx - 4, cy - 4, 1, 1, '#fff0a0');
        if (Math.floor(t * 4 + i) % 3 === 0) R(c, cx, cy + 6, 1, 1, '#fff0a0');
      });
      const fly = !!st && st.ph === 'try' && st.fx.some((e) => e.t >= 0 && e.t < (e.d || 0.3) && (e.k === 'arrow' || e.k === 'bult' || e.k === 'knife' || e.k === 'trail'));
      [[118, FY - 24, 7], [100, FY - 31, 6]].forEach(([rx0, ry0, r], i) => {
        const p = fly ? 0 : 1 + (Math.floor(t * 2.5 + i) % 3), cx = X(rx0), cy = Y(ry0 + Math.round(Math.sin(t * 1.1 + i * 2) * 1.5));
        for (let a = 0; a < 28; a++) { const an = a / 28 * TAU, px = cx + Math.round(Math.cos(an) * 3), py = cy + Math.round(Math.sin(an) * r); R(c, px, py, 1, 1, fly ? '#ffffff' : (a + Math.floor(t * 6)) % 7 < 2 ? '#fffbe0' : Math.cos(an) < 0 ? '#fff0a0' : '#d8a030'); }
        if (fly) { for (const [dx, dy] of [[-6, 0], [6, 0], [0, -r - 3], [0, r + 3], [-5, -r], [5, r], [5, -r], [-5, r]]) R(c, cx + dx, cy + dy, 1, 1, '#fff0a0'); }
        else if (p === 1) { R(c, cx - 5, cy, 1, 1, '#f6d050'); R(c, cx + 5, cy, 1, 1, '#f6d050'); }
      });
    }
  }
  // nivå 3 och 4: rummet lyser upp en kort stund när hjälten lyckas
  if (won && lv >= 3 && st.t < 0.45) { c.fillStyle = `rgba(${lv === 4 ? '255,236,160' : '236,216,255'},${st.t < 0.15 ? 0.3 : st.t < 0.3 ? 0.18 : 0.08})`; c.fillRect(x0, y0, SW, SH); }
}
// platsens färg (gnistorna när hjälten lyckas från nivå 2)
const PLACE_TON = { library: 'dark', yard: 'blood', range: 'heal', workshop: 'acid', music: 'rose' };
// det som ligger framför hjälten när den lyckas: gnistor i platsens färg (nivå 2–3) och guldregn (nivå 4)
export function hallFront(c, x0, y0, pl, lv, st) {
  if (!lit(st) || lv < 2) return;
  const t = st.t, T = lv === 4 ? TON.gold : TON[PLACE_TON[pl]] || TON.gold, hx = x0 + Math.round(st.x), hy = y0 + FY - 22;
  if (t < 0.9) for (let i = 0; i < (lv >= 3 ? 16 : 10); i++) {
    const a = hs(i, 3) * TAU, v = 22 + hs(i, 4) * 30, life = 0.5 + hs(i, 5) * 0.4; if (t > life) continue;
    const px = hx + Math.cos(a) * v * t, py = hy + Math.sin(a) * v * t * 0.8 - 26 * t + 50 * t * t;
    R(c, px - 1, py - 1, 3, 3, T[5]); R(c, px, py, 1, 1, T[t / life < 0.4 ? 0 : 1]); if (i % 3 === 0) { R(c, px - 1, py, 3, 1, T[1]); R(c, px, py - 1, 1, 3, T[1]); R(c, px, py, 1, 1, T[0]); }
  }
  if (lv === 4) for (let i = 0; i < 44; i++) {   // guldregn över hela rummet
    const dl = hs(i, 11) * 0.9, k = t - dl; if (k < 0) continue;
    const x = x0 + 3 + Math.floor(hs(i, 12) * (SW - 6)), end = FY - 6 + Math.floor(hs(i, 13) * 22), y = -4 + k * (70 + hs(i, 14) * 50);
    if (y < end) { R(c, x, y0 + y, 1, 3, i % 3 ? '#f6d050' : '#fff0a0'); R(c, x, y0 + y + 3, 1, 1, '#ffffff'); if (i % 4 === 0) R(c, x - 1, y0 + y + 1, 3, 1, '#fff0a0'); }
    else if (y < end + 18) { R(c, x - 1, y0 + end, 3, 1, '#f6d050'); R(c, x, y0 + end - 1, 1, 1, '#fff0a0'); }
  }
}
