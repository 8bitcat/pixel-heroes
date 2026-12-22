// Ritytan och grundgrafiken för Pixel Heroes. Canvas i heltalsskala, logisk bredd 216–264, stående.
// Pixel Heroes-stilen (grafikstilar/pixelheroes): 1 bildpunkt = 1 spelpixel överallt, nattblå sten med guldkant,
// varmt ljus uppifrån vänster och mörk kontur som följer formen. Allt ritas i koden – inga bildfiler.
import { text as text0, textW, setTextHook } from './font.js';

// Drömgårdens ramper (ljus → mörk) + konceptets accenter (plommon, kricka, glöd)
export const PAL = {
  kontur: '#2a1c1e', ink: '#3a2622', ink2: '#5a3e30', plum0: '#2a1d2e', plum1: '#3c2a3e', plum2: '#54405a',
  tra0: '#e8b878', tra1: '#c98e52', tra2: '#a46a3a', tra3: '#7c4a2a', tra4: '#56321e',
  pap0: '#fff4dc', pap1: '#f2e0b8', pap2: '#e0c890', pap3: '#c8a468', pap4: '#9c7a48',
  sten0: '#d8d0c0', sten1: '#b0a898', sten2: '#8a8278', sten3: '#645e58', sten4: '#443e3c',
  gul0: '#fff0a0', gul1: '#f6d050', gul2: '#d8a030', gul3: '#a87020',
  rod0: '#ff9a84', rod1: '#e8604c', rod2: '#c23e3a', rod3: '#8c2636',
  gras0: '#a8d65a', gras1: '#86c04a', gras2: '#67a63e', gras3: '#4c8a36', gras4: '#386c2e',
  vat0: '#a8e4f0', vat1: '#6cc4e4', vat2: '#3e9ad0', vat3: '#2a70b0', vat4: '#1e4c84',
  kri0: '#9ad4cc', kri1: '#6cb8b0', kri2: '#4f9d9a', kri3: '#36706e',
  glod0: '#ffb070', glod1: '#f0843c', glod2: '#d9532b', glod3: '#9a3420',
  lila0: '#e0b8f0', lila1: '#a874d0', lila2: '#7a4ca8', lila3: '#52307c',
  bla0: '#b8d8ff', bla1: '#5a90dc', bla2: '#3d6cb8', bla3: '#284a88',
  vit: '#fff8ec', vit1: '#f0e4cc', vit2: '#d8c8ac',
  nat0: '#7a8cc0', nat1: '#55669c', nat2: '#3c4a7a', nat3: '#2a3358', nat4: '#1c2240',   // nattblå sten (Lanternfalls ramar)
  skugga: 'rgba(30,26,20,0.26)',
};

export const cv = document.getElementById('game');
export const ctx = cv.getContext('2d');
// V: logisk storlek, skala, säkra marginaler (notch/hemindikator) och innehållskolumnen (högst 264 bred)
export const V = { W: 216, H: 400, S: 5, top: 0, bot: 0, cx: 0, cw: 216 };

let probe = null;
function insets() {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
    document.body.appendChild(probe);
  }
  const cs = getComputedStyle(probe);
  return { top: parseFloat(cs.paddingTop) || 0, bot: parseFloat(cs.paddingBottom) || 0 };
}
export function resize() {
  const dpr = window.devicePixelRatio || 1, iw = window.innerWidth, ih = window.innerHeight;
  const dw = Math.round(iw * dpr), dh = Math.round(ih * dpr);
  const S = Math.max(1, Math.min(Math.floor(dw / 216), Math.floor(dh / 400)));
  V.S = S; V.W = Math.ceil(dw / S); V.H = Math.ceil(dh / S);
  cv.width = V.W; cv.height = V.H;
  cv.style.width = (V.W * S / dpr) + 'px'; cv.style.height = (V.H * S / dpr) + 'px';
  ctx.imageSmoothingEnabled = false;
  const ins = insets();
  let top = ins.top, bot = ins.bot;
  const native = !!window.Capacitor?.isNativePlatform?.();
  if (native && top === 0 && ih / iw > 2) { top = 50; bot = 30; }
  const q = new URLSearchParams(location.search);
  if (q.has('notch')) { top = 59; bot = 34; }
  V.top = Math.ceil(top * dpr / S); V.bot = Math.ceil(bot * dpr / S);
  V.cw = Math.min(V.W, 264); V.cx = Math.floor((V.W - V.cw) / 2);
}

// ---------- små hjälpare ----------
export function rect(c, x, y, w, h, col) { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
export function px(c, x, y, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); }
export const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const rnd = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
export function blit(c, img, x, y) { if (img) c.drawImage(img, Math.round(x), Math.round(y)); }
// markskugga (platt ellips, varm)
export function shadow(c, cx, cy, rx, ry = 2) {
  c.fillStyle = PAL.skugga;
  for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / ((ry + 0.5) * (ry + 0.5))))); if (w > 0) c.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1); }
}

// ======================================================================= STEN OCH GULD (Pixel Heroes-stilen)
// Gränssnittets material, samma språk som stridspanelen, kartan och träningen: nattblå sten med guldkant, varmt ljus
// uppifrån vänster, mörk kontur som följer formen och 5–6 toner per material. Varje platta ritas en gång i en
// egen canvas (per sort och storlek) och läggs sedan bara ut. Använd dem så här:
//   panel(c, x, y, w, h, kind)   platta. kind: 'pap'/'wood' = kort med guldram och nitar, 'note' = rad i sten med
//                                guldkant, 'teal' = vald (ljusare sten, bred guldram), 'gold' = guldplatta (mörk text),
//                                'dark' = nedsänkt mörk sten, 'perg' = pergament (mörk text), 'sten' = slät sten
//   frame(c, x, y, w, h)         rutornas stora ram (modal() i ui.js använder den)
//   titleTag(c, cx, y, label)    titelbrickan överst på en ruta (ribbon() är samma sak)
//   well(c, x, y, w, h, o)       nedsänkt fack för porträtt och ikoner. o.gold = guldram, o.dim = grått (låst)
//   tag(c, x, y, w, h)           liten guldbricka för pris och antal (mörk text)
//   band(c, x, y, w, h)          stenband med guldlist (toppraden, flikraden)
//   meter(c, x, y, w, h, f, col) mätare i ett nedsänkt spår
//   plate(key, w, h, paint)      egen cachad platta: paint(P) ritar i en ARK.Pix
// Text som ritas med de gamla bläckfärgerna (PAL.ink, ink2, tra3 …) byts själv till ljusa färger på mörk sten och
// lämnas som den är på guld och pergament (se inkHook). Skicka { raw: true } till text() för att stänga av det.
const ARK = window.ARK, mixc = ARK.mix;
export const STEN = [0xa9b4d6, 0x7a8cc0, 0x55669c, 0x3c4a7a, 0x2a3358, 0x1c2240, 0x141830];   // ljus → mörk
export const GULD = [0xfff0a0, 0xf6d050, 0xd8a030, 0xa87020, 0x6e4418];
export const PERG = [0xfff8ec, 0xfff4dc, 0xf2e0b8, 0xe0c890, 0xc8a468, 0x9c7a48];
const KS = 0x10122a, KG = 0x3a2414, KP = 0x3a2418;
const css = (n) => '#' + n.toString(16).padStart(6, '0');

// form: rundad ruta (r = hur mycket hörnen är avskurna) och avståndet in från kanten för varje bildpunkt
function shape(w, h, r = 1) {
  const M = new Uint8Array(w * h), D = new Uint8Array(w * h).fill(255);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Math.min(x, w - 1 - x) + Math.min(y, h - 1 - y) >= r) M[y * w + x] = 1;
  const out = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !M[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (M[y * w + x] && (out(x - 1, y) || out(x + 1, y) || out(x, y - 1) || out(x, y + 1))) D[y * w + x] = 0;
  for (let d = 1; d < 7; d++) {
    const hit = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (M[i] && D[i] === 255 && (D[i - 1] === d - 1 || D[i + 1] === d - 1 || D[i - w] === d - 1 || D[i + w] === d - 1)) hit.push(i); }
    if (!hit.length) break;
    for (const i of hit) D[i] = d;
  }
  return { M, D };
}
// vilken sida av ringen d en bildpunkt ligger på: T uppe (ljusast), L vänster, R höger, B nere, M hörn mellan ljus och skugga
const side = (x, y, d, w, h) => (y === d ? (x === w - 1 - d ? 'M' : 'T') : y === h - 1 - d ? (x === d ? 'M' : 'B') : x === d ? 'L' : x === w - 1 - d ? 'R' : 'F');
// fyll en form: col(x, y, d, sida) → färg
function fill(P, w, h, r, col, ox = 0, oy = 0) {
  const { M, D } = shape(w, h, r);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (M[i]) P.px(x + ox, y + oy, col(x, y, D[i], side(x, y, D[i], w, h))); }
}
// stenytan: ljus rad överst (rastrerad), mörk nederst, fogar (cell = fogarnas mått, 0 = inga) och enstaka korn
function stone(x, y, d0, h, base, lite, dark, seed = 0, cell = 0) {
  const yy = y - d0, fh = h - 2 * d0;
  if (yy === 0) return (x + y) & 1 ? lite : mixc(base, lite, 0.45);
  if (yy === fh - 1) return dark;
  if (yy === fh - 2 && ((x + y) & 1)) return dark;
  if (cell) { const row = Math.floor(yy / cell), bx = (x + (row % 2) * cell + seed * 7) % (cell * 2); if (yy % cell === cell - 1 || bx === 0) return mixc(base, dark, 0.55); if (yy % cell === 0 || bx === 1) return mixc(base, lite, 0.16); }
  const n = ARK.hash(x, y, seed + 11);
  return n < 0.03 ? mixc(base, dark, 0.5) : n > 0.98 ? mixc(base, lite, 0.3) : base;
}
const rim = (s, T, L, B) => (s === 'T' ? T : s === 'L' ? L : s === 'M' ? L : B);
const [S0, S1, S2, S3, S4, S5, S6] = STEN, [G0, G1, G2, G3, G4] = GULD;
function nit(P, x, y) { P.px(x, y, G0); P.px(x + 1, y, G1); P.px(x, y + 1, G1); P.px(x + 1, y + 1, G3); }
const PAINT = {
  // kort: kontur, guldram, mörk innerlinje, sten med nitar i hörnen
  kort(P, w, h) {
    const big = Math.min(w, h) >= 22;
    fill(P, w, h, 1, (x, y, d, s) => (d === 0 ? KS : d === 1 ? rim(s, G1, G2, G3) : d === 2 && big ? (s === 'T' || s === 'L' ? S5 : S4) : stone(x, y, big ? 3 : 2, h, S3, S2, S4, w + h)));
    if (w > 30 && h > 24) for (const [x, y] of [[4, 4], [w - 6, 4], [4, h - 6], [w - 6, h - 6]]) nit(P, x, y);
  },
  // rad: kontur, smal guldkant, sten
  rad(P, w, h) { fill(P, w, h, 1, (x, y, d, s) => (d === 0 ? KS : d === 1 ? rim(s, G2, G3, G3) : stone(x, y, 2, h, S3, S2, S4, w * 3 + h))); P.px(1, 1, G0); },
  // vald: ljusare sten i bred guldram
  vald(P, w, h) { fill(P, w, h, 1, (x, y, d, s) => (d === 0 ? KS : d === 1 ? rim(s, G0, G1, G2) : d === 2 ? rim(s, G2, G2, G3) : stone(x, y, 3, h, 0x4a5a94, S1, S3, w + h * 5))); },
  // guldplatta: gulnat pergament i en gjuten guldram med mörk innerlinje och nitar
  guld(P, w, h) {
    const big = h >= 20, B = [0xfff2c4, 0xf8e2a0, 0xf0d288, 0xe4bc6c, 0xc8964c];
    fill(P, w, h, 1, (x, y, d, s) => {
      if (d === 0) return KG;
      if (d === 1) return rim(s, G0, G1, G3);
      if (d === 2 && big) return s === 'T' || s === 'L' ? G2 : G1;
      if (d === 3 && big) return s === 'T' || s === 'L' ? B[4] : B[1];
      const k = big ? 4 : 2, v = (y - k) / Math.max(1, h - 2 * k - 1), n = ARK.hash(Math.floor((x + (y * 5) % 6) / 6), y, w + h);
      const t = 1 + v * 1.5 + (n < 0.1 ? 0.8 : n > 0.9 ? -0.7 : 0);
      return B[Math.max(0, Math.min(3, Math.floor(t + ARK.bayer(x, y) * 0.8)))];
    });
    if (big && w > 30) for (const [x, y] of [[2, 2], [w - 4, 2], [2, h - 4], [w - 4, h - 4]]) { P.rect(x, y, 2, 2, G1); P.px(x, y, 0xfff8ec); P.px(x + 1, y + 1, G4); }
  },
  // nedsänkt mörk sten
  mork(P, w, h) { fill(P, w, h, 1, (x, y, d, s) => (d === 0 ? KS : d === 1 ? (s === 'T' || s === 'L' ? S6 : s === 'M' ? S5 : S3) : y === 2 ? S6 : stone(x, y, 2, h, S5, S5, S6, w + h * 7))); },
  // slät sten utan guld
  sten(P, w, h) { fill(P, w, h, 1, (x, y, d, s) => (d === 0 ? KS : d === 1 ? rim(s, S1, S2, S5) : stone(x, y, 2, h, S3, S2, S4, w + h * 9))); },
  // pergament med fibrer
  perg(P, w, h) {
    fill(P, w, h, 1, (x, y, d, s) => {
      if (d === 0) return KP; if (d === 1) return rim(s, PERG[0], PERG[1], PERG[4]);
      if (y === h - 3) return PERG[3];
      const n = ARK.hash(Math.floor((x + (y * 5) % 4) / 4), y, w + h);
      return n < 0.12 ? PERG[3] : n > 0.86 ? PERG[1] : PERG[2];
    });
  },
  // rutornas ram: guld, en fasad stenlist, en tunn guldlinje och sten med stora fogar
  ruta(P, w, h) {
    fill(P, w, h, 2, (x, y, d, s) => {
      if (d === 0) return KS;
      if (d === 1) return rim(s, G0, G1, G3);
      if (d === 2) return rim(s, S1, S2, S5);
      if (d === 3) return s === 'T' || s === 'L' ? S3 : S4;
      if (d === 4) return rim(s, G3, G3, G2);
      if (d === 5) return KS;
      return stone(x, y, 6, h, S4, S3, S5, 5, 13);
    });
    for (const [x, y] of [[2, 2], [w - 5, 2], [2, h - 5], [w - 5, h - 5]]) { P.rect(x, y, 3, 3, G2); P.px(x, y, G0); P.px(x + 1, y, G1); P.px(x, y + 1, G1); P.px(x + 2, y + 2, G4); P.px(x + 1, y + 1, G1); }
  },
  // titelbricka: mörk sten i guldram med avfasade ändar och en guldruta i var ände
  titel(P, w, h) {
    fill(P, w, h, 3, (x, y, d, s) => (d === 0 ? KS : d === 1 ? rim(s, G0, G1, G3) : d === 2 ? (s === 'T' || s === 'L' ? S6 : S5) : stone(x, y, 3, h, 0x232a50, S4, S6, 3)));
    const m = h >> 1;
    for (const x of [6, w - 7]) { P.px(x, m - 1, G1); P.px(x - 1, m, G1); P.px(x, m, G0); P.px(x + 1, m, G2); P.px(x, m + 1, G3); }
  },
  // nedsänkt fack: skymningsblått, mörkt uppe där kanten skuggar
  fack(P, w, h) { fill(P, w, h, 1, (x, y, d, s) => (d === 0 ? KS : d === 1 ? (s === 'T' || s === 'L' ? S6 : s === 'M' ? S5 : S2) : y === 2 || x === 2 ? S5 : (y > h * 0.62 && ((x + y) & 1)) || y > h * 0.8 ? 0x34406e : S4)); },
  fackGuld(P, w, h) { fill(P, w, h, 1, (x, y, d, s) => (d === 0 ? KS : d === 1 ? rim(s, G1, G2, G3) : d === 2 ? S6 : y === 3 || x === 3 ? S5 : (y > h * 0.62 && ((x + y) & 1)) || y > h * 0.8 ? 0x3a477c : 0x2e3964)); },
  fackGra(P, w, h) { fill(P, w, h, 1, (x, y, d, s) => (d === 0 ? KS : d === 1 ? (s === 'T' || s === 'L' ? S6 : S4) : y === 2 || x === 2 ? S6 : S5)); },
  // guldbricka (pris, antal)
  bricka(P, w, h) { fill(P, w, h, 1, (x, y, d, s) => (d === 0 ? KG : d === 1 ? rim(s, G0, G0, G3) : y >= h - 3 ? G2 : y === 2 && (x & 1) ? G0 : G1)); },
};
const plates = new Map();
// en cachad platta: paint(P) ritar i en ARK.Pix (w × h) första gången nyckeln används
export function plate(key, w, h, paint) {
  let im = plates.get(key);
  if (!im) { if (plates.size > 700) plates.clear(); const P = ARK.Pix(w, h); paint(P, w, h); im = P.canvas(); plates.set(key, im); }
  return im;
}
const std = (kind, w, h) => plate(kind + ':' + w + ':' + h, w, h, PAINT[kind]);

// ---------- ytor: var texten står på ljust (guld, pergament) eller mörkt (sten) ----------
const SURF = [];
export const CLIP = [];          // ui.js lägger rullytornas klipprutor här
export function frameStart() { SURF.length = 0; CLIP.length = 0; }
// k: 0 = mörk sten (bläckfärger byts till ljusa), 1 = ljus yta, 2 = knapp (färgen lämnas som den är)
export function surface(x, y, w, h, k = 0) {
  const cl = CLIP[CLIP.length - 1];
  if (cl) { const x1 = Math.min(x + w, cl.x + cl.w), y1 = Math.min(y + h, cl.y + cl.h); x = Math.max(x, cl.x); y = Math.max(y, cl.y); w = x1 - x; h = y1 - y; if (w <= 0 || h <= 0) return; }
  SURF.push(x, y, w, h, k);
}
const LJUS = {
  [PAL.ink]: '#fff4dc', [PAL.ink2]: '#b9c3e2', [PAL.kontur]: '#fff4dc', [PAL.tra3]: '#e6c888', [PAL.tra4]: '#d0b070', [PAL.tra2]: '#e6c888',
  [PAL.pap4]: '#8e9cc8', [PAL.pap3]: '#7a8cc0', [PAL.gras4]: '#a8d65a', [PAL.gras3]: '#a8d65a', [PAL.rod2]: '#ff9a84', [PAL.rod3]: '#ff9a84',
  [PAL.kri3]: '#9ad4cc', [PAL.kri2]: '#9ad4cc', [PAL.lila2]: '#e0b8f0', [PAL.lila3]: '#e0b8f0', [PAL.bla2]: '#b8d8ff', [PAL.bla3]: '#b8d8ff',
  [PAL.glod2]: '#ffb070', [PAL.glod3]: '#ffb070', [PAL.gul3]: '#f6d050', [PAL.sten2]: '#8088ac', [PAL.sten3]: '#8088ac', [PAL.sten1]: '#a8b0d0',
};
const LJUSKANT = new Set([PAL.pap0, PAL.pap1, PAL.pap2, PAL.vit, PAL.vit1, PAL.gul0]);
function inkHook(x, y, o) {
  if (o.raw || !o.color) return o;
  const to = LJUS[o.color];
  if (!to) return o;
  const px = x + (o.align === 'r' ? -3 : o.align === 'c' ? 0 : 3), py = y + 4;
  for (let i = SURF.length - 5; i >= 0; i -= 5) {
    if (px >= SURF[i] && px < SURF[i] + SURF[i + 2] && py >= SURF[i + 1] && py < SURF[i + 1] + SURF[i + 3]) { if (SURF[i + 4]) return o; break; }
  }
  const n = { ...o, color: to };
  if (n.outline && LJUSKANT.has(n.outline)) n.outline = css(S6);
  if (n.shadow && LJUSKANT.has(n.shadow)) n.shadow = css(S6);
  return n;
}
setTextHook(inkHook);

// ---------- paneler ----------
const KIND = { pap: 'kort', wood: 'kort', note: 'rad', teal: 'vald', gold: 'guld', dark: 'mork', perg: 'perg', sten: 'sten' };
export function panel(c, x, y, w, h, kind = 'pap') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  if (w < 4 || h < 4) return;
  const k = KIND[kind] || 'kort';
  rect(c, x + 1, y + h, w - 2, 1, 'rgba(8,8,26,0.4)');
  c.drawImage(std(k, w, h), x, y);
  surface(x, y, w, h, k === 'guld' || k === 'perg' ? 1 : 0);
}
// rutornas stora ram (ligger 4 bildpunkter utanför innehållets ruta)
export function frame(c, x, y, w, h) {
  x = Math.round(x); y = Math.round(y);
  rect(c, x - 2, y + h + 4, w + 4, 2, 'rgba(8,8,26,0.45)');
  c.drawImage(std('ruta', w + 8, h + 8), x - 4, y - 4);
  surface(x - 4, y - 4, w + 8, h + 8, 0);
}
// väggen bakom listorna: murad nattblå sten i svag kontrast, ljusast upptill, så att korten ligger framför något
export function wall(c, y, h) {
  y = Math.round(y); h = Math.round(h); if (h < 1) return;
  const w = V.W;
  c.drawImage(plate('vagg:' + w + ':' + h, w, h, (P) => {
    const T = [0x323d68, 0x2d3760, 0x283156, 0x232b4c, 0x1e2543];
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
      const row = Math.floor(yy / 15), my = yy % 15, len = 30, off = (row % 2) * 15 + Math.floor(ARK.hash(row, 3, 7) * 6), k = Math.floor((xx + off) / len), mx = (xx + off) % len, edge = Math.min(xx, w - 1 - xx) / 40;
      let t = 0.7 + yy / h * 2 + (ARK.hash(k, row, 9) - 0.5) * 0.9 + Math.max(0, 1 - edge) * 0.9;
      if (my === 0 || mx === 0) t += 1.3; else if (my === 1 || mx === 1) t -= 0.55; else if (my === 14 || mx === len - 1) t += 0.5;
      else { const n = ARK.hash(xx, yy, 21); if (n < 0.02) t += 1; else if (n > 0.985) t -= 0.8; }
      P.px(xx, yy, T[Math.max(0, Math.min(4, Math.floor(t + ARK.bayer(xx, yy) * 0.6)))]);
    }
  }), 0, y);
}
// nedsänkt fack för porträtt och ikoner
export function well(c, x, y, w, h, o = {}) { c.drawImage(std(o.dim ? 'fackGra' : o.gold ? 'fackGuld' : 'fack', Math.round(w), Math.round(h)), Math.round(x), Math.round(y)); }
// liten guldbricka (mörk text på den)
export function tag(c, x, y, w, h = 11) { x = Math.round(x); y = Math.round(y); w = Math.round(w); c.drawImage(std('bricka', w, h), x, y); surface(x, y, w, h, 1); }
// stenband med guldlist: toppraden (hög) och listen över flikraden (låg)
export function band(c, x, y, w, h) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w);
  c.drawImage(plate('band:' + w + ':' + h, w, h, (P) => {
    if (h < 8) { P.rect(0, 0, w, h, KS); P.rect(0, 1, w, 1, G1); P.rect(0, 2, w, Math.max(1, h - 3), G3); for (let i = 9; i < w; i += 26) { P.px(i, 1, G0); P.px(i + 1, 1, G0); } return; }
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
      let col;
      if (yy === 0 || yy === h - 1) col = KS;
      else if (yy === h - 2) col = G3; else if (yy === h - 3) col = (xx % 26 === 9 || xx % 26 === 10) ? G0 : G1; else if (yy === h - 4) col = KS;
      else if (yy === 1) col = S1;
      else col = stone(xx, yy - 2, 0, h - 6, S3, S2, S4, 2, 11);
      P.px(xx, yy, col);
    }
  }), x, y);
  surface(x, y, w, h, 0);
}
// titelbrickan överst på en ruta
export function titleTag(c, cx, y, label) {
  const tw = textW(label) + 26, x = Math.round(cx - tw / 2); y = Math.round(y);
  rect(c, x + 2, y + 15, tw - 4, 1, 'rgba(8,8,26,0.45)');
  c.drawImage(std('titel', tw, 15), x, y);
  text0(c, label, Math.round(cx), y + 3, { align: 'c', color: PAL.gul0, shadow: css(S6), raw: true });
}
export const ribbon = titleTag;
// framstegsmätare: ett nedsänkt spår med en fyllning i tre toner och en ljus topp
const METER = { gul: [0xfff0a0, 0xf6d050, 0xd8a030], gras: [0xc4ec7a, 0x86c04a, 0x4c8a36], rod: [0xffb09c, 0xe8604c, 0xc23e3a], kri: [0xc0ece4, 0x6cb8b0, 0x4f9d9a], vat: [0xc4f0f8, 0x6cc4e4, 0x3e9ad0] };
export function meter(c, x, y, w, h, f, col = 'gul') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const fw = Math.round((w - 2) * Math.max(0, Math.min(1, f)));
  c.drawImage(plate('m:' + col + ':' + w + ':' + h + ':' + fw, w, h, (P) => {
    const R = METER[col] || METER.gul;
    P.rect(0, 0, w, h, KS); P.rect(1, 1, w - 2, h - 2, S6); P.rect(1, 1, w - 2, 1, 0x0c0e22); if (h > 5) P.rect(1, h - 2, w - 2, 1, S5);
    if (fw > 0) { P.rect(1, 1, fw, h - 2, R[1]); P.rect(1, 1, fw, 1, R[0]); if (h > 4) P.rect(1, h - 2, fw, 1, R[2]); if (fw > 2) { P.px(fw, 1, 0xfff8ec); if (h > 5) P.px(fw, h - 2, R[2]); } }
  }), x, y);
}

export { textW };
export function text(c, s, x, y, o) { text0(c, s, x, y, o); }
