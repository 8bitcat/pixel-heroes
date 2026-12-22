// All grafik i Pixel Heroes, ritad pixel för pixel med Drömgårdens kit (js/kit.js, window.ARK):
// hjältarna (sex klasser, gång och blink), små kartfigurer, ikoner, lappar, kistor, troféer, gillesalen och kartan.
// Regler (grafikstilar/dromgarden): 1 bildpunkt = 1 spelpixel, ljus uppifrån vänster, 3–5 toner per material,
// sel-out-kontur (P.kontur), varma skuggor, gräddvitt i stället för vitt. Allt cachas som canvas första gången.
const A = window.ARK;
const cache = new Map();
// en sprite: w×h bildpunkter, ritad av fn(P), med sel-out-kontur. Cachas per nyckel.
export function spr(key, w, h, fn, outline = true) {
  let c = cache.get(key);
  if (!c) { const P = A.Pix(w, h); fn(P); if (outline) P.kontur(); c = P.canvas(); cache.set(key, c); }
  return c;
}

// ======================================================================= HJÄLTAR
// Figurerna ritas i hjaltar.js (24×32 med synlig utrustning). Här finns en utskuren variant (28×36) för listor och
// rutor, porträttet och kartfiguren.
import * as SJ from './stridshjalte.js';
import { IKON, ikon, itemName, kista } from './ikoner.js';
import { Form } from './form.js';
import * as SM from './smasaker.js';
import './fardighetsikoner.js';   // klassernas ikoner läggs till i IKON
// Figuren i listor och rutor: samma som i striden, utskuren 32×48 med fötterna på rad 47 och mitten på x = 16.
export const HERO_W = 32, HERO_H = 48;
export function hero(h, step = 0, blink = false) {
  const key = `hc:${h.cls}:${h.skin}:${h.hair}:${h.gear?.w || ''}:${h.gear?.a || ''}:${step}:${blink ? 1 : 0}`;
  let c = cache.get(key);
  if (!c) { const im = SJ.hero({ cls: h.cls, skin: h.skin || 0, hair: h.hair || 0, gear: { w: h.gear?.w, a: h.gear?.a } }, step, blink); c = Object.assign(document.createElement('canvas'), { width: HERO_W, height: HERO_H }); c.getContext('2d').drawImage(im, 12, 10, HERO_W, HERO_H, 0, 0, HERO_W, HERO_H); cache.set(key, c); }
  return c;
}
export const portrait = SJ.portrait;   // samma ansikten som i striden
export const mini = SJ.mini;
export const walker = SJ.walker;   // kartfiguren med gångcykel

// ======================================================================= IKONER (16×16, ritas 1:1)
export const CLS_ICON = { guardian: 'helm', mage: 'hat', cleric: 'lantern', rogue: 'hood', ranger: 'bow', berserker: 'axe', bard: 'harp', alchemist: 'flask', harpooner: 'harpoon', shadow: 'dagger', tinker: 'crossbow' };
export const SLOT_ICON = { w: 'sword', a: 'armor', t: 'charm' };
export const itemIcon = itemName;   // föremålets egen målade ikon (ikoner.js)
export const itemNames = (ITEMS) => ITEMS.map(itemName);
export const iconNames = () => Object.keys(IKON);
export function icon(c, name, x, y, o = {}) {
  const im = ikon(name);
  if (!im) return;
  if (o.alpha != null) { c.save(); c.globalAlpha = o.alpha; c.drawImage(im, Math.round(x), Math.round(y)); c.restore(); }
  else c.drawImage(im, Math.round(x), Math.round(y));
}

// ======================================================================= SAKER I SALEN
// lapp på tavlan (12×12), guld = veckouppdrag

export const HALL_H = 150;   // salens höjd (sal.js HH)
export const noteSpr = (seed, gold) => spr(`n:${seed % 30}:${gold ? 1 : 0}`, 14, 14, (P) => SM.lapp(P, seed % 30, gold), false);
// kistan när en grupp kommit hem (öppen = med glitter)
export function chestSpr(open) { return kista(open); }
// ======================================================================= KARTAN
// Själva kartbilderna ritas i karta.js (målad stil). Här ligger bara platserna, som skärmen och proven använder.
export const MAP_H = 240;   // kartans minsta höjd; karta.js mapH() låter den växa med skärmen
// områdenas mittpunkter och platser i normaliserade koordinater (0–1), nycklarna är REGIONS-id i data.js
export const MAP_REG = {
  meadow: { c: [0.4, 0.74], spots: [[0.2, 0.8], [0.6, 0.9], [0.3, 0.64], [0.52, 0.68], [0.16, 0.95], [0.62, 0.78]] },
  fen: { c: [0.18, 0.3], spots: [[0.1, 0.17], [0.27, 0.13], [0.13, 0.46], [0.29, 0.41], [0.06, 0.27], [0.31, 0.24]] },
  coast: { c: [0.8, 0.64], spots: [[0.84, 0.47], [0.76, 0.54], [0.85, 0.6], [0.8, 0.8], [0.73, 0.93], [0.84, 0.9]] },
  cinder: { c: [0.72, 0.22], spots: [[0.58, 0.2], [0.69, 0.09], [0.95, 0.21], [0.66, 0.35], [0.8, 0.35], [0.91, 0.34]] },
  // det femte området har en egen kartsida (frostMapBg): flygande öar ovan molnen
  sky: { c: [0.5, 0.45], spots: [[0.2, 0.31], [0.5, 0.28], [0.8, 0.31], [0.27, 0.55], [0.72, 0.53], [0.5, 0.72], [0.15, 0.78], [0.85, 0.79]] },
  // det sjätte området har också en egen kartsida (js/glod.js): gruvornas avsatser under staden
  mines: { c: [0.5, 0.5], spots: [[0.22, 0.27], [0.5, 0.25], [0.8, 0.28], [0.3, 0.5], [0.7, 0.5], [0.16, 0.73], [0.52, 0.76], [0.84, 0.74]] },
};
export const TOWN = [0.5, 0.5];
export const FROST_GATE = [0.46, 0.105];     // himlatrappan på huvudkartan
export const FROST_ENTRY = [0.5, 0.97];      // där trappan kommer upp på Himlaruinernas karta
export const GLOD_GATE = [0.58, 0.705];      // gruvporten på huvudkartan (Glödgruvorna, s211)

// ======================================================================= 1.1: HIMLARUINERNA, KURIOSA, HUSDJUR, FANOR
// Figurerna ritas i smasaker.js. Festernas och smedjans husdjur och fanor läggs till från sina egna filer.
export const curioSpr = (id, dim = false) => spr(`cu:${id}:${dim ? 1 : 0}`, 14, 14, (P) => {
  const F = Form(14, 14); SM.CURIO[id]?.(F); F.bake({ into: P });
  if (dim) for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) if (P.get(x, y) >= 0) P.px(x, y, 0x1a2044);
}, false);
export const PET_FORM = {};   // festvy.js: (P, f) => …
export const petSpr = (id, f = 0) => spr(`pet:${id}:${f}`, 17, 13, (P) => (PET_FORM[id] ? PET_FORM[id](P, f) : SM.PET[id] && SM.petBake(SM.PET[id], P, f)), false);
// fanornas ikoner i utseenderutan (14×16). BAN: färgen till fanor från egna filer (bestiarium.js): id → { c: [ljus, mitt, mörk] }
export const BAN = {};
export const BAN_ADD = BAN;
export const bannerIcon = (id) => spr('bani:' + id, 14, 16, (P) => SM.fanikon(P, id, BAN[id]?.c[1]), false);
// festlyktorna under takbjälken (Frostlyktefesten; de andra festernas girlanger ligger i festvy.js)
export const garlandSpr = (w, f) => spr(`gar:${w}:${f}`, w, 14, (P) => SM.girlang(P, w, f), false);
