// Form: skulpterad pixelgrafik för stridens figurer (Carl 17 dec: «coola och detaljerade hjältar och onda monster»).
// Varje form (klot, lem, platta) får en yta med normal, ljuset uppifrån vänster delar ytan i rampens toner (platta
// band, ingen utjämning), delar som ligger framför kastar skugga och får en mörk linje mot det bakom, och allt får
// en mörk ytterkontur i grannens färg. Ramperna har 5–6 toner med färgskiftning: ljuset drar mot gult, skuggan mot
// blåviolett, som i 16-bitarsrollspelens stridsgrafik.
//   const F = Form(w, h); F.part(); F.ell(…); F.cap(…); F.poly(…); F.px(…); const P = F.bake();  → ARK.Pix
const A = window.ARK;
const LV = (() => { const v = [-0.55, -0.66, 0.51], n = Math.hypot(...v); return v.map((x) => x / n); })();
const c01 = (x) => Math.max(0, Math.min(1, x));

function rgb2hsv(c) {
  const r = ((c >> 16) & 255) / 255, g = ((c >> 8) & 255) / 255, b = (c & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0; if (d) { if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  return [h, mx ? d / mx : 0, mx];
}
function hsv2rgb(h, s, v) {
  h = ((h % 360) + 360) % 360; s = c01(s); v = c01(v);
  const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return (Math.round((r + m) * 255) << 16) | (Math.round((g + m) * 255) << 8) | Math.round((b + m) * 255);
}
const hueTo = (h, t, d) => { const diff = ((t - h + 540) % 360) - 180; return h + Math.sign(diff) * Math.min(Math.abs(diff), d); };
// en ramp ljus → mörk kring en grundfärg. mid = grundfärgens plats. Ljust drar mot warm, mörkt mot cool.
const RC = new Map();
export function ramp(base, n = 6, o = {}) {
  const key = base + ':' + n + ':' + (o.mid ?? '') + ':' + (o.cool ?? '') + ':' + (o.warm ?? '') + ':' + (o.shift ?? '') + ':' + (o.dark ?? '') + ':' + (o.lite ?? '');
  let R = RC.get(key); if (R) return R;
  const { warm = 52, cool = 268, shift = 26, lite = 0.62, dark = 0.76, mid = Math.max(1, Math.round(n / 3)) } = o;
  const [h, s, v] = rgb2hsv(base), grey = s < 0.1; R = [];
  for (let i = 0; i < n; i++) {
    if (i < mid) { const t = (mid - i) / mid; R.push(hsv2rgb(grey ? warm : hueTo(h, warm, shift * t), grey ? s + 0.06 * t : s * (1 - 0.5 * t), v + (1 - v) * lite * t)); }
    else { const t = (i - mid) / Math.max(1, n - 1 - mid); R.push(hsv2rgb(grey ? cool : hueTo(h, cool, shift * 1.3 * t), grey ? s + 0.3 * t : Math.min(1, s * (1 + 0.3 * t) + 0.06 * t), v * (1 - dark * t))); }
  }
  RC.set(key, R); return R;
}
// ytstrukturer: ger en liten ändring av ljuset per bildpunkt
export const brus = (amt, seed = 0, sx = 1, sy = 1) => (x, y) => (A.hash(Math.floor(x / sx), Math.floor(y / sy), seed) - 0.5) * amt;
export const strimma = (amt, seed = 0, len = 3, lodrat = false) => (x, y) => lodrat ? (A.hash(x, Math.floor((y + (x * 7) % len) / len), seed) - 0.5) * amt : (A.hash(Math.floor((x + (y * 7) % len) / len), y, seed) - 0.5) * amt;

export function Form(w, h) {
  const N = w * h, ri = new Int16Array(N).fill(-1), lu = new Float32Array(N), gr = new Int16Array(N), fx = new Int32Array(N).fill(-1);
  const ramps = [], rid = new Map(), flags = [3]; let g = 0;
  const idOf = (R) => { let i = rid.get(R); if (i == null) { i = ramps.length; ramps.push(R); rid.set(R, i); } return i; };
  const put = (x, y, id, l) => {
    if (F.clip && !F.clip(x, y)) return;
    x += F.ox; y += F.oy; if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = y * w + x; ri[i] = id; lu[i] = l; gr[i] = g; fx[i] = -1;
  };
  const F = { w, h, ox: 0, oy: 0, clip: null, LV,
    // en ny del: ligger framför allt som ritats tidigare. line = mörk linje mot det bakom, shadow = kastar skugga
    part(o = {}) { g++; flags[g] = (o.line === false ? 0 : 1) | (o.shadow === false ? 0 : 2); return F; },
    // klot/ellipsoid. rot = vridning (radianer), flat = 0…1 plattar till formen, dl = ljusare/mörkare, f(x,y,u,v) = struktur
    ell(cx, cy, rx, ry, R, o = {}) {
      const id = idOf(R), rot = o.rot || 0, c = Math.cos(rot), s = Math.sin(rot), m = Math.ceil(Math.max(rx, ry)) + 1, dl = o.dl || 0, f = o.f, k = 1 - (o.flat || 0);
      const rx2 = rx * rx + 0.4, ry2 = ry * ry + 0.4;
      for (let y = Math.floor(cy - m); y <= cy + m; y++) for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = -dx * s + dy * c, q = (u * u) / rx2 + (v * v) / ry2; if (q > 1) continue;
        const nu = u / (rx + 0.5) * k, nv = v / (ry + 0.5) * k, nx = nu * c - nv * s, ny = nu * s + nv * c, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        put(x, y, id, LV[0] * nx + LV[1] * ny + LV[2] * nz + dl + (f ? f(x, y, u, v) : 0));
      }
      return F;
    },
    // lem/gren från (x0,y0) till (x1,y1), tjocklek r0 → r1
    cap(x0, y0, x1, y1, r0, r1, R, o = {}) {
      const id = idOf(R), m = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, dl = o.dl || 0, f = o.f;
      for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const t = c01(((x - x0) * dx + (y - y0) * dy) / len2), r = r0 + (r1 - r0) * t, ex = x - (x0 + dx * t), ey = y - (y0 + dy * t), d2 = ex * ex + ey * ey;
        if (d2 > r * r + 0.3) continue;
        const nx = ex / (r + 0.5), ny = ey / (r + 0.5), nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        put(x, y, id, LV[0] * nx + LV[1] * ny + LV[2] * nz + dl + (f ? f(x, y, t) : 0));
      }
      return F;
    },
    // en kedja av lemmar genom punkterna [x, y, r]
    kedja(pts, R, o) { for (let i = 0; i < pts.length - 1; i++) F.cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], pts[i + 1][2], R, o); return F; },
    // platt yta (kantkoordinater: (2,2)-(6,6) täcker bildpunkterna 2…5). l = ytans ljus, bev = ljus kant uppe/vänster, mörk nere/höger
    poly(pts, R, o = {}) {
      const id = idOf(R), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      const x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs)), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys)), bw = x1 - x0 + 3, bh = y1 - y0 + 3, M = new Uint8Array(bw * bh);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5; let ins = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins; }
        if (ins) M[(y - y0 + 1) * bw + x - x0 + 1] = 1;
      }
      const l0 = o.l ?? 0.3, bev = o.bev ?? 0.35, f = o.f;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = (y - y0 + 1) * bw + x - x0 + 1; if (!M[i]) continue;
        let l = l0; if (bev) { if (!M[i - bw] || !M[i - 1]) l += bev; else if (!M[i + bw] || !M[i + 1]) l -= bev; }
        put(x, y, id, l + (f ? f(x, y) : 0));
      }
      return F;
    },
    // rektangel; rund: 'x' = stående cylinder, 'y' = liggande
    rect(x, y, rw, rh, R, o = {}) {
      const id = idOf(R), l0 = o.l ?? 0.3, bev = o.bev ?? 0.35, f = o.f;
      for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) {
        let l = l0;
        if (o.rund === 'x') { const n = (i + 0.5) / rw * 2 - 1; l = LV[0] * n * 0.9 + LV[2] * Math.sqrt(1 - n * n * 0.81) + (o.dl || 0); }
        else if (o.rund === 'y') { const n = (j + 0.5) / rh * 2 - 1; l = LV[1] * n * 0.9 + LV[2] * Math.sqrt(1 - n * n * 0.81) + (o.dl || 0); }
        else if (bev) { if (j === 0 || i === 0) l += bev; else if (j === rh - 1 || i === rw - 1) l -= bev; }
        put(x + i, y + j, id, l + (f ? f(x + i, y + j) : 0));
      }
      return F;
    },
    line(x0, y0, x1, y1, R, l = 0.3) { const id = idOf(R), n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), id, l); return F; },
    // en bildpunkt i en bestämd färg (ögon, tänder, glans). Behåller delen den ligger på.
    px(x, y, c) {
      x = Math.round(x); y = Math.round(y); if (F.clip && !F.clip(x, y)) return F;
      x += F.ox; y += F.oy; if (x < 0 || y < 0 || x >= w || y >= h) return F;
      const i = y * w + x; if (ri[i] < 0 && fx[i] < 0) gr[i] = g; fx[i] = c; return F;
    },
    // tar bort det som ritats i en bildpunkt (månskäror och hål)
    bort(x, y) { x = Math.round(x) + F.ox; y = Math.round(y) + F.oy; if (x < 0 || y < 0 || x >= w || y >= h) return F; const i = y * w + x; ri[i] = -1; fx[i] = -1; return F; },
    t(x, y, R, i) { return F.px(x, y, R[Math.max(0, Math.min(R.length - 1, i))]); },
    pxs(c, ...pts) { for (let i = 0; i < pts.length; i += 2) F.px(pts[i], pts[i + 1], c); return F; },
    // ljusare/mörkare på det som redan finns
    add(x, y, d) { x = Math.round(x) + F.ox; y = Math.round(y) + F.oy; if (x < 0 || y < 0 || x >= w || y >= h) return F; const i = y * w + x; if (ri[i] >= 0) lu[i] += d; return F; },
    adds(d, ...pts) { for (let i = 0; i < pts.length; i += 2) F.add(pts[i], pts[i + 1], d); return F; },
    addLine(x0, y0, x1, y1, d) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) F.add(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, d); return F; },
    has(x, y) { x = Math.round(x) + F.ox; y = Math.round(y) + F.oy; if (x < 0 || y < 0 || x >= w || y >= h) return false; const i = y * w + x; return ri[i] >= 0 || fx[i] >= 0; },
    // färdig bild. o.into = rita in i en befintlig Pix vid (dx, dy). o.outline = false hoppar över ytterkonturen
    bake(o = {}) {
      const col = new Int32Array(N).fill(-1), occ = (i) => ri[i] >= 0 || fx[i] >= 0;
      const fig = o.fig ?? (w >= 22 && h >= 22 && w <= 170 && h <= 170);   // figurer och möbler, inte ikoner och hela landskap
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (fx[i] >= 0) { col[i] = fx[i]; continue; } if (ri[i] < 0) continue;
        let l = lu[i];
        for (let k = 1; k <= 2; k++) { if (x - k < 0 || y - k < 0) break; const j = (y - k) * w + x - k; if (occ(j) && gr[j] > gr[i] && (flags[gr[j]] & 2)) { l -= k === 1 ? 0.45 : 0.22; break; } }
        if (fig) for (let k = 1; k <= 3; k++) { if (y - k < 0) break; const j = (y - k) * w + x; if (occ(j) && gr[j] > gr[i] && (flags[gr[j]] & 2)) { l -= 0.26 - k * 0.06; break; } }   // kontaktskugga rakt under det som hänger över
        const R = ramps[ri[i]], n = R.length;
        const ti = Math.max(0, Math.min(n - 1, Math.floor((0.9 - l) / 1.5 * n)));
        col[i] = R[ti];
        // reflexljus: en kall rand innanför konturen på skuggsidan, så att formen lossnar från bakgrunden
        if (fig && n >= 5 && ti >= n - 2 && x > 1 && y > 1 && occ(i - 1) && occ(i - 2) && occ(i - w) && occ(i - 2 * w)) {
          const ut = x + 1 >= w || !occ(i + 1), ned = y + 1 < h && !occ(i + w);
          if (ut) col[i] = A.mix(R[n - 3], 0x7c8cc8, 0.34); else if (ned && ti === n - 1) col[i] = A.mix(R[n - 2], 0x6474b0, 0.2);
        }
      }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {   // mörk linje på det bakre, intill det främre
        const i = y * w + x; if (ri[i] < 0 || fx[i] >= 0) continue;
        for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
          const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const j = yy * w + xx; if (occ(j) && gr[j] > gr[i] && (flags[gr[j]] & 1)) { const R = ramps[ri[i]]; col[i] = A.mul(R[R.length - 1], 0.78); break; }
        }
      }
      const P = o.into || A.Pix(w, h), ddx = o.dx || 0, ddy = o.dy || 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (col[i] >= 0) { P.px(x + ddx, y + ddy, col[i]); continue; }
        if (o.outline === false) continue;
        for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) {
          const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const j = yy * w + xx; if (!occ(j)) continue;
          const b = fx[j] >= 0 ? fx[j] : ramps[ri[j]][ramps[ri[j]].length - 1];
          // konturen är varm och ljusare där ljuset träffar (uppe till vänster) och mörk på skuggsidan
          const ljus = (dx === 1 || dy === 1) && !(x > 0 && occ(i - 1)) && !(y > 0 && occ(i - w));
          P.px(x + ddx, y + ddy, ljus ? A.mix(A.mul(fx[j] >= 0 ? b : ramps[ri[j]][Math.max(0, ramps[ri[j]].length - 2)], 0.62), 0x2a1820, 0.42) : A.mix(A.mul(b, 0.5), 0x160c14, 0.5)); break;
        }
      }
      return P;
    },
  };
  return F;
}
