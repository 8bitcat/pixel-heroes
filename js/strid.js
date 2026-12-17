// Stridsskärmen: monstren till vänster, hjältarna till höger, i uppdragets område. Överst syns turordningen
// (vem som agerar härnäst), längst ner hjältarnas liv, magi och genombrott och kommandona när det är en hjältes tur:
// Anfall, Färdighet, Försvar, Dryck och Genombrott. Motorn (battle.js) avgör allt; här spelas händelserna upp.
// Allt ritas i Drömgårdens kit: 1 bildpunkt = 1 spelpixel, ljus uppifrån vänster, sel-out-kontur, varma skuggor.
import { V, PAL, rect, panel, meter, shadow, blit, text, textW } from './gfx.js';
import { hit, button, block } from './ui.js';
import { G } from './app.js';
import { L } from './i18n.js';
import * as A from './art.js';
import { drawHeroAt, portrait } from './stridshjalte.js';
import { monSpr, monSize, MON, boll, stav } from './monster.js';
import { SKILLS, LIMITS, CLASSES, BUFFS, ELEMENTS, REGIONS } from './data.js';
import { S, persist, bumpDaily, finishBattle } from './state.js';
import { current, order, unit, heroAct, monsterAct, autoCmd, canUse, targetsFor, flee } from './battle.js';
import { SCR, fit, qTitle } from './screens.js';
import { play } from './sound.js';
import { wrap, LINE } from './font.js';

const ARK = window.ARK, C = ARK.PAL;
const STEN = C.sten, GUL = C.gul, ROD = C.rod, GRAS = C.gras, VAT = C.vatten, VIT = C.vitt, TRA = C.tra, JORD = C.jord, SAND = C.sand;
const GLOD = [0xffb070, 0xf0843c, 0xd9532b, 0x9a3420];
const SH = 176, LH = 128, TILE = 160;

// ======================================================================= LANDSKAPEN
const LAND = [
  { sky: [0xc8ecf8, 0xb0e0f2, 0x98d4ec], far: [GRAS[3], GRAS[2]], ground: [GRAS[1], GRAS[2]], path: [JORD[0], JORD[1], JORD[2]] },
  { sky: [0xd0dcd8, 0xbccac6, 0xa6b8b4], far: [0x5c7a74, 0x6e8c86], ground: [0x6e9a5a, 0x5a8a4a], path: [0x9a8a68, 0x7a6a50, 0x5c4e3c] },
  { sky: [0xd0f0fa, 0xb4e4f6, 0x98d8f0], far: [VAT[2], VAT[1]], ground: [SAND[0], SAND[1]], path: [SAND[1], SAND[2], SAND[3]] },
  { sky: [0x9a6a72, 0x7a5064, 0x5e4058], far: [0x3c2a3e, 0x4c3648], ground: [0x7a6c6a, 0x645858], path: [0x5c5050, 0x4a4042, 0x3a3234] },
  { sky: [0x8ab8f0, 0xa8ccf4, 0xc8e0fa], far: [0xe8e0d0, 0xc8bca8], ground: [0xe8e0d0, 0xc8bca8], path: [0xd8ccb4, 0xb8a888, 0x9a8a6c] },
];
function sky(reg) {
  const Ld = LAND[reg];
  return A.spr(`bsky:${reg}`, 32, SH, (P) => {
    for (const [y, h, i] of [[0, 40, 0], [40, 26, 1], [66, SH - 66, 2]]) P.rect(0, y, 32, h, Ld.sky[i]);
    P.dither(0, 36, 32, 8, Ld.sky[0], Ld.sky[1], 0.5); P.dither(0, 62, 32, 8, Ld.sky[1], Ld.sky[2], 0.5);
  }, false);
}
function farLayer(reg) {
  const Ld = LAND[reg];
  return A.spr(`bfar:${reg}`, TILE, LH, (P) => {
    const r = ARK.rng(reg * 31 + 7);
    if (reg === 2) {   // havet med skum och ett vrak
      P.rect(0, 58, TILE, 30, Ld.far[0]); P.rect(0, 58, TILE, 2, Ld.far[1]);
      for (let i = 0; i < 18; i++) { const x = Math.floor(r() * TILE), y = 62 + Math.floor(r() * 22); P.rect(x, y, 4 + Math.floor(r() * 6), 1, i % 3 ? VAT[1] : VIT[0]); }
      P.rect(104, 50, 26, 8, TRA[3]); P.rect(104, 50, 26, 1, TRA[2]); P.rect(114, 30, 2, 20, TRA[4]); P.rect(108, 34, 8, 10, VIT[1]); P.linje(104, 58, 98, 52, TRA[3]);
      return;
    }
    if (reg === 4) {   // svävande öar med ruiner
      for (const [x, y, w] of [[20, 50, 34], [96, 34, 40], [70, 70, 22]]) {
        P.rect(x, y, w, 5, Ld.far[0]); P.rect(x, y, w, 1, 0xfff8ec);
        for (let i = 0; i < w; i++) { const d = Math.round(Math.sin(i / w * Math.PI) * (w / 3)); P.rect(x + i, y + 5, 1, d, i % 3 ? 0x9a8a7c : 0x7a6c60); }
        P.rect(x + 4, y - 10, 3, 10, Ld.far[1]); P.rect(x + w - 9, y - 14, 3, 14, Ld.far[1]); P.rect(x + 3, y - 12, 7, 2, Ld.far[0]); P.rect(x + w - 10, y - 16, 5, 2, Ld.far[0]);
        P.rect(x + 2, y + 1, w - 4, 1, GRAS[1]);
      }
      return;
    }
    for (let x = 0; x < TILE; x++) {
      const t = x / TILE * Math.PI * 2;
      const h = reg === 3 ? 30 + Math.abs(Math.sin(t * 2.0)) * 26 + Math.sin(t * 5) * 5 : 18 + Math.sin(t * 2) * 8 + Math.sin(t * 3 + 1) * 5;
      const top = 88 - Math.round(h);
      P.rect(x, top, 1, 88 - top, Ld.far[0]);
      if (reg !== 3) P.px(x, top, Ld.far[1]);
      if (reg === 3 && x % 37 === 9) for (let y = top + 3; y < 86; y += 2) P.px(x + ((y >> 2) % 2), y, GLOD[2]);
    }
    if (reg === 1) for (let i = 0; i < 14; i++) { const x = Math.floor(i * 11.4 + r() * 6), b = 70 + Math.floor(r() * 8), h = 16 + Math.floor(r() * 10); for (let y = 0; y < h; y++) { const w = Math.max(1, Math.floor(y / 2.4)); P.rect(x - w, b - h + y, w * 2 + 1, 1, y % 4 === 0 ? Ld.far[1] : 0x4a6660); } }
    if (reg === 3) { P.ellips(40, 30, 4, 3, 0x7a6070); P.ellips(46, 24, 5, 4, 0x8a7080); P.ellips(52, 18, 4, 3, 0x9a8090); }
  }, false);
}
function midLayer(reg) {
  return A.spr(`bmid:${reg}`, TILE, LH, (P) => {
    const r = ARK.rng(reg * 17 + 3);
    if (reg === 0) {
      for (const x of [14, 70, 126]) { P.rect(x + 3, 78, 3, 14, TRA[3]); P.ellips(x + 4, 72, 9, 8, GRAS[2]); P.ellips(x + 2, 69, 6, 5, GRAS[1]); P.px(x - 1, 67, GRAS[0]); P.rect(x - 4, 78, 17, 2, GRAS[3]); }
      for (let x = 30; x < 62; x += 6) P.rect(x, 84, 2, 8, TRA[2]); P.rect(30, 86, 32, 1, TRA[1]); P.rect(30, 89, 32, 1, TRA[2]);
      for (let x = 92; x < 118; x += 2) P.rect(x, 82 + (x % 4 ? 1 : 0), 1, 10, GUL[x % 3 ? 1 : 2]);
    } else if (reg === 1) {
      for (const x of [8, 46, 88, 132]) { P.rect(x + 4, 84, 2, 8, TRA[4]); for (let y = 0; y < 30; y++) { const w = Math.max(1, Math.floor(y / 2.2)); P.rect(x + 5 - w, 56 + y, w * 2, 1, y % 5 === 0 ? 0x4e7a5e : 0x36584e); } }
      for (let i = 0; i < 6; i++) { const x = Math.floor(r() * TILE); P.rect(x, 74 + Math.floor(r() * 10), 20 + Math.floor(r() * 16), 2, 0xe0ece8, 0.5); }
      for (const x of [30, 108]) { P.rect(x, 86, 3, 6, VIT[0]); P.rect(x - 1, 84, 5, 2, ROD[1]); P.px(x, 84, ROD[0]); }
    } else if (reg === 2) {
      for (const x of [20, 96]) { P.ellips(x, 86, 12, 7, STEN[2]); P.ellips(x - 3, 83, 8, 4, STEN[1]); P.px(x - 6, 81, STEN[0]); }
      P.rect(56, 88, 18, 3, TRA[2]); P.rect(56, 88, 18, 1, TRA[1]); P.rect(140, 84, 2, 8, TRA[3]); P.rect(136, 84, 10, 1, TRA[2]);
    } else if (reg === 4) {   // pelare och trappsteg i guldsten
      for (const x of [12, 78, 140]) { P.rect(x, 64, 8, 28, 0xd8ccb4); P.rect(x, 64, 2, 28, 0xfff0d8); P.rect(x + 6, 64, 2, 28, 0xb8a888); P.rect(x - 2, 62, 12, 3, GUL[2]); P.rect(x - 2, 62, 12, 1, GUL[1]); }
      for (let i = 0; i < 4; i++) P.rect(40 + i * 4, 88 - i * 2, 24 - i * 8, 2, 0xc8bca8);
      for (let i = 0; i < 5; i++) P.rect(Math.floor(r() * TILE), 70 + Math.floor(r() * 16), 6, 1, 0xfff8ec);
    } else {
      for (const x of [16, 78, 134]) { P.rect(x, 76, 10, 16, 0x4a3a40); P.rect(x + 2, 72, 6, 4, 0x4a3a40); P.rect(x, 76, 2, 16, 0x5e4a52); P.px(x + 5, 82, GLOD[1]); }
      for (let i = 0; i < 8; i++) P.px(Math.floor(r() * TILE), 70 + Math.floor(r() * 20), GLOD[i % 2]);
    }
  }, false);
}
function groundLayer(reg) {
  const Ld = LAND[reg], GH = SH - 92;
  return A.spr(`bgnd:${reg}`, 64, GH, (P) => {
    const r = ARK.rng(reg * 13 + 1);
    P.rect(0, 0, 64, GH, Ld.ground[0]); P.rect(0, 0, 64, 2, Ld.ground[1]);
    P.rect(0, 12, 64, 62, Ld.path[0]); P.rect(0, 12, 64, 1, Ld.path[1]);
    P.dither(0, 74, 64, 4, Ld.path[0], Ld.ground[1], 0.5); P.rect(0, 78, 64, GH - 78, Ld.ground[1]);
    for (let i = 0; i < 28; i++) P.px(Math.floor(r() * 64), 14 + Math.floor(r() * 58), Ld.path[1 + (i % 2)]);
    for (let i = 0; i < 4; i++) { const x = Math.floor(r() * 60), y = 18 + Math.floor(r() * 50); P.rect(x, y, 3, 2, Ld.path[2]); P.px(x, y, Ld.path[1]); }
    for (let i = 0; i < 10; i++) P.rect(Math.floor(r() * 62), 3 + Math.floor(r() * 7), 2, 1, Ld.ground[1]);
  }, false);
}
function clouds(reg) {
  return A.spr(`bmoln:${reg}`, 200, 50, (P) => {
    const col = reg === 3 ? [0x8a6a7a, 0x7a5a6c] : reg === 1 ? [0xe4ece8, 0xcad8d4] : [0xfff8ec, 0xe4eef2];
    for (const [x, y, w] of [[14, 14, 26], [92, 26, 34], [160, 10, 20]]) { P.ellips(x + w / 2, y, w / 2, 5, col[1]); P.ellips(x + w / 2 - 3, y - 2, w / 3, 4, col[0]); P.rect(x, y + 3, w, 2, col[1]); }
  }, false);
}
// ---------- Ängsmarken: en tecknad bakgrund över hela fältet (Carl 17 dec) ----------
const MW = 288, hex = (n) => '#' + n.toString(16).padStart(6, '0');
const wrap3 = (fn) => { for (const o of [-MW, 0, MW]) fn(o); };   // ritar över kanten så att lagret går runt utan skarv
function mClouds() {
  return A.spr('m0moln', MW, 56, (P) => {
    const cl = [0xfff8ec, 0xf4f0ea, 0xdfeaf2, 0xc6dae8];
    for (const [x, y, n] of [[40, 30, 4], [156, 22, 5], [246, 38, 3]]) wrap3((o) => {
      for (let i = 0; i < n; i++) { const mid = Math.abs(i - (n - 1) / 2), r = Math.round(10 - mid * 2.5); boll(P, x + o + Math.round((i - (n - 1) / 2) * 11), y - Math.round(r * 0.5), r, Math.round(r * 0.75), cl); }
      const span = n * 6 + 12;   // platt undersida med en skuggrad
      for (let xx = x + o - span; xx <= x + o + span; xx++) { if (xx < 0 || xx >= MW) continue; for (let yy = y + 1; yy < 56; yy++) P.d[yy * MW + xx] = -1; if (P.get(xx, y - 1) >= 0) P.px(xx, y, cl[3]); }
    });
  }, false);
}
function mFar() {
  return A.spr('m0far', MW, 70, (P) => {
    const back = [0xb8d8c0, 0xa2c6ac, 0x92b89e], front = [0x9ccc6c, 0x86ba5c, 0x72a64e, 0x62944a], T = Math.PI * 2 / MW;
    for (let x = 0; x < MW; x++) { const top = Math.round(70 - (34 + Math.sin(x * T * 2) * 8 + Math.sin(x * T * 5 + 1) * 4)); P.rect(x, top, 1, 70 - top, back[1]); P.px(x, top, back[0]); if (x % 11 === 3) P.ellips(x, top - 1, 3, 3, back[2]); }
    wrap3((o) => { const x = 64 + o, top = Math.round(70 - (34 + Math.sin(64 * T * 2) * 8 + Math.sin(64 * T * 5 + 1) * 4)); P.rect(x - 1, top - 12, 3, 12, back[0]); P.linje(x - 6, top - 18, x + 6, top - 6, VIT[1]); P.linje(x + 6, top - 18, x - 6, top - 6, VIT[1]); P.px(x, top - 12, back[2]); });   // väderkvarn
    for (let x = 0; x < MW; x++) { const top = Math.round(70 - (18 + Math.sin(x * T * 3 + 2) * 6 + Math.sin(x * T * 7) * 2)); P.rect(x, top, 1, 70 - top, front[1]); P.rect(x, top, 1, 2, front[0]); if ((x + top) % 23 === 0) P.rect(x, top + 6, 1, 70 - top - 6, front[2]); }
    for (let i = 0; i < 6; i++) { const y = 56 + i * 3; P.rect(0, y, MW, 1, front[i % 2 ? 2 : 1], 0.5); }
    wrap3((o) => { const x = 206 + o, top = Math.round(70 - (18 + Math.sin(206 * T * 3 + 2) * 6 + Math.sin(206 * T * 7) * 2)) - 4; P.rect(x, top, 9, 6, VIT[1]); P.rect(x + 6, top, 3, 6, VIT[2]); P.rect(x - 1, top - 1, 11, 1, ROD[2]); P.rect(x, top - 2, 9, 1, ROD[1]); P.rect(x + 2, top - 3, 5, 1, ROD[1]); P.px(x + 3, top + 2, GUL[1]); P.rect(x + 6, top - 5, 1, 2, STEN[2]); });   // gård
  }, false);
}
function mMid() {
  return A.spr('m0mid', MW, 96, (P) => {
    const L = [0xbce070, 0x9ccc54, 0x7cb444, 0x5e9a3a, 0x467e32], base = 92, r = ARK.rng(41);
    for (const [x, k] of [[26, 0], [104, 1], [186, 2], [256, 1]]) wrap3((o) => {
      const tx = x + o, th = 24 + k * 3;
      stav(P, tx - 3, base - th, 7, th, TRA.slice(1)); P.linje(tx + 2, base - th + 6, tx + 8, base - th - 2, TRA[3]);
      for (const [dx, dy, rx, ry] of [[-13, -th - 8, 11, 9], [13, -th - 8, 11, 9], [0, -th - 14, 17, 13], [-5, -th - 26, 12, 9], [7, -th - 28, 9, 7]]) boll(P, tx + dx, base + dy, rx, ry, L);
      for (let i = 0; i < 14; i++) { const lx = tx - 16 + Math.floor(r() * 32), ly = base - th - 34 + Math.floor(r() * 28); if (P.get(lx, ly) < 0) continue; const up = r() < 0.5; P.px(lx, ly, up ? L[0] : L[4]); P.px(lx + 1, ly + (up ? 1 : -1), up ? L[1] : L[3]); }
      if (k === 1) for (const [ax, ay] of [[-8, -th - 10], [6, -th - 16], [10, -th - 6]]) { P.px(tx + ax, base + ay, ROD[1]); P.px(tx + ax + 1, base + ay, ROD[2]); P.px(tx + ax, base + ay - 1, ROD[0]); }   // äpplen
    });
    for (let x = 136; x < 168; x += 10) { stav(P, x, base - 15, 3, 15, TRA); P.px(x + 1, base - 16, TRA[1]); }   // gärdesgård
    for (const y of [base - 12, base - 7]) { P.rect(134, y, 36, 2, TRA[1]); P.rect(134, y + 1, 36, 1, TRA[3]); }
    for (let x = 0; x < MW; x += 12) { const ry = 5 + ((x * 7) % 3); wrap3((o) => boll(P, x + o, base - ry + 2, 8 + ((x * 3) % 3), ry, L.slice(1))); }   // buskar
    for (let i = 0; i < 26; i++) { const x = Math.floor(r() * MW), y = base - 2 - Math.floor(r() * 8); if (P.get(x, y) < 0) continue; const col = [VIT[0], GUL[1], 0xf4a0c0, ROD[0]][i % 4]; P.px(x, y, col); P.px(x + 1, y, col); P.px(x, y - 1, col); }
    P.rect(0, base - 1, MW, 96 - base + 1, GRAS[2]);   // markens översta rader, så att konturen inte ritar en linje längs foten
    P.kontur();
    for (let x = 0; x < MW; x += 3) P.linje(x, base + 2, x + ((x * 5) % 3) - 1, base - 3 - ((x * 7) % 4), L[(x % 2) + 2]);   // högt gräs
  }, false);
}
function mGround(gh) {
  return A.spr('m0gnd:' + gh, MW, gh, (P) => {
    const r = ARK.rng(gh * 7 + 3), G0 = GRAS;
    P.rect(0, 0, MW, gh, G0[1]);
    for (let i = 0; i < 18; i++) { const x = Math.floor(r() * MW), y = 6 + Math.floor(r() * (gh - 6)), k = 0.4 + y / gh, rx = Math.round((12 + r() * 20) * k), ry = Math.max(2, Math.round((2 + r() * 3) * k)); wrap3((o) => P.ellips(x + o, y, rx, ry, i % 3 ? 0x7cb846 : 0x94ca54)); }
    P.rect(0, 0, MW, 4, G0[2]); P.rect(0, 4, MW, 1, 0x76b044);
    for (const [x, yf, rx] of [[150, 0.05, 14]]) wrap3((o) => {   // en nött fläck längst bak, där ingen står
      const y = Math.round(yf * gh), ry = Math.max(3, Math.round(rx * 0.3 * (0.5 + yf)));
      P.ellips(x + o, y, rx, ry, JORD[2]); P.ellips(x + o - 1, y - 1, rx - 2, ry - 1, JORD[1]); for (let i = 0; i < 4; i++) P.px(x + o - rx + 5 + i * 5, y - ry + 1, JORD[0]);
      for (let i = 0; i < 6; i++) { const px = x + o - rx + 4 + Math.floor(r() * (rx * 2 - 8)), py = y - ry + 2 + Math.floor(r() * (ry * 2 - 3)); P.px(px, py, i % 2 ? STEN[1] : JORD[3]); P.px(px, py - 1, i % 2 ? STEN[0] : JORD[2]); }
    });
    for (let i = 0; i < 170; i++) {   // tuvor, större längre fram
      const x = Math.floor(r() * MW), y = 5 + Math.floor(r() * (gh - 5)), hgt = 2 + Math.round(y / gh * 3), lite = i % 3 !== 0;
      wrap3((o) => { P.linje(x + o, y, x + o - 1, y - hgt, lite ? G0[0] : G0[3]); P.linje(x + o + 1, y, x + o + 2, y - hgt + 1, lite ? G0[2] : G0[4]); if (hgt > 3) P.linje(x + o + 2, y, x + o + 4, y - hgt + 2, G0[2]); });
    }
    for (let i = 0; i < 46; i++) {   // blommor
      const x = Math.floor(r() * MW), y = 6 + Math.floor(r() * (gh - 6)), col = [VIT[0], GUL[1], 0xf4a0c0, 0xb8d0ff][i % 4], big = y > gh * 0.45;
      wrap3((o) => { P.px(x + o, y + 1, G0[3]); if (big) { P.px(x + o - 1, y, col); P.px(x + o + 1, y, col); P.px(x + o, y - 1, col); P.px(x + o, y + 1, col); P.px(x + o, y, GUL[col === GUL[1] ? 3 : 1]); P.px(x + o, y + 2, G0[3]); } else P.px(x + o, y, col); });
    }
    for (const [x, yf] of [[18, 0.5], [236, 0.28], [150, 0.4], [96, 0.78]]) wrap3((o) => { const y = Math.round(yf * gh); P.ellips(x + o + 1, y + 2, 4, 1, G0[4]); boll(P, x + o, y, 4, 3, STEN.slice(0, 4)); });
  }, false);
}
function drawMeadow(c, x0, y0, w, h) {
  const gy = SC.gy, sk = LAND[0].sky, b1 = Math.round(gy * 0.45), b2 = Math.round(gy * 0.78);
  rect(c, x0, y0, w, b1, hex(sk[0])); rect(c, x0, y0 + b1, w, b2 - b1, hex(sk[1])); rect(c, x0, y0 + b2, w, gy - b2 + 2, hex(sk[2]));
  const lay = (im, y, drift = 0) => { const off = ((Math.floor(drift) % im.width) + im.width) % im.width; for (let x = -off; x < w; x += im.width) c.drawImage(im, Math.round(x0 + x), Math.round(y)); };
  lay(mClouds(), y0 + 2, G.t * 3); lay(mFar(), y0 + gy - 66, 20); lay(mGround(h - gy), y0 + gy); lay(mMid(), y0 + gy + 4 - 92, 40);
}
function drawLand(c, x0, y0, w, reg, h = SH) {
  if (reg === 0) return drawMeadow(c, x0, y0, w, h);
  const oy = SC.gy - 92;   // de andra områdena: den gamla bilden, med marken där fältet börjar
  rect(c, x0, y0, w, Math.max(0, oy) + 2, hex(LAND[reg].sky[0])); rect(c, x0, y0 + oy + SH - 2, w, h - oy - SH + 2, hex(LAND[reg].ground[1]));
  y0 += oy;
  c.drawImage(sky(reg), 0, 0, 32, SH, x0, y0, w, SH);
  const lay = (im, y, drift = 0) => { const off = ((Math.floor(drift) % im.width) + im.width) % im.width; for (let x = -off; x < w; x += im.width) c.drawImage(im, Math.round(x0 + x), y0 + y); };
  lay(clouds(reg), 2, G.t * 3); lay(farLayer(reg), 0, 20); lay(midLayer(reg), 0, 40); lay(groundLayer(reg), 92);
}

// ======================================================================= LÄGET PÅ SKÄRMEN
// Scenen fyller hela höjden: SC.h = scenens höjd, SC.gy = där marken börjar. Fötterna står på ett djup t i marken
// (0 = längst bak, 1 = längst fram), så att den extra höjden på stora telefoner blir mark och inte tom himmel.
const SC = { h: SH, gy: 74 };
const H_FEET = [[0.62, 0.30], [0.80, 0.52], [0.68, 0.94], [0.90, 0.88]];
const M_FEET = [[0.34, 0.50], [0.13, 0.14], [0.16, 0.95], [0.43, 0.98]];
const BOSS_FEET = [[0.25, 0.76], [0.50, 0.12], [0.50, 1.0]];
const depthY = (t) => Math.round(SC.gy + 16 + t * (SC.h - 10 - SC.gy - 16));
function feet(B, u, w) {
  if (u.side === 'h') { const [fx, t] = H_FEET[u.slot] || H_FEET[0]; return [Math.round(fx * w), depthY(t)]; }
  const boss = B.units.some((x) => x.side === 'm' && x.boss);
  const [fx, t] = (boss ? BOSS_FEET : M_FEET)[u.slot] || M_FEET[0];
  return [Math.round(fx * w), depthY(t)];
}
// mitten på figuren (för effekter och siffror)
function centre(B, u, w) {
  const [fx, fy] = feet(B, u, w);
  if (u.side === 'h') return [fx, fy - 20];
  const s = monSize(u.type), fly = MON[u.type] && monFly(u.type) ? 12 : 0;
  return [fx, fy - s.h / 2 - fly];
}
const monFly = (type) => ['bee', 'wisp', 'bogwraith', 'gull', 'imp', 'drake', 'ray', 'griffin', 'sprite'].includes(type);

// ======================================================================= UPPSPELNINGEN
// V2 = det som syns: visad hp, KO som redan visats, effekter, siffror, vem som rör sig
let VIS = null;
function vis(B) {
  if (!VIS || VIS.B !== B) {
    VIS = { B, u: {}, fx: [], nums: [], q: [], t: 0, busy: 0, mode: 'cmd', pick: null, skillOpen: false, auto: !!S.seen.autoOn, banner: null, end: 0, wait: 0.6, msg: '' };
    for (const u of B.units) VIS.u[u.id] = { hp: u.hp, mp: u.mp, ko: u.ko, a: 1, lunge: 0, pose: 0, hurt: 0, appear: 0 };
    VIS.banner = { s: B.waves.length > 1 ? L(['Wave {0}/{1}', 'Våg {0}/{1}'], 1, B.waves.length) : L(['Battle!', 'Strid!']), t: 0 };
  }
  // en ny våg syns inte förrän bannern har kommit (händelsen 'wave' nedan låter den gå in)
  for (const u of B.units) if (!VIS.u[u.id]) VIS.u[u.id] = { hp: u.hp, mp: u.mp, ko: false, a: 0, lunge: 0, pose: 0, hurt: 0, appear: u.side === 'm' ? 0 : 1, wait: u.side === 'm' };
  return VIS;
}
// siffror och etiketter över figurerna: ligger det redan en nära (Sköld på tre hjältar samtidigt) hamnar den nya en rad
// högre och lite senare, i stället för ovanpå (rapporten a2)
function addNum(Vs, n) {
  const near = Vs.nums.filter((m) => m.t < 0.45 && Math.abs(m.x - n.x) < 34 && Math.abs((m.y0 ?? m.y) - n.y) < 10).length;
  n.y0 = n.y; n.y -= near * 10; n.t -= near * 0.08;
  Vs.nums.push(n);
}
// en handlings händelser blir en tidslinje
// snap = enheterna före handlingen: när sista fienden i en våg dör byter motorn ut B.units (spawn)
// innan händelserna spelas upp, så de döda fienderna måste slås upp här och inte i B.units.
function playEvents(B, evs, w, snap = B.units) {
  const Vs = vis(B);
  const SM = new Map(snap.map((u) => [u.id, u])), PB = { units: snap };
  const U = (id) => SM.get(id) || unit(B, id);
  const C = (tg) => centre(SM.has(tg.id) ? PB : B, tg, w);
  let t = 0, actor = null, dur = 0.55;
  const at = (dt, fn) => Vs.q.push({ t: Vs.t + dt, fn });
  for (const e of evs) {
    if (e.e === 'act') {
      actor = U(e.u);
      const vu = Vs.u[e.u];
      const name = e.k === 'skill' ? L(SKILLS[e.id].n) : e.k === 'limit' ? L(LIMITS[e.id].n) : e.k === 'special' ? specialName(e.id) : e.k === 'item' ? L(['Potion', 'Dryck']) : e.k === 'defend' ? L(['Guard', 'Försvar']) : '';
      if (name) Vs.label = { s: name, t: 0, side: actor.side, lim: e.k === 'limit' };
      const magic = e.k === 'skill' && ['mag', 'heal', 'buff', 'revive', 'debuff'].includes(SKILLS[e.id].k) || e.k === 'limit' && ['mag', 'heal'].includes(LIMITS[e.id].k) || (e.k === 'special' && actor.side === 'm');
      if (e.k === 'limit') { dur = 1.1; t = 0.45; Vs.flash = 0.25; Vs.lim = { id: e.id, u: actor.id, t: 0 }; play('levelup', 0.6, 1.3); }
      // hjältens vapen svingas: lyfts (pose 4), hugger fram med utfall och en ljusbåge, sedan träffen (rapporten a7)
      const swing = actor.side === 'h' && !magic && e.k !== 'defend' && e.k !== 'item' && e.k !== 'limit';
      if (swing) {
        at(0, () => { vu.pose = 4; vu.lunge = 0; vu.lt = 0; });
        at(0.12, () => { vu.pose = 3; vu.lunge = 1; vu.lt = 0; const [cx, cy] = C(actor); Vs.fx.push({ k: 'swing', x: cx, y: cy, t: 0 }); play('arrow', 0.25, 1.4); });
        dur += 0.12;
      } else at(0, () => { vu.pose = magic ? 4 : e.k === 'defend' ? 7 : e.k === 'item' ? 4 : 3; vu.lunge = magic || e.k === 'defend' || e.k === 'item' ? 0 : 1; vu.lt = 0; });
      at(dur, () => { vu.pose = 0; vu.lunge = 0; });
      if (e.k !== 'limit') t = swing ? 0.3 : 0.22;
      if (magic && e.k !== 'limit') { t = 0.32; at(0.05, () => play('zap', 0.5, actor.side === 'm' ? 0.8 : 1.1)); }
      continue;
    }
    const tt = t; t += 0.07;
    if (e.e === 'dmg') {
      const tg = U(e.u);
      at(tt, () => {
        const vu = Vs.u[e.u]; vu.hp = Math.max(0, vu.hp - e.n); vu.hurt = 0.3;
        const [cx, cy] = C(tg);
        addNum(Vs, { x: cx + (Math.random() * 8 - 4), y: cy - 6, s: String(e.n), col: tg.side === 'h' ? PAL.rod0 : e.crit ? PAL.gul0 : PAL.vit, big: e.crit || e.weak, t: 0, sub: e.weak ? L(['Weak!', 'Svag punkt!']) : e.res ? L(['Resist', 'Tål']) : e.crit ? L(['Critical!', 'Fullträff!']) : '' });
        Vs.fx.push({ k: e.el || (e.recoil ? 'none' : 'slash'), x: cx, y: cy, t: 0 });
        if (!e.recoil) { play(e.el ? 'zap' : 'hit', e.crit ? 0.9 : 0.6, e.crit ? 0.85 : 1 + Math.random() * 0.2); if (e.crit || e.weak) Vs.shake = 0.2; }
      });
    } else if (e.e === 'heal' || (e.e === 'tick' && e.b === 'regen')) {
      at(tt, () => { const tg = U(e.u), vu = Vs.u[e.u]; vu.hp = Math.min(tg.mhp, vu.hp + e.n); const [cx, cy] = C(tg); addNum(Vs, { x: cx, y: cy - 6, s: '+' + e.n, col: PAL.gras0, t: 0 }); Vs.fx.push({ k: 'heal', x: cx, y: cy + 10, t: 0 }); play('heal', 0.5); });
    } else if (e.e === 'tick') {
      at(tt, () => { const tg = U(e.u), vu = Vs.u[e.u]; vu.hp = Math.max(0, vu.hp - e.n); const [cx, cy] = C(tg); addNum(Vs, { x: cx, y: cy - 6, s: String(e.n), col: PAL.lila0, t: 0 }); });
    } else if (e.e === 'mp') {
      at(tt, () => { const tg = U(e.u); const [cx, cy] = C(tg); addNum(Vs, { x: cx, y: cy + 2, s: '+' + e.n + ' ' + L(['MP', 'MP']), col: PAL.bla0, t: 0 }); });
    } else if (e.e === 'buff') {
      at(tt, () => { const tg = U(e.u); const [cx, cy] = C(tg); Vs.fx.push({ k: 'buff', b: e.b, x: cx, y: cy, t: 0 }); if (['protect', 'brave', 'haste', 'regen', 'taunt'].includes(e.b)) addNum(Vs, { x: cx, y: cy - 14, s: L(BUFFS[e.b]), col: PAL.kri0, t: 0, small: true }); else addNum(Vs, { x: cx, y: cy - 14, s: L(BUFFS[e.b]), col: PAL.lila0, t: 0, small: true }); });
    } else if (e.e === 'miss') {
      at(tt, () => { const tg = U(e.u); const [cx, cy] = C(tg); addNum(Vs, { x: cx, y: cy - 8, s: L(['Miss', 'Miss']), col: PAL.sten0, t: 0, small: true }); });
    } else if (e.e === 'ko') {
      at(tt + 0.15, () => { Vs.u[e.u].ko = true; Vs.u[e.u].hp = 0; play(U(e.u).side === 'm' ? 'hit' : 'fail', 0.5, 0.7); });
      t += 0.1;
    } else if (e.e === 'revive') {
      at(tt, () => { const vu = Vs.u[e.u]; vu.ko = false; vu.hp = e.n; const tg = U(e.u); const [cx, cy] = C(tg); Vs.fx.push({ k: 'heal', x: cx, y: cy + 10, t: 0 }); addNum(Vs, { x: cx, y: cy - 8, s: L(['Back up!', 'Uppe igen!']), col: PAL.gras0, t: 0, small: true }); play('heal', 0.7, 1.2); });
    } else if (e.e === 'skip') {
      at(tt, () => { const tg = U(e.u); const [cx, cy] = C(tg); addNum(Vs, { x: cx, y: cy - 10, s: e.b === 'sleep' ? 'Zzz' : L(['Stunned', 'Bedövad']), col: PAL.sten0, t: 0, small: true }); });
      t += 0.35;
    } else if (e.e === 'steal') {
      at(tt, () => { const tg = U(e.u); const [cx, cy] = C(tg); addNum(Vs, { x: cx, y: cy - 18, s: (e.n > 0 ? '+' : '') + e.n + ' ' + L(['gold', 'guld']), col: PAL.gul0, t: 0, small: true }); play('coins', 0.4); });
    } else if (e.e === 'wave') {
      t += 0.4;
      at(t, () => { Vs.banner = { s: e.boss ? L(['A boss appears!', 'En boss dyker upp!']) : L(['Wave {0}/{1}', 'Våg {0}/{1}'], e.n, B.waves.length), t: 0, boss: e.boss }; play(e.boss ? 'fail' : 'board_new', 0.6); for (const u of B.units) if (u.side === 'm') { Vs.u[u.id] = { hp: u.hp, mp: 0, ko: false, a: 1, lunge: 0, pose: 0, hurt: 0, appear: 0, enter: 1, delay: 0.45 + u.slot * 0.08 }; } });
      t += 1.3;   // bannern först, sedan går monstren in från vänster (rapporten a1)
    } else if (e.e === 'win' || e.e === 'lose' || e.e === 'flee') {
      t += 0.3;
      at(t, () => { Vs.end = e.e; Vs.endT = 0; play(e.e === 'win' ? 'success' : 'fail', 0.8); });
    }
  }
  const total = Math.max(t + 0.25, dur + 0.1);
  Vs.busy = Math.max(Vs.busy, total);
  // statistik och dagens uppgifter från det som hände
  if (actor?.side === 'h') {
    const a = evs.find((e) => e.e === 'act');
    if (a?.k === 'limit') bumpDaily('limit2');
    const weak = evs.filter((e) => e.e === 'dmg' && e.weak).length; if (weak) bumpDaily('weak3', weak);
    const heals = evs.filter((e) => e.e === 'heal').length; if (heals) bumpDaily('heal5', heals);
  }
}
const SPECIAL_N = {
  charge: ['Charge', 'Rusning'], steal: ['Snatch', 'Ryck'], sting: ['Sting', 'Stick'], roots: ['Grasping Roots', 'Gripande rötter'], tongue: ['Tongue Lash', 'Tungsnärt'],
  flame: ['Flame', 'Låga'], spores: ['Sleepy Spores', 'Sömnsporer'], chill: ['Chill', 'Köld'], venom: ['Venom Spray', 'Giftregn'], dive: ['Dive', 'Störtdyk'], zap: ['Zap', 'Stöt'],
  ink: ['Ink Cloud', 'Bläckmoln'], breath: ['Fire Breath', 'Eldande'], beam: ['Sky Beam', 'Himlastråle'],
};
const specialName = (k) => L(SPECIAL_N[k] || ['Attack', 'Anfall']);

// ======================================================================= RITNINGEN
const BUFF_COL = { protect: PAL.bla1, brave: PAL.rod1, haste: PAL.gul1, regen: PAL.gras1, taunt: PAL.glod1, guard: PAL.sten1, weak: PAL.lila1, sleep: PAL.vit2, poison: PAL.lila2, stun: PAL.gul0, slow: PAL.sten2 };
function buffPips(c, u, x, y) {
  const ks = Object.keys(u.b || {}); let i = 0;
  for (const k of ks) { if (!BUFF_COL[k]) continue; rect(c, x + i * 5, y, 4, 4, PAL.kontur); rect(c, x + i * 5 + 1, y + 1, 2, 2, BUFF_COL[k]); i++; }
}
// ---------- genombrotten: egen färg, rörelse och effekt per klass (rapporten a3) ----------
// Ingen zoom: pixelstilen tillåter bara heltalsförstoring, så scenen mörknar i stället och hjälten står i ljuset.
const LIM_COL = { aegis: 'gul0', starfall: 'lila0', sanctuary: 'pap0', flurry: 'lila2', storm: 'gras0', quake: 'rod0', anthem: 'bla0' };
const LIM_RGB = { aegis: '255,214,90', starfall: '196,160,255', sanctuary: '255,248,236', flurry: '150,110,200', storm: '160,230,120', quake: '255,120,90', anthem: '140,200,255' };
const limEnv = (t) => Math.min(1, t / 0.15) * Math.min(1, Math.max(0, (1.2 - t) / 0.3));
const limFlash = (id, f) => `rgba(${LIM_RGB[id] || '255,248,236'},${Math.min(0.7, f * 2.4).toFixed(2)})`;
const ease = (k) => 1 - (1 - k) * (1 - k);
// hjältens rörelse: dy uppåt, dx i sidled, ghosts = efterbilder [dx, alpha]
function limHero(L0) {
  const t = L0.t;
  switch (L0.id) {
    case 'aegis': return { dy: t < 0.3 ? Math.round(Math.sin(t / 0.3 * Math.PI / 2) * 14) : t < 0.36 ? Math.round(14 * (1 - (t - 0.3) / 0.06)) : 0, pose: t < 0.36 ? 3 : 7 };   // hoppar och slår i marken
    case 'starfall': case 'sanctuary': case 'anthem': return { dy: Math.round(Math.min(1, t / 0.25) * 3 * limEnv(t)), pose: 4 };   // lyfter staven och svävar lite
    case 'flurry': return { dy: 0, dx: t > 0.1 && t < 0.8 ? -Math.round(Math.sin((t - 0.1) / 0.7 * Math.PI) * 16) : 0, pose: 3, ghosts: t > 0.1 && t < 0.8 ? [[-6, 0.35], [-12, 0.2]] : null };
    case 'storm': return { dy: 0, pose: t < 0.5 ? 3 : 0 };
    case 'quake': return { dy: t < 0.25 ? Math.round(t / 0.25 * 6) : 0, pose: 3 };
  }
  return { dy: 0 };
}
function drawLimit(c, Vs, list, ox, oy, top, w) {
  const L0 = Vs.lim, t = L0.t, col = PAL[LIM_COL[L0.id] || 'gul0'], k = limEnv(t);
  const hs = list.filter((e) => e.u.side === 'h' && !Vs.u[e.u.id]?.ko).map((e) => [e.f[0] + ox, e.f[1] + oy, e.u]);
  const ms = list.filter((e) => e.u.side === 'm' && !Vs.u[e.u.id]?.ko).map((e) => [e.f[0] + ox, e.f[1] + oy]);
  const me = hs.find((h) => h[2].id === L0.u);
  const mx0 = ms.length ? Math.min(...ms.map((m) => m[0])) - 16 : ox + 20, mx1 = ms.length ? Math.max(...ms.map((m) => m[0])) + 16 : ox + w / 2;
  c.save();
  // ljuset kring hjälten: en ring i klassens färg vid fötterna
  if (me) { const r = 10 + Math.round(Math.sin(t * 12)), a = k; c.globalAlpha = a; for (let i = 0; i < 20; i++) { const an = i / 20 * Math.PI * 2; c.fillStyle = col; c.fillRect(Math.round(me[0] + Math.cos(an) * r), Math.round(me[1] + Math.sin(an) * r * 0.35), 2, 1); } c.globalAlpha = 1; }
  if (L0.id === 'aegis' && me && t > 0.36) {   // stötvåg längs marken när skölden slår ner
    if (!L0.shook) { L0.shook = 1; Vs.shake = 0.3; }
    const R = (t - 0.36) * 170; c.globalAlpha = Math.max(0, 1 - (t - 0.36) / 0.6);
    for (let i = 0; i < 36; i++) { const an = i / 36 * Math.PI * 2; c.fillStyle = i % 2 ? col : PAL.vit; c.fillRect(Math.round(me[0] + Math.cos(an) * R), Math.round(me[1] + Math.sin(an) * R * 0.3), 2, 1); }
  } else if (L0.id === 'starfall' && t > 0.2) {   // stjärnor faller över fienderna
    for (let i = 0; i < 12; i++) { const sx = Math.round(mx0 + ((i * 53) % 100) / 100 * (mx1 - mx0)), sy = Math.round(top + ((t - 0.2) * 220 + i * 29) % 110); c.globalAlpha = k; c.fillStyle = i % 3 ? col : PAL.gul0; c.fillRect(sx - 1, sy, 3, 1); c.fillRect(sx, sy - 1, 1, 3); c.fillStyle = PAL.vit; c.fillRect(sx, sy, 1, 1); }
  } else if (L0.id === 'sanctuary') {   // ljuspelare över varje hjälte och gnistor som stiger
    for (const [hx, hy] of hs) { c.globalAlpha = 0.35 * k; c.fillStyle = col; c.fillRect(Math.round(hx - 5), top, 10, Math.round(hy - top)); c.globalAlpha = k; for (let i = 0; i < 4; i++) { const py = Math.round(hy - ((t * 60 + i * 11) % 44)); c.fillRect(Math.round(hx - 4 + ((i * 7) % 9)), py, 1, 2); } }
  } else if (L0.id === 'flurry' && t > 0.15) {   // snabba hugg över fienderna
    for (let i = 0; i < 6; i++) { const ti = 0.15 + i * 0.1; if (t < ti || t > ti + 0.18) continue; const m = ms[i % Math.max(1, ms.length)]; if (!m) break; c.globalAlpha = 1 - (t - ti) / 0.18; c.fillStyle = i % 2 ? col : PAL.vit; for (let j = 0; j < 12; j++) c.fillRect(Math.round(m[0] - 8 + j * (i % 2 ? 1.4 : -1.4) + (i % 2 ? 0 : 16)), Math.round(m[1] - 22 + j * 1.6), 2, 1); }
  } else if (L0.id === 'storm' && t > 0.3) {   // pilregn snett över fienderna
    for (let i = 0; i < 16; i++) { const ax = Math.round(mx0 + ((i * 37) % 100) / 100 * (mx1 - mx0) + ((t - 0.3) * 260 + i * 17) % 40 - 20), ay = Math.round(top + ((t - 0.3) * 300 + i * 23) % 100); c.globalAlpha = k; c.fillStyle = PAL.tra1 || col; c.fillRect(ax, ay, 1, 1); c.fillRect(ax - 1, ay - 1, 1, 1); c.fillRect(ax - 2, ay - 2, 1, 1); c.fillStyle = col; c.fillRect(ax + 1, ay + 1, 1, 1); }
  } else if (L0.id === 'quake' && me && t > 0.25) {   // marken spricker från hjälten mot fienderna
    if (!L0.shook) { L0.shook = 1; Vs.shake = 0.45; }
    const len = Math.min(1, (t - 0.25) / 0.35), x1 = me[0] - (me[0] - mx0) * len; c.globalAlpha = k;
    for (let xx = me[0]; xx > x1; xx -= 2) { const yy = Math.round(me[1] + Math.sin(xx * 0.7) * 2); c.fillStyle = PAL.kontur; c.fillRect(Math.round(xx), yy, 2, 1); c.fillStyle = col; c.fillRect(Math.round(xx), yy - 1, 2, 1); }
    for (const [fx, fy] of ms) if (len >= 1) { c.fillStyle = PAL.tra2; for (let i = 0; i < 5; i++) c.fillRect(Math.round(fx - 6 + i * 3), Math.round(fy - ((t * 40 + i * 5) % 12)), 1, 1); }
  } else if (L0.id === 'anthem') {   // noter stiger kring hjältarna
    for (const [hx, hy] of hs) for (let i = 0; i < 2; i++) { const nx = Math.round(hx - 8 + i * 14 + Math.sin(t * 6 + i) * 2), ny = Math.round(hy - 18 - ((t * 40 + i * 13) % 30)); c.globalAlpha = k; c.fillStyle = col; c.fillRect(nx, ny, 2, 2); c.fillRect(nx + 1, ny - 5, 1, 5); c.fillRect(nx + 2, ny - 5, 2, 1); }
  }
  c.restore();
}

// pekande pil över ett mål
function arrow(c, x, y) {
  const b = Math.round(Math.sin(G.t * 8) * 2);
  rect(c, x - 3, y - 8 + b, 7, 3, PAL.kontur); rect(c, x - 2, y - 5 + b, 5, 2, PAL.kontur); rect(c, x - 1, y - 3 + b, 3, 2, PAL.kontur);
  rect(c, x - 2, y - 7 + b, 5, 1, PAL.gul1); rect(c, x - 1, y - 5 + b, 3, 1, PAL.gul1); rect(c, x, y - 3 + b, 1, 1, PAL.gul1);
}

SCR.battle = (c, dt) => drawBattle(c, dt);
export function drawBattle(c, dt) {
  const B = S.battle;
  if (!B) { G.go('guild'); return; }
  const x = V.cx, w = V.cw, Vs = vis(B);
  rect(c, 0, 0, V.W, V.H, '#1e1a2e');
  // ---------- tiden: spela upp kön, låt monster agera, auto ----------
  Vs.t += dt;
  while (Vs.q.length && Vs.q[0].t <= Vs.t) Vs.q.shift().fn();
  Vs.q.sort((a, b) => a.t - b.t);
  Vs.busy = Math.max(0, Vs.busy - dt);
  for (const k in Vs.u) { const vu = Vs.u[k]; if (vu.hurt > 0) vu.hurt -= dt; if (vu.appear > 0) { vu.appear = Math.max(0, vu.appear - dt * 2); vu.a = 1 - vu.appear; } if (vu.delay > 0) vu.delay -= dt; else if (vu.enter > 0) vu.enter = Math.max(0, vu.enter - dt / 0.6); vu.lt = (vu.lt || 0) + dt; }
  Vs.fx = Vs.fx.filter((f) => (f.t += dt) < 0.6);
  Vs.nums = Vs.nums.filter((n) => (n.t += dt) < 1.1);
  if (Vs.banner) { Vs.banner.t += dt; if (Vs.banner.t > 1.4) Vs.banner = null; }
  if (Vs.label) { Vs.label.t += dt; if (Vs.label.t > 1.0) Vs.label = null; }
  if (Vs.shake > 0) Vs.shake -= dt;
  if (Vs.flash > 0) Vs.flash -= dt;
  if (Vs.lim && (Vs.lim.t += dt) > 1.25) Vs.lim = null;
  if (Vs.wait > 0) Vs.wait -= dt;
  const cur = current(B);
  const idle = !Vs.busy && !Vs.q.length && Vs.wait <= 0 && !B.over;
  if (idle && cur?.side === 'm') { const snap = B.units.slice(); playEvents(B, monsterAct(B), w, snap); Vs.wait = 0.25; persist(); }
  else if (idle && cur?.side === 'h' && Vs.auto && !Vs.pick && !Vs.skillOpen) { doCmd(B, autoCmd(B), w); }
  if (Vs.end) Vs.endT = (Vs.endT || 0) + dt;

  // ---------- rubrik ----------
  let y = V.top + 2;
  text(c, fit(qTitle(B.q), w - 100), x + 6, y + 2, { color: PAL.pap0 });
  text(c, L(REGIONS[B.q.r].name) + ' · ' + L(['Wave {0}/{1}', 'Våg {0}/{1}'], B.wave + 1, B.waves.length), x + 6, y + 12, { color: PAL.kri1 });
  if (!B.over) {
    button(c, x + w - 60, y + 1, 56, 22, L(['Auto', 'Auto']), () => { Vs.auto = !Vs.auto; S.seen.autoOn = Vs.auto ? 1 : 0; Vs.pick = null; Vs.skillOpen = false; persist(); G.st8(Vs.auto ? 'auto_pa' : 'auto_av'); }, { kind: Vs.auto ? 'go' : 'dark', icon: 'sword' });
    button(c, x + w - 90, y + 1, 24, 22, '…', () => G.show('flee'), { kind: 'dark' });
    G.rects.auto = { x: x + w - 60, y: y + 1, w: 56, h: 22 };
    G.rects.more = { x: x + w - 90, y: y + 1, w: 24, h: 22 };
  }
  y += 26;
  // ---------- turordningen ----------
  const nxt = L(['Next', 'Tur']), lw = Math.min(64, Math.max(34, textW(nxt) + 10));   // etiketten får plats på alla språk
  const ord = B.over ? [] : order(B, Math.floor((w - lw - 6) / 22));
  text(c, nxt, x + 6, y + 5, { color: PAL.sten1 });
  // raden glider ett steg åt vänster när turen går vidare, och den som föll tonas bort (rapporten a5)
  const O = Vs.ord || (Vs.ord = { list: ord, off: 0, gone: [] });
  if (O.list.join() !== ord.join()) {
    const n = Math.min(O.list.length, ord.length);
    if (n > 1 && O.list.slice(1, n).join() === ord.slice(0, n - 1).join()) { O.off = 22; O.gone.push({ id: O.list[0], i: 0, t: 0, slide: true }); }
    else O.list.forEach((id, i) => { if (!ord.includes(id) && unit(B, id)) O.gone.push({ id, i, t: 0 }); });
    O.list = ord;
  }
  O.off = Math.max(0, O.off - dt * 22 / 0.22);
  O.gone = O.gone.filter((g) => (g.t += dt) < 0.3);
  const cell = (u, bx, hi, a = 1) => {
    c.save(); c.globalAlpha = a;
    rect(c, bx - 1, y - 1, 22, 22, hi ? PAL.gul1 : PAL.kontur);
    rect(c, bx, y, 20, 20, u.side === 'h' ? PAL.kri3 : PAL.rod3);
    if (u.side === 'h') portrait(c, u, bx, y + 1);
    else {   // de stora monstren visar ansiktet (MON.face), de små hela figuren
      const im = monSpr(u.type, 0), s = monSize(u.type), fc = MON[u.type]?.face; c.beginPath(); c.rect(bx, y, 20, 20); c.clip();
      if (fc) c.drawImage(im, Math.round(bx + 10 - fc[0] - 2), Math.round(y + 10 - fc[1] - 2));
      else c.drawImage(im, Math.round(bx + 10 - s.w / 2), Math.round(y + 1 - Math.max(0, (s.h - 22) * 0.15)));
    }
    c.restore();
  };
  c.save(); c.beginPath(); c.rect(x + lw - 1, y - 1, w - lw - 2, 22); c.clip();
  ord.forEach((id, i) => cell(unit(B, id), x + lw + i * 22 + Math.round(O.off), i === 0 && O.off < 4));
  for (const g of O.gone) { const u = unit(B, g.id); if (u) cell(u, x + lw + g.i * 22 - (g.slide ? Math.round(22 - O.off) : 0), g.slide, Math.max(0, 1 - g.t / 0.3)); }
  c.restore();
  y += 26;
  // ---------- scenen ----------
  const nH = B.units.filter((u) => u.side === 'h').length;
  const extra = Math.max(0, Math.min(80, (V.H - V.bot - 78) - (y + SH + 6 + nH * 26)));
  const top0 = y, sy = y, sh = Vs.shake > 0 ? Math.round(Math.sin(G.t * 70) * 2) : 0;
  SC.h = SH + extra; SC.gy = Math.round(SC.h * 0.42);
  c.save(); c.beginPath(); c.rect(x, top0, w, SH + extra); c.clip();
  drawLand(c, x + sh, sy, w, B.q.r, SC.h);
  if (Vs.lim) rect(c, x, top0, w, SH + extra, `rgba(26,16,34,${(0.55 * limEnv(Vs.lim.t)).toFixed(2)})`);   // scenen mörknar, figurerna lyser
  // allt sorteras efter fötterna så att de främre ritas över de bakre
  const list = B.units.filter((u) => { const vu = Vs.u[u.id]; return vu && !(u.side === 'm' && vu.ko && (vu.koT = (vu.koT || 0) + dt) > 0.6); }).map((u) => ({ u, f: feet(B, u, w) })).sort((a, b) => a.f[1] - b.f[1]);
  const pickList = Vs.pick ? Vs.pick.list : [];
  for (const { u, f } of list) {
    const vu = Vs.u[u.id];
    let [fx, fy] = f; fx += x + sh; fy += sy;
    if (u.side === 'h') {
      const lunge = vu.lunge ? Math.round(Math.sin(Math.min(1, (vu.lt || 0) / 0.45) * Math.PI) * 12) : 0;
      const won = Vs.end === 'win';
      const mine = u.id === B.cur && !B.over && !Vs.busy && !vu.ko;
      if (mine) { const g = Math.floor(G.t * 4) % 2 ? PAL.gul0 : PAL.gul1; rect(c, fx - 10, fy - 3, 20, 1, PAL.kontur); rect(c, fx - 10, fy - 2, 20, 1, g); rect(c, fx - 13, fy - 1, 26, 3, g); rect(c, fx - 10, fy + 2, 20, 1, g); rect(c, fx - 10, fy + 3, 20, 1, PAL.kontur); }
      shadow(c, fx, fy, 9, 2);
      const pose = won ? 8 : vu.ko ? 0 : vu.hurt > 0 ? 5 : vu.pose || (u.b.guard ? 7 : u.id === B.cur && !B.over ? 0 : 0);
      const step = !vu.ko && !won && !vu.pose && u.id === B.cur && !B.over ? Math.round(Math.sin(G.t * 6) * 1) : 0;
      if (vu.ko) drawHeroAt(c, u, fx, fy, { ko: true, alpha: 0.85 });
      const lm = Vs.lim && Vs.lim.u === u.id && !vu.ko ? limHero(Vs.lim) : null;
      if (lm?.ghosts) for (const [gx, ga] of lm.ghosts) drawHeroAt(c, u, fx + gx, fy, { pose: 3, alpha: ga });
      if (!vu.ko && lm) drawHeroAt(c, u, fx - lunge + (lm.dx || 0), fy - lm.dy, { pose: lm.pose ?? pose });
      else if (vu.ko) { /* ritad ovan */ }
      else drawHeroAt(c, u, fx - lunge + (vu.hurt > 0 ? 2 : 0), fy - (won ? Math.abs(Math.round(Math.sin(G.t * 8 + u.slot) * 3)) : 0) + step, { pose, blink: Math.floor(G.t * 0.7 + u.slot) % 7 === 0, alpha: vu.hurt > 0 && Math.floor(G.t * 20) % 2 ? 0.55 : undefined });
      if (!vu.ko) buffPips(c, u, fx - 10, fy - 52);
      if (mine) { const ny = fy - 62 + Math.round(Math.sin(G.t * 6) * 1.5); for (let k = 0; k < 4; k++) { rect(c, fx - 4 + k, ny + k, 9 - k * 2, 1, PAL.gul0); rect(c, fx - 5 + k, ny + k, 1, 1, PAL.kontur); rect(c, fx + 4 - k, ny + k, 1, 1, PAL.kontur); } rect(c, fx - 5, ny - 1, 11, 1, PAL.kontur); }
      if (pickList.includes(u.id)) { arrow(c, fx, fy - 52); hit(fx - 14, fy - 50, 28, 52, () => pickTarget(B, u.id, w)); G.rects['tgt' + pickList.indexOf(u.id)] = { x: fx - 14, y: fy - 50, w: 28, h: 52 }; }
    } else {
      if (vu.wait || vu.delay > 0) continue;
      fx -= Math.round((vu.enter || 0) ** 2 * 90);   // går in från vänster
      const s = monSize(u.type), fly = monFly(u.type) ? 12 + Math.round(Math.sin(G.t * 4 + u.slot) * 2) : 0;
      const lunge = vu.lunge ? Math.round(Math.sin(Math.min(1, (vu.lt || 0) / 0.45) * Math.PI) * 12) : 0;
      shadow(c, fx, fy, Math.max(5, s.w / 3), Math.max(1, Math.round(s.w / 16)));
      const im = monSpr(u.type, Math.floor(G.t * (vu.enter > 0 ? 9 : 2.5) + u.slot) % 2);
      c.save();
      let a = vu.a ?? 1;
      if (vu.ko) a *= Math.max(0, 1 - (vu.koT || 0) / 0.6);
      else if (vu.hurt > 0 && Math.floor(G.t * 20) % 2) a *= 0.45;
      if (u.type === 'wisp' || u.type === 'bogwraith') a *= 0.9;
      c.globalAlpha = a;
      const mx = Math.round(fx - s.w / 2 + lunge - (vu.hurt > 0 ? 2 : 0)), my = Math.round(fy - s.h + 2 - fly + (vu.ko ? (vu.koT || 0) * 12 : 0));
      if (vu.ko) { c.globalCompositeOperation = 'source-over'; }
      c.drawImage(im, mx, my);
      c.restore();
      if (!vu.ko) {
        const bw = Math.max(14, Math.min(u.boss ? 60 : 40, s.w - 4)), bx = Math.round(fx - bw / 2), by = my - 5;
        rect(c, bx - 1, by, bw + 2, 4, PAL.kontur); rect(c, bx, by + 1, Math.round(bw * Math.max(0, vu.hp) / u.mhp), 2, vu.hp / u.mhp > 0.35 ? PAL.rod1 : PAL.glod1);
        buffPips(c, u, bx, by - 6);
        if (u.id === B.cur && !B.over) rect(c, fx - 1, by - 10, 3, 3, PAL.rod1);
      }
      if (pickList.includes(u.id)) { arrow(c, fx, my - 6); hit(fx - s.w / 2 - 4, my - 6, s.w + 8, s.h + 10, () => pickTarget(B, u.id, w)); G.rects['tgt' + pickList.indexOf(u.id)] = { x: fx - s.w / 2 - 4, y: my - 6, w: s.w + 8, h: s.h + 10 }; }
    }
  }
  // effekter
  if (Vs.lim) drawLimit(c, Vs, list, x + sh, sy, top0, w);
  for (const e of Vs.fx) drawFx(c, e, x + sh, sy);
  for (const n of Vs.nums) {
    if (n.t < 0) continue;
    const yy = sy + n.y - Math.min(1, n.t * 3) * 10 - n.t * 4;
    text(c, n.s, x + sh + n.x, yy, { align: 'c', color: n.col, outline: PAL.kontur, scale: n.big ? 2 : 1 });
    if (n.sub) text(c, n.sub, x + sh + n.x, yy - 10, { align: 'c', color: PAL.gul0, outline: PAL.kontur });
  }
  if (Vs.flash > 0) rect(c, x, top0, w, SH + extra, Vs.lim ? limFlash(Vs.lim.id, Vs.flash) : `rgba(255,248,236,${Math.min(0.8, Vs.flash * 1.2).toFixed(2)})`);
  // namnet på det som görs
  if (Vs.label) { const s = Vs.label.s, bw = textW(s) + 14, ly = Math.max(top0 + 3, sy + 6 - Math.min(extra, 30)); panel(c, x + w / 2 - bw / 2, ly, bw, 15, Vs.label.lim ? 'gold' : Vs.label.side === 'm' ? 'dark' : 'teal'); text(c, s, x + w / 2, ly + 3, { align: 'c', color: Vs.label.lim ? PAL.ink : Vs.label.side === 'm' ? PAL.rod0 : PAL.ink }); }
  if (Vs.banner) { const s = Vs.banner.s, bw = textW(s, 2) + 20; panel(c, x + w / 2 - bw / 2, sy + 30, bw, 24, Vs.banner.boss ? 'dark' : 'pap'); text(c, s, x + w / 2, sy + 34, { align: 'c', color: Vs.banner.boss ? PAL.rod0 : PAL.ink, scale: 2 }); }
  if (Vs.end && Vs.endT > 0.2) {
    const s = Vs.end === 'win' ? L(['Victory!', 'Seger!']) : Vs.end === 'lose' ? L(['Defeated…', 'Besegrade…']) : L(['You ran away', 'Ni flydde']);
    const bw = textW(s, 2) + 24; panel(c, x + w / 2 - bw / 2, sy + 40, bw, 26, Vs.end === 'win' ? 'gold' : 'dark'); text(c, s, x + w / 2, sy + 45, { align: 'c', color: Vs.end === 'win' ? PAL.ink : PAL.rod0, scale: 2 });
  }
  c.restore();
  rect(c, x, top0 + SH + extra, w, 1, PAL.kontur);
  y = top0 + SH + extra + 4;
  // ---------- hjältarna ----------
  const hs = B.units.filter((u) => u.side === 'h');
  for (const u of hs) {
    const vu = Vs.u[u.id], me = u.id === B.cur && !B.over, rh = 24;
    panel(c, x + 3, y, w - 6, rh, me ? 'gold' : vu.ko ? 'dark' : 'pap');
    portrait(c, u, x + 5, y + 3);
    const ink = vu.ko ? PAL.sten2 : PAL.ink;
    text(c, fit(u.name, 62), x + 27, y + 3, { color: ink });
    text(c, vu.ko ? L(['Fallen', 'Fallen']) : L(['Lv {0}', 'Nv {0}'], u.lvl), x + 27, y + 13, { color: vu.ko ? PAL.rod0 : PAL.tra3 });
    // liv (grönt), magi (blått) och genombrottet (guld, blinkar när det är fullt)
    const mx = x + 92, mw = w - 98 - 30, half = Math.floor((mw - 26) / 2);
    meter(c, mx, y + 3, mw, 6, vu.hp / u.mhp, vu.hp / u.mhp > 0.35 ? 'gras' : 'rod');
    text(c, `${Math.max(0, Math.round(vu.hp))}`, mx + mw + 3, y + 2, { color: ink });
    meter(c, mx, y + 13, half, 4, u.mmp ? u.mp / u.mmp : 0, 'vat');
    text(c, `${u.mp}`, mx + half + 2, y + 11, { color: PAL.bla2 });
    const full = u.lim >= 100, lx = mx + half + 24, lw = mx + mw + 26 - lx;
    meter(c, lx, y + 13, lw, 4, u.lim / 100, full ? 'rod' : 'gul');
    if (full && Math.floor(G.t * 4) % 2) rect(c, lx - 1, y + 12, lw + 2, 6, PAL.gul0), meter(c, lx, y + 13, lw, 4, 1, 'rod');
    if (!vu.ko) buffPips(c, u, x + 27, y + rh - 4);
    if (pickList.includes(u.id)) { arrow(c, x + 15, y + 3); hit(x + 3, y, w - 6, rh, () => pickTarget(B, u.id, w)); }
    y += rh + 2;
  }
  // ---------- kommandona ----------
  const by = Math.max(y + 4, V.H - V.bot - 70);
  if (B.over) { if (Vs.end && Vs.endT > 1.2 && !Vs.busy) { button(c, x + 30, by + 14, w - 60, 26, L(['Continue', 'Fortsätt']), () => endBattle(B), { kind: 'go' }); G.rects.cont = { x: x + 30, y: by + 14, w: w - 60, h: 26 }; } }
  else if (cur?.side === 'h' && !Vs.busy && !Vs.q.length && !Vs.auto) drawCommands(c, B, cur, x, by, w);
  else if (Vs.auto) text(c, L(['Auto battle is on. Tap Auto to take over.', 'Automatisk strid. Tryck Auto för att ta över.']), x + w / 2, by + 24, { align: 'c', color: PAL.sten1 });
}

function drawCommands(c, B, u, x, y, w) {
  const Vs = vis(B);
  if (Vs.pick) {
    const s = Vs.pick.hint;
    text(c, s, x + w / 2, y + 6, { align: 'c', color: PAL.gul0 });
    button(c, x + w / 2 - 40, y + 26, 80, 22, L(['Back', 'Tillbaka']), () => { Vs.pick = null; }, { kind: 'wood' });
    return;
  }
  if (Vs.skillOpen) { drawSkills(c, B, u, x, y, w); return; }
  const bw = Math.floor((w - 16) / 3), bh = 28, gx = x + 5;
  text(c, L(['{0}’s turn', '{0}s tur'], u.name), x + 6, y - 9, { color: PAL.gul1 });
  const potLeft = B.pot - B.potUsed, full = u.lim >= 100;
  const cmds = [
    [L(['Attack', 'Anfall']), 'sword', () => choose(B, { k: 'attack' }, 'foe'), 'go', false],
    [L(['Skills', 'Färdigheter']), 'book', () => { Vs.skillOpen = true; }, 'teal', !u.sk.length],
    [L(['Guard', 'Försvar']), 'armor', () => doCmd(B, { k: 'defend' }, w), 'wood', false],
    [L(['Potion ({0})', 'Dryck ({0})'], potLeft), 'potion', () => choose(B, { k: 'item' }, 'any'), 'pap', potLeft <= 0],
    [full ? L(['Limit', 'Genombrott']) : L(['Limit {0}%', 'Genombrott {0} %'], Math.floor(u.lim)), 'star', () => { const Lm = LIMITS[CLASSES[u.cls].lim]; choose(B, { k: 'limit' }, Lm.t === 'foe' ? 'foe' : ''); }, full ? 'red' : 'dark', !full],
  ];
  cmds.forEach(([lab, ic, fn, kind, dis], i) => {
    const r = i < 3 ? 0 : 1, col = i < 3 ? i : i - 3, bx = r === 0 ? gx + col * (bw + 3) : gx + col * Math.floor((w - 13) / 2 + 3), bww = r === 0 ? bw : Math.floor((w - 13) / 2);
    button(c, bx, y + r * (bh + 4), bww, bh, fit(lab, bww - 22), fn, { kind, icon: ic, disabled: dis, onDisabled: i === 4 ? () => { Vs.msg = L(['The limit bar fills when heroes deal and take damage.', 'Genombrottet laddas när hjältarna slår och blir träffade.']); Vs.msgT = G.t; } : null });
    G.rects['cmd' + i] = { x: bx, y: y + r * (bh + 4), w: bww, h: bh };
  });
  if (Vs.msg && G.t - Vs.msgT < 2.5) text(c, Vs.msg, x + w / 2, y + 66, { align: 'c', color: PAL.gul0 });
}
function drawSkills(c, B, u, x, y, w) {
  const Vs = vis(B);
  const top = Math.min(y, V.H - V.bot - 30 - u.sk.length * 22 - 6);
  panel(c, x + 3, top - 4, w - 6, u.sk.length * 22 + 34, 'dark');
  block(); hit(x + 3, top - 4, w - 6, u.sk.length * 22 + 34, null, { quiet: true });
  u.sk.forEach((id, i) => {
    const s = SKILLS[id], ok = canUse(B, u, { k: 'skill', id }), yy = top + i * 22;
    button(c, x + 7, yy, w - 14, 20, '', () => { Vs.skillOpen = false; choose(B, { k: 'skill', id }, s.t === 'foe' ? 'foe' : s.t === 'ally' ? 'ally' : s.t === 'dead' ? 'dead' : ''); }, { kind: 'pap', disabled: !ok });
    text(c, fit(L(s.n), 90), x + 12, yy + 3, { color: ok ? PAL.ink : PAL.sten2 });
    text(c, `${s.mp} ${L(['MP', 'MP'])}`, x + w - 12, yy + 3, { align: 'r', color: ok ? PAL.bla2 : PAL.sten2 });
    text(c, fit(L(s.d), w - 150), x + 104, yy + 3, { color: ok ? PAL.tra3 : PAL.sten2 });
    G.rects['skill' + i] = { x: x + 7, y: yy, w: w - 14, h: 20 };
  });
  button(c, x + w / 2 - 40, top + u.sk.length * 22 + 4, 80, 20, L(['Back', 'Tillbaka']), () => { Vs.skillOpen = false; }, { kind: 'wood' });
}
// ett kommando som behöver ett mål: pilar över målen, tryck för att välja
function choose(B, cmd, t) {
  const Vs = vis(B), u = current(B);
  if (!t) { doCmd(B, cmd, V.cw); return; }
  const list = targetsFor(B, u, t).map((x) => x.id);
  if (!list.length) return;
  if (list.length === 1 && t !== 'any') { doCmd(B, { ...cmd, tgt: list[0] }, V.cw); return; }
  Vs.pick = { cmd, list, hint: t === 'foe' ? L(['Tap an enemy', 'Tryck på en fiende']) : t === 'dead' ? L(['Tap a fallen hero', 'Tryck på en fallen hjälte']) : L(['Tap a hero', 'Tryck på en hjälte']) };
}
function pickTarget(B, id, w) { const Vs = vis(B); if (!Vs.pick) return; const cmd = { ...Vs.pick.cmd, tgt: id }; Vs.pick = null; doCmd(B, cmd, w); }
function doCmd(B, cmd, w) {
  if (!cmd) return;
  const snap = B.units.slice();
  const evs = heroAct(B, cmd);
  if (!evs.length) return;
  playEvents(B, evs, w, snap);
  vis(B).wait = 0.2;
  persist();
  if (cmd.k === 'limit') G.st8('genombrott');
  G.onBattleCmd?.(cmd);
}
// räddningen: fly från striden (frågas först)
G.flee = () => doFlee();
export function doFlee() { const B = S.battle; if (!B || B.over) return; const snap = B.units.slice(); playEvents(B, flee(B), V.cw, snap); persist(); G.st8('flydde'); }
function endBattle(B) {
  const e = finishBattle();
  VIS = null;
  G.go('guild');
  if (e) G.onBattleDone?.(e, B);
}

// effekter vid målet
function drawFx(c, e, x0, y0) {
  const x = x0 + e.x, y = y0 + e.y, t = e.t;
  if (e.k === 'swing') {   // ljusbågen från vapnet uppe till framåt (vänster), tonas bort
    const n = Math.min(9, Math.floor(t / 0.012) + 1), fade = t > 0.12;
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 - i / 8 * Math.PI / 2 - 0.15, r = 15; if (fade && i < (t - 0.12) / 0.02) continue; rect(c, Math.round(x - 12 + Math.cos(a) * r), Math.round(y + 2 + Math.sin(a) * r), 2, 1, i > 6 ? PAL.vit : i % 2 ? PAL.vit1 : PAL.vit); }
    return;
  }
  if (e.k === 'slash') { const n = Math.min(5, Math.floor(t / 0.04)); for (let i = 0; i < n; i++) rect(c, x - 6 + i * 3, y - 6 + i * 3, 3, 2, i % 2 ? PAL.vit : PAL.sten0); }
  else if (e.k === 'fire') { for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, r = 3 + t * 22; rect(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7 - t * 8, 3, 3, k % 2 ? PAL.glod1 : PAL.gul1); } }
  else if (e.k === 'ice') { for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; for (let j = 0; j < 4; j++) rect(c, x + Math.cos(a) * j * 3 * Math.min(1, t * 5), y + Math.sin(a) * j * 3 * Math.min(1, t * 5), 2, 2, j % 2 ? PAL.vat0 : PAL.vit); } }
  else if (e.k === 'bolt') { if (t < 0.35) { let bx = x; for (let yy = y - 40; yy < y; yy += 4) { const nx = x + (Math.sin(yy * 7 + G.t * 40) * 4); rect(c, Math.min(bx, nx), yy, Math.abs(nx - bx) + 2, 4, PAL.gul0); bx = nx; } rect(c, x - 4, y - 2, 9, 5, PAL.vit); } }
  else if (e.k === 'holy') { const r = t * 30; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + t * 3; rect(c, x + Math.cos(a) * r, y + Math.sin(a) * r, 2, 2, PAL.gul0); } rect(c, x - 1, y - 20 + t * 10, 3, 24, `rgba(255,240,160,${Math.max(0, 0.7 - t)})`); }
  else if (e.k === 'heal') { for (let k = 0; k < 4; k++) { const yy = y - t * 30 - k * 5; rect(c, x - 5 + k * 3, yy, 3, 1, PAL.gras0); rect(c, x - 4 + k * 3, yy - 1, 1, 3, PAL.gras0); } }
  else if (e.k === 'buff') { const col = BUFF_COL[e.b] || PAL.kri0, r = 14 - t * 16; if (r > 0) for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + t * 4; rect(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, 2, 2, col); } }
}
void ELEMENTS; void wrap; void LINE; void blit; void A;
