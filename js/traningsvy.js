// Träningsplatserna som man ser dem (Carl 18 dec: «gör ett bibliotek med animation … så kan man trycka då ser man hur
// de studerar … testar det han gjort, i början funkar det inte, då får han frågetecken ovanför huvudet … tillbaka till
// boken och får en idé … till slut så klarar han det, då testar han ny trollformel»).
// Här ritas de tre platserna (biblioteket, vapengården, skjutbanan), halmdockan, den snurrande dockan och tavlorna,
// och scenen där hjälten går i en slinga: läser → går till dockan → provar → «?» eller jubel → tillbaka → en idé → springer
// → provar igen. Hur bra försöket går följer träningens framsteg (0 misslyckas, 1 svagt, 2 rätt, 3 en större variant).
// Rutorna: trainhall (platserna), train (välj färdighet), trainscene (scenen). Reglerna ligger i traning.js.
// Allt ritas i kod i spelets egen bildpunkt, med stridens hjältar (stridshjalte.js) och effekter (stridfx.js).
import { V, PAL, rect, panel, meter, shadow, text, textW } from './gfx.js';
import { wrap, LINE } from './font.js';
import { hit, button, iconButton, modal, scroll, endScroll } from './ui.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import * as A from './art.js';
import { Form, ramp, brus, strimma } from './form.js';
import { drawHeroAt } from './stridshjalte.js';
import { drawFx, auraBack, auraFront, TON } from './stridfx.js';
import { CLASSES, SKILLS } from './data.js';
import { S, persist, heroById, heroState } from './state.js';
import { upCost, upgrade } from './state.js';
import { UPGRADES } from './data.js';
import { M } from './modals.js';
import { fmtTime, fit, heroFrame, clsName } from './screens.js';
import { fmtN } from './screens.js';
import { play as play0 } from './sound.js';
import { PLACES, PLACE_ORDER, placeOf, MAX_RANK, skillRank, roman, trainMs, canTrain, startTraining, cancelTraining, trainLeft, trainFrac, justDone, rankEffect, nextGainRank } from './traning.js';
import { placeUp, placeLevel, trainBlock } from './traning.js';
// gillesalens valv visar samma scener utan ljud (G.trainPeek längst ner): quiet stänger av scenens ljud så länge
let quiet = 0;
const play = (...a) => (quiet ? undefined : play0(...a));

const ARK = window.ARK, TAU = Math.PI * 2, PI = Math.PI;
export const SW = 204, SH = 124, FY = 100;       // scenens mått och golvlinjen (hjältens fötter)
const DESK = 154, DUM = 36;                      // där hjälten läser, och där dockan står
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hs = (i, s = 0) => ARK.hash(i | 0, s | 0, 77);
const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
const lighten = (P, x, y, col, k) => { const v = P.get(x, y); if (v >= 0) P.px(x, y, ARK.mix(v, col, k)); };
const WOOD = ramp(0x8e6038, 5), DARKW = ramp(0x4e3828, 5), GOLD = ramp(0xcda448, 5, { mid: 1, cool: 20, shift: 18 }), STRAW = ramp(0xd8b458, 5, { mid: 1, cool: 24, shift: 12 });
const SACK = ramp(0xb09468, 5, { cool: 300 }), ROPE = ramp(0x6a4a34, 4), STEEL = ramp(0x8c96a6, 6), CREAM = ramp(0xd8ceb6, 5, { mid: 1, cool: 280 }), WINE = ramp(0x8c3038, 5), TEAL = ramp(0x3d6a74, 5), LEATHER = ramp(0x7c5438, 5);

// ======================================================================= BAKGRUNDERNA
function himmel(P, H, T) { const n = T.length; for (let y = 0; y < H; y++) for (let x = 0; x < SW; x++) { const v = Math.pow(y / H, 0.85) * (n - 1), i = Math.floor(v), fr = v - i; P.px(x, y, fr > 0.72 || (fr > 0.42 && (x + y) % 2 === 0) ? T[Math.min(n - 1, i + 1)] : T[i]); } }
function moln(P, list) {
  const C = [0xf6f0e0, 0xe8e6de, 0xd2d8dc, 0xb6c4d0, 0x9cb0c4], F = Form(SW, 60);
  for (const [x, y, n, k] of list) { F.clip = (xx, yy) => yy <= y; for (let i = 0; i < n; i++) { const m = Math.abs(i - (n - 1) / 2), r = (9 - m * 2.4) * k; F.ell(x + (i - (n - 1) / 2) * 8 * k, y - r * 0.45, r, r * 0.8, C, { dl: 0.2, f: brus(0.12, 3, 3, 2) }); } F.clip = null; }
  F.bake({ into: P, outline: false });
}
const BOOKC = [0x8c3038, 0x3d6a74, 0x8a6a2a, 0x4c3668, 0x556e3c, 0xb8ac90, 0x2f5a84, 0x7c5438, 0x6a3a5a, 0x9a5a34];
function shelf(P, x0, y0, w, h, seed) {
  const WD = [0xb07a46, 0x8e6038, 0x6c4428, 0x4e3020, 0x34201a], r = ARK.rng(seed);
  P.rect(x0, y0, w, h, 0x241828);
  for (let sy = y0 + 2; sy < y0 + h - 8; sy += 15) {
    const base = sy + 13;
    let x = x0 + 3;
    while (x < x0 + w - 4) {
      const q = r();
      if (q < 0.08) { x += 2 + Math.floor(r() * 3); continue; }
      if (q < 0.13 && x < x0 + w - 11) {   // en flaska eller en dödskalle bland böckerna
        if (r() < 0.5) { P.rect(x + 1, base - 6, 4, 6, 0x4f9d9a); P.rect(x + 1, base - 6, 1, 5, 0x9ad4cc); P.rect(x + 2, base - 9, 2, 3, 0x9ad4cc); P.px(x + 2, base - 10, 0x8e6038); P.rect(x + 2, base - 3, 3, 3, 0x86c04a); }
        else { P.rect(x, base - 6, 6, 4, 0xe4dcc4); P.rect(x + 1, base - 7, 4, 1, 0xf4ecd8); P.rect(x + 1, base - 2, 4, 2, 0xc8bca0); P.px(x + 1, base - 4, 0x241828); P.px(x + 4, base - 4, 0x241828); P.px(x + 2, base - 1, 0x241828); }
        x += 7; continue;
      }
      const bw = 2 + Math.floor(r() * 3), bh = 8 + Math.floor(r() * 5), col = BOOKC[Math.floor(r() * BOOKC.length)];
      if (x + bw > x0 + w - 3) break;
      if (q > 0.93 && x + bh < x0 + w - 4) {   // en bok som ligger
        P.rect(x, base - bw, bh, bw, col); P.rect(x, base - bw, bh, 1, ARK.mix(col, 0xfff0d0, 0.3)); P.rect(x + 2, base - bw, 1, bw, 0xcda448); x += bh + 1; continue;
      }
      P.rect(x, base - bh, bw, bh, col); P.rect(x, base - bh, 1, bh, ARK.mix(col, 0xfff0d0, 0.28)); if (bw > 2) P.rect(x + bw - 1, base - bh, 1, bh, ARK.mul(col, 0.62));
      P.px(x, base - bh, ARK.mix(col, 0xffffff, 0.45));
      if (r() < 0.65) { P.rect(x, base - bh + 2 + Math.floor(r() * 2), bw, 1, 0xcda448); if (r() < 0.4) P.rect(x, base - 3, bw, 1, 0xcda448); }
      x += bw;
    }
    P.rect(x0 + 1, base, w - 2, 2, WD[1]); P.rect(x0 + 1, base, w - 2, 1, WD[0]); P.rect(x0 + 2, base + 2, w - 4, 1, 0x160e1a);
  }
  P.rect(x0, y0, 2, h, WD[2]); P.rect(x0, y0, 1, h, WD[1]); P.rect(x0 + w - 2, y0, 2, h, WD[3]); P.rect(x0 + w - 2, y0, 1, h, WD[2]);
  P.rect(x0 - 1, y0 - 3, w + 2, 3, WD[1]); P.rect(x0 - 1, y0 - 3, w + 2, 1, WD[0]); P.rect(x0 - 1, y0, w + 2, 1, WD[4]);
  for (let y = y0 - 3; y < y0 + h; y++) for (let x = x0 - 1; x <= x0 + w; x++) lighten(P, x, y, 0x1c2044, 0.42);   // hyllorna står i dunkel så att hjälten syns
}
function bgLibrary() {
  return A.spr('trn:lib', SW, SH, (P) => {
    const WL = [0x4a588e, 0x3e4c7e, 0x34406e, 0x2a345c, 0x202848];
    for (let y = 0; y < FY - 3; y++) for (let x = 0; x < SW; x++) {
      const row = Math.floor(y / 8), xx = x + (row % 2) * 8, n = ARK.hash(Math.floor(xx / 16), row, 3);
      let i = y % 8 === 7 || xx % 16 === 15 ? 3 : y % 8 === 0 ? 1 : n < 0.25 ? 3 : n > 0.8 ? 1 : 2;
      if (y < 34 && ARK.bayer(x, y) > y / 34) i = Math.min(4, i + 1);
      P.px(x, y, WL[i]);
    }
    // det välvda fönstret med månen
    const wx = 100, wt = 12, wb = 60, SKY = [0x141c44, 0x1c2a5a, 0x283c74, 0x385690, 0x5074ac];
    const inWin = (x, y, g = 0) => { const dx = Math.abs(x - wx + 0.5); if (y > wb + g || y < wt - g) return false; if (y >= wt + 12) return dx <= 12 + g; const dy = wt + 12 - y; return dx * dx + dy * dy <= (12 + g) * (12 + g) + 3; };
    for (let y = wt - 4; y <= wb + 3; y++) for (let x = wx - 17; x < wx + 17; x++) {
      if (inWin(x, y)) { const v = (y - wt) / (wb - wt) * 4, i = Math.floor(v), fr = v - i; P.px(x, y, SKY[Math.min(4, fr > 0.55 && (x + y) % 2 ? i + 1 : i)]); }
      else if (inWin(x, y, 2)) P.px(x, y, x < wx - 4 ? 0x8a94bc : x < wx + 8 ? 0x6c76a2 : 0x525a86);
    }
    P.ellips(wx + 4, wt + 13, 4, 4, 0xf4ecd0); P.ellips(wx + 6, wt + 12, 3, 3, SKY[1]); P.px(wx + 1, wt + 12, 0xfffff0);
    for (const [dx, dy] of [[-7, 9], [-4, 22], [7, 27], [-8, 34], [3, 38], [8, 6]]) P.px(wx + dx, wt + dy, 0xd8e4f4);
    for (let y = wt; y <= wb; y++) if (inWin(wx, y)) { P.px(wx - 1, y, 0x2a2444); P.px(wx, y, 0x1c1830); }
    for (const yy of [wt + 12, wt + 28, wt + 40]) for (let x = wx - 12; x < wx + 12; x++) if (inWin(x, yy)) P.px(x, yy, 0x2a2444);
    P.rect(wx - 16, wb + 2, 32, 3, 0x6c76a2); P.rect(wx - 16, wb + 2, 32, 1, 0x9aa4c8); P.rect(wx - 15, wb + 5, 30, 1, 0x202848);
    shelf(P, 3, 17, 62, FY - 3 - 17, 11); shelf(P, 132, 9, 69, FY - 3 - 9, 23);
    // golvet: breda plankor, månljus från fönstret och en matta
    const FL = [0xb88450, 0x9c6a3c, 0x825230, 0x683e28, 0x4c2c20], rows = [0, 3, 8, 15];
    for (let y = FY - 3; y < SH; y++) for (let x = 0; x < SW; x++) {
      const d = y - (FY - 3), row = d < 3 ? 0 : d < 8 ? 1 : d < 15 ? 2 : 3, xx = x + row * 23, pl = Math.floor(xx / 38), n = ARK.hash(pl, row, 7);
      let col = d === 0 ? 0x1c1424 : rows.includes(d) ? FL[0] : rows.includes(d + 1) || xx % 38 === 37 ? FL[3] : n > 0.55 ? FL[1] : FL[2];
      if (d > 0 && !rows.includes(d) && ARK.hash(Math.floor(x / 6), y, 9) < 0.1) col = FL[3];
      P.px(x, y, col);
    }
    for (let y = FY - 2; y < SH; y++) for (let x = 0; x < SW; x++) { const k = (y - FY) * 0.9, a = wx - 10 + k, b = wx + 14 + k * 1.5; if (x > a && x < b && ARK.bayer(x, y) < 0.42) lighten(P, x, y, 0xa8c0f0, 0.32); }
    const rx0 = 56, rx1 = 140, ry0 = FY + 4, ry1 = FY + 17;
    for (let y = ry0; y <= ry1; y++) for (let x = rx0; x <= rx1; x++) {
      const e = y === ry0 || y === ry1 || x === rx0 || x === rx1, e2 = y === ry0 + 2 || y === ry1 - 2 || x === rx0 + 3 || x === rx1 - 3;
      const dm = (Math.abs(((x - rx0) % 14) - 7) + Math.abs(y - (ry0 + ry1) / 2) * 1.6) < 5;
      P.px(x, y, e ? 0x4a1820 : e2 ? 0xcda448 : dm ? 0x5c2028 : y < ry0 + 3 ? 0x9a3c44 : 0x7a2c34);
    }
    for (let y = ry0 + 1; y < ry1; y += 2) { P.px(rx0 - 1, y, 0xd8ceb6); P.px(rx1 + 1, y, 0xd8ceb6); }
    // ljus på väggen: två hållare. Skenet rastreras in i stenen.
    for (const sx of [76, 124]) {
      for (let y = 22; y < 58; y++) for (let x = sx - 14; x < sx + 15; x++) { const d = Math.hypot(x - sx, (y - 37) * 1.1); if (d < 14 && ARK.bayer(x, y) < (1 - d / 14) * 0.75 && !inWin(x, y, 2)) lighten(P, x, y, 0xffb868, 0.3); }
      P.rect(sx - 2, 44, 5, 2, 0xa87020); P.rect(sx - 2, 44, 5, 1, 0xf6d050); P.rect(sx, 46, 1, 3, 0x7c5020); P.rect(sx - 1, 39, 2, 5, 0xf0e4cc); P.px(sx, 39, 0xd8c8ac);
    }
    // läspulpeten, ljusstaken, bokhögen och stegen
    const F = Form(SW, SH);
    F.part(); F.cap(66, FY - 1, 60, 20, 0.9, 0.9, WOOD); F.cap(74, FY - 1, 68, 20, 0.9, 0.9, WOOD, { dl: -0.2 });
    for (let k = 0; k < 8; k++) { const t = k / 8 + 0.06; F.cap(66 - 6 * t, FY - 1 - (FY - 21) * t, 74 - 6 * t, FY - 1 - (FY - 21) * t, 0.7, 0.7, DARKW); }
    F.part(); F.ell(181, FY - 1, 6, 2, DARKW); F.cap(181, FY - 2, 181, FY - 19, 1.8, 1.5, WOOD, { f: strimma(0.3, 3, 4, true) });
    F.part(); F.poly([[171, FY - 20], [191, FY - 28], [191, FY - 25], [171, FY - 17]], WOOD, { l: 0.5, bev: 0.3 }); F.rect(170, FY - 19, 2, 3, DARKW, { l: 0.2 });
    F.part(); F.ell(197, FY - 1, 3.5, 1.5, DARKW); F.cap(197, FY - 2, 197, FY - 31, 0.8, 0.8, DARKW); F.rect(194, FY - 33, 7, 2, GOLD, { l: 0.5 }); F.rect(196, FY - 39, 3, 6, CREAM, { l: 0.6, bev: 0.2 });
    F.part(); F.rect(112, FY - 3, 13, 3, WINE, { l: 0.3 }); F.rect(113, FY - 6, 11, 3, TEAL, { l: 0.4 }); F.rect(111, FY - 9, 12, 3, ramp(0x8a6a2a, 5), { l: 0.4 }); F.pxs(0xcda448, 114, FY - 2, 121, FY - 5, 113, FY - 8);
    F.bake({ into: P });
  }, false);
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
function bgYard() {
  return A.spr('trn:yard', SW, SH, (P) => {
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
    F.part(); F.rect(100, top + 4, 18, 2, DARKW, { l: 0.3 }); F.part(); F.poly([[102, top + 6], [116, top + 6], [116, top + 30], [109, top + 25], [102, top + 30]], TEAL, { l: 0.3, bev: 0.25, f: (x) => [0.15, 0, -0.2, 0.05][(x + 40) % 4] });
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
    F.bake({ into: P });
  }, false);
}
const GRAS = [0xa4b660, 0x86a04e, 0x6c8a40, 0x567436, 0x435e30];
function bgRange() {
  return A.spr('trn:range', SW, SH, (P) => {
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
    F.bake({ into: P });
  }, false);
}
const BG = { library: bgLibrary, yard: bgYard, range: bgRange };
export const placeBg = (pl) => (BG[pl] || bgYard)();

// ======================================================================= DOCKORNA OCH TAVLORNA
const K = 0x1c1218;
function strawDummy(lappad) {
  return A.spr('trn:docka:' + (lappad ? 1 : 0), 40, 54, (P) => {
    const F = Form(40, 54), ox = 20, gy = 51;
    F.part(); F.ell(ox, gy, 7, 2, DARKW); F.cap(ox, gy, ox, gy - 30, 1.6, 1.6, WOOD, { f: strimma(0.3, 2, 4, true) });
    F.part(); F.cap(ox - 12, gy - 30, ox + 12, gy - 30, 1.5, 1.5, WOOD);
    for (const s of [-1, 1]) { F.part(); F.ell(ox + s * 12, gy - 30, 2.6, 3.2, STRAW, { f: strimma(0.7, 5, 2, true) }); F.cap(ox + s * 12, gy - 28, ox + s * 13, gy - 23, 1.6, 0.5, STRAW); F.rect(ox + s * 10 - (s > 0 ? 0 : 1), gy - 32, 2, 4, ROPE, { l: 0 }); }
    F.part({ shadow: false }); for (let i = 0; i < 5; i++) F.cap(ox - 5 + i * 2.5, gy - 17, ox - 6.5 + i * 3.2, gy - 11 - (i % 2), 1, 0.4, STRAW);
    F.part(); F.ell(ox, gy - 24, 6.6, 8.6, SACK, { f: strimma(0.35, 7, 3, true) }); F.rect(ox - 6, gy - 19, 13, 2, ROPE, { l: 0.2 }); F.px(ox - 2, gy - 19, 0xcda448);
    F.addLine(ox, gy - 31, ox, gy - 21, -0.3); for (let y = gy - 30; y < gy - 20; y += 3) { F.add(ox - 1, y, 0.35); F.add(ox + 1, y + 1, 0.35); }
    F.part(); F.ell(ox, gy - 40, 5.3, 5.5, SACK, { f: brus(0.2, 4) }); F.rect(ox - 4, gy - 35, 8, 1, ROPE, { l: 0 });
    F.pxs(K, ox - 3, gy - 42, ox - 2, gy - 41, ox - 3, gy - 40, ox - 1, gy - 42, ox - 1, gy - 40, ox + 2, gy - 42, ox + 3, gy - 41, ox + 2, gy - 40, ox + 4, gy - 42, ox + 4, gy - 40);
    F.pxs(K, ox - 2, gy - 37, ox - 1, gy - 38, ox, gy - 37, ox + 1, gy - 38, ox + 2, gy - 37, ox + 3, gy - 38);
    F.part({ shadow: false }); for (let i = 0; i < 6; i++) F.cap(ox - 4 + i * 1.7, gy - 45, ox - 6 + i * 2.5, gy - 49 + (i % 2) * 2, 0.9, 0.3, STRAW);
    if (lappad) {   // den skadade dockan: lappar, stygn och ett bandage
      F.part({ shadow: false, line: false }); F.rect(ox - 5, gy - 30, 4, 4, WINE, { l: 0.3, bev: 0.2 }); F.rect(ox + 1, gy - 24, 5, 4, TEAL, { l: 0.3, bev: 0.2 }); F.rect(ox - 5, gy - 44, 11, 2, CREAM, { l: 0.6, bev: 0 }); F.rect(ox + 2, gy - 46, 2, 5, CREAM, { l: 0.5, bev: 0 });
      F.pxs(K, ox - 6, gy - 29, ox - 1, gy - 28, ox, gy - 23, ox + 6, gy - 22);
    }
    F.bake({ into: P });
  }, false);
}
function quintainBody() {
  return A.spr('trn:quint', 40, 54, (P) => {
    const F = Form(40, 54), ox = 20, gy = 51;
    F.part(); F.ell(ox, gy, 8, 2, DARKW); F.cap(ox - 7, gy, ox, gy - 6, 1, 1, WOOD); F.cap(ox + 7, gy, ox, gy - 6, 1, 1, WOOD, { dl: -0.2 }); F.cap(ox, gy, ox, gy - 34, 1.8, 1.6, WOOD, { f: strimma(0.3, 2, 4, true) });
    F.part({ shadow: false }); for (let i = 0; i < 5; i++) F.cap(ox - 5 + i * 2.5, gy - 16, ox - 6.5 + i * 3.2, gy - 10 - (i % 2), 1, 0.4, STRAW);
    F.part(); F.ell(ox, gy - 23, 6.4, 8, SACK, { f: strimma(0.35, 7, 3, true) }); F.rect(ox - 6, gy - 18, 13, 2, ROPE, { l: 0.2 });
    F.pxs(0xb84a40, ox - 1, gy - 26, ox, gy - 27, ox + 1, gy - 26, ox, gy - 25, ox - 2, gy - 26, ox + 2, gy - 26, ox, gy - 28, ox, gy - 24);   // målat mål på bröstet
    F.part(); F.ell(ox, gy - 39, 5.4, 5.2, STEEL); F.rect(ox - 6, gy - 36, 12, 2, STEEL, { l: 0.5 }); F.rect(ox - 4, gy - 40, 8, 1, ramp(0x2a2630, 4), { l: -0.6, bev: 0 }); F.px(ox, gy - 44, 0xcda448);
    F.part({ shadow: false }); F.kedja([[ox, gy - 44, 1.2], [ox + 3, gy - 48, 1.6], [ox + 7, gy - 46, 0.8]], WINE);
    F.bake({ into: P });
  }, false);
}
const qShield = () => A.spr('trn:qskold', 13, 13, (P) => { const F = Form(13, 13); F.part(); F.ell(6, 6, 5.2, 5.2, WOOD, { flat: 0.5 }); F.ell(6, 6, 3.4, 3.4, CREAM, { flat: 0.6 }); F.ell(6, 6, 1.6, 1.6, WINE, { flat: 0.5 }); F.px(5, 5, 0xf0a090); F.bake({ into: P }); }, false);
const qBag = () => A.spr('trn:qsack', 11, 16, (P) => { const F = Form(11, 16); F.part(); F.cap(5, 0, 5, 6, 0.5, 0.5, ROPE); F.part(); F.ell(5, 10, 3.6, 4.6, SACK, { f: brus(0.25, 3) }); F.rect(3, 5, 5, 1, ROPE, { l: 0 }); F.bake({ into: P }); }, false);
function targetSpr(rx, ry, leg) {
  const w = rx * 2 + 12, h = ry * 2 + leg + 4;
  const c = A.spr(`trn:tavla:${rx}:${ry}:${leg}`, w, h, (P) => {
    const cx = rx + 5, cy = ry + 1, gy = h - 2, F = Form(w, h);
    F.part(); F.cap(cx - 1, cy + 2, cx - rx - 2, gy, 0.8, 0.8, WOOD); F.cap(cx + 2, cy + 2, cx + rx + 3, gy, 0.8, 0.8, WOOD, { dl: -0.2 }); F.cap(cx + 3, cy, cx + 5, gy - 2, 0.8, 0.8, DARKW);
    F.part(); F.ell(cx + 2, cy, rx, ry, STRAW, { flat: 0.6, f: strimma(0.5, 3, 2, true) });
    F.bake({ into: P });
    const RING = [0xf6d050, 0xc23e3a, 0xf0e4cc, 0x3d6a74, 0xf0e4cc];
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const q = Math.sqrt((x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5)); if (q > 1) continue; const i = Math.min(4, Math.floor(q * 5)); let col = RING[i]; if (x > rx * 0.3) col = ARK.mul(col, 0.84); else if (x < -rx * 0.4 && y < 0) col = ARK.mix(col, 0xffffff, 0.2); P.px(cx + x, cy + y, col); }
  });
  c._cx = rx + 5; c._gy = h - 2; c._cy = ry + 1;
  return c;
}
// de tre tavlorna: [x, markens y, rx, ry, benens längd]
const TGT = [[26, FY + 2, 7, 11, 11], [60, FY - 5, 5, 8, 9], [86, FY - 11, 4, 6, 7]];
const tgtC = (i) => { const [x, gy, , ry, leg] = TGT[i]; return [x, gy - leg - ry - 1]; };
const icoSpr = () => A.spr('trn:ikon', 16, 16, (P) => {
  P.rect(7, 9, 2, 6, 0x7c4a2a); P.rect(5, 14, 6, 1, 0x56321e); P.rect(3, 7, 10, 1, 0x7c4a2a);
  P.rect(5, 6, 6, 5, 0xc8a468); P.rect(5, 6, 1, 5, 0xe0c890); P.rect(5, 9, 6, 1, 0x7c4a2a);
  P.rect(6, 1, 4, 4, 0xe0c890); P.rect(6, 1, 1, 3, 0xf2e0b8); P.px(7, 3, 0x3a2622); P.px(9, 3, 0x3a2622);
  P.px(2, 7, 0xf6d050); P.px(2, 8, 0xd8a030); P.px(13, 7, 0xf6d050); P.px(13, 8, 0xd8a030); P.px(6, 0, 0xf6d050); P.px(8, 0, 0xd8a030); P.px(9, 0, 0xf6d050); P.px(6, 11, 0xf6d050); P.px(9, 11, 0xd8a030);
});

// ======================================================================= FÄRDIGHETERNAS UPPVISNING
// type: cast (trollar på avstånd), song (barden spelar), melee (hugger), guard (tar emot säcken), shout (ryter), shot (skjuter)
const SKX = {
  ember: { type: 'cast', ton: 'fire' }, frost: { type: 'cast', ton: 'ice' }, chain: { type: 'cast', ton: 'bolt' },
  mend: { type: 'cast', ton: 'heal' }, ward: { type: 'cast', ton: 'water' }, glow: { type: 'cast', ton: 'heal' }, rekindle: { type: 'cast', ton: 'holy' },
  quick: { type: 'song', ton: 'gold', b: 'haste' }, hymn: { type: 'song', ton: 'blood', b: 'brave' }, lull: { type: 'song', ton: 'ice', b: 'sleep' }, verse: { type: 'song', ton: 'heal', b: 'regen' },
  wall: { type: 'guard', ton: 'water' }, bash: { type: 'melee', ton: 'steel' }, taunt: { type: 'shout', ton: 'fire', b: 'taunt' },
  roar: { type: 'shout', ton: 'blood', b: 'brave' }, cleave: { type: 'melee', ton: 'steel' }, reckless: { type: 'melee', ton: 'blood' },
  pilfer: { type: 'melee', ton: 'gold' }, twin: { type: 'melee', ton: 'steel' }, venom: { type: 'melee', ton: 'venom' },
  aim: { type: 'shot', ton: 'gold' }, volley: { type: 'shot', ton: 'steel' }, mark: { type: 'shot', ton: 'dark' },
};
const SPOT = { cast: 98, song: 98, melee: 72, guard: 64, shout: 74, shot: 142 };
const SEQ = 'study go try react back think idea rush try react back'.split(' ');
const DUR = { study: 3.4, go: 1.4, try: 2.7, react: 2.2, back: 1.4, think: 1.7, idea: 1.3, rush: 0.75 };
// hur bra försöket går: före idén och efter idén
const levelOf = (f, second) => (second ? (f < 0.12 ? 0 : f < 0.45 ? 1 : f < 0.8 ? 2 : 3) : (f < 0.4 ? 0 : f < 0.72 ? 1 : 2));

function newScene() {
  return { seq: 0, ph: '', t: 0, dur: 1, n: 0, x: DESK, x0: DESK, x1: DESK, flip: true, fx: [], q: [], poses: [], dxs: [], lvl: 0, v: 0, soot: 0, stun: 0, tug: 0, aim: 0, mark: null, last: G.t, age: 0,
    d: { shake: 0, ang: 0, av: 0, scr: null, down: false, aura: '', auraT: 0, healed: 0, tAura: -1 }, ha: '', haT: 0, arrows: [] };
}
const FXP = (st, dl, o) => st.fx.push({ ...o, t: -dl });
const AT = (st, t, fn) => st.q.push({ t, fn });
const PS = (st, t, p) => st.poses.push([t, p]);
const DX = (st, t, dx) => st.dxs.push([t, dx]);
const straw = (st, dl, n = 1) => { for (let i = 0; i < n; i++) FXP(st, dl + i * 0.04, { k: 'hit', x: DUM + 2 - i * 3, y: FY - 26 + i * 5, ton: 'spore', d: 0.4, seed: i + 2, big: n > 1 }); };

function buildTry(st, h, id, pl) {
  const sk = SKX[id] || SKX.ember, lvl = st.lvl, v = st.v, hx = st.x, ton = sk.ton, D = { x: DUM, y: FY - 22 }, d = st.d;
  const tipx = hx - 10, tipy = FY - 41, snd = (t, n, vol = 0.4, rate = 1) => AT(st, t, () => play(n, vol, rate));
  const shake = (t, s) => AT(st, t, () => { d.shake = Math.max(d.shake, s); });
  const spin = (t, av) => AT(st, t, () => { if (pl === 'yard') d.av = av; else d.shake = Math.max(d.shake, Math.abs(av) / 16); });
  const dAura = (t, b, len = 1.8) => AT(st, t, () => { d.aura = b; d.auraT = len; });
  const hAura = (t, b, len = 1.8) => AT(st, t, () => { st.ha = b; st.haT = len; });
  const fizz = (t) => { FXP(st, t, { k: 'dust', x: tipx, y: tipy + 2, ton: 'dust', d: 0.5 }); FXP(st, t + 0.1, { k: 'dust', x: tipx - 3, y: tipy - 4, ton: 'ink', d: 0.6, dir: -1 }); snd(t, 'fel', 0.3, 1.4); };
  const bonk = (t) => {   // säcken kommer runt och träffar hjälten i huvudet
    AT(st, 0.6, () => { d.scr = { t0: 0.6, t1: t, a0: d.ang, a1: d.ang + PI, av: 7 }; });
    FXP(st, t, { k: 'hit', x: hx - 4, y: FY - 34, ton: 'steel', d: 0.35, seed: 4 }); PS(st, t, 5); DX(st, t, 5); AT(st, t, () => { st.stun = 1; play('hit', 0.5, 0.7); });
  };
  if (sk.type === 'cast') {
    const R0 = 0.9, I = 1.36;
    PS(st, 0, 4); FXP(st, 0, { k: 'circle', x: hx, y: FY + 1, ton, d: R0 + 0.25, r: 15 }); FXP(st, 0.08, { k: 'charge', x: tipx, y: tipy, ton, d: R0 - 0.08, g: lvl >= 3 ? 5 : lvl ? 3 : 2 }); snd(0.05, 'zap', 0.25, 1.5);
    if (id === 'rekindle') AT(st, 0, () => { d.down = true; });
    if (!lvl) {
      if (v === 0) { fizz(R0); PS(st, R0 + 0.3, 0); }
      else if (v === 1) {   // gnistan orkar halvvägs och slocknar på golvet
        PS(st, R0, 3); const mx = (tipx + D.x) / 2 + 8;
        FXP(st, R0, { k: 'ball', x: tipx, y: tipy, x1: mx, y1: FY - 2, arc: 10, d: 0.5, r: 2, ton }); FXP(st, R0 + 0.5, { k: 'dust', x: mx, y: FY - 1, ton: 'ink', d: 0.6 }); FXP(st, R0 + 0.5, { k: 'hit', x: mx, y: FY - 3, ton: 'dust', d: 0.3, seed: 1 });
        snd(R0 + 0.5, 'fel', 0.3, 1.2); PS(st, R0 + 0.7, 0);
      } else {   // det smäller i ansiktet: sotig hjälte
        FXP(st, R0, { k: 'explode', x: tipx + 3, y: tipy + 6, ton: ton === 'heal' || ton === 'water' ? ton : 'fire', d: 0.5 }); PS(st, R0, 5); DX(st, R0, 4);
        AT(st, R0, () => { st.soot = 1; play('hit', 0.5, 0.6); });
      }
      return;
    }
    PS(st, R0, 3); FXP(st, R0, { k: 'castflash', x: tipx, y: tipy, ton, d: 0.2 }); PS(st, 1.7, 0); snd(R0, 'zap', 0.4, lvl >= 3 ? 0.7 : 1);
    const ball = (r, t2 = ton) => FXP(st, R0, { k: 'ball', x: tipx, y: tipy, x1: D.x + 4, y1: D.y, arc: 8, d: I - R0, r, ton: t2 });
    if (id === 'ember') {
      ball(lvl === 1 ? 2 : lvl === 3 ? 5 : 4);
      if (lvl === 1) { FXP(st, I, { k: 'hit', x: D.x, y: D.y, ton, d: 0.3, seed: 2 }); FXP(st, I, { k: 'burn', x: D.x, y: D.y, ton, d: 0.5 }); shake(I, 0.2); }
      else { FXP(st, I, { k: 'explode', x: D.x, y: D.y, ton, d: lvl === 3 ? 0.75 : 0.6, big: lvl === 3 }); FXP(st, I + 0.1, { k: 'burn', x: D.x, y: D.y, ton, d: lvl === 3 ? 1.2 : 0.9 }); shake(I, lvl === 3 ? 0.9 : 0.5); snd(I, 'hit', 0.5, 0.7); }
      if (lvl === 3) { FXP(st, I + 0.18, { k: 'explode', x: D.x - 12, y: D.y - 10, ton, d: 0.5 }); FXP(st, I + 0.34, { k: 'explode', x: D.x + 12, y: D.y - 16, ton, d: 0.5 }); FXP(st, I, { k: 'ringwave', x: D.x, y: FY, ton, d: 0.6, r: 70 }); }
    } else if (id === 'frost') {
      FXP(st, R0, { k: 'frostwind', x: tipx, y: tipy, x1: D.x, y1: D.y, ton, d: 0.55 });
      FXP(st, I, { k: 'iceform', x: D.x, y: D.y, ton, d: lvl === 1 ? 0.4 : 0.5 }); shake(I, 0.2);
      if (lvl >= 2) { FXP(st, I + 0.5, { k: 'iceshatter', x: D.x, y: D.y, ton, d: 0.6 }); shake(I + 0.5, 0.5); snd(I + 0.5, 'hit', 0.4, 1.6); }
      if (lvl === 3) { FXP(st, I + 0.1, { k: 'iceform', x: D.x - 14, y: D.y + 4, ton, d: 0.5 }); FXP(st, I + 0.2, { k: 'iceform', x: D.x + 14, y: D.y + 4, ton, d: 0.5 }); FXP(st, I + 0.6, { k: 'iceshatter', x: D.x - 14, y: D.y + 4, ton, d: 0.6 }); FXP(st, I + 0.7, { k: 'iceshatter', x: D.x + 14, y: D.y + 4, ton, d: 0.6 }); FXP(st, I + 0.5, { k: 'ringwave', x: D.x, y: FY, ton, d: 0.6, r: 70 }); }
    } else if (id === 'chain') {
      if (lvl === 1) { FXP(st, R0, { k: 'zapline', x: tipx, y: tipy, x1: D.x, y1: D.y, ton, d: 0.25, seed: 3 }); FXP(st, R0 + 0.1, { k: 'crackle', x: D.x, y: D.y, ton, d: 0.4 }); shake(R0 + 0.1, 0.2); }
      else { const xs = lvl === 3 ? [0, -9, 10] : [0]; xs.forEach((ox, i) => { FXP(st, R0 + 0.12 + i * 0.2, { k: 'bolt', x: D.x + ox, y: D.y - 4, ton, d: 0.4, seed: i * 5 + 1 }); snd(R0 + 0.12 + i * 0.2, 'zap', 0.45, 0.8 + i * 0.2); }); FXP(st, R0 + 0.2, { k: 'crackle', x: D.x, y: D.y, ton, d: lvl === 3 ? 1.0 : 0.6, r: 14 }); shake(R0 + 0.12, lvl === 3 ? 0.9 : 0.5); if (lvl === 3) FXP(st, R0, { k: 'zapline', x: tipx, y: tipy, x1: D.x, y1: D.y, ton, d: 0.3, seed: 8 }); }
    } else if (id === 'mend' || id === 'glow') {
      ball(2);
      FXP(st, I, { k: 'healglow', x: D.x, y: D.y, ton, d: lvl === 1 ? 0.7 : 1.1 }); AT(st, I, () => { d.healed = lvl === 1 ? 0.7 : 3.2; play('heal', 0.4); });
      if (id === 'glow' && lvl >= 2) { FXP(st, R0, { k: 'ringwave', x: hx, y: FY - 4, ton, d: 0.7, r: 80 }); FXP(st, I, { k: 'healglow', x: hx, y: FY - 20, ton, d: 1.0 }); }
      if (lvl === 3) { FXP(st, I + 0.1, { k: 'pillar', x: D.x, y: FY, ton: 'holy', d: 0.9, w: 18 }); FXP(st, I + 0.2, { k: 'halo', x: D.x, y: FY - 48, ton: 'holy', d: 1.0 }); }
    } else if (id === 'ward') {
      ball(2);
      if (lvl === 1) FXP(st, I, { k: 'guardup', x: D.x + 9, y: D.y, ton, d: 0.5 });
      else { FXP(st, I, { k: 'buffburst', x: D.x, y: D.y, ton, d: 0.6 }); dAura(I + 0.1, 'protect', lvl === 3 ? 2.6 : 1.8); snd(I, 'heal', 0.4, 1.4); }
      if (lvl === 3) { hAura(I + 0.2, 'protect', 2.4); FXP(st, I, { k: 'ringwave', x: D.x, y: FY, ton, d: 0.6, r: 70 }); FXP(st, I + 0.2, { k: 'buffburst', x: hx, y: FY - 20, ton, d: 0.6 }); }
    } else {   // rekindle: dockan ligger omkull och ska resas
      FXP(st, R0 + 0.1, { k: 'revbeam', x: D.x, y: FY, ton, d: lvl === 1 ? 0.7 : 1.2 }); shake(R0 + 0.4, 0.3); snd(R0 + 0.1, 'heal', 0.4, 0.8);
      if (lvl >= 2) { AT(st, R0 + 0.65, () => { d.down = false; d.shake = 0.3; }); FXP(st, R0 + 0.65, { k: 'dust', x: D.x, y: FY, ton: 'dust', d: 0.4 }); FXP(st, R0 + 0.7, { k: 'halo', x: D.x, y: FY - 48, ton, d: 1.0 }); }
      if (lvl === 3) { for (let i = 0; i < 4; i++) FXP(st, R0 + 0.5 + i * 0.12, { k: 'feather', x: D.x - 14 + i * 9, y: FY - 56, ton, d: 1.1, seed: i }); FXP(st, R0 + 0.7, { k: 'ringwave', x: D.x, y: FY, ton, d: 0.6, r: 70 }); }
    }
  } else if (sk.type === 'song') {
    const R0 = 0.9, I = 1.5, mx = hx - 8, my = FY - 28;
    PS(st, 0, 4); for (let i = 0; i < (lvl >= 3 ? 6 : 3); i++) FXP(st, 0.1 + i * 0.16, { k: 'bignote', x: hx + 2, y: FY - 30, ton: lvl ? ton : 'ink', d: 0.8, a: i * 2.1, i }); snd(0.1, 'bark_archer', 0.35, lvl ? 1 : 0.7); snd(0.4, 'bark_archer', 0.35, lvl ? 1.25 : 0.6);
    if (!lvl) {
      if (v === 1) { FXP(st, R0, { k: 'crackle', x: hx + 4, y: FY - 22, ton: 'bolt', d: 0.4, r: 8 }); PS(st, R0, 5); DX(st, R0, 3); snd(R0, 'fel', 0.4, 1.8); }   // en sträng går av
      else { FXP(st, R0, { k: 'notes', x: mx, y: my, x1: (mx + D.x) / 2, y1: FY + 6, ton: 'ink', d: 0.7 }); FXP(st, R0 + 0.65, { k: 'dust', x: (mx + D.x) / 2, y: FY, ton: 'ink', d: 0.5 }); snd(R0, 'fel', 0.3, 1.1); PS(st, R0 + 0.4, 0); }
      return;
    }
    FXP(st, R0, { k: 'notes', x: mx, y: my, x1: D.x, y1: D.y - 6, ton, d: 0.6 }); PS(st, 1.9, 0);
    if (sk.b === 'sleep') FXP(st, I, { k: 'sleepz', x: D.x, y: FY - 40, ton, d: 0.9 }); else if (sk.b === 'regen') FXP(st, I, { k: 'healglow', x: D.x, y: D.y, ton, d: 0.9 });
    FXP(st, I, { k: 'buffburst', x: D.x, y: D.y, ton, d: 0.6 }); snd(I, 'heal', 0.35, 1.4);
    if (lvl >= 2) { dAura(I + 0.1, sk.b, lvl === 3 ? 2.6 : 1.8); if (sk.b === 'haste' || sk.b === 'brave') shake(I, 0.8); }
    if (lvl === 3) { FXP(st, I, { k: 'ringwave', x: D.x, y: FY, ton, d: 0.6, r: 70 }); hAura(I + 0.2, sk.b === 'sleep' ? '' : sk.b, 2.2); }
  } else if (sk.type === 'melee') {
    const H = 0.6, a = [-PI / 2 + 0.8, -PI - 0.8];
    PS(st, 0, 11); PS(st, 0.5, 12); PS(st, H - 0.04, 13); DX(st, 0.5, -8);
    const arc = (t, wide, i = 0) => FXP(st, t, { k: 'arc', x: hx - 13, y: FY - 21, r: wide ? 26 : 20, a0: a[i % 2], a1: a[1 - (i % 2)], th: wide ? 8 : 6, sy: wide ? 0.72 : 1, ton, d: 0.24 });
    arc(0.5, id === 'cleave' && lvl >= 2); snd(0.5, 'arrow', 0.3, 1.3);
    if (!lvl) {
      if (v === 0) { PS(st, 0.75, 5); DX(st, 0.75, -15); FXP(st, 0.75, { k: 'dust', x: hx - 16, y: FY, ton: 'dust', d: 0.4 }); snd(0.75, 'fel', 0.3, 1.3); PS(st, 1.6, 0); DX(st, 1.6, -6); }      // hugget missar och hjälten snubblar förbi
      else if (v === 1) {   // vapnet fastnar i halmen
        DX(st, H, -11); AT(st, H, () => { st.tug = 1.5; d.shake = 0.3; play('hit', 0.4, 0.6); });
        for (let i = 0; i < 4; i++) FXP(st, H + 0.3 + i * 0.3, { k: 'dust', x: D.x + 8, y: D.y + 4, ton: 'spore', d: 0.3 });
        PS(st, H + 1.5, 5); DX(st, H + 1.5, 2); FXP(st, H + 1.5, { k: 'dust', x: hx + 6, y: FY, ton: 'dust', d: 0.4 });
      } else { FXP(st, H, { k: 'hit', x: D.x + 9, y: D.y - 4, ton, d: 0.3, seed: 1 }); bonk(1.3); }
      return;
    }
    const hit1 = (t, big, seed = 1) => { FXP(st, t, { k: 'hit', x: D.x + 8, y: D.y - 4, ton, d: 0.35, big, seed }); snd(t, 'hit', big ? 0.5 : 0.35, big ? 0.8 : 1.2); };
    PS(st, 1.15, 0); DX(st, 1.15, 0);
    if (id === 'bash' || id === 'reckless') {
      if (lvl === 1) { hit1(H); spin(H, 5); }
      else { FXP(st, H, { k: 'bigimpact', x: D.x + 7, y: D.y - 4, ton, d: 0.5 }); snd(H, 'hit', 0.6, 0.6); spin(H, lvl === 3 ? 24 : 15); straw(st, H, lvl === 3 ? 3 : 1); if (id === 'reckless') { FXP(st, H, { k: 'rocks', x: D.x, y: FY - 2, ton: 'earth', d: 0.7 }); PS(st, 0.95, 5); DX(st, 0.95, 3); PS(st, 1.4, 0); DX(st, 1.4, 0); } }
      if (lvl === 3) { FXP(st, H, { k: 'shock', x: D.x, y: FY + 1, ton: id === 'bash' ? 'gold' : 'fire', d: 0.5, r: 56 }); if (id === 'bash') dAura(H + 0.1, 'stun', 2); else FXP(st, H, { k: 'crack', x: hx - 14, y: FY + 3, x1: D.x - 26, y1: FY + 3, ton: 'fire', d: 1.0, seed: 3 }); }
    } else if (id === 'cleave') {
      hit1(H, lvl >= 2); spin(H, lvl === 1 ? 5 : lvl === 2 ? 13 : 22); if (lvl >= 2) straw(st, H + 0.05, lvl);
      if (lvl === 3) { PS(st, 0.9, 12); PS(st, 0.98, 13); arc(0.9, true, 1); FXP(st, 0.98, { k: 'xslash', x: D.x + 4, y: D.y - 4, ton, d: 0.35, len: 30 }); hit1(0.98, true, 4); FXP(st, 0.98, { k: 'shock', x: D.x, y: FY + 1, ton, d: 0.5, r: 56 }); PS(st, 1.5, 0); DX(st, 1.5, 0); }
    } else if (id === 'pilfer') {
      FXP(st, H, { k: lvl === 1 ? 'claw' : 'xslash', x: D.x + 5, y: D.y - 4, ton: 'steel', d: 0.35, len: 22, dir: -1 }); snd(H, 'hit', 0.35, 1.4); spin(H, 5);
      for (let i = 0; i < (lvl === 3 ? 2 : 1); i++) { FXP(st, H + 0.1 + i * 0.3, { k: 'coins', x: D.x, y: D.y, x1: hx - 6, y1: FY - 24, ton, d: lvl === 1 ? 0.6 : 0.8 }); snd(H + 0.5 + i * 0.3, 'coins', 0.35); }
      if (lvl === 3) FXP(st, H + 0.8, { k: 'twinkle', x: hx - 6, y: FY - 20, ton, d: 0.9 });
    } else if (id === 'twin') {
      const n = lvl === 1 ? 2 : lvl === 2 ? 2 : 4;
      for (let i = 0; i < n; i++) { const t = H + i * 0.22; if (i) { PS(st, t - 0.08, 12); PS(st, t - 0.02, 13); arc(t - 0.08, false, i); } if (lvl > 1) FXP(st, t, { k: 'xslash', x: D.x + 5, y: D.y - 6 + (i % 2) * 6, ton, d: 0.3, len: 22, flip: i % 2 }); hit1(t, lvl === 3, i + 1); if (lvl === 3) FXP(st, t, { k: 'ghost', u: h, pose: 13, x: hx - 8 + 6, y: FY, col: TON.steel[2], d: 0.25 }); }
      spin(H, lvl === 1 ? 4 : 10 + lvl * 3); PS(st, H + n * 0.22 + 0.2, 0); DX(st, H + n * 0.22 + 0.2, 0); if (lvl >= 2) straw(st, H + 0.2, lvl - 1);
    } else {   // venom
      FXP(st, H, { k: 'sting', x: D.x + 6, y: D.y - 4, ton, d: 0.4 }); snd(H, 'hit', 0.35, 1.5); spin(H, 4);
      if (lvl >= 2) dAura(H + 0.1, 'poison', lvl === 3 ? 2.6 : 1.8);
      if (lvl === 3) FXP(st, H + 0.05, { k: 'splat', x: D.x, y: D.y, ton, d: 0.6 });
    }
  } else if (sk.type === 'guard') {
    // en knuff på skölden så att säcken kommer runt, sedan skölden upp
    const B0 = 1.15;
    PS(st, 0, 3); DX(st, 0, -6); FXP(st, 0.12, { k: 'hit', x: D.x + 13, y: D.y - 6, ton: 'steel', d: 0.25, seed: 2 }); snd(0.12, 'hit', 0.3, 1.3);
    if (!lvl && v === 1) { PS(st, 0.3, 5); DX(st, 0.3, -13); FXP(st, 0.3, { k: 'dust', x: hx - 14, y: FY, ton: 'dust', d: 0.4 }); snd(0.3, 'fel', 0.3, 1.3); AT(st, 0.12, () => { d.av = 3; }); return; }   // knuffen tar för hårt: hjälten snubblar
    AT(st, 0.14, () => { d.scr = { t0: 0.14, t1: B0, a0: d.ang, a1: d.ang + PI, av: lvl ? -8 : 7 }; });
    if (!lvl) { PS(st, 0.4, 0); DX(st, 0.4, 0); FXP(st, B0, { k: 'hit', x: hx - 4, y: FY - 34, ton: 'steel', d: 0.35, seed: 4 }); PS(st, B0, 5); DX(st, B0, 5); AT(st, B0, () => { st.stun = 1; play('hit', 0.5, 0.7); }); PS(st, B0 + 0.5, 7); return; }   // skölden kommer upp för sent
    PS(st, 0.4, 7); DX(st, 0.4, 0); FXP(st, 0.45, { k: 'guardup', x: hx - 14, y: FY - 20, ton: 'steel', d: 0.5 }); snd(0.45, 'equip', 0.4, 1.2);
    FXP(st, B0, { k: lvl === 3 ? 'bigimpact' : 'hit', x: hx - 13, y: FY - 24, ton: 'steel', d: 0.4, big: lvl >= 2, seed: 3 }); snd(B0, 'hit', 0.5, 0.9);
    if (lvl === 1) { DX(st, B0, 5); FXP(st, B0, { k: 'dust', x: hx + 8, y: FY, ton: 'dust', d: 0.4 }); }
    else { FXP(st, B0, { k: 'buffburst', x: hx, y: FY - 20, ton, d: 0.6 }); hAura(B0 + 0.1, 'protect', lvl === 3 ? 2.6 : 1.8); }
    if (lvl === 3) FXP(st, B0, { k: 'ringwave', x: hx, y: FY, ton, d: 0.6, r: 80 });
    PS(st, 1.9, 0);
  } else if (sk.type === 'shout') {
    const R0 = 0.6, mx = hx - 9, my = FY - 30;
    PS(st, 0, 11);
    if (!lvl) {   // ett pip och en hostning
      PS(st, R0, 3); FXP(st, R0, { k: 'shout', x: mx, y: my, ton: 'dust', d: 0.3, r: 5 }); snd(R0, 'fel', 0.3, 2);
      PS(st, R0 + 0.4, 5); FXP(st, R0 + 0.4, { k: 'dust', x: mx - 2, y: my + 3, ton: 'dust', d: 0.5 }); FXP(st, R0 + 0.9, { k: 'dust', x: mx - 2, y: my + 3, ton: 'dust', d: 0.5 }); if (v) FXP(st, R0 + 0.3, { k: 'notes', x: mx, y: my, x1: mx - 16, y1: FY + 6, ton: 'ink', d: 0.7 });
      return;
    }
    PS(st, R0, 3); DX(st, R0, -3); FXP(st, R0, { k: 'shout', x: mx, y: my, ton, d: 0.6, r: lvl === 1 ? 13 : 30, full: lvl === 3 }); snd(R0, 'hit', 0.5, 0.6); PS(st, 1.5, lvl >= 2 ? 8 : 0); DX(st, 1.5, 0);
    if (lvl >= 2) { hAura(R0 + 0.1, sk.b, lvl === 3 ? 2.8 : 1.9); FXP(st, R0 + 0.1, { k: 'buffburst', x: hx, y: FY - 20, ton, d: 0.6 }); shake(R0 + 0.2, 0.7); spin(R0 + 0.25, id === 'taunt' ? 7 : 4); }
    if (lvl === 3) { FXP(st, R0, { k: 'ringwave', x: hx, y: FY, ton, d: 0.7, r: 90 }); FXP(st, R0 + 0.2, { k: 'shout', x: mx, y: my, ton, d: 0.6, r: 44, full: true }); straw(st, R0 + 0.3, 2); spin(R0 + 0.3, 16); }
  } else {   // shot
    const R0 = 1.25, ox = hx - 22, oy = FY - 17, fl = 0.26;
    PS(st, 0, 3); AT(st, 0, () => { st.aim = R0; });
    const stick = (t, i, dx, dy) => AT(st, t, () => { const [cx, cy] = tgtC(i); st.arrows.push({ x: cx + dx, y: cy + dy, i }); if (st.arrows.length > 9) st.arrows.shift(); });
    const shot = (t, x1, y1, arc = 0) => { PS(st, t, 14); FXP(st, t, { k: 'arrow', x: ox, y: oy, x1, y1, d: fl, arc }); snd(t, 'arrow', 0.5); };
    if (!lvl) {
      if (v === 0) { shot(R0, 92, FY + 3, 14); FXP(st, R0 + fl, { k: 'stuck', x: 92, y: FY + 4, d: 2.6 }); FXP(st, R0 + fl, { k: 'dust', x: 92, y: FY + 3, ton: 'dust', d: 0.4 }); snd(R0 + fl, 'fel', 0.3, 1.3); }             // pilen hamnar i marken
      else if (v === 1) { shot(R0, 111, FY - 15, 6); FXP(st, R0 + fl, { k: 'stuck', x: 110, y: FY - 13, d: 2.6 }); FXP(st, R0 + fl, { k: 'hit', x: 110, y: FY - 14, ton: 'earth', d: 0.3, seed: 2 }); snd(R0 + fl, 'hit', 0.4, 0.6); } // pilen fastnar i tunnan
      else { PS(st, R0, 5); DX(st, R0, 3); FXP(st, R0, { k: 'stuck', x: hx - 17, y: FY + 3, d: 2.4 }); FXP(st, R0, { k: 'dust', x: hx - 17, y: FY + 2, ton: 'dust', d: 0.4 }); snd(R0, 'fel', 0.3, 1.5); }                         // strängen slinter
      PS(st, 2.0, 0); DX(st, 2.0, 0);
      return;
    }
    if (lvl >= 3) FXP(st, 0.5, { k: 'charge', x: ox - 6, y: oy, ton: 'gold', d: R0 - 0.5, r: 10, n: 6, g: 2 });
    if (id === 'volley') {
      if (lvl === 1) { const [cx, cy] = tgtC(0); shot(R0, cx + 3, cy + 7); FXP(st, R0 + fl, { k: 'hit', x: cx + 3, y: cy + 7, ton, d: 0.3, seed: 1 }); stick(R0 + fl, 0, 3, 7); PS(st, R0 + 0.15, 3); shot(R0 + 0.3, 50, FY + 2, 10); FXP(st, R0 + 0.3 + fl, { k: 'stuck', x: 50, y: FY + 3, d: 2.2 }); }
      else {
        for (let i = 0; i < 3; i++) { PS(st, R0 + i * 0.1 - 0.05, 3); PS(st, R0 + i * 0.1, 14); FXP(st, R0 + i * 0.1, { k: 'arrow', x: ox, y: oy - 4, x1: ox - 40 - i * 12, y1: -20, d: 0.2 }); snd(R0 + i * 0.1, 'arrow', 0.45, 1 + i * 0.12); }
        const n = lvl === 3 ? 6 : 3;
        for (let i = 0; i < n; i++) { const ti = i % 3, [cx, cy] = tgtC(ti), t = R0 + 0.5 + i * 0.1, dx = i < 3 ? 0 : 3, dy = i < 3 ? (ti - 1) * 2 : 4; FXP(st, t, { k: 'rainarrow', x: cx + dx, y: cy + dy, ton, d: 0.5 }); FXP(st, t + 0.16, { k: 'hit', x: cx + dx, y: cy + dy, ton: 'gold', d: 0.3, seed: i }); stick(t + 0.16, ti, dx, dy); snd(t + 0.16, 'hit', 0.3, 1.4); }
        if (lvl === 3) FXP(st, R0 + 0.9, { k: 'shock', x: 56, y: FY, ton: 'gold', d: 0.5, r: 60 });
      }
    } else {
      const ti = id === 'mark' ? 1 : 0, [cx, cy] = tgtC(ti), off = lvl === 1 ? [2, id === 'mark' ? 4 : 7] : [0, 0], tx = cx + off[0], ty = cy + off[1], I = R0 + fl;
      shot(R0, tx, ty); stick(I, ti, off[0], off[1]); AT(st, I, () => { d.tAura = -1; d.shake = 0.25; d.shakeI = ti; });
      if (lvl === 1) { FXP(st, I, { k: 'hit', x: tx, y: ty, ton: 'steel', d: 0.3, seed: 1 }); snd(I, 'hit', 0.3, 1.4); if (id === 'mark') FXP(st, I + 0.1, { k: 'sigil', x: tx, y: ty, ton, d: 0.62, r: 6 }); }
      else if (id === 'mark') { FXP(st, I, { k: 'hit', x: tx, y: ty, ton: 'steel', d: 0.3, seed: 1 }); FXP(st, I + 0.05, { k: 'sigil', x: tx, y: ty, ton, d: 0.9, r: lvl === 3 ? 13 : 10 }); snd(I, 'zap', 0.4, 0.6); AT(st, I + 0.6, () => { d.tAura = ti; d.auraT = lvl === 3 ? 2.6 : 1.8; }); if (lvl === 3) FXP(st, I + 0.3, { k: 'ringwave', x: tx, y: FY - 6, ton, d: 0.6, r: 60 }); }
      else { FXP(st, I, { k: lvl === 3 ? 'bigimpact' : 'hit', x: tx, y: ty, ton, d: 0.45, big: true, seed: 2 }); snd(I, 'hit', 0.5, 1.1); if (lvl === 3) { FXP(st, I, { k: 'ringwave', x: tx, y: FY, ton, d: 0.6, r: 70 }); FXP(st, I + 0.1, { k: 'twinkle', x: tx, y: ty, ton, d: 1.0 }); } }
    }
    PS(st, 2.1, 0);
  }
}

function enter(st, h, id, f, force) {
  const ph = SEQ[st.seq], pl = placeOf(h), sk = SKX[id] || SKX.ember, d = st.d;
  st.ph = ph; st.t = 0; st.q = []; st.poses = []; st.dxs = []; st.dur = DUR[ph]; st.mark = null; st.tug = 0; st.aim = 0;
  const spot = SPOT[sk.type];
  if (ph === 'study' || ph === 'think') { st.x = DESK; st.flip = true; st.soot = 0; st.stun = 0; d.ang %= TAU; }
  else if (ph === 'go' || ph === 'rush') { st.x0 = DESK; st.x1 = spot; st.flip = false; if (ph === 'go') st.dur = Math.max(0.6, (DESK - spot) / 58); else FXP(st, 0, { k: 'dust', x: DESK + 4, y: FY, ton: 'dust', d: 0.35 }); }
  else if (ph === 'back') {
    st.x0 = st.x + dxAt(st0dx, 99); st.x1 = DESK; st.flip = true; st.dur = Math.max(0.6, (DESK - st.x0) / 58); st.ha = ''; st.stun = 0;
    if (d.down) { d.down = false; d.shake = 0.3; FXP(st, 0, { k: 'dust', x: DUM, y: FY, ton: 'dust', d: 0.4 }); }
  } else if (ph === 'try') {
    st.x = spot; st.flip = false; st.n++;
    st.lvl = force?.lvl ?? levelOf(f, st.seq > 4); st.v = force?.v ?? (st.n + Math.floor(hs(st.n, h.id) * 3)) % 3;
    buildTry(st, h, id, pl);
    st.poses.sort((a, b) => a[0] - b[0]); st.dxs.sort((a, b) => a[0] - b[0]);
    const last = Math.max(0, ...st.q.map((e) => e.t), ...st.fx.map((e) => -e.t + (e.d || 0.6) * 0.6));
    st.dur = Math.max(2.2, Math.min(3.4, last + 0.35));
  } else if (ph === 'react') {
    const L0 = st.lvl;
    st.x += st0dx.length ? st0dx[st0dx.length - 1][1] : 0;
    if (!L0) { st.mark = 'q'; PS(st, st.stun ? 0.7 : 0.25, 15); PS(st, 1.25, 0); PS(st, 1.5, 15); if (st.stun || st.soot) PS(st, 0, 5); AT(st, 0.25, () => play('fel', 0.35, 0.8)); }
    else if (L0 === 1) { st.mark = 'hm'; PS(st, 0.2, 4); PS(st, 1.2, 0); st.dur = 1.6; }
    else { st.mark = L0 === 3 ? 'star' : 'ok'; PS(st, 0, 8); FXP(st, 0.1, { k: 'twinkle', x: st.x, y: FY - 20, ton: 'gold', d: 1.8 }); if (L0 === 3) FXP(st, 0.1, { k: 'ringwave', x: st.x, y: FY, ton: 'gold', d: 0.7, r: 60 }); AT(st, 0.05, () => play('success', L0 === 3 ? 0.5 : 0.35)); }
  } else if (ph === 'idea') { st.x = DESK; st.flip = true; st.mark = 'bulb'; PS(st, 0, 8); PS(st, 0.7, 4); AT(st, 0.02, () => { play('equip', 0.6, 1.7); play('coins', 0.3, 1.3); }); FXP(st, 0.05, { k: 'castflash', x: DESK + 2, y: FY - 56, ton: 'gold', d: 0.3 }); }
  st0dx = st.dxs;
}
let st0dx = [];
const dxAt = (list, t) => { let v = 0; for (const [tt, dx] of list) if (tt <= t) v = dx; return v; };

function stepScene(st, h, id, f, dt, force) {
  if (!st.ph) enter(st, h, id, f, force);
  st.t += dt; st.age += dt;
  st.q.sort((a, b) => a.t - b.t);
  while (st.q.length && st.q[0].t <= st.t) st.q.shift().fn();
  st.fx = st.fx.filter((e) => (e.t += dt) < (e.d || 0.6));
  const d = st.d;
  d.shake = Math.max(0, d.shake - dt); d.auraT = Math.max(0, d.auraT - dt); if (!d.auraT) { d.aura = ''; d.tAura = -1; } d.healed = Math.max(0, d.healed - dt);
  st.haT = Math.max(0, st.haT - dt); if (!st.haT) st.ha = '';
  st.tug = Math.max(0, st.tug - dt);
  if (d.scr && st.ph === 'try') { const k = cl((st.t - d.scr.t0) / (d.scr.t1 - d.scr.t0)); d.ang = d.scr.a0 + (d.scr.a1 - d.scr.a0) * k * k; if (k >= 1) { d.av = d.scr.av; d.scr = null; } }
  else { d.scr = null; d.ang += d.av * dt; d.av *= Math.pow(0.3, dt); if (Math.abs(d.av) < 3) { const tg = Math.round(d.ang / TAU) * TAU; d.ang += (tg - d.ang) * Math.min(1, dt * 4); d.av *= Math.pow(0.05, dt); } }
  if (st.ph === 'go' || st.ph === 'back' || st.ph === 'rush') { const k = cl(st.t / st.dur); st.x = st.x0 + (st.x1 - st.x0) * k; }
  if (st.t >= st.dur) { if (st.ph === 'go' || st.ph === 'rush' || st.ph === 'back') st.x = st.x1; st.seq = (st.seq + 1) % SEQ.length; enter(st, h, id, f, force); }
}

// ======================================================================= RITNINGEN
function flameAt(c, x, y, t, s = 0) {
  const fr = Math.floor(t * 9 + s) % 3, T = TON.fire;
  R(c, x - 1, y - 3 - (fr === 1 ? 1 : 0), 3, 4, T[3]); R(c, x, y - 4 - (fr === 1 ? 1 : 0), 1, 4 + (fr === 1 ? 1 : 0), T[2]); R(c, x, y - 2, 1, 2, T[0]); if (fr === 2) R(c, x + 1, y - 5, 1, 1, T[2]); if (fr === 0) R(c, x - 1, y - 4, 1, 1, T[3]);
}
// det som rör sig på platsen: ljus, damm i månljuset, fanor och vimplar
function drawAmbient(c, x0, y0, pl, t) {
  if (pl === 'library') {
    flameAt(c, x0 + 76, y0 + 39, t, 0); flameAt(c, x0 + 124, y0 + 39, t, 1); flameAt(c, x0 + 197, y0 + FY - 39, t, 2);
    for (let i = 0; i < 7; i++) { const ph = (t * 0.12 + i * 0.143) % 1, px = 92 + i * 5 + Math.sin(ph * 6 + i) * 4 + ph * 16, py = 62 + ph * 44; if ((Math.floor(t * 3 + i) % 4) < 3) R(c, x0 + px, y0 + py, 1, 1, i % 2 ? '#d8e4f4' : '#a8c0f0'); }
    if (Math.floor(t * 1.3) % 5 === 0) R(c, x0 + 93, y0 + 21, 1, 1, '#ffffff');
  } else if (pl === 'yard') {
    const fr = Math.floor(t * 3) % 3; if (fr) { R(c, x0 + 102 + fr, y0 + 69, 2, 1, '#27454c'); R(c, x0 + 113 - fr, y0 + 69, 2, 1, '#27454c'); }
    for (let i = 0; i < 3; i++) { const ph = (t * 0.07 + i * 0.37) % 1; R(c, x0 + ph * (SW + 20) - 10, y0 + 30 - i * 7 + Math.round(Math.sin(ph * 20 + i) * 2), 2, 1, '#3a3038'); R(c, x0 + ph * (SW + 20) - 9, y0 + 29 - i * 7 + Math.round(Math.sin(ph * 20 + i) * 2) - (Math.floor(t * 6 + i) % 2), 1, 1, '#3a3038'); }
  } else {
    const fr = Math.floor(t * 5) % 4, T = ['#e8604c', '#c23e3a', '#8c2636'];   // vimpeln visar vinden
    for (let i = 0; i < 12; i++) { const yy = Math.round(Math.sin((i + fr * 1.6) * 0.9) * (i / 6)); R(c, x0 + 73 + i, y0 + 27 + yy + Math.floor(i / 5), 1, Math.max(1, 6 - Math.floor(i / 2)), T[i < 4 ? 0 : i < 9 ? 1 : 2]); }
    R(c, x0 + 73, y0 + 26, 12, 1, '#2a1c1e');
    for (let i = 0; i < 3; i++) { const ph = (t * 0.35 + i * 0.33) % 1; if (ph < 0.5) R(c, x0 + SW - ph * 2 * (SW + 20), y0 + 72 + i * 14, 5, 1, '#c4d498'); }
  }
}
// en pil som sitter i en tavla (spetsen i tavlan, fjädrarna åt höger)
function stuckArrow(c, x, y) { R(c, x, y - 1, 9, 3, '#2a1c1e'); R(c, x, y, 7, 1, '#c98e52'); R(c, x + 6, y - 1, 2, 3, '#e8604c'); R(c, x + 7, y, 1, 1, '#ff9a84'); }
function drawDummy(c, x0, y0, pl, st, h, t) {
  const d = st ? st.d : null, sh = d && d.shake > 0 ? Math.round(Math.sin(t * 60) * Math.min(2, d.shake * 6)) : 0;
  if (pl === 'range') {
    TGT.forEach(([tx, gy, rx, ry, leg], i) => {
      const im = targetSpr(rx, ry, leg), ox = d && d.shakeI === i ? sh : 0; shadow(c, x0 + tx + 1, y0 + gy, rx + 3, 1);
      c.drawImage(im, x0 + tx - im._cx - 2 + ox, y0 + gy - im._gy);
      if (d && d.tAura === i) auraFront(c, 'weak', x0 + tx + 4, y0 + gy - leg + 4, { w: rx * 2 + 6, h: ry * 2 + 2 }, t);
    });
    if (st) for (const a of st.arrows) stuckArrow(c, x0 + a.x, y0 + a.y);
    return;
  }
  const bx = x0 + DUM + sh, by = y0 + FY, size = { w: 26, h: 44 };
  shadow(c, x0 + DUM, by + 1, 9, 2);
  if (d && d.aura) auraBack(c, d.aura, bx, by, size, t);
  if (pl === 'yard') {
    const ang = d ? d.ang : 0, ex = Math.cos(ang) * 14, dep = Math.sin(ang), beamY = by - 31;
    const end = (s) => { const px = bx + Math.round(ex * s), py = beamY + Math.round(dep * s * 2); if (s > 0) c.drawImage(qShield(), px - 6, py - 6); else c.drawImage(qBag(), px - 5, py - 1); };
    const beam = () => { const xa = bx - Math.round(ex), xb = bx + Math.round(ex), ya = beamY - Math.round(dep * 2), yb = beamY + Math.round(dep * 2), n = Math.max(1, Math.abs(xb - xa)); for (let i = 0; i <= n; i++) { const px = Math.round(xa + (xb - xa) * i / n), py = Math.round(ya + (yb - ya) * i / n); R(c, px, py - 1, 1, 4, '#2a1c1e'); R(c, px, py, 1, 2, '#8e6038'); R(c, px, py, 1, 1, '#c49860'); } };
    const front = dep >= 0 ? 1 : -1;
    end(-front); c.drawImage(quintainBody(), bx - 20, by - 51); beam(); end(front);
  } else {
    const im = strawDummy(h.cls !== 'mage');
    if (d && d.down) { c.save(); c.translate(bx - 14, by + 2); c.rotate(-PI / 2); c.drawImage(im, -6, -22); c.restore(); }
    else {
      c.drawImage(im, bx - 20, by - 51);
      if (h.cls !== 'mage') {   // skadan som ska läkas: röda revor som sluts och lyser grönt
        if (d && d.healed > 0) { const T = TON.heal; if (Math.floor(t * 8) % 2) { R(c, bx + 2, by - 29, 1, 1, T[0]); R(c, bx - 4, by - 19, 1, 1, T[1]); } R(c, bx + 1, by - 28, 3, 1, T[2]); R(c, bx - 3, by - 20, 2, 1, T[2]); }
        else { R(c, bx + 1, by - 29, 1, 3, '#c23e3a'); R(c, bx + 2, by - 28, 2, 1, '#8c2636'); R(c, bx - 3, by - 21, 2, 2, '#c23e3a'); R(c, bx - 4, by - 20, 1, 1, '#8c2636'); }
      }
    }
  }
  if (d && d.aura) auraFront(c, d.aura, bx, by, size, t);
}
// boken på pulpeten (biblioteket): uppslaget med rader, och ett blad som vänds
function drawBook(c, x0, y0, t, fast, ton) {
  const bx = x0 + 172, by = y0 + FY - 23, T = TON[ton] || TON.gold;
  for (let i = 0; i < 18; i++) { const yy = by - Math.round(i * 0.4); R(c, bx + i, yy - 2, 1, 4, '#2a1c1e'); R(c, bx + i, yy - 1, 1, 2, i === 8 || i === 9 ? '#a89878' : '#f4ecd8'); if (i % 2 && i !== 9 && i > 0 && i < 17) R(c, bx + i, yy, 1, 1, '#b8ac90'); }
  R(c, bx - 1, by - 1, 1, 3, '#8c3038'); R(c, bx + 18, by - 8, 1, 3, '#8c3038');
  const per = fast ? 0.35 : 1.5, ph = (t % per) / per;
  if (ph < (fast ? 0.7 : 0.22)) { const k = ph / (fast ? 0.7 : 0.22), px = bx + 16 - Math.round(k * 12), h = Math.round(Math.sin(k * PI) * 5) + 1; R(c, px, by - 6 - h + Math.round((16 - (px - bx)) * 0.4), 1, h + 1, '#fff8ec'); R(c, px + 1, by - 5 - h + Math.round((16 - (px - bx)) * 0.4), 1, h, '#d8ceb6'); }
  // tecken som stiger ur boken i färdighetens färg
  for (let i = 0; i < 3; i++) { const p2 = (t * 0.45 + i * 0.33) % 1, px = bx + 4 + i * 5 + Math.round(Math.sin(p2 * 7 + i) * 2), py = by - 8 - p2 * 16; if (p2 < 0.85) { R(c, px, py, 1, 1, T[p2 < 0.5 ? 1 : 2]); if (i === 1 && p2 < 0.5) { R(c, px - 1, py, 3, 1, T[1]); R(c, px, py - 1, 1, 3, T[0]); } } }
}
// märket ovanför huvudet: «?», tre punkter, «!», glödlampan, stjärnan
function drawMark(c, kind, x, y, t) {
  x = Math.round(x); y = Math.round(y);
  if (kind === 'q') {
    const pop = t < 0.12 ? 3 : 0, bob = Math.round(Math.sin(t * 5) * 1.5);
    text(c, '?', x - 4, y - 14 + pop + bob, { scale: 2, color: '#fff8ec', outline: '#2a1c1e' });
    if (t > 0.5) text(c, '?', x + 8, y - 6 - bob, { color: '#b8d8ff', outline: '#2a1c1e' });
    if (t > 0.9) text(c, '?', x - 12, y - 4 + bob, { color: '#b8d8ff', outline: '#2a1c1e' });
    const dy = Math.round(((t * 1.2) % 1) * 8); R(c, x + 10, y + 6 + dy, 1, 2, '#6cc4e4'); R(c, x + 10, y + 8 + dy, 1, 1, '#a8e4f0');   // en svettdroppe
  } else if (kind === 'dots') {
    const n = 1 + (Math.floor(t * 2.5) % 3);
    R(c, x - 10, y - 10, 21, 11, '#2a1c1e'); R(c, x - 11, y - 9, 23, 9, '#2a1c1e'); R(c, x - 9, y - 9, 19, 9, '#fff8ec'); R(c, x - 10, y - 8, 21, 7, '#fff8ec'); R(c, x - 3, y + 1, 4, 2, '#2a1c1e'); R(c, x - 2, y, 2, 2, '#fff8ec'); R(c, x - 2, y + 3, 2, 1, '#2a1c1e');
    for (let i = 0; i < n; i++) R(c, x - 6 + i * 5, y - 6, 3, 3, '#2a1c1e');
  } else if (kind === 'hm') {
    if (t > 0.15) text(c, '!', x - 1, y - 9 - Math.round(Math.abs(Math.sin(t * 6)) * 2), { color: '#fff0a0', outline: '#2a1c1e' });
    for (let i = 0; i < 2; i++) { const ph = (t * 1.4 + i * 0.5) % 1; R(c, x - 8 + i * 15, y - 2 - ph * 8, 1, 1, '#f6d050'); }
  } else if (kind === 'bulb') {
    const k = t < 0.06 ? 0 : t < 0.14 ? 2 : 1, yy = y - 12 - (k === 2 ? 2 : 0), on = t < 0.2 || Math.floor(t * 9) % 4 !== 3;
    if (!k) { R(c, x - 1, y - 6, 3, 3, '#fff0a0'); return; }
    c.fillStyle = '#2a1c1e'; for (let dy = -6; dy <= 5; dy++) { const w = dy < 2 ? Math.floor(Math.sqrt(36 - (dy + 1) * (dy + 1) * 1.0)) : 3; c.fillRect(x - w, yy + dy, w * 2 + 1, 1); }
    c.fillStyle = on ? '#f6d050' : '#d8a030'; for (let dy = -5; dy <= 1; dy++) { const w = Math.floor(Math.sqrt(27 - (dy + 1) * (dy + 1) * 1.1)); c.fillRect(x - w, yy + dy, w * 2 + 1, 1); }
    if (on) { R(c, x - 3, yy - 4, 4, 3, '#fff0a0'); R(c, x - 2, yy - 4, 2, 1, '#ffffff'); } R(c, x - 1, yy - 1, 1, 2, '#a87020'); R(c, x + 1, yy - 1, 1, 2, '#a87020');
    R(c, x - 2, yy + 2, 5, 3, '#8a8278'); R(c, x - 2, yy + 3, 5, 1, '#d8d0c0'); R(c, x - 1, yy + 5, 3, 1, '#443e3c');
    if (on) for (let i = 0; i < 7; i++) { const a = -PI + (i / 6) * PI, r0 = 9 + (Math.floor(t * 10) % 2), r1 = r0 + 3; for (let r = r0; r <= r1; r++) R(c, x + Math.cos(a) * r, yy - 1 + Math.sin(a) * r, 1, 1, i % 2 ? '#fff0a0' : '#f6d050'); }
    if (t > 0.3) text(c, '!', x + 12, yy - 8, { scale: 2, color: '#fff0a0', outline: '#2a1c1e' });
  } else if (kind === 'ok' || kind === 'star') {
    const n = kind === 'star' ? 3 : 1;
    for (let i = 0; i < n; i++) { const xx = x + (i - (n - 1) / 2) * 12, yy = y - 8 - Math.round(Math.abs(Math.sin(t * 5 + i)) * 3), r = t < 0.1 ? 2 : 4; R(c, xx - r - 1, yy - 1, r * 2 + 3, 3, '#2a1c1e'); R(c, xx - 1, yy - r - 1, 3, r * 2 + 3, '#2a1c1e'); R(c, xx - 2, yy - 2, 5, 5, '#2a1c1e'); R(c, xx - r, yy, r * 2 + 1, 1, '#f6d050'); R(c, xx, yy - r, 1, r * 2 + 1, '#f6d050'); R(c, xx - 1, yy - 1, 3, 3, '#fff0a0'); R(c, xx, yy, 1, 1, '#ffffff'); }
  }
}
function heroPose(st, pl) {
  const t = st.t;
  if (st.ph === 'go' || st.ph === 'back') return 1 + (Math.floor(t * 6) % 2);
  if (st.ph === 'rush') return 9 + (Math.floor(t * 9) % 2);
  if (st.ph === 'think') return t % 1.3 < 0.8 ? 15 : 0;
  if (st.ph === 'study') {
    if (pl === 'yard') { const k = (t + 0.4) % 2.6; return k < 0.4 ? 0 : k < 1.3 ? 11 : k < 1.6 ? 12 : k < 2.4 ? 13 : 0; }   // härmar tavlans rörelser långsamt
    if (pl === 'range') { const k = t % 3.2; return k > 1.5 && k < 2.6 ? 4 : 0; }                                           // känner på vinden
    return 0;
  }
  let p = 0; for (const [tt, pp] of st.poses) if (tt <= t) p = pp;
  return p;
}
// hela scenen: (x0, y0) = övre vänstra hörnet. st = slingans läge (null = stillbild med hjälten vid boken)
function drawScene(c, x0, y0, h, id, st, o = {}) {
  const pl = o.pl || placeOf(h), sk = SKX[id] || SKX.ember, t = G.t;
  c.save(); c.beginPath(); c.rect(x0 + (o.cx || 0), y0 + (o.cy || 0), o.cw || SW, o.ch || SH); c.clip();
  c.drawImage(placeBg(pl), x0, y0);
  drawAmbient(c, x0, y0, pl, t);
  const ph = st ? st.ph : 'study', tt = st ? st.t : t;
  if (pl === 'library') drawBook(c, x0, y0, t, ph === 'think', sk.ton);
  drawDummy(c, x0, y0, pl, st, h, t);
  if (o.empty) { c.restore(); return; }   // bara rummet (salens valv när ingen tränar där)
  if (o.done) {   // träningen är klar: hjälten mitt i scenen med segerpose och gnistor
    const hx = x0 + 104, hop = Math.round(Math.abs(Math.sin(t * 5)) * 4);
    shadow(c, hx, y0 + FY + 1, 9, 2); drawHeroAt(c, h, hx, y0 + FY - hop, { pose: 8 });
    drawFx(c, { k: 'twinkle', x: 104, y: FY - 20, ton: 'gold', t: t % 100, d: 999 }, x0, y0); drawFx(c, { k: 'circle', x: 104, y: FY + 1, ton: sk.ton, t: 0.5 + (t % 50), d: 999, r: 18 }, x0, y0);
    drawMark(c, 'star', hx, y0 + FY - 52 - hop, t % 10);
    c.restore(); return;
  }
  // hjälten
  let pose = st ? heroPose(st, pl) : 0, hx = st ? st.x : DESK, flip = st ? st.flip : true, hop = 0, bob = 0;
  if (st) {
    hx += dxAt(st.dxs, st.t);
    if (st.tug > 0) hx += Math.floor(st.t * 14) % 2 ? 1 : -1;
    if (st.ph === 'react' && st.lvl >= 2) hop = Math.round(Math.abs(Math.sin(st.t * (st.lvl === 3 ? 7 : 6))) * (st.lvl === 3 ? 7 : 4) * cl(1.6 - st.t));
    else if (st.ph === 'react' && st.lvl === 1 && st.t > 0.25 && st.t < 0.6) hop = Math.round(Math.sin((st.t - 0.25) / 0.35 * PI) * 4);
    else if (st.ph === 'idea') hop = Math.round(Math.abs(Math.sin(cl(st.t / 0.45) * PI)) * 7);
    else if (st.ph === 'rush') hop = Math.floor(st.t * 9) % 2 ? 1 : 0;
    if (st.ph === 'try' && st.aim && st.t < st.aim) bob = Math.floor(st.t * 2.2) % 3 === 0 ? 1 : 0;
  }
  if (ph === 'study' && pl === 'library') bob = (tt * 1.1) % 1.6 < 0.25 ? 1 : 0;   // nickar över boken
  if (ph === 'study' && pl === 'range' && pose === 4) for (let i = 0; i < 3; i++) { const p2 = (t * 0.9 + i * 0.3) % 1; R(c, x0 + hx + 30 - p2 * 50, y0 + FY - 46 + i * 5, 4, 1, '#f4ecd8'); }
  const X = Math.round(x0 + hx), Y = y0 + FY;
  if (st && st.ha) auraBack(c, st.ha, X, Y, { w: 28, h: 40 }, t);
  shadow(c, X, Y + 1, hop > 3 ? 6 : 9, 2);
  const blink = Math.floor(t * 0.9 + h.id) % 6 === 0 && t % 1 < 0.14;
  drawHeroAt(c, h, X, Y - hop + bob, { pose, flip, blink });
  if (st && st.soot) { drawHeroAt(c, h, X, Y - hop + bob, { pose, flip, tint: '#2a1c1e', alpha: 0.45 }); for (let i = 0; i < 3; i++) { const p2 = (t * 0.8 + i * 0.33) % 1; c.globalAlpha = p2 < 0.6 ? 0.65 : 0.4; R(c, X - 5 + i * 5 + Math.round(Math.sin(p2 * 6 + i) * 2), Y - 40 - p2 * 16, 2, 2, '#5c5040'); } c.globalAlpha = 1; }
  if (st && st.stun && st.ph === 'react') auraFront(c, 'stun', X, Y, { w: 28, h: 42 }, t);
  if (st && st.ha) auraFront(c, st.ha, X, Y, { w: 28, h: 40 }, t);
  if (ph === 'study' && pl === 'range' && pose === 0) { const ax = X + 12, ay = Y - 20; R(c, ax, ay - 1, 9, 3, '#2a1c1e'); R(c, ax, ay, 8, 1, '#c98e52'); R(c, ax + 7, ay, 2, 1, '#e4ecf8'); R(c, ax, ay - 1, 2, 3, '#e8604c'); }   // synar en pil
  if (st) {
    for (const e of st.fx) drawFx(c, e, x0, y0, { top: y0 });
    if (st.mark) drawMark(c, st.ph === 'think' ? 'dots' : st.mark, X, Y - 50 - hop, st.t);
    else if (st.ph === 'think') drawMark(c, 'dots', X, Y - 50, st.t);
  }
  c.restore();
}

// ======================================================================= RUTORNA
const close = () => G.close();
const CAP = {
  study: { library: ['Reading the book …', 'Läser i boken …'], yard: ['Studying the moves on the board …', 'Studerar rörelserna på tavlan …'], range: ['Checking the arrows and the wind …', 'Synar pilarna och vinden …'] },
  go: ['Off to try it …', 'Går för att prova …'], try: ['Trying it out …', 'Provar …'], back: ['Back to think it over.', 'Tillbaka för att tänka.'],
  think: ['Hmm. What went wrong?', 'Hm. Vad gick fel?'], idea: ['An idea!', 'En idé!'], rush: ['Now it has to work!', 'Nu måste det gå!'],
  react: [['That did not work …', 'Det där fungerade inte …'], ['Almost!', 'Nästan!'], ['It works!', 'Det fungerar!'], ['A new, bigger trick!', 'Ett nytt, större trick!']],
};
function pips(c, x, y, n, next) { for (let i = 0; i < MAX_RANK; i++) { const on = i < n, nx = i === n && next && Math.floor(G.t * 3) % 2; R(c, x + i * 7, y, 6, 6, '#2a1c1e'); R(c, x + i * 7 + 1, y + 1, 4, 4, on ? PAL.gul1 : nx ? PAL.gul3 : PAL.nat4); if (on) R(c, x + i * 7 + 1, y + 1, 2, 1, PAL.gul0); } }

M.trainscene = (c) => {
  const d = G.mdata, h = heroById(d.id);
  if (!h) { G.close(); return; }
  const tr = h.train && heroState(h) === 'train' ? h.train : null;
  if (tr) d.sk = tr.id; else if (!d.sk || !justDone.has(h.id)) { G.close(); return; }
  const id = d.sk, pl = placeOf(h), done = !tr, f = trainFrac(h);
  const r = modal(c, 228, 214, L(PLACES[pl].name), close, 'wood');
  const sx = Math.round(r.x - 8 + (r.w + 16 - SW) / 2), sy = r.y - 3;
  rect(c, sx - 1, sy - 1, SW + 2, SH + 2, PAL.kontur);
  if (!d.st) d.st = newScene();
  const st = d.st, dt = Math.min(0.1, Math.max(0, G.t - st.last)); st.last = G.t;
  if (!done) stepScene(st, h, id, f, dt, d.force);
  drawScene(c, sx, sy, h, id, st, { done });
  G.rects.trainscene = { x: sx, y: sy, w: SW, h: SH };
  let y = sy + SH + 5;
  const rk = skillRank(h, id);
  text(c, fit(`${h.name} · ${L(SKILLS[id].n)}`, r.w - 44), r.x, y, { color: PAL.pap0 });
  pips(c, r.x + r.w - 35, y + 1, rk, !done);
  y += 13;
  meter(c, r.x, y, r.w, 8, done ? 1 : f, 'kri');
  y += 12;
  const cap = done ? L(['Training complete! Rank {0}.', 'Träningen är klar! Rang {0}.'], roman(rk)) : L(st.ph === 'study' ? CAP.study[pl] : st.ph === 'react' ? CAP.react[st.lvl] : CAP[st.ph] || CAP.try);
  text(c, fit(cap, r.w - 44), r.x, y, { color: done ? PAL.gul1 : PAL.kri0 });
  if (!done) text(c, fmtTime(trainLeft(h)), r.x + r.w, y, { align: 'r', color: PAL.gul0 });
  const by = r.y + r.h - 22;
  if (done) button(c, r.x + 30, by, r.w - 60, 21, L(['Hooray!', 'Hurra!']), close, { kind: 'go' });
  else {
    const bw = Math.floor((r.w - 6) / 2);
    button(c, r.x, by, bw, 21, d.sure ? L(['Sure?', 'Säker?']) : L(['Stop training', 'Avbryt']), () => { if (!d.sure) { d.sure = true; return; } cancelTraining(h); G.close(); say1(L(['{0} stopped training.', '{0} slutade träna.'], h.name)); }, { kind: d.sure ? 'red' : 'wood' });
    button(c, r.x + bw + 6, by, bw, 21, L(['Close', 'Stäng']), close, { kind: 'pap' });
    G.rects.trainclose = { x: r.x + bw + 6, y: by, w: bw, h: 21 };
  }
};

// välj färdighet att träna
M.train = (c) => {
  const d = G.mdata, h = heroById(d.id);
  if (!h) { G.close(); return; }
  const sks = CLASSES[h.cls].sk, pl = placeOf(h), home = heroState(h) === 'home';
  if (!d.sel || !canTrain(h, d.sel)) d.sel = (sks.find(([id]) => canTrain(h, id)) || [''])[0];
  const r = modal(c, 228, 60 + sks.length * 43 + 28, fit(L(['Train: {0}', 'Träna: {0}'], h.name), 170), close);
  // platsen som en remsa överst
  const w = Math.min(r.w, SW), bx = Math.round(r.x + (r.w - w) / 2);
  rect(c, bx - 1, r.y - 1, w + 2, 36, PAL.kontur);
  drawScene(c, bx - Math.round((SW - w) / 2), r.y - (FY - 26), h, d.sel || sks[0][0], null, { cx: Math.round((SW - w) / 2), cy: FY - 26, cw: w, ch: 34 });
  text(c, L(PLACES[pl].name), bx + 4, r.y + 3, { color: '#fff8ec', outline: '#2a1c1e' });
  let y = r.y + 39;
  sks.forEach(([id, lv], i) => {
    const sk = SKILLS[id], has = h.lvl >= lv, rk = skillRank(h, id), max = rk >= MAX_RANK, blk = has && !max ? trainBlock(h, id) : '', ok = has && !max && !blk, sel = d.sel === id;
    panel(c, r.x, y, r.w, 40, sel ? 'gold' : ok ? 'note' : 'dark');
    text(c, fit(L(sk.n) + (rk ? ' ' + roman(rk) : ''), r.w - 50), r.x + 5, y + 4, { color: ok ? PAL.ink : PAL.sten1 });
    pips(c, r.x + r.w - 39, y + 5, rk, false);
    if (!has) text(c, L(['At level {0}', 'På nivå {0}'], lv), r.x + 5, y + 16, { color: PAL.sten1 });
    else if (max) text(c, L(['Mastered: {0}', 'Fulländad: {0}'], rankEffect(id, rk)), r.x + 5, y + 16, { color: PAL.gul1 });
    else if (blk) { A.icon(c, 'lock', r.x + 3, y + 14); text(c, fit(blk === 'build' ? L(['Build {0} first', 'Bygg {0} först'], L(PLACES[pl].name)) : L(['Upgrade {0} for rank {1}', 'Bygg ut {0} för rang {1}'], L(PLACES[pl].name), roman(rk + 1)), r.w - 28), r.x + 22, y + 19, { color: PAL.sten0 }); }
    else {
      A.icon(c, 'clock', r.x + 3, y + 12); text(c, fmtTime(trainMs(h, id)), r.x + 23, y + 16, { color: PAL.ink2 });
      const g = nextGainRank(id, rk);
      text(c, fit(g === rk + 1 ? L(['Next rank: {0}', 'Nästa rang: {0}'], rankEffect(id, rk + 1)) : L(['Closer to rank {1}: {0}', 'Närmare rang {1}: {0}'], rankEffect(id, g), g), r.w - 10), r.x + 5, y + 27, { color: PAL.tra3 });
      hit(r.x, y, r.w, 40, () => { d.sel = id; });
    }
    G.rects['trainsk' + i] = { x: r.x, y, w: r.w, h: 40 };
    y += 43;
  });
  const by = r.y + r.h - 24, can = home && !!d.sel;
  // platsen är inte byggd, eller måste byggas ut för nästa rang: knappen leder till Bygg i stället
  const blk0 = home && !d.sel ? (sks.map(([id, lv]) => (h.lvl >= lv && skillRank(h, id) < MAX_RANK ? trainBlock(h, id) : '')).find((b) => b) || '') : '';
  if (blk0) {
    const cap = sks.find(([id, lv]) => h.lvl >= lv && trainBlock(h, id) === 'cap');
    button(c, r.x + 8, by, r.w - 16, 22, fit(blk0 === 'build' ? L(['Build {0} first', 'Bygg {0} först'], L(PLACES[pl].name)) : L(['Upgrade {0} for rank {1}', 'Bygg ut {0} för rang {1}'], L(PLACES[pl].name), roman(skillRank(h, cap[0]) + 1)), r.w - 44), () => G.swap('upgrades'), { kind: 'gold', icon: 'hammer' });
    G.rects.trainbuild = { x: r.x + 8, y: by, w: r.w - 16, h: 22 };
    return;
  }
  button(c, r.x + 16, by, r.w - 32, 22, L(['Start training', 'Börja träna']), () => { if (startTraining(h, d.sel)) { play('depart', 0.6); G.st8('traning_start'); G.modal = 'trainscene'; G.mdata = { id: h.id }; } }, { kind: 'go', icon: PLACES[pl].icon, disabled: !can, onDisabled: () => say1(home ? L(['Every skill is mastered.', 'Alla färdigheter är fulländade.']) : L(['{0} is not at home.', '{0} är inte hemma.'], h.name), 'bad') });
  G.rects.trainstart = { x: r.x + 16, y: by, w: r.w - 32, h: 22 };
};

// de tre platserna och vilka som tränar där
M.trainhall = (c) => {
  if (!S.seen.train) { S.seen.train = 1; persist(); }
  const of = (pl) => S.heroes.filter((h) => placeOf(h) === pl);
  const hOf = (pl) => 38 + wrap(L(PLACES[pl].blurb), 196).length * LINE + 3 + (placeLevel(pl) ? 0 : 26) + Math.max(1, of(pl).length) * 26 + 6;
  const total = PLACE_ORDER.reduce((a, pl) => a + hOf(pl), 0);
  const r = modal(c, 228, Math.min(total + 20, 420), L(['Training grounds', 'Träningsplatserna']), close);
  const off = scroll(c, 'trainhall', r.x - 2, r.y, r.w + 4, r.h, total);
  let y = r.y - off;
  for (const pl of PLACE_ORDER) {
    const built = placeLevel(pl) > 0, upk = placeUp(pl), list = of(pl), w = Math.min(r.w, SW), bx = Math.round(r.x + (r.w - w) / 2), who = list[0] || { id: 0, cls: pl === 'library' ? 'mage' : pl === 'yard' ? 'guardian' : 'ranger', skin: 1, hair: 2, gear: {} };
    if (y > r.y - 140 && y < r.y + r.h) {
      rect(c, bx - 1, y - 1, w + 2, 36, PAL.kontur);
      const busy = list.find((h) => heroState(h) === 'train');
      drawScene(c, bx - Math.round((SW - w) / 2), y - (FY - 26), busy || who, (busy && busy.train.id) || CLASSES[who.cls].sk[0][0], null, { cx: Math.round((SW - w) / 2), cy: FY - 26, cw: w, ch: 34 });
      if (!built) { c.fillStyle = 'rgba(28,24,48,0.72)'; c.fillRect(bx, y, w, 34); A.icon(c, 'lock', bx + w - 20, y + 9); }
      text(c, L(PLACES[pl].name), bx + 4, y + 3, { color: '#fff8ec', outline: '#2a1c1e' });
      if (!built) text(c, L(['Not built yet', 'Inte byggt än']), bx + 4, y + 20, { color: PAL.gul0, outline: '#2a1c1e' });
    }
    y += 38;
    const lines = wrap(L(PLACES[pl].blurb), r.w - 4);
    lines.forEach((l, i) => text(c, l, r.x + 2, y + i * LINE, { color: PAL.ink2 }));
    y += lines.length * LINE + 3;
    if (!built) {   // låst: priset och en knapp som bygger platsen direkt
      const cost = upCost(upk);
      panel(c, r.x, y, r.w, 23, 'dark'); A.icon(c, 'hammer', r.x + 3, y + 3);
      text(c, fit(L(['Build {0} first', 'Bygg {0} först'], L(PLACES[pl].name)), r.w - 96), r.x + 22, y + 8, { color: PAL.pap1 });
      button(c, r.x + r.w - 66, y + 2, 62, 19, fmtN(cost), () => { if (upgrade(upk)) { play0('levelup'); say1(L(['{0} upgraded!', '{0} uppgraderad!'], L(UPGRADES[upk].name))); G.st8?.('uppgradering'); } }, { kind: 'gold', icon: 'coin', disabled: S.gold < cost, onDisabled: () => say1(L(['Not enough gold.', 'Inte tillräckligt med guld.']), 'bad') });
      G.rects['hallbuild_' + pl] = { x: r.x + r.w - 66, y: y + 2, w: 62, h: 19 };
      y += 26;
    }
    if (!list.length) { text(c, L(['No hero for this place yet.', 'Ingen hjälte för den här platsen än.']), r.x + 2, y + 7, { color: PAL.pap4 }); y += 26; }
    list.forEach((h) => {
      const st = heroState(h);
      panel(c, r.x, y, r.w, 23, st === 'train' ? 'teal' : 'note');
      heroFrame(c, h, r.x + 2, y + 1, { dim: st !== 'home' && st !== 'train' });
      text(c, fit(h.name, 70), r.x + 26, y + 3, { color: PAL.ink });
      text(c, fit(`${clsName(h.cls)} ${L(['Lv {0}', 'Nv {0}'], h.lvl)}`, 78), r.x + 26, y + 13, { color: PAL.tra3 });
      if (st === 'train') { text(c, fit(`${L(SKILLS[h.train.id].n)} ${fmtTime(trainLeft(h))}`, r.w - 150), r.x + r.w - 46, y + 8, { align: 'r', color: PAL.ink }); button(c, r.x + r.w - 42, y + 3, 38, 17, L(['Watch', 'Titta']), () => G.swap('trainscene', { id: h.id }), { kind: 'gold' }); }
      else if (st === 'home' && !built) text(c, L(['Not built yet', 'Inte byggt än']), r.x + r.w - 5, y + 8, { align: 'r', color: PAL.pap4 });
      else if (st === 'home') { button(c, r.x + r.w - 52, y + 3, 48, 17, L(['Train', 'Träna']), () => G.swap('train', { id: h.id }), { kind: 'go' }); G.rects['hall_' + h.id] = { x: r.x + r.w - 52, y: y + 3, w: 48, h: 17 }; }
      else text(c, st === 'hurt' ? L(['Resting {0}', 'Vilar {0}'], fmtTime(h.hurt - Date.now() > 0 ? h.hurt - Date.now() : 0)) : st === 'fight' ? L(['In battle', 'I strid']) : L(['On the way home', 'På väg hem']), r.x + r.w - 5, y + 8, { align: 'r', color: PAL.pap4 });
      y += 26;
    });
    y += 6;
  }
  endScroll(c);
};

// ---------- det de andra filerna ritar genom G (så att ingen fil behöver importera den här) ----------
// knappen i gillesalen
G.trainBtn = (c, x, y) => {
  iconButton(c, x, y, '', () => G.show('trainhall'), { size: 20, kind: 'pap', dot: !S.seen.train });
  c.drawImage(icoSpr(), x + 2, y + 1);
  G.rects.train = { x, y, w: 20, h: 20 };
};
// raden i hjälterutan: «Träna en färdighet» när hjälten är hemma, «Tränar Glöd 0:45 · Titta» när den tränar
G.trainBar = (c, h, x, y, w) => {
  const st = heroState(h);
  if (st === 'train') {
    A.icon(c, PLACES[placeOf(h)].icon, x - 1, y);
    text(c, fit(L(['Training: {0} {1}', 'Tränar: {0} {1}'], L(SKILLS[h.train.id].n), fmtTime(trainLeft(h))), w - 70), x + 17, y + 4, { color: PAL.lila2 });
    button(c, x + w - 48, y, 48, 18, L(['Watch', 'Titta']), () => G.swap('trainscene', { id: h.id }), { kind: 'gold' });
    G.rects.train_btn = { x: x + w - 48, y, w: 48, h: 18 };
  } else if (st === 'home') {
    button(c, x, y, w, 18, L(['Train a skill', 'Träna en färdighet']), () => G.swap('train', { id: h.id }), { kind: 'teal', icon: PLACES[placeOf(h)].icon });
    G.rects.train_btn = { x, y, w, h: 18 };
  }
};
// raden i listan under salen: en liten levande bild av hjälten på sin plats, färdigheten, mätaren och tiden kvar
G.trainRow = (c, h, x, y, w) => {
  if (!h.train) return;
  const id = h.train.id, pl = placeOf(h), left = trainLeft(h);
  panel(c, x, y, w, 27, 'pap');
  const bx = x + 3, by = y + 3, bw = 46, bh = 21;
  rect(c, bx - 1, by - 1, bw + 2, bh + 2, PAL.kontur);
  // utsnittet följer en liten slinga: läser, och provar emellanåt
  const k = (G.t + h.id * 1.7) % 6, pr = k > 4.2, sk = SKX[id] || SKX.ember;
  const cx0 = pl === 'range' ? 122 : 132, cy0 = FY - 40;
  c.save(); c.beginPath(); c.rect(bx, by, bw, bh); c.clip();
  const ox = bx - cx0, oy = by - cy0;
  c.drawImage(placeBg(pl), ox, oy); drawAmbient(c, ox, oy, pl, G.t);
  if (pl === 'library') drawBook(c, ox, oy, G.t, false, sk.ton);
  const pose = pr ? (sk.type === 'shot' ? 3 : sk.type === 'melee' || sk.type === 'guard' ? 12 : 4) : pl === 'library' && (G.t * 1.1) % 1.6 < 0.25 ? 0 : 0;
  drawHeroAt(c, h, ox + DESK - (pl === 'range' ? 8 : 0), oy + FY + (!pr && pl === 'library' && (G.t * 1.1) % 1.6 < 0.25 ? 1 : 0), { pose, flip: !pr || sk.type !== 'shot', blink: Math.floor(G.t + h.id) % 5 === 0 && G.t % 1 < 0.14 });
  if (pr) drawFx(c, { k: 'twinkle', x: DESK - 8, y: FY - 26, ton: sk.ton, t: G.t % 50, d: 999 }, ox, oy);
  c.restore();
  const tx = x + bw + 8;
  text(c, fit(`${h.name} · ${L(SKILLS[id].n)} ${roman(skillRank(h, id) + 1)}`, w - (tx - x) - 6), tx, y + 4, { color: PAL.ink });
  const rx = x + w - 4, tw = textW(fmtTime(left));
  meter(c, tx, y + 16, Math.max(20, rx - tx - tw - 6), 6, trainFrac(h), 'gul');
  text(c, fmtTime(left), rx, y + 15, { align: 'r', color: PAL.ink2 });
  hit(x, y, w, 27, () => G.show('trainscene', { id: h.id }), { quiet: false });
  G.rects['trainrow_' + h.id] = { x, y, w, h: 27 };
  if (!G.rects.trainrow0) G.rects.trainrow0 = { x, y, w, h: 27 };
};

// ---------- gillesalens valv: en glugg rakt in i platsen (Carl 18 dec: «få med dessa rummen … så man kan ha dem i gillet») ----------
// Samma bakgrund, samma slinga och samma ritning som helskärmsscenen (newScene, stepScene, drawScene), bara klippt till
// valvets öppning och utan ljud. Tränar någon där följer utsnittet hjälten, annars glider det sakta genom det tomma rummet.
// Ger tillbaka hur många som tränar på platsen.
const peeks = new Map();
G.trainPeek = (c, x, y, w, h, pl) => {
  const list = S.heroes.filter((q) => placeOf(q) === pl && heroState(q) === 'train' && q.train);
  for (const [id, p] of peeks) if (p.pl === pl && !list.some((q) => q.id === id)) peeks.delete(id);
  const y0 = y + h - (FY + 6), cy = FY + 6 - h, lo = w / 2, hi = SW - w / 2;
  if (!list.length) {
    const cam = Math.round(SW / 2 + Math.sin(G.t * 0.16 + pl.length) * (SW / 2 - w / 2 - 6));
    drawScene(c, Math.round(x - (cam - w / 2)), y0, { id: 0, cls: 'guardian', skin: 1, hair: 2, gear: {} }, '', null, { pl, empty: true, cx: Math.round(cam - w / 2), cy, cw: w, ch: h });
    return 0;
  }
  const who = list[Math.floor(G.t / 16) % list.length];
  let p = peeks.get(who.id);
  if (!p) { p = { pl, st: newScene(), cam: DESK }; peeks.set(who.id, p); }
  const st = p.st, dt = Math.min(0.1, Math.max(0, G.t - st.last)); st.last = G.t;
  const keep = st0dx; st0dx = st.dxs; quiet++;
  try { stepScene(st, who, who.train.id, trainFrac(who), dt); } finally { quiet--; st0dx = keep; }
  // utsnittet: hjälten och det den siktar på (dockan står till vänster)
  const aim = st.ph === 'try' || st.ph === 'react' ? (st.x + DUM) / 2 + 8 : st.x - 6;
  p.cam += (cl(aim, lo, hi) - p.cam) * Math.min(1, dt * 2.5);
  const cam = Math.round(p.cam);
  drawScene(c, Math.round(x - (cam - w / 2)), y0, who, who.train.id, st, { cx: Math.round(cam - w / 2), cy, cw: w, ch: h });
  return list.length;
};
