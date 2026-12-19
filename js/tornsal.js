// Det ändlösa tornets sal (rapporten a203): en egen stridsbakgrund i stället för områdets. Samma uppbyggnad som de
// målade områdena (angsmark.js, sot.js): lager som går runt i sidled med bredden MW, ritade 1:1 utan utjämning.
//   Bakväggen: huggen sten i skift, pelare med kapitäl, vimplar och facklor, och höga bågfönster mot himlen.
//   Golvet: stenplattor i perspektiv med en röd löpare i mitten, som stigen på ängen.
// För varje tiotal våningar blir salen mörkare och högre: stenen kallnar, fönstren växer uppåt, och utsikten går från
// kullar och trädtoppar (våning 1–10) via moln under fönstret till natthimmel med stjärnor och måne (våning 41 och uppåt).
// Facklornas lågor rör sig; allt annat står still, så att figurerna syns tydligt.
import * as ART from './art.js';
import { ramp } from './form.js';
import { MW, lager } from './land.js';

const ARK = window.ARK;
export const hallTier = (floor) => Math.max(0, Math.min(4, Math.floor(((floor | 0) - 1) / 10)));
// stenen, golvet, löparen, vimplarna och himlen i fönstren för varje tiotal
const TIER = [
  { sten: 0x8c8577, golv: 0x958c7c, sky: [0x8ec8ee, 0xa8d6f2, 0xc8e6f6, 0xe2f2f8], vy: 'kullar', vimpel: 0xb8403a },
  { sten: 0x7a7480, golv: 0x847c82, sky: [0x6e9ad8, 0x8cb0e2, 0xb0c8ec, 0xd8dcec], vy: 'dal', vimpel: 0x3d7a84 },
  { sten: 0x686072, golv: 0x6e6676, sky: [0x3e3a78, 0x7a5a8c, 0xc07a86, 0xf0a878], vy: 'moln', vimpel: 0x6a3e8a },
  { sten: 0x504a64, golv: 0x575068, sky: [0x141838, 0x1c2248, 0x262e5c, 0x34406e], vy: 'natt', vimpel: 0x2e4a8c },
  { sten: 0x3e3852, golv: 0x453e58, sky: [0x0e0a20, 0x16102c, 0x1e1838, 0x2a2248], vy: 'mane', vimpel: 0xb08a30 },
];
const PEL = [0, 96, 192], FON = [48, 144, 240];   // pelarnas och fönstrens mitt (tre av varje på MW)
const GULD = [0xfff0a0, 0xf6d050, 0xd8a030, 0x9a6a20, 0x5a3a18];
const ELD = [0xfff8d0, 0xffe070, 0xffb040, 0xf0742c, 0xc8442a];
const dxw = (a, b) => { const d = Math.abs(a - b) % MW; return Math.min(d, MW - d); };

// var fönstret börjar och slutar (högre för varje tiotal)
const winTop = (H, tier) => Math.max(4, Math.round(H * (0.24 - 0.04 * tier)));
const winBot = (H) => Math.round(H * 0.74);
const torchY = (H) => Math.round(H * 0.56);

function utsikt(P, x0, yT, yB, ww, T, tier, seed) {
  // himlen i fönstret: rastrerade band uppifrån, och utsikten nertill
  const S = T.sky, hgt = yB - yT;
  for (let y = yT; y < yB; y++) for (let x = x0; x < x0 + ww; x++) {
    const v = (y - yT) / hgt * (S.length - 1), i = Math.floor(v), fr = v - i;
    P.px(x, y, fr > 0.7 || (fr > 0.4 && (x + y) % 2 === 0) ? S[Math.min(S.length - 1, i + 1)] : S[i]);
  }
  const r = ARK.rng(seed);
  if (T.vy === 'kullar') {   // kullar och trädtoppar strax under: gruppen är bara några våningar upp
    for (let x = x0; x < x0 + ww; x++) {
      const h1 = 7 + Math.round(Math.sin((x + seed) * 0.35) * 2), h2 = 4 + Math.round(Math.sin((x + seed) * 0.6 + 1) * 1.5);
      for (let y = yB - h1; y < yB; y++) P.px(x, y, y === yB - h1 ? 0x8ab88a : 0x6e9a72);
      for (let y = yB - h2; y < yB; y++) P.px(x, y, y === yB - h2 ? 0x5e8a4e : (x + y) % 3 ? 0x4a7440 : 0x3c6236);
    }
    P.px(x0 + 3, yT + 5, 0xfff8ec); P.rect(x0 + 2, yT + 6, 4, 1, 0xfff8ec); P.rect(x0 + ww - 7, yT + 10, 3, 1, 0xf0f4f6);
  } else if (T.vy === 'dal') {   // dalen långt ner, och ett moln i höjd med fönstret
    for (let x = x0; x < x0 + ww; x++) { const h1 = 3 + Math.round(Math.sin((x + seed) * 0.5) * 1.2); for (let y = yB - h1; y < yB; y++) P.px(x, y, y === yB - h1 ? 0x9ab8a4 : 0x7e9c90); }
    const cy = yB - Math.round(hgt * 0.4); P.rect(x0 + 2, cy, ww - 6, 2, 0xf4f4f6); P.rect(x0 + 4, cy - 1, ww - 12, 1, 0xffffff); P.rect(x0 + 3, cy + 2, ww - 8, 1, 0xccd4e4);
  } else {   // molnhav under fönstret, och stjärnor över
    const M = T.vy === 'moln' ? [0xf8d8c0, 0xe0a8a0, 0xb07a8c] : T.vy === 'natt' ? [0x6a7aa8, 0x4c5a88, 0x36406a] : [0x4a4470, 0x342e58, 0x262044];
    for (let x = x0; x < x0 + ww; x++) {
      const top = yB - 5 - Math.round(Math.abs(Math.sin((x + seed) * 0.42)) * 2.5);
      for (let y = top; y < yB; y++) P.px(x, y, y === top ? M[0] : y < top + 2 ? M[1] : M[2]);
    }
    if (T.vy !== 'moln') for (let i = 0; i < Math.round(hgt * ww / 46); i++) { const x = x0 + Math.floor(r() * ww), y = yT + Math.floor(r() * (hgt - 8)); P.px(x, y, i % 4 ? 0xb8c4e8 : 0xfff8ec); }
    if (T.vy === 'mane' && seed % 3 === 0) { const mx = x0 + 6, my = yT + 9; P.ellips(mx + 3, my + 3, 3.5, 3.5, 0xf4ecd0); P.ellips(mx + 4, my + 2, 2.5, 2.5, 0xfff8ec); P.px(mx + 2, my + 4, 0xd8ccb0); P.px(mx + 4, my + 5, 0xd8ccb0); }
    if (T.vy === 'moln') { P.px(x0 + ww - 6, yT + 6, 0xfff0d0); P.px(x0 + 4, yT + 11, 0xffe8c8); }
  }
}

// bakväggen (höjd H = där golvet börjar + 6)
function wall(H, tier) {
  return ART.spr(`tsal:vagg:${tier}:${H}`, MW, H, (P) => {
    const T = TIER[tier], R = ramp(T.sten, 6, { cool: 262, mid: 2 }), yT = winTop(H, tier), yB = winBot(H), ty = torchY(H);
    // huggen sten i skift: block 22 × 9 med fogar, ljus kant uppe till vänster, mörk nere till höger
    for (let y = 0; y < H; y++) {
      const row = Math.floor(y / 9), yy = y % 9, off = (row % 2) * 11;
      for (let x = 0; x < MW; x++) {
        const xx = (x + off) % 22, bx = Math.floor((x + off) / 22) % (MW / 22 | 0), v = ARK.hash(bx, row, 41);
        let k = yy === 8 || xx === 21 ? 5 : yy === 0 || xx === 0 ? 1 : yy === 7 || xx === 20 ? 3 : v < 0.2 ? 3 : v > 0.85 ? 1 : 2;
        const hn = ARK.hash(x, y, 43);
        if (k === 2 || k === 1) { if (hn < 0.045) k++; else if (hn > 0.975) k--; }   // stenens yta: enstaka ljusare och mörkare bildpunkter
        if (k === 2 && ARK.hash(Math.floor(x / 3), Math.floor(y / 2), 47) < 0.06) k = 3;   // små hack
        // valvets skugga högst upp och facklornas sken: rastrerat en ton mörkare/ljusare
        const sh = Math.max(0, 1 - y / (H * 0.3)) * 0.9 + tier * 0.06, lit = Math.max(0, 1 - Math.hypot(Math.min(...PEL.map((p) => dxw(x, p))) * 0.9, (y - ty) * 1.3) / 22);
        if (k < 5 && ARK.bayer(x, y) < lit * 0.9) k = Math.max(0, k - 1);
        else if (k < 5 && ARK.bayer(x, y) < sh) k = Math.min(4, k + 1);
        P.px(x, y, R[k]);
      }
    }
    // fönstren: bågar med djup smyg, mittpost och tvärpost, och en ljus fönsterbänk
    for (const [i, fx] of FON.entries()) {
      const ww = 20, x0 = fx - ww / 2, rad = ww / 2;
      utsikt(P, x0, yT, yB, ww, T, tier, i * 7 + 3 + tier);
      for (let y = yT - rad - 2; y < yT + 1; y++) for (let x = x0 - 2; x < x0 + ww + 2; x++) {   // bågen
        const d = Math.hypot(x + 0.5 - fx, y + 0.5 - yT);
        if (d > rad + 2) continue;
        if (d > rad) P.px(x, y, d > rad + 1 ? R[5] : x < fx ? R[0] : R[3]);
        else if (y >= yT - rad) { const v = (y - (yT - rad)) / rad; P.px(x, y, T.sky[0]); if (v < 0.5 && (x + y) % 2 === 0) P.px(x, y, ARK.mix(T.sky[0], 0x000000, 0.12)); }
      }
      P.rect(x0 - 2, yT, 2, yB - yT, R[0]); P.rect(x0 - 1, yT, 1, yB - yT, R[1]); P.rect(x0 + ww, yT, 2, yB - yT, R[4]); P.rect(x0 + ww + 1, yT, 1, yB - yT, R[5]);
      P.rect(fx - 1, yT - rad + 1, 2, yB - yT + rad - 1, R[4]); P.rect(fx - 1, yT - rad + 1, 1, yB - yT + rad - 1, R[3]);   // mittposten
      const cy = yT + Math.round((yB - yT) * 0.42); P.rect(x0, cy, ww, 1, R[4]); P.rect(x0, cy + 1, ww, 1, R[5]);   // tvärposten
      P.rect(x0 - 3, yB, ww + 6, 2, R[0]); P.rect(x0 - 3, yB + 2, ww + 6, 1, R[3]); P.rect(x0 - 3, yB + 3, ww + 6, 1, R[5]);   // bänken
    }
    // pelarna: runda med ljus från vänster, kapitäl och fot
    const PR = ramp(ARK.mix(T.sten, 0xffffff, 0.06), 6, { cool: 262, mid: 2 });
    for (const px0 of PEL) for (const o of [-MW, 0, MW]) {
      const cx = px0 + o, pw = 14;
      for (let i = 0; i < pw; i++) { const n = (i + 0.5) / pw * 2 - 1, l = -0.55 * n * 0.9 + 0.51 * Math.sqrt(1 - n * n * 0.81), k = Math.max(0, Math.min(5, Math.floor((0.9 - l) / 1.5 * 6))); for (let y = 0; y < H; y++) { const x = cx - pw / 2 + i; if (x < 0 || x >= MW) continue; P.px(x, y, i === pw - 1 ? PR[5] : (y % 12 === 11 && i > 0) ? PR[Math.min(5, k + 1)] : PR[k]); } }
      const cap = (y, wd, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < wd; i++) { const x = cx - wd / 2 + i; if (x < 0 || x >= MW) continue; P.px(x, y + j, j === 0 ? PR[0] : j === h - 1 ? PR[4] : i === 0 ? PR[1] : i === wd - 1 ? PR[4] : PR[2]); } };
      cap(yT - 14, 20, 3); cap(yT - 11, 17, 2); cap(H - 9, 18, 2); cap(H - 7, 20, 3);
      // vimpeln under kapitälet: tygets ramp, guldkant och tornets märke, svalstjärt nertill
      const VR = ramp(T.vimpel, 5, { mid: 1 }), vy = yT - 9, vh = Math.round((ty - 8 - vy)), vw = 10;
      for (let j = 0; j < vh; j++) for (let i = 0; i < vw; i++) {
        const x = cx - vw / 2 + i; if (x < 0 || x >= MW) continue;
        if (j > vh - 4 && Math.abs(i - (vw - 1) / 2) < (j - (vh - 4)) * 1.4) continue;
        P.px(x, vy + j, j === 0 ? GULD[2] : i === 0 ? VR[0] : i === vw - 1 ? VR[3] : i === 1 || i === vw - 2 ? GULD[i === 1 ? 1 : 3] : (j + i) % 7 === 0 ? VR[2] : VR[1]);
      }
      const ex = cx - 2, ey = vy + 4; for (const [a, b] of [[1, 0], [1, 1], [1, 2], [1, 3], [0, 1], [2, 1], [3, 1], [0, 3], [3, 3], [0, 4], [1, 4], [2, 4], [3, 4], [2, 0], [2, 2], [2, 3]]) if (ex + a >= 0 && ex + a < MW) P.px(ex + a, ey + b, a === 0 || b === 0 ? GULD[0] : GULD[1]);
      // facklans hållare (lågan ritas för sig, den rör sig)
      for (const [a, b, col] of [[-2, 3, 0x3a3038], [-1, 3, 0x4a4048], [0, 3, 0x4a4048], [1, 3, 0x3a3038], [-1, 4, 0x2e2630], [0, 4, 0x2e2630], [0, 5, 0x2e2630], [0, 6, 0x3a3038], [0, 7, 0x2e2630], [-2, 2, 0x5a4a3a], [-1, 2, 0x7a5a3a], [0, 2, 0x7a5a3a], [1, 2, 0x5a4a3a]]) { const x = cx + a; if (x >= 0 && x < MW) P.px(x, ty + b, col); }
    }
    // väggens fot: större block och en mörk list mot golvet
    for (let x = 0; x < MW; x++) { P.px(x, H - 6, R[1]); for (let y = H - 5; y < H; y++) P.px(x, y, (x + 3) % 34 === 0 ? R[5] : y === H - 1 ? R[5] : R[3]); }
  }, false);
}

// golvet: stenplattor i perspektiv, fogarna mörka, och en röd löpare med guldkant tvärs över
function floor(gh, tier) {
  return ART.spr(`tsal:golv:${tier}:${gh}`, MW, gh, (P) => {
    const T = TIER[tier], R = ramp(T.golv, 6, { cool: 262, mid: 2 }), L0 = ramp(ARK.mix(0x8e2c34, T.sten, 0.18 + tier * 0.06), 5, { mid: 1 });
    // raderna växer framåt: från 4 bildpunkter längst bak till ungefär 15 längst fram
    const rows = []; for (let y = 0, h = 4; y < gh; y += h, h = Math.min(15, h * 1.22 + 0.4)) rows.push([y, Math.round(h)]);
    const run0 = Math.round(gh * 0.4), run1 = Math.round(gh * 0.58);
    rows.forEach(([y0, h], ri) => {
      const sw = Math.max(10, Math.round(h * 2.6)), off = ((ri % 2) * Math.round(sw / 2) - MW / 2 % sw + sw * 40) % sw;   // fogarna strålar ut från mitten
      for (let y = y0; y < Math.min(gh, y0 + h); y++) for (let x = 0; x < MW; x++) {
        const xx = (x + off) % sw, bx = Math.floor((x + off) / sw), v = ARK.hash(bx, ri, 53), yy = y - y0;
        let k = yy === h - 1 || xx === sw - 1 ? 5 : yy === 0 || xx === 0 ? 1 : v < 0.25 ? 3 : v > 0.82 ? 1 : 2;
        const hn = ARK.hash(x, y, 57); if (k === 2 || k === 1) { if (hn < 0.035) k++; else if (hn > 0.98) k--; }
        if (k === 2 && yy === 1 && xx > 1 && xx < sw - 3) k = 1;   // plattans främre kant fångar ljuset
        if (y < 6 && k < 5 && ARK.bayer(x, y) < (6 - y) / 7) k = Math.min(4, k + 1);   // väggens skugga på golvet
        P.px(x, y, R[k]);
      }
    });
    // löparen: röd, mörkare i vecken, guldkant uppe och nere
    for (let y = run0; y < run1; y++) for (let x = 0; x < MW; x++) {
      const edge = y === run0 || y === run1 - 1, gold = y === run0 + 1 || y === run1 - 2;
      const fold = ARK.hash(Math.floor(x / 7), 0, 61) < 0.3 && (x % 7 === 0), wear = ARK.hash(x, y, 63);
      P.px(x, y, edge ? L0[4] : gold ? (x % 6 === 0 ? GULD[1] : GULD[3]) : fold ? L0[3] : y < run0 + 4 ? (wear < 0.2 ? L0[1] : L0[0]) : wear < 0.05 ? L0[2] : wear > 0.97 ? L0[0] : L0[1]);
    }
    for (let x = 0; x < MW; x += 24) for (let j = 0; j < 3; j++) P.px(x + j, run0 + 4 + Math.floor((run1 - run0 - 8) / 2), GULD[1]);   // mönstret
  }, false);
}

// facklans låga: tre bildrutor som byter oregelbundet, och gnistor som stiger
function flame(c, x, y, t, i) {
  const f = Math.floor(t * 9 + i * 1.7) % 3, sway = [0, 1, -1][f];
  const px = (a, b, col) => { c.fillStyle = '#' + col.toString(16).padStart(6, '0'); c.fillRect(Math.round(x + a), Math.round(y + b), 1, 1); };
  for (const [a, b, k] of [[-1, 1, 3], [0, 1, 2], [1, 1, 3], [-1, 0, 2], [0, 0, 1], [1, 0, 2], [0, -1, 1], [-1, -1, 3], [1, -1, 3], [sway, -2, 2], [sway, -3, 3], [-2, 1, 4], [2, 1, 4]]) px(a, b, ELD[k]);
  px(0, 0, ELD[0]); if (f === 1) px(sway, -4, ELD[4]);
  const sp = (t * 0.9 + i * 0.37) % 1; px(Math.round(Math.sin(t * 3 + i) * 2), -5 - Math.round(sp * 9), sp < 0.6 ? ELD[1] : ELD[3]);
}

export function drawTowerHall(c, x0, y0, w, h, gy, t, floorNo) {
  const tier = hallTier(floorNo), H = gy + 6, lay = lager(c, x0, w);
  lay(floor(h - gy, tier), y0 + gy);
  lay(wall(H, tier), y0);   // väggens fot ligger över golvets första rader
  const ty = torchY(H); let i = 0;
  for (const p of PEL) for (const o of [0, MW]) { const x = p + o; if (x >= -4 && x <= w + 4) flame(c, x0 + x, y0 + ty, t, i++); }
}
