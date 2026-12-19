// All grafik i Pixel Heroes, ritad pixel för pixel med Drömgårdens kit (js/kit.js, window.ARK):
// hjältarna (sex klasser, gång och blink), små kartfigurer, ikoner, lappar, kistor, troféer, gillesalen och kartan.
// Regler (grafikstilar/dromgarden): 1 bildpunkt = 1 spelpixel, ljus uppifrån vänster, 3–5 toner per material,
// sel-out-kontur (P.kontur), varma skuggor, gräddvitt i stället för vitt. Allt cachas som canvas första gången.
const A = window.ARK, C = A.PAL;
const K = C.kontur, TRA = C.tra, PAP = C.papper, STEN = C.sten, GUL = C.gul, ROD = C.rod, GRAS = C.gras, VAT = C.vatten, LILA = C.lila, BLA = C.bla, VIT = C.vitt, JORD = C.jord;
const KRI = [0x9ad4cc, 0x6cb8b0, 0x4f9d9a, 0x36706e], GLOD = [0xffb070, 0xf0843c, 0xd9532b, 0x9a3420], PLUM = [0x54405a, 0x3c2a3e, 0x2a1d2e];
const cache = new Map();
// en sprite: w×h bildpunkter, ritad av fn(P), med sel-out-kontur. Cachas per nyckel.
export function spr(key, w, h, fn, outline = true) {
  let c = cache.get(key);
  if (!c) { const P = A.Pix(w, h); fn(P); if (outline) P.kontur(); c = P.canvas(); cache.set(key, c); }
  return c;
}
const R = (a, b) => A.rng(a * 7919 + b)();

// ======================================================================= HJÄLTAR
// Figurerna ritas i hjaltar.js (24×32 med synlig utrustning). Här finns en utskuren variant (28×36) för listor och
// rutor, porträttet och kartfiguren.
import * as HJ from './hjaltar.js';
const HAIR = HJ.HAIR;
import * as SJ from './stridshjalte.js';
import { ikon, itemName, kista } from './ikoner.js';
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
const ICON = {
  coin(P) { P.ellips(8, 8, 6, 6, GUL[2]); P.ellips(8, 8, 5, 5, GUL[1]); P.rect(6, 4, 3, 1, GUL[0]); P.rect(4, 6, 1, 3, GUL[0]); P.rect(7, 5, 2, 6, GUL[2]); P.px(7, 5, GUL[3]); P.rect(6, 6, 4, 1, GUL[3]); P.rect(6, 9, 4, 1, GUL[3]); P.px(11, 11, GUL[3]); },
  rep(P) { // stjärna i lagerkrans
    for (let i = 0; i < 5; i++) { P.px(3, 5 + i * 1.6, GRAS[2]); P.px(12, 5 + i * 1.6, GRAS[3]); P.px(4, 12, GRAS[2]); P.px(11, 12, GRAS[3]); }
    P.rect(2, 6, 2, 2, GRAS[2]); P.rect(12, 6, 2, 2, GRAS[3]); P.rect(3, 10, 2, 2, GRAS[1]); P.rect(11, 10, 2, 2, GRAS[3]);
    P.rect(7, 3, 2, 2, GUL[1]); P.rect(5, 5, 6, 2, GUL[1]); P.rect(6, 7, 4, 2, GUL[1]); P.rect(5, 9, 2, 2, GUL[2]); P.rect(9, 9, 2, 2, GUL[2]); P.px(7, 3, GUL[0]); P.px(6, 5, GUL[0]); P.px(8, 8, GUL[2]);
  },
  clock(P) { P.ellips(8, 8, 6, 6, TRA[3]); P.ellips(8, 8, 5, 5, VIT[0]); P.rect(5, 4, 3, 1, 0xffffff & VIT[0]); P.rect(8, 4, 1, 5, K); P.rect(8, 8, 3, 1, K); P.px(8, 3, TRA[2]); P.px(13, 8, VIT[2]); P.px(8, 13, VIT[2]); P.px(3, 8, VIT[2]); },
  sword(P) { for (let i = 0; i < 8; i++) { P.px(4 + i, 11 - i, STEN[0]); P.px(5 + i, 11 - i, STEN[1]); P.px(5 + i, 12 - i, STEN[2]); } P.rect(2, 10, 5, 2, GUL[2]); P.px(3, 10, GUL[0]); P.rect(3, 12, 2, 2, TRA[3]); P.px(2, 14, GUL[1]); },
  armor(P) { P.rect(3, 3, 10, 6, STEN[1]); P.rect(4, 9, 8, 2, STEN[1]); P.rect(5, 11, 6, 1, STEN[2]); P.rect(6, 12, 4, 1, STEN[2]); P.rect(7, 13, 2, 1, STEN[3]); P.rect(4, 4, 2, 5, STEN[0]); P.rect(12, 4, 1, 6, STEN[2]); P.rect(7, 4, 2, 7, ROD[1]); P.rect(5, 6, 6, 2, ROD[1]); P.px(7, 4, ROD[0]); },
  charm(P) { P.linje(4, 2, 8, 7, GUL[2]); P.linje(12, 2, 8, 7, GUL[2]); P.ellips(8, 10, 3, 3, KRI[2]); P.ellips(8, 10, 2, 2, KRI[1]); P.px(7, 9, KRI[0]); P.px(8, 9, VIT[0]); },
  chest(P) { P.rect(2, 7, 12, 7, TRA[2]); P.rect(2, 4, 12, 4, TRA[1]); P.rect(3, 3, 10, 1, TRA[1]); P.rect(2, 7, 12, 1, TRA[3]); P.rect(3, 4, 4, 1, TRA[0]); P.rect(4, 3, 1, 11, STEN[2]); P.rect(11, 3, 1, 11, STEN[2]); P.rect(7, 7, 2, 3, GUL[1]); P.px(7, 7, GUL[0]); P.rect(2, 12, 12, 2, TRA[3]); },
  horse(P) { P.rect(5, 3, 3, 2, TRA[2]); P.rect(4, 5, 5, 4, TRA[1]); P.rect(8, 6, 4, 3, TRA[1]); P.rect(10, 8, 3, 3, TRA[1]); P.rect(11, 10, 3, 2, TRA[2]); P.rect(3, 4, 2, 7, TRA[4]); P.px(6, 3, TRA[0]); P.rect(5, 5, 2, 1, TRA[0]); P.px(9, 7, K); P.px(13, 11, TRA[3]); P.rect(4, 9, 4, 5, TRA[2]); P.rect(4, 13, 4, 1, TRA[3]); },
  note(P) { P.rect(3, 3, 10, 11, PAP[1]); P.rect(3, 3, 10, 1, PAP[0]); P.rect(12, 4, 1, 10, PAP[3]); for (let y = 6; y < 13; y += 2) P.rect(5, y, 6, 1, PAP[4]); P.rect(7, 1, 2, 3, ROD[1]); P.px(7, 1, ROD[0]); },
  map(P) { P.rect(2, 3, 4, 11, PAP[1]); P.rect(6, 2, 4, 11, PAP[2]); P.rect(10, 3, 4, 11, PAP[1]); P.rect(2, 3, 4, 1, PAP[0]); P.linje(3, 11, 7, 7, ROD[2]); P.linje(7, 7, 11, 9, ROD[2]); P.rect(10, 5, 3, 3, GRAS[2]); P.px(11, 8, ROD[1]); P.rect(3, 5, 2, 2, VAT[1]); },
  gear(P) { P.ellips(8, 8, 5, 5, STEN[2]); for (const [x, y] of [[7, 1], [7, 13], [1, 7], [13, 7], [3, 3], [11, 3], [3, 11], [11, 11]]) P.rect(x, y, 2, 2, STEN[2]); P.ellips(8, 8, 4, 4, STEN[1]); P.ellips(8, 8, 2, 2, STEN[3]); P.rect(5, 5, 2, 1, STEN[0]); },
  friends(P) { P.ellips(5, 5, 2, 2, C.hud[0][1]); P.rect(2, 9, 6, 5, KRI[1]); P.rect(2, 9, 6, 1, KRI[0]); P.ellips(11, 6, 2, 2, C.hud[2][1]); P.rect(8, 10, 6, 4, ROD[1]); P.rect(8, 10, 6, 1, ROD[0]); P.px(4, 5, K); P.px(10, 6, K); P.rect(3, 2, 4, 2, HAIR[1][1]); P.rect(9, 3, 4, 2, HAIR[3][1]); },
  bag(P) { P.rect(3, 6, 10, 8, TRA[1]); P.rect(3, 6, 10, 1, TRA[0]); P.rect(12, 7, 1, 7, TRA[3]); P.rect(3, 13, 10, 1, TRA[3]); P.rect(5, 3, 1, 4, TRA[3]); P.rect(10, 3, 1, 4, TRA[3]); P.rect(5, 2, 6, 1, TRA[3]); P.ellips(8, 10, 2, 2, GUL[1]); P.px(7, 9, GUL[0]); },
  guild(P) { P.rect(3, 7, 10, 7, STEN[1]); P.rect(3, 7, 1, 7, STEN[0]); P.rect(12, 7, 1, 7, STEN[2]); for (let i = 0; i < 6; i++) P.rect(2 + i, 7 - i, 12 - i * 2, 1, ROD[1 + (i === 0 ? 1 : 0)]); P.px(7, 1, ROD[0]); P.rect(6, 10, 4, 4, TRA[3]); P.rect(6, 10, 4, 1, TRA[2]); P.px(9, 12, GUL[1]); P.rect(10, 3, 2, 3, STEN[2]); },
  heroes(P) { P.ellips(8, 6, 3, 3, C.hud[0][1]); P.rect(5, 2, 7, 3, STEN[1]); P.rect(4, 4, 9, 1, STEN[2]); P.rect(8, 0, 1, 2, ROD[1]); P.px(7, 6, K); P.px(9, 6, K); P.rect(4, 9, 8, 5, KRI[1]); P.rect(4, 9, 8, 1, KRI[0]); P.rect(7, 9, 2, 5, GUL[1]); },
  lock(P) { P.rect(4, 7, 8, 7, GUL[2]); P.rect(4, 7, 8, 1, GUL[1]); P.rect(4, 7, 1, 6, GUL[1]); P.rect(5, 3, 1, 4, STEN[2]); P.rect(10, 3, 1, 4, STEN[2]); P.rect(6, 2, 4, 1, STEN[2]); P.rect(7, 9, 2, 3, TRA[4]); },
  potion(P) { P.rect(7, 2, 2, 3, VIT[1]); P.rect(6, 1, 4, 1, TRA[2]); P.ellips(8, 10, 4, 4, VIT[1]); P.ellips(8, 11, 3, 3, ROD[1]); P.rect(5, 10, 6, 1, ROD[0]); P.px(6, 8, VIT[0]); P.px(6, 9, VIT[0]); },
  up(P) { P.rect(7, 4, 2, 9, GRAS[2]); for (let i = 0; i < 4; i++) P.rect(4 + i, 7 - i, 8 - i * 2, 1, GRAS[1]); P.px(7, 4, GRAS[0]); },
  close(P) { for (let i = 0; i < 9; i++) { P.rect(3 + i, 3 + i, 2, 2, ROD[1]); P.rect(11 - i, 3 + i, 2, 2, ROD[1]); } P.rect(3, 3, 1, 1, ROD[0]); },
  check(P) { for (let i = 0; i < 4; i++) P.rect(2 + i, 7 + i, 2, 2, GRAS[1]); for (let i = 0; i < 7; i++) P.rect(6 + i, 10 - i, 2, 2, GRAS[1]); P.px(2, 7, GRAS[0]); },
  book(P) { P.rect(2, 3, 12, 10, TRA[2]); P.rect(3, 3, 5, 9, PAP[0]); P.rect(8, 3, 5, 9, PAP[1]); P.rect(7, 3, 2, 10, TRA[3]); for (let y = 5; y < 11; y += 2) { P.rect(4, y, 3, 1, PAP[3]); P.rect(9, y, 3, 1, PAP[3]); } P.rect(10, 11, 1, 4, ROD[1]); },
  trophy(P) { P.rect(4, 2, 8, 6, GUL[1]); P.rect(5, 8, 6, 1, GUL[2]); P.rect(7, 9, 2, 2, GUL[2]); P.rect(5, 11, 6, 2, TRA[3]); P.rect(5, 11, 6, 1, TRA[2]); P.rect(2, 3, 2, 3, GUL[2]); P.rect(12, 3, 2, 3, GUL[2]); P.rect(5, 2, 2, 5, GUL[0]); P.px(11, 7, GUL[3]); },
  key(P) { P.ellips(5, 6, 3, 3, GUL[1]); P.ellips(5, 6, 1, 1, TRA[4]); P.rect(7, 6, 7, 2, GUL[2]); P.rect(11, 8, 1, 3, GUL[2]); P.rect(13, 8, 1, 2, GUL[2]); P.px(4, 4, GUL[0]); },
  gift(P) { P.rect(2, 6, 12, 8, ROD[1]); P.rect(2, 6, 12, 1, ROD[0]); P.rect(7, 4, 2, 10, GUL[1]); P.rect(2, 9, 12, 1, GUL[1]); P.rect(4, 3, 3, 3, GUL[2]); P.rect(9, 3, 3, 3, GUL[2]); P.px(7, 4, GUL[0]); P.rect(2, 12, 12, 2, ROD[2]); },
  bell(P) { P.rect(5, 4, 6, 7, GUL[1]); P.rect(4, 8, 8, 3, GUL[1]); P.rect(3, 11, 10, 1, GUL[2]); P.rect(7, 2, 2, 2, GUL[2]); P.rect(7, 12, 2, 2, TRA[3]); P.rect(6, 5, 1, 5, GUL[0]); },
  star(P) { P.rect(7, 2, 2, 3, GUL[1]); P.rect(3, 5, 10, 2, GUL[1]); P.rect(5, 7, 6, 2, GUL[1]); P.rect(4, 9, 3, 2, GUL[1]); P.rect(9, 9, 3, 2, GUL[1]); P.rect(3, 11, 2, 2, GUL[2]); P.rect(11, 11, 2, 2, GUL[2]); P.px(7, 3, GUL[0]); P.rect(4, 5, 3, 1, GUL[0]); },
  heart(P) { P.rect(3, 4, 4, 5, ROD[1]); P.rect(9, 4, 4, 5, ROD[1]); P.rect(4, 9, 8, 2, ROD[1]); P.rect(6, 11, 4, 1, ROD[2]); P.rect(7, 12, 2, 1, ROD[2]); P.rect(6, 6, 4, 3, ROD[1]); P.rect(4, 4, 2, 2, ROD[0]); P.rect(12, 5, 1, 4, ROD[2]); },
  music(P) { P.rect(6, 3, 1, 8, K); P.rect(11, 2, 1, 8, K); P.rect(6, 2, 6, 2, TRA[3]); P.ellips(5, 11, 2, 2, TRA[3]); P.ellips(10, 10, 2, 2, TRA[3]); P.px(4, 10, TRA[1]); P.px(9, 9, TRA[1]); },
  sound(P) { P.rect(2, 6, 3, 4, STEN[2]); P.rect(5, 4, 2, 8, STEN[2]); P.rect(7, 2, 1, 12, STEN[2]); P.px(10, 6, STEN[3]); P.px(10, 9, STEN[3]); P.rect(11, 7, 1, 2, STEN[3]); P.rect(12, 4, 1, 8, STEN[3]); P.rect(3, 6, 1, 1, STEN[0]); },
  globe(P) { P.ellips(8, 8, 6, 6, VAT[2]); P.ellips(8, 8, 5, 5, VAT[1]); P.rect(5, 5, 3, 3, GRAS[2]); P.rect(9, 9, 3, 2, GRAS[2]); P.rect(4, 9, 2, 2, GRAS[3]); P.px(5, 4, VAT[0]); P.px(4, 5, VAT[0]); },
  plus(P) { P.rect(7, 3, 2, 10, GRAS[1]); P.rect(3, 7, 10, 2, GRAS[1]); P.px(7, 3, GRAS[0]); P.px(3, 7, GRAS[0]); },
  hammer(P) { for (let i = 0; i < 8; i++) P.rect(4 + i, 12 - i, 1, 1, TRA[2]); P.rect(9, 2, 5, 4, STEN[2]); P.rect(9, 2, 5, 1, STEN[1]); P.rect(13, 3, 1, 3, STEN[3]); },
  bed(P) { P.rect(2, 8, 12, 4, ROD[1]); P.rect(2, 8, 12, 1, ROD[0]); P.rect(2, 5, 4, 4, VIT[0]); P.rect(1, 4, 1, 10, TRA[3]); P.rect(14, 7, 1, 7, TRA[3]); P.rect(2, 12, 12, 1, TRA[2]); },
  risk(P) { for (let i = 0; i < 9; i++) { P.px(3 + i, 3 + i, STEN[1]); P.px(12 - i, 3 + i, STEN[1]); P.px(4 + i, 3 + i, STEN[2]); P.px(11 - i, 3 + i, STEN[2]); } P.rect(2, 11, 3, 3, TRA[3]); P.rect(11, 11, 3, 3, TRA[3]); },
  back(P) { P.rect(5, 7, 9, 2, TRA[2]); for (let i = 0; i < 4; i++) P.rect(5 - i, 7 - i, 1, 2 + i * 2, TRA[2]); P.px(2, 7, TRA[1]); },
  crown(P) { P.rect(3, 6, 10, 6, GUL[1]); P.rect(3, 4, 2, 2, GUL[1]); P.rect(7, 3, 2, 3, GUL[1]); P.rect(11, 4, 2, 2, GUL[1]); P.rect(3, 10, 10, 2, GUL[2]); P.px(8, 8, ROD[1]); P.px(5, 8, KRI[1]); P.px(11, 8, KRI[1]); P.rect(4, 6, 2, 1, GUL[0]); },
  share(P) { P.rect(3, 7, 10, 7, KRI[1]); P.rect(3, 7, 10, 1, KRI[0]); P.rect(7, 2, 2, 8, TRA[3]); for (let i = 0; i < 3; i++) P.rect(5 + i, 4 - i, 6 - i * 2, 1, TRA[3]); },
  eye(P) { P.ellips(8, 8, 6, 4, VIT[0]); P.rect(2, 8, 13, 1, VIT[1]); P.ellips(8, 8, 3, 3, KRI[2]); P.ellips(8, 8, 1, 1, K); P.px(7, 6, VIT[0]); P.rect(3, 4, 10, 1, TRA[3]); P.px(2, 5, TRA[3]); P.px(13, 5, TRA[3]); },
  star2(P) { ICON.star(P); },
  // klassikoner
  flask(P) { P.rect(7, 2, 2, 4, VIT[1]); P.rect(6, 1, 4, 1, TRA[2]); P.ellips(8, 10, 4, 4, VIT[1]); P.ellips(8, 11, 3, 3, GRAS[1]); P.rect(5, 10, 6, 1, GRAS[0]); P.px(6, 8, VIT[0]); P.px(9, 12, GRAS[0]); P.px(11, 3, GRAS[1]); P.px(12, 1, GRAS[0]); },
  harpoon(P) { P.linje(3, 13, 11, 5, TRA[2]); P.linje(10, 5, 13, 2, STEN[0]); P.linje(9, 3, 11, 5, STEN[1]); P.linje(11, 5, 13, 7, STEN[1]); P.px(13, 2, VIT[0]); P.linje(3, 13, 2, 10, TRA[3]); P.px(3, 9, TRA[3]); },
  dagger(P) { P.linje(3, 13, 5, 11, TRA[3]); P.linje(4, 9, 7, 12, GUL[2]); P.linje(6, 10, 12, 4, STEN[0]); P.linje(7, 10, 12, 5, STEN[2]); P.px(13, 3, VIT[0]); P.rect(10, 10, 3, 3, ROD[1]); P.px(13, 13, ROD[1]); },
  crossbow(P) { P.linje(3, 13, 12, 4, TRA[2]); P.linje(6, 3, 13, 10, STEN[1]); P.px(5, 3, STEN[0]); P.px(13, 11, STEN[0]); P.linje(6, 4, 4, 11, VIT[1]); P.linje(12, 10, 5, 12, VIT[1]); P.px(13, 3, STEN[0]); P.rect(8, 8, 2, 2, GUL[2]); },
  helm(P) { P.rect(3, 3, 10, 9, STEN[1]); P.rect(4, 2, 8, 1, STEN[1]); P.rect(3, 8, 10, 1, K); P.rect(4, 3, 3, 4, STEN[0]); P.rect(12, 4, 1, 8, STEN[2]); P.rect(7, 0, 2, 3, ROD[1]); P.rect(3, 12, 10, 1, STEN[2]); },
  hat(P) { P.rect(1, 11, 14, 2, LILA[2]); P.rect(4, 7, 8, 4, LILA[2]); P.rect(5, 4, 5, 3, LILA[2]); P.rect(7, 2, 3, 2, LILA[2]); P.rect(9, 1, 3, 1, LILA[2]); P.rect(5, 7, 2, 3, LILA[1]); P.rect(8, 8, 2, 2, GUL[1]); P.rect(4, 10, 8, 1, ROD[1]); },
  hood(P) { P.rect(3, 3, 10, 11, GRAS[3]); P.rect(4, 2, 8, 1, GRAS[3]); P.rect(12, 1, 2, 2, GRAS[3]); P.rect(5, 6, 6, 6, C.hud[0][1]); P.rect(5, 6, 6, 1, GRAS[4]); P.px(6, 8, K); P.px(9, 8, K); P.rect(4, 3, 2, 3, GRAS[2]); },
  bow(P) { for (let y = 2; y <= 13; y++) P.px(5 + (y > 4 && y < 11 ? 2 : y > 3 && y < 12 ? 1 : 0), y, TRA[2]); P.rect(5, 2, 1, 12, VIT[1]); P.linje(4, 8, 13, 8, TRA[3]); P.rect(12, 7, 2, 3, ROD[1]); },
  shell(P) { P.ellips(8, 8, 6, 5, GUL[1]); P.rect(6, 12, 4, 2, GUL[2]); for (let i = -2; i <= 2; i++) P.linje(8, 12, 8 + i * 2, 4, GUL[2]); P.px(5, 5, GUL[0]); },
  anvil(P) { P.rect(2, 5, 12, 3, STEN[2]); P.rect(2, 5, 12, 1, STEN[1]); P.rect(5, 8, 6, 3, STEN[3]); P.rect(3, 11, 10, 2, STEN[3]); P.rect(13, 6, 2, 1, STEN[2]); P.rect(6, 2, 4, 2, GLOD[1]); P.px(7, 1, GLOD[0]); },
  // 1.1
  harp(P) { P.rect(3, 2, 2, 12, GUL[2]); P.rect(3, 2, 9, 2, GUL[1]); P.rect(11, 3, 2, 3, GUL[1]); P.linje(12, 5, 6, 13, GUL[2]); P.rect(3, 12, 5, 2, GUL[2]); for (let x = 5; x <= 9; x += 2) P.rect(x, 4, 1, 8 - (x - 5), VIT[0]); P.px(3, 2, GUL[0]); },
  axe(P) { P.rect(7, 3, 2, 12, TRA[2]); P.rect(7, 3, 1, 12, TRA[1]); P.ellips(5, 6, 4, 4, STEN[1]); P.rect(6, 2, 3, 9, STEN[1]); P.rect(2, 4, 2, 5, STEN[0]); P.rect(9, 3, 3, 4, STEN[2]); P.px(7, 15, TRA[3]); },
  scroll(P) { P.rect(3, 3, 10, 10, PAP[1]); P.rect(3, 3, 10, 1, PAP[0]); P.rect(2, 2, 2, 12, TRA[2]); P.rect(12, 2, 2, 12, TRA[2]); P.px(2, 2, TRA[1]); P.px(12, 2, TRA[1]); for (let y = 5; y < 12; y += 2) P.rect(5, y, 6, 1, PAP[4]); P.rect(6, 7, 4, 3, KRI[1]); P.px(6, 7, KRI[0]); },
  snow(P) { const c = BLA[0]; P.rect(7, 1, 2, 14, c); P.rect(1, 7, 14, 2, c); for (let i = 0; i < 5; i++) { P.rect(3 + i, 3 + i, 2, 2, c); P.rect(11 - i, 3 + i, 2, 2, c); } P.rect(5, 2, 1, 2, c); P.rect(10, 2, 1, 2, c); P.rect(5, 12, 1, 2, c); P.rect(10, 12, 1, 2, c); P.rect(7, 7, 2, 2, VIT[0]); P.px(7, 1, VIT[0]); },
  lantern(P) { P.rect(6, 1, 4, 1, STEN[3]); P.rect(7, 2, 2, 1, STEN[3]); P.rect(4, 3, 8, 2, ROD[2]); P.rect(4, 5, 8, 7, GUL[1]); P.rect(5, 6, 3, 5, GUL[0]); P.rect(4, 5, 1, 7, ROD[1]); P.rect(11, 5, 1, 7, ROD[2]); P.rect(4, 12, 8, 2, ROD[2]); P.rect(7, 14, 2, 1, GUL[2]); },
  curio(P) { P.rect(2, 12, 12, 2, TRA[2]); P.rect(2, 12, 12, 1, TRA[1]); P.ellips(5, 9, 2, 3, KRI[1]); P.px(4, 7, KRI[0]); P.rect(9, 6, 4, 6, GUL[1]); P.rect(10, 5, 2, 1, GUL[2]); P.px(9, 6, GUL[0]); P.rect(7, 3, 2, 3, ROD[1]); P.px(7, 3, ROD[0]); },
  banner(P) { P.rect(3, 1, 10, 1, TRA[3]); P.rect(4, 2, 8, 9, ROD[1]); P.rect(4, 2, 2, 9, ROD[0]); P.rect(10, 2, 2, 9, ROD[2]); for (let i = 0; i < 3; i++) { P.rect(4 + i, 11 + i, 3 - i, 1, ROD[1]); P.rect(9 + i, 11 + i, 3 - i, 1, ROD[2]); } P.rect(7, 5, 2, 3, GUL[1]); P.px(7, 5, GUL[0]); },
  paw(P) { P.ellips(8, 10, 4, 3, TRA[2]); P.ellips(8, 9, 3, 2, TRA[1]); for (const [x, y] of [[3, 5], [6, 3], [10, 3], [13, 5]]) { P.ellips(x, y, 1.5, 1.5, TRA[2]); P.px(x, y - 1, TRA[1]); } },
  medal(P) { P.rect(5, 1, 2, 6, ROD[1]); P.rect(9, 1, 2, 6, BLA[2]); P.ellips(8, 10, 5, 5, GUL[2]); P.ellips(8, 10, 4, 4, GUL[1]); P.rect(7, 8, 2, 5, GUL[2]); P.rect(6, 9, 4, 1, GUL[2]); P.px(6, 8, GUL[0]); P.px(5, 9, GUL[0]); },
  tasks(P) { P.rect(3, 2, 10, 12, PAP[1]); P.rect(3, 2, 10, 1, PAP[0]); P.rect(12, 3, 1, 11, PAP[3]); for (let i = 0; i < 3; i++) { P.rect(5, 4 + i * 3, 2, 2, i < 2 ? GRAS[2] : PAP[3]); P.rect(8, 5 + i * 3, 4, 1, PAP[4]); } P.rect(2, 1, 12, 2, TRA[2]); P.rect(2, 13, 12, 2, TRA[2]); },
  news(P) { P.rect(2, 3, 12, 10, ROD[1]); P.rect(2, 3, 12, 1, ROD[0]); P.rect(2, 12, 12, 1, ROD[2]); for (const [x, y] of [[4, 6], [8, 6], [11, 6]]) P.rect(x, y, 2, 4, VIT[0]); P.rect(6, 6, 1, 4, VIT[0]); P.px(5, 7, VIT[0]); P.rect(9, 9, 2, 1, VIT[0]); },
};
export const CLS_ICON = { guardian: 'helm', mage: 'hat', cleric: 'lantern', rogue: 'hood', ranger: 'bow', berserker: 'axe', bard: 'harp', alchemist: 'flask', harpooner: 'harpoon', shadow: 'dagger', tinker: 'crossbow' };
export const SLOT_ICON = { w: 'sword', a: 'armor', t: 'charm' };
export const itemIcon = itemName;   // föremålets egen målade ikon (ikoner.js)
export const itemNames = (ITEMS) => ITEMS.map(itemName);
export const iconNames = () => Object.keys(ICON);
export function icon(c, name, x, y, o = {}) {
  const f = ICON[name], ny = ikon(name);   // målade ikoner (ikoner.js) går före de gamla platta
  if (!f && !ny) return;
  const im = ny || spr('i:' + name, 16, 16, f);
  if (o.alpha != null) { c.save(); c.globalAlpha = o.alpha; c.drawImage(im, Math.round(x), Math.round(y)); c.restore(); }
  else c.drawImage(im, Math.round(x), Math.round(y));
}

// ======================================================================= SAKER I SALEN
// lapp på tavlan (12×12), guld = veckouppdrag
export function noteSpr(seed, gold) {
  return spr(`n:${seed % 5}:${gold ? 1 : 0}`, 14, 14, (P) => {
    const tilt = seed % 3 - 1;
    P.rect(2, 3, 10, 9, gold ? GUL[0] : PAP[1]); P.rect(2, 3, 10, 1, gold ? 0xfff8d0 : PAP[0]); P.rect(11, 4, 1, 8, gold ? GUL[2] : PAP[3]);
    P.rect(2, 11, 10, 1, gold ? GUL[2] : PAP[2]);
    for (let y = 5; y < 11; y += 2) P.rect(4, y + (tilt > 0 && y > 7 ? 0 : 0), 5 + ((seed >> y) & 1), 1, PAP[4]);
    P.rect(6, 1, 2, 3, ROD[1]); P.px(6, 1, ROD[0]);
  });
}
// kistan när en grupp kommit hem (öppen = med glitter)
export function chestSpr(open) { return kista(open); }
// troféer på hyllan, en per uppdragstyp (10×12)
export function trophySpr(kind) {
  return spr('t:' + kind, 12, 13, (P) => {
    switch (kind) {
      case 'beast': P.linje(2, 2, 5, 8, TRA[1]); P.linje(9, 2, 6, 8, TRA[1]); P.px(2, 4, TRA[1]); P.px(9, 4, TRA[1]); P.rect(3, 8, 6, 4, TRA[3]); P.rect(3, 8, 6, 1, TRA[2]); break;
      case 'ghost': P.rect(4, 1, 4, 1, STEN[3]); P.rect(3, 2, 6, 9, GUL[1]); P.rect(3, 2, 6, 1, STEN[3]); P.rect(3, 10, 6, 1, STEN[3]); P.rect(5, 4, 2, 4, GUL[0]); P.rect(2, 11, 8, 1, STEN[3]); break;
      case 'sneak': P.ellips(4, 4, 3, 3, GUL[1]); P.ellips(4, 4, 1, 1, TRA[4]); P.rect(6, 4, 4, 2, GUL[2]); P.rect(8, 6, 1, 3, GUL[2]); P.rect(2, 10, 8, 2, TRA[3]); break;
      case 'hunt': P.linje(3, 10, 8, 1, ROD[1]); P.linje(4, 10, 9, 1, ROD[2]); P.px(5, 6, ROD[0]); P.rect(2, 10, 8, 2, TRA[3]); break;
      case 'sea': P.ellips(6, 6, 4, 4, ROD[0]); for (let i = -2; i <= 2; i++) P.linje(6, 10, 6 + i * 2, 3, ROD[1]); P.rect(2, 10, 8, 2, TRA[3]); break;
      case 'fire': P.ellips(6, 6, 3, 5, GLOD[0]); P.px(5, 4, GLOD[2]); P.px(7, 7, GLOD[2]); P.px(4, 8, GLOD[2]); P.px(5, 2, VIT[0]); P.rect(2, 11, 8, 1, TRA[3]); break;
      case 'escort': P.rect(3, 1, 6, 5, GUL[1]); P.rect(4, 6, 4, 1, GUL[2]); P.rect(5, 7, 2, 2, GUL[2]); P.rect(3, 9, 6, 2, TRA[3]); P.rect(4, 1, 2, 4, GUL[0]); break;
      case 'fetch': P.ellips(6, 6, 4, 4, GUL[2]); P.ellips(6, 6, 2, 2, -1); P.rect(5, 1, 2, 2, KRI[1]); P.px(4, 4, GUL[0]); P.rect(2, 11, 8, 1, TRA[3]); break;
      case 'slime': P.rect(3, 2, 6, 8, VIT[1]); P.rect(3, 2, 6, 1, STEN[2]); P.ellips(6, 7, 2, 2, GRAS[1]); P.px(5, 6, GRAS[0]); P.rect(2, 10, 8, 2, TRA[3]); break;
      case 'goblin': P.ellips(6, 6, 3, 4, ROD[0]); P.rect(5, 1, 2, 2, GRAS[2]); P.px(4, 1, GRAS[1]); P.px(5, 5, VIT[0]); P.rect(2, 10, 8, 2, TRA[3]); break;
      case 'bug': P.linje(6, 2, 6, 9, 0x3a2622); P.rect(5, 1, 3, 2, GUL[1]); P.px(6, 0, STEN[1]); P.rect(2, 10, 8, 2, TRA[3]); break;
      case 'golem': for (let i = 0; i < 4; i++) P.linje(3 + i * 2, 9, 4 + i, 2, GUL[1 + (i % 2)]); P.rect(4, 6, 4, 1, ROD[1]); P.rect(2, 10, 8, 2, TRA[3]); break;
      case 'plant': P.ellips(6, 4, 4, 3, ROD[1]); P.px(4, 3, VIT[0]); P.px(7, 2, VIT[0]); P.rect(5, 6, 2, 4, VIT[1]); P.rect(2, 10, 8, 2, TRA[3]); break;
      case 'crab': P.ellips(5, 5, 3, 3, ROD[1]); P.rect(6, 2, 4, 2, ROD[1]); P.px(9, 4, ROD[1]); P.px(4, 4, ROD[0]); P.rect(2, 10, 8, 2, TRA[3]); break;
      case 'bird': P.linje(3, 10, 8, 1, VIT[1]); P.linje(4, 10, 9, 2, STEN[1]); P.px(7, 3, VIT[0]); P.rect(2, 10, 8, 2, TRA[3]); break;
      case 'machine': P.ellips(6, 6, 4, 4, GUL[2]); for (const [x, y] of [[5, 1], [5, 10], [1, 5], [10, 5]]) P.rect(x, y, 2, 2, GUL[2]); P.ellips(6, 6, 1, 1, KRI[1]); P.px(4, 4, GUL[0]); break;
      case 'star': P.rect(5, 1, 2, 9, GUL[1]); P.rect(2, 4, 8, 2, GUL[1]); P.rect(4, 3, 4, 4, GUL[1]); P.px(5, 2, GUL[0]); P.rect(2, 11, 8, 1, TRA[3]); break;
      default: P.rect(3, 3, 6, 6, GUL[1]);
    }
  });
}
// elden i spisen, tre bilder
export function fireSpr(fr) {
  return spr('f:' + fr, 22, 18, (P) => {
    const r = A.rng(fr * 31 + 7);
    P.rect(3, 14, 16, 3, TRA[3]); P.rect(3, 14, 16, 1, TRA[2]); P.rect(5, 13, 12, 1, TRA[4]);
    for (let x = 4; x < 18; x++) {
      const h = 4 + Math.round(6 * Math.sin((x - 3) / 14 * Math.PI) + r() * 3);
      for (let y = 0; y < h; y++) P.px(x, 13 - y, y > h - 3 ? GLOD[0] : y > h - 6 ? GLOD[1] : GLOD[2]);
      if (r() < 0.3) P.px(x, 12 - h, GUL[0]);
    }
    for (let x = 8; x < 14; x++) for (let y = 0; y < 3; y++) P.px(x, 12 - y, GUL[0]);
  }, false);
}

// ======================================================================= GILLESALEN (bakgrund)
// Lanternfalls gillesal: blågrå sten, två hängande lyktor och spisen ger varmt sken, uppdragstavlan av plank,
// gillets blå fana med guldlyktan, ett vapenställ under tavlan och kvällshimmel i dörrens runda fönster.
const SKIF = [0xc4d0d8, 0xa2b4c2, 0x8498ac, 0x667a92, 0x4a5c74, 0x36445c];   // blågrå sten, ljus → mörk
const KVALL = [0x7a5a9a, 0xc8708a, 0xf49a6a, 0xffc87a];                     // kvällshimmel, uppifrån och ned
const VARM = 0xffc070, SAND = C.sand;
export const HALL_H = 150;
// spisen, tavlan, dörren och hyllan: x-positioner i salen för bredden w
export function hallLayout(w) {
  const bw = Math.min(104, Math.round(w * 0.44));
  return { w, h: HALL_H, fire: { x: 6, y: 44, w: 50, h: 51 }, board: { x: Math.round(w / 2 - bw / 2) + 4, y: 14, w: bw, h: 64 }, door: { x: w - 46, y: 42, w: 36, h: 53 }, shelf: { x: w - 58, y: 26, w: 52 }, mantel: { x: 4, y: 38, w: 54 }, floor: 95 };
}
// varmt sken i två platta steg (inre ring helt, yttre ring varannan bildpunkt)
function sken(P, cx, cy, r, al = 0.2) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = Math.hypot(x, y * 1.15);
    if (d <= r * 0.55) P.px(cx + x, cy + y, VARM, al);
    else if (d <= r) P.px(cx + x, cy + y, VARM, al * 0.45);
  }
}
// en hängande lykta, 7×10, med kedja från y = top
function lykta(P, x, y, top) {
  for (let yy = top; yy < y - 1; yy++) P.px(x + 3, yy, yy % 2 ? SKIF[5] : SKIF[3]);
  P.rect(x + 2, y - 1, 3, 1, SKIF[5]); P.rect(x + 1, y, 5, 1, SKIF[4]); P.px(x + 1, y, SKIF[3]);
  P.rect(x, y + 1, 7, 7, SKIF[5]);
  P.rect(x + 1, y + 2, 5, 5, GUL[1]); P.rect(x + 1, y + 2, 2, 2, GUL[0]); P.rect(x + 3, y + 3, 1, 3, VIT[0]); P.px(x + 5, y + 6, GUL[2]);
  P.rect(x + 1, y + 8, 5, 1, SKIF[4]); P.px(x + 3, y + 9, SKIF[5]);
}
export function hallBg(w) {
  return spr('hall:' + w, w, HALL_H, (P) => {
    const L = hallLayout(w), F = L.fire, B = L.board, D = L.door, S = L.shelf, FL = L.floor;
    // väggen: blågrå kvadersten i förband
    for (let y = 0; y < 72; y++) for (let x = 0; x < w; x++) {
      const row = Math.floor(y / 8), off = (row % 2) * 8, bx = (x + off) % 16, by = y % 8;
      const n = A.hash(Math.floor((x + off) / 16), row, 3);
      let col = n < 0.5 ? SKIF[2] : n < 0.8 ? SKIF[1] : A.mix(SKIF[2], SKIF[3], 0.5);
      if (by === 7 || bx === 15) col = SKIF[4]; else if (by === 0) col = A.mix(col, SKIF[0], 0.5); else if (bx === 0) col = A.mix(col, SKIF[0], 0.3); else if (by === 6) col = A.mix(col, SKIF[4], 0.35);
      P.px(x, y, col);
    }
    // valvet och taklisten med konsoler
    P.rect(0, 0, w, 4, SKIF[5]); P.rect(0, 4, w, 3, SKIF[1]); P.rect(0, 4, w, 1, SKIF[0]); P.rect(0, 7, w, 1, SKIF[4]);
    for (let x = 12; x < w; x += 44) { P.rect(x, 8, 5, 3, SKIF[1]); P.rect(x, 8, 5, 1, SKIF[0]); P.rect(x + 1, 11, 3, 1, SKIF[3]); }
    // sockeln: mörkare stenpaneler under en list
    for (let y = 72; y < FL; y++) for (let x = 0; x < w; x++) {
      const px = x % 24, inR = px >= 3 && px <= 20 && y >= 77 && y <= FL - 4;
      let col = SKIF[3];
      if (inR) col = (y === 77 || px === 3) ? SKIF[4] : (y === FL - 4 || px === 20) ? SKIF[2] : A.mix(SKIF[3], SKIF[4], 0.3);
      P.px(x, y, col);
    }
    P.rect(0, 72, w, 2, SKIF[1]); P.rect(0, 72, w, 1, SKIF[0]); P.rect(0, 74, w, 1, SKIF[4]); P.rect(0, FL - 2, w, 2, SKIF[4]);
    // golvet: stora stenplattor i rader
    for (let r = 0; FL + r * 9 < HALL_H; r++) {
      const y0 = FL + r * 9; let x = -Math.floor(A.hash(r, 0, 13) * 16);
      while (x < w) {
        const sw = 14 + Math.floor(A.hash(r, x, 14) * 12), base = A.hash(r, x, 15) < 0.55 ? SKIF[1] : A.mix(SKIF[1], SKIF[2], 0.55);
        P.rect(x, y0, sw, 9, base); P.rect(x, y0, sw, 1, A.mix(base, SKIF[0], 0.5)); P.rect(x + sw - 1, y0, 1, 9, SKIF[3]); P.rect(x, y0 + 8, sw, 1, SKIF[3]);
        x += sw;
      }
    }
    P.rect(0, FL, w, 1, SKIF[4]);
    // mattan mitt på golvet: varmt röd med guldkant och fransar
    { const x0 = Math.round(w * 0.3), x1 = Math.round(w * 0.72), y0 = 108, y1 = 134;
      P.rect(x0, y0, x1 - x0, y1 - y0, ROD[2]); P.rect(x0, y0, x1 - x0, 1, ROD[1]); P.rect(x0, y1 - 1, x1 - x0, 1, ROD[3]);
      P.ram(x0 + 2, y0 + 2, x1 - x0 - 4, y1 - y0 - 4, GUL[2]);
      const mx = (x0 + x1) >> 1, my = (y0 + y1) >> 1;
      for (let k = 0; k < 7; k++) { P.rect(mx - k, my - 6 + k, k * 2 + 1, 1, ROD[1]); P.rect(mx - k, my + 6 - k, k * 2 + 1, 1, ROD[1]); }
      P.rect(mx - 1, my - 1, 3, 3, GUL[1]);
      for (let y = y0 + 1; y < y1; y += 2) { P.px(x0 - 1, y, VIT[1]); P.px(x1, y, VIT[1]); } }
    // skorstensmuren över spisen, lite framskjuten
    P.rect(F.x + 2, 8, F.w - 4, F.y - 14, A.mix(SKIF[1], SKIF[2], 0.4));
    for (let y = 8; y < F.y - 6; y++) for (let x = F.x + 2; x < F.x + F.w - 2; x++) if (y % 10 === 7 || (x - F.x + (Math.floor(y / 10) % 2) * 11) % 22 === 0) P.px(x, y, SKIF[3]);
    P.rect(F.x + 2, 8, 1, F.y - 14, SKIF[0]); P.rect(F.x + F.w - 3, 8, 1, F.y - 14, SKIF[4]);
    // spisen: varmgrå sandsten med valv och eldstad
    for (let y = F.y; y < F.y + F.h; y++) for (let x = F.x; x < F.x + F.w; x++) {
      const row = Math.floor((y - F.y) / 7), bx = (x - F.x + (row % 2) * 6) % 12, by = (y - F.y) % 7;
      let col = A.hash(Math.floor((x - F.x + (row % 2) * 6) / 12), row, 21) < 0.5 ? STEN[1] : STEN[2];
      if (by === 6 || bx === 11) col = STEN[3]; else if (by === 0) col = A.mix(col, STEN[0], 0.5);
      P.px(x, y, col);
    }
    P.rect(F.x, F.y, 1, F.h, STEN[0]); P.rect(F.x + F.w - 1, F.y, 1, F.h, STEN[3]);
    const ox = F.x + 9, ow = F.w - 18, acx = F.x + F.w / 2;
    P.ellips(acx, F.y + 15, ow / 2 + 3, 9, STEN[1]); P.rect(ox - 3, F.y + 15, ow + 6, F.h - 15, STEN[1]);
    P.ellips(acx, F.y + 15, ow / 2 + 3, 9, STEN[3], 0.25);
    P.rect(acx - 2, F.y + 5, 5, 4, STEN[0]); P.px(acx, F.y + 6, GUL[2]);   // slutstenen med en guldprick
    P.ellips(acx, F.y + 15, ow / 2, 6, 0x3a2226); P.rect(ox, F.y + 15, ow, F.h - 15, 0x3a2226);
    for (let y = F.y + 18; y < F.y + F.h - 3; y += 4) P.rect(ox + 1, y, ow - 2, 1, 0x2c191d);
    P.rect(ox, F.y + 15, 2, F.h - 15, 0x2a171b);
    P.rect(F.x - 3, F.y + F.h - 2, F.w + 6, 3, STEN[1]); P.rect(F.x - 3, F.y + F.h - 2, F.w + 6, 1, STEN[0]); P.rect(F.x - 3, F.y + F.h + 1, F.w + 6, 1, STEN[3]);
    // spiskappan: en stenhylla med konsoler
    P.rect(F.x - 3, F.y - 6, F.w + 6, 5, STEN[1]); P.rect(F.x - 3, F.y - 6, F.w + 6, 1, STEN[0]); P.rect(F.x - 3, F.y - 2, F.w + 6, 1, STEN[3]);
    P.rect(F.x, F.y - 1, 4, 3, STEN[2]); P.rect(F.x + F.w - 4, F.y - 1, 4, 3, STEN[2]);
    // brasans sken på golvet framför spisen
    for (let y = FL + 1; y < FL + 14; y++) for (let x = F.x - 6; x < F.x + F.w + 10; x++) {
      const d = Math.hypot((x - acx) / 34, (y - FL) / 12);
      if (d < 0.6) P.px(x, y, VARM, 0.22); else if (d < 1) P.px(x, y, VARM, 0.1);
    }
    // gillets fana över spisen: nattblå med guldkant och en guldlykta
    const bx = F.x + 12, by = 10;
    P.rect(bx - 2, by - 2, 30, 2, TRA[3]); P.rect(bx - 2, by - 2, 30, 1, TRA[2]); P.rect(bx - 3, by - 3, 2, 3, GUL[2]); P.rect(bx + 27, by - 3, 2, 3, GUL[2]);
    P.rect(bx, by, 26, 22, BLA[3]); P.rect(bx, by, 2, 22, BLA[2]); P.rect(bx + 24, by, 2, 22, 0x1e3466);
    for (let i = 0; i < 6; i++) P.rect(bx + i + 1, by + 22 + i, 24 - i * 2, 1, BLA[3]);
    for (let i = 0; i < 6; i++) { P.px(bx + i + 1, by + 22 + i, BLA[2]); P.px(bx + 24 - i, by + 22 + i, 0x1e3466); }
    P.rect(bx + 3, by + 2, 20, 1, GUL[2]); P.rect(bx + 3, by + 2, 1, 19, GUL[2]); P.rect(bx + 22, by + 2, 1, 19, GUL[2]);
    P.rect(bx + 11, by + 4, 4, 1, GUL[2]); P.rect(bx + 10, by + 5, 6, 1, GUL[1]);
    P.rect(bx + 9, by + 6, 8, 9, GUL[2]); P.rect(bx + 10, by + 7, 6, 7, GUL[0]); P.rect(bx + 12, by + 9, 2, 4, VIT[0]); P.rect(bx + 10, by + 7, 1, 7, GUL[1]);
    P.rect(bx + 10, by + 15, 6, 1, GUL[2]); P.px(bx + 6, by + 8, GUL[0]); P.px(bx + 19, by + 11, GUL[0]); P.px(bx + 7, by + 16, GUL[1]);
    // uppdragstavlan: plank i en mörk träram med järnhörn och en skylt av skiffer
    P.rect(B.x + 1, B.y + B.h, B.w, 1, SKIF[4]); P.rect(B.x + B.w, B.y + 1, 1, B.h, SKIF[4]);
    P.rect(B.x, B.y, B.w, B.h, TRA[3]); P.rect(B.x, B.y, B.w, 1, TRA[2]); P.rect(B.x, B.y, 1, B.h, TRA[2]); P.rect(B.x, B.y + B.h - 1, B.w, 1, TRA[4]); P.rect(B.x + B.w - 1, B.y, 1, B.h, TRA[4]);
    for (let y = B.y + 3; y < B.y + B.h - 3; y++) for (let x = B.x + 3; x < B.x + B.w - 3; x++) {
      const k = Math.floor((x - B.x - 3) / 9), sx = (x - B.x - 3) % 9;
      P.px(x, y, sx === 8 ? TRA[3] : sx === 0 ? TRA[0] : k % 2 ? TRA[1] : A.mix(TRA[1], TRA[2], 0.4));
    }
    P.rect(B.x + 3, B.y + 3, B.w - 6, 1, TRA[3]);
    for (const [cx, cy, sx, sy] of [[B.x, B.y, 1, 1], [B.x + B.w - 1, B.y, -1, 1], [B.x, B.y + B.h - 1, 1, -1], [B.x + B.w - 1, B.y + B.h - 1, -1, -1]]) {
      for (let i = 0; i < 6; i++) { P.px(cx + sx * i, cy, SKIF[5]); P.px(cx + sx * i, cy + sy, SKIF[5]); P.px(cx, cy + sy * i, SKIF[5]); P.px(cx + sx, cy + sy * i, SKIF[5]); }
      P.px(cx + sx * 2, cy + sy * 2, SKIF[2]);
    }
    const pl = Math.round(B.x + B.w / 2 - 22);
    P.rect(pl, B.y - 9, 44, 9, GUL[2]); P.rect(pl + 1, B.y - 8, 42, 7, SKIF[4]); P.rect(pl + 1, B.y - 8, 42, 1, SKIF[3]); P.rect(pl, B.y - 9, 44, 1, GUL[1]);
    // två lyktor hänger från taklisten på var sin sida om skylten
    for (const lx of [pl - 11, pl + 48]) { sken(P, lx + 3, 13, 14); lykta(P, lx, 8, 8); }
    // vapenstället under tavlan: svärd, spjut, sköld och yxa
    { const cx = Math.round(B.x + B.w / 2);
      P.rect(cx - 24, 94, 49, 1, SKIF[5]);
      for (const px of [cx - 22, cx + 21]) { P.rect(px, 81, 2, 14, TRA[3]); P.px(px, 81, TRA[2]); P.rect(px, 82, 1, 12, TRA[2]); }
      P.rect(cx - 23, 84, 47, 2, TRA[2]); P.rect(cx - 23, 84, 47, 1, TRA[1]); P.rect(cx - 23, 91, 47, 1, TRA[3]);
      P.rect(cx - 16, 80, 2, 9, STEN[0]); P.px(cx - 15, 80, STEN[1]); P.rect(cx - 15, 81, 1, 8, STEN[2]); P.rect(cx - 18, 89, 6, 1, GUL[2]); P.rect(cx - 16, 90, 2, 3, TRA[4]); P.rect(cx - 16, 93, 2, 1, GUL[1]);
      P.rect(cx - 8, 82, 1, 12, TRA[3]); P.rect(cx - 9, 79, 3, 3, STEN[1]); P.px(cx - 8, 78, STEN[0]); P.px(cx - 9, 79, STEN[0]);
      P.ellips(cx + 3, 87, 5, 5, GUL[2]); P.ellips(cx + 3, 87, 4, 4, ROD[2]); P.ellips(cx + 2, 86, 2, 2, ROD[1]); P.rect(cx + 2, 86, 3, 3, GUL[1]); P.px(cx + 2, 86, GUL[0]);
      P.rect(cx + 14, 81, 1, 13, TRA[3]); P.rect(cx + 10, 82, 4, 5, STEN[1]); P.rect(cx + 10, 82, 1, 5, STEN[0]); P.px(cx + 9, 82, STEN[1]); P.px(cx + 9, 86, STEN[1]); }
    // dörren: stenvalv, plankdörr med järnband och ett runt fönster med kvällshimmel
    P.rect(D.x - 3, D.y - 3, D.w + 6, D.h + 3, SKIF[3]); P.ellips(D.x + D.w / 2, D.y + 6, D.w / 2 + 3, 11, SKIF[3]);
    P.rect(D.x - 3, D.y + 6, 1, D.h - 6, SKIF[1]); P.ellips(D.x + D.w / 2, D.y + 6, D.w / 2 + 3, 11, SKIF[1], 0.35);
    P.ellips(D.x + D.w / 2, D.y + 6, D.w / 2, 8, TRA[2]); P.rect(D.x, D.y + 6, D.w, D.h - 6, TRA[2]);
    for (let x = D.x + 6; x < D.x + D.w; x += 6) P.rect(x, D.y - 1, 1, D.h + 1, TRA[3]);
    P.rect(D.x + 1, D.y + 6, 1, D.h - 6, TRA[1]);
    P.rect(D.x, D.y + 24, D.w, 2, SKIF[5]); P.rect(D.x, D.y + 42, D.w, 2, SKIF[5]); P.rect(D.x, D.y + 24, D.w, 1, SKIF[3]); P.rect(D.x, D.y + 42, D.w, 1, SKIF[3]);
    { const wx = Math.round(D.x + D.w / 2), wy = D.y + 10;
      P.ellips(wx, wy, 7, 7, SKIF[5]);
      for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (x * x + y * y <= 36) P.px(wx + x, wy + y, KVALL[Math.min(3, Math.floor((y + 6) / 3.3))]);
      P.px(wx - 3, wy - 4, VIT[0]); P.px(wx + 2, wy - 2, GUL[0]);
      P.rect(wx, wy - 6, 1, 13, SKIF[5]); P.rect(wx - 6, wy, 13, 1, SKIF[5]); }
    P.ellips(D.x + D.w - 8, D.y + 33, 2, 2, GUL[2]); P.px(D.x + D.w - 9, D.y + 32, GUL[0]);
    P.rect(D.x - 4, FL, D.w + 8, 2, SKIF[1]); P.rect(D.x - 4, FL, D.w + 8, 1, SKIF[0]);
    // stenhyllan över dörren
    P.rect(S.x, S.y, S.w, 3, SKIF[1]); P.rect(S.x, S.y, S.w, 1, SKIF[0]); P.rect(S.x, S.y + 3, S.w, 1, SKIF[4]);
    P.rect(S.x + 3, S.y + 3, 3, 4, SKIF[2]); P.rect(S.x + S.w - 6, S.y + 3, 3, 4, SKIF[2]); P.px(S.x + 3, S.y + 3, SKIF[1]); P.px(S.x + S.w - 6, S.y + 3, SKIF[1]);
    P.kontur(0, 0, w, HALL_H);
  }, false);
}
// bord med pallar och muggar (ritas ovanpå, framför hjältarna)
export function tableSpr() {
  return spr('table', 44, 20, (P) => {
    P.rect(2, 4, 40, 4, TRA[1]); P.rect(2, 4, 40, 1, TRA[0]); P.rect(2, 8, 40, 2, TRA[3]);
    P.rect(5, 10, 3, 9, TRA[3]); P.rect(36, 10, 3, 9, TRA[3]);
    P.rect(10, 0, 4, 4, STEN[1]); P.rect(10, 0, 4, 1, VIT[0]); P.rect(14, 1, 1, 2, STEN[2]);
    P.rect(28, 1, 4, 3, TRA[2]); P.rect(28, 0, 4, 1, GUL[0]); P.rect(32, 2, 1, 2, TRA[3]);
    P.rect(19, 2, 6, 2, GUL[1]); P.px(20, 2, GUL[0]);
  });
}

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
const ICE = [0xeef8ff, 0xc8e4f6, 0x9cc8e8, 0x6c9cc8, 0x4a6e9c], PINE = [0x5a8a74, 0x3e6e5c, 0x2a5046];
// kuriosa (14×14), en per id i data.js CURIOS
const CURIO_DRAW = {
  acorn(P) { P.ellips(7, 9, 4, 4, GUL[1]); P.ellips(6, 8, 2, 2, GUL[0]); P.rect(3, 4, 9, 3, TRA[2]); P.rect(3, 4, 9, 1, TRA[1]); P.rect(7, 2, 1, 2, TRA[3]); P.px(10, 11, GUL[2]); },
  bell(P) { P.rect(5, 3, 5, 6, GUL[1]); P.rect(4, 7, 7, 3, GUL[1]); P.rect(3, 10, 9, 1, GUL[2]); P.rect(6, 1, 3, 2, GUL[2]); P.rect(7, 11, 2, 2, TRA[3]); P.rect(5, 4, 1, 4, GUL[0]); },
  whistle(P) { P.ellips(6, 8, 4, 4, TRA[1]); P.ellips(6, 8, 2, 2, TRA[3]); P.rect(9, 6, 4, 3, TRA[2]); P.px(4, 6, TRA[0]); P.rect(4, 3, 2, 2, TRA[2]); P.rect(7, 3, 2, 2, TRA[2]); P.px(5, 7, K); P.px(7, 7, K); },
  glowcap(P) { P.rect(6, 7, 3, 6, VIT[1]); P.ellips(7, 6, 5, 3, KRI[1]); P.ellips(6, 5, 3, 2, KRI[0]); P.px(4, 6, VIT[0]); P.px(9, 5, VIT[0]); P.rect(3, 12, 9, 1, TRA[3]); },
  bottle(P) { P.rect(5, 4, 5, 8, KRI[1]); P.rect(5, 4, 1, 8, KRI[0]); P.rect(6, 2, 3, 2, KRI[2]); P.rect(6, 1, 3, 1, TRA[2]); P.rect(6, 6, 3, 4, PAP[1]); P.px(7, 7, PAP[4]); P.rect(5, 12, 5, 1, KRI[3]); },
  pearl(P) { P.ellips(7, 9, 6, 3, VIT[1]); P.ellips(7, 9, 5, 2, ROD[0]); P.ellips(7, 7, 3, 3, 0x3c2a3e); P.px(6, 6, LILA[0]); P.px(5, 7, LILA[1]); },
  egg(P) { P.ellips(7, 8, 4, 5, GLOD[2]); P.ellips(6, 7, 2, 3, GLOD[1]); P.px(5, 5, GLOD[0]); P.linje(5, 10, 8, 8, GLOD[3]); P.rect(3, 12, 9, 1, STEN[3]); },
  jar(P) { P.rect(4, 4, 7, 8, VIT[1]); P.rect(4, 4, 1, 8, VIT[0]); P.rect(4, 2, 7, 2, TRA[2]); P.ellips(7, 9, 2, 2, GLOD[1]); P.px(7, 8, GUL[0]); P.px(6, 10, GLOD[2]); },
  globe(P) { P.ellips(7, 6, 5, 5, ICE[1]); P.ellips(7, 6, 4, 4, ICE[2]); P.rect(5, 6, 4, 3, VIT[0]); P.rect(6, 4, 2, 2, PINE[0]); P.px(4, 3, VIT[0]); P.px(9, 4, VIT[0]); P.rect(3, 11, 9, 2, TRA[2]); P.rect(3, 11, 9, 1, TRA[1]); },
  horn(P) { P.linje(2, 3, 9, 9, ICE[1]); P.linje(3, 3, 10, 9, ICE[2]); P.ellips(10, 9, 3, 3, ICE[2]); P.ellips(10, 9, 2, 2, ICE[3]); P.rect(5, 5, 2, 1, GUL[1]); P.rect(7, 7, 2, 1, GUL[1]); P.px(2, 3, VIT[0]); },
};
export function curioSpr(id, dim = false) {
  return spr(`cu:${id}:${dim ? 1 : 0}`, 14, 14, (P) => {
    CURIO_DRAW[id]?.(P);
    if (dim) for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { const c = P.get?.(x, y); if (c != null && c >= 0) P.px(x, y, 0x1a2044); }
  });
}

// husdjur vid brasan (16×12, två bilder: f = blink/svans)
const PET_DRAW = {
  cat(P, f) { P.ellips(8, 8, 5, 3, TRA[1]); P.ellips(4, 5, 3, 3, TRA[1]); P.rect(2, 1, 2, 2, TRA[1]); P.rect(5, 1, 2, 2, TRA[1]); P.px(3, 2, ROD[0]); P.linje(12, 8, 15, 4 + f, TRA[2]); P.px(3, 5, f ? TRA[3] : K); P.px(5, 5, f ? TRA[3] : K); P.rect(6, 7, 6, 1, TRA[2]); P.rect(4, 10, 2, 1, TRA[2]); P.rect(10, 10, 2, 1, TRA[2]); },
  hedgehog(P, f) { P.ellips(8, 8, 6, 3, TRA[3]); for (let x = 3; x < 14; x += 2) P.px(x, 4 + (x % 4 ? 0 : 1), TRA[4]); P.ellips(3, 9, 2, 2, TRA[0]); P.px(1, 9, K); P.px(3, 8, f ? TRA[1] : K); P.rect(5, 11, 1, 1, TRA[4]); P.rect(10, 11, 1, 1, TRA[4]); },
  pup(P, f) { P.ellips(9, 8, 5, 3, VIT[0]); P.ellips(4, 5, 3, 3, VIT[0]); P.rect(1, 3, 2, 4, ICE[2]); P.rect(5, 2, 2, 3, ICE[2]); P.px(2, 6, K); P.px(4, 5, f ? VIT[2] : K); P.linje(13, 7, 15, 4 + f, VIT[1]); P.rect(5, 10, 2, 2, VIT[1]); P.rect(11, 10, 2, 2, VIT[1]); P.rect(6, 8, 3, 1, BLA[1]); },
  fox(P, f) { P.ellips(8, 8, 5, 3, VIT[0]); P.ellips(4, 5, 3, 3, VIT[0]); P.rect(2, 1, 2, 3, VIT[0]); P.rect(5, 1, 2, 3, VIT[0]); P.px(2, 2, ICE[2]); P.px(0, 6, K); P.px(4, 5, f ? VIT[2] : K); P.ellips(14, 6 - f, 2, 4, VIT[0]); P.px(15, 3 - f, ICE[1]); P.rect(5, 10, 2, 2, VIT[1]); P.rect(10, 10, 2, 2, VIT[1]); },
  owl(P, f) { P.ellips(8, 7, 5, 5, VIT[0]); P.ellips(8, 9, 3, 3, VIT[1]); P.rect(4, 1, 2, 2, VIT[0]); P.rect(10, 1, 2, 2, VIT[0]); P.ellips(6, 5, 2, 2, GUL[0]); P.ellips(10, 5, 2, 2, GUL[0]); P.px(6, 5, f ? GUL[2] : K); P.px(10, 5, f ? GUL[2] : K); P.rect(7, 7, 2, 1, GUL[2]); for (let x = 5; x < 12; x += 3) P.px(x, 9, STEN[2]); P.rect(5, 12, 2, 0, TRA[3]); },
};
// festernas husdjur (js/festvy.js) ritas med Form i Pixel Heroes-stilen och har redan sin kontur
export const PET_FORM = {};
export function petSpr(id, f = 0) { return PET_FORM[id] ? spr(`pet:${id}:${f}`, 17, 13, (P) => PET_FORM[id](P, f), false) : spr(`pet:${id}:${f}`, 17, 13, (P) => PET_DRAW[id]?.(P, f)); }

// fanan över spisen (samma form som den inbakade i hallBg; ritas ovanpå när en annan fana är vald)
export const BAN = {   // festvy.js lägger till festernas fanor
  crimson: { c: [ROD[0], ROD[1], ROD[2]], em(P, x, y) { P.ellips(x + 9, y + 9, 3, 3, LILA[2]); P.ellips(x + 15, y + 11, 3, 3, LILA[2]); P.px(x + 8, y + 8, LILA[0]); P.px(x + 14, y + 10, LILA[0]); P.rect(x + 7, y + 4, 12, 1, GRAS[3]); P.rect(x + 11, y + 14, 4, 5, GUL[1]); } },
  frost: { c: [ICE[1], ICE[2], ICE[3]], em(P, x, y) { const c = VIT[0]; P.rect(x + 12, y + 3, 2, 15, c); P.rect(x + 5, y + 10, 16, 2, c); for (let i = 0; i < 5; i++) { P.px(x + 8 + i, y + 6 + i, c); P.px(x + 17 - i, y + 6 + i, c); P.px(x + 8 + i, y + 15 - i, c); P.px(x + 17 - i, y + 15 - i, c); } } },
  lantern: { c: [PLUM[0], PLUM[1], PLUM[2]], em(P, x, y) { P.rect(x + 10, y + 3, 6, 2, ROD[2]); P.rect(x + 9, y + 5, 8, 10, GUL[1]); P.rect(x + 10, y + 6, 3, 8, GUL[0]); P.rect(x + 9, y + 15, 8, 2, ROD[2]); P.rect(x + 12, y + 1, 2, 2, STEN[3]); } },
  star: { c: [BLA[2], BLA[3], 0x1e3060], em(P, x, y) { P.ellips(x + 16, y + 7, 4, 4, GUL[0]); P.ellips(x + 18, y + 6, 3, 3, BLA[3]); for (const [sx, sy] of [[6, 5], [9, 13], [14, 16], [19, 14], [7, 18]]) { P.px(x + sx, y + sy, GUL[0]); P.px(x + sx + 1, y + sy, VIT[0]); } } },
  scroll: { c: [0xb48ad8, 0x8a5cb8, 0x5e3a8a], em(P, x, y) { P.rect(x + 8, y + 5, 10, 2, 0xe0c890); P.rect(x + 9, y + 7, 8, 9, 0xfff4dc); P.rect(x + 15, y + 7, 2, 9, 0xe0c890); P.rect(x + 8, y + 16, 10, 2, 0xc8a468); for (let i = 0; i < 3; i++) P.rect(x + 10, y + 9 + i * 2, 5 - (i % 2) * 2, 1, 0x5e3a8a); P.px(x + 7, y + 6, 0xf6d050); P.px(x + 18, y + 17, 0xf6d050); } },
  gold: { c: [GUL[0], GUL[1], GUL[2]], em(P, x, y) { P.rect(x + 8, y + 4, 10, 9, ROD[1]); P.rect(x + 9, y + 13, 8, 2, ROD[1]); P.rect(x + 11, y + 15, 4, 2, ROD[2]); P.rect(x + 8, y + 4, 10, 1, ROD[0]); P.rect(x + 12, y + 6, 2, 7, GUL[0]); P.rect(x + 10, y + 8, 6, 2, GUL[0]); } },
};
export const BAN_ADD = BAN;   // fler fanor läggs till från egna filer (smedja.js, bestiarium.js): { c: [ljus, mitt, mörk], acc, em(P, x, y) }
export function bannerSpr(id) {
  const b = BAN[id];
  if (!b) return null;
  return spr('ban:' + id, 28, 30, (P) => {
    const x = 1, y = 1;
    P.rect(x, y, 26, 22, b.c[1]); P.rect(x, y, 2, 22, b.c[0]); P.rect(x + 24, y, 2, 22, b.c[2]);
    for (let i = 0; i < 6; i++) P.rect(x + i + 1, y + 22 + i, 24 - i * 2, 1, b.c[1]);
    for (let i = 0; i < 6; i++) { P.px(x + i, y + 22 + i, b.c[0]); P.px(x + 25 - i, y + 22 + i, b.c[2]); }
    b.em(P, x, y);
  });
}
// en liten fana för utseenderutan (12×14)
export function bannerIcon(id) {
  return spr('bani:' + id, 14, 16, (P) => {
    const col = id === 'teal' ? [KRI[1], KRI[2], KRI[3]] : (BAN[id] || BAN.gold).c;
    P.rect(1, 1, 12, 10, col[1]); P.rect(1, 1, 2, 10, col[0]); P.rect(11, 1, 2, 10, col[2]);
    for (let i = 0; i < 4; i++) P.rect(2 + i, 11 + i, 10 - i * 2, 1, col[1]);
    const acc = { teal: GLOD[2], crimson: LILA[2], frost: VIT[0], lantern: GUL[0], star: GUL[0], gold: ROD[1], scroll: 0xfff4dc }[id] ?? BAN[id]?.acc ?? GUL[0];
    P.rect(5, 4, 4, 5, acc); P.px(5, 4, VIT[0]);
  });
}
// festlyktor i en girlang under takbjälken (Frostlyktefesten)
export function garlandSpr(w, f) {
  return spr(`gar:${w}:${f}`, w, 14, (P) => {
    for (let x = 0; x < w; x++) P.px(x, 2 + Math.round(Math.sin(x / 16 * Math.PI) * 2 + 2), STEN[3]);
    const cols = [ROD[1], GUL[1], KRI[1], LILA[1]];
    for (let i = 0, x = 8; x < w - 6; x += 16, i++) {
      const y = 3 + Math.round(Math.sin(x / 16 * Math.PI) * 2 + 2), c = cols[(i + f) % 4];
      P.rect(x - 2, y + 1, 5, 6, c); P.rect(x - 1, y + 2, 2, 3, (i + f) % 2 ? GUL[0] : VIT[0]); P.rect(x - 2, y + 7, 5, 1, STEN[3]); P.px(x, y, STEN[3]);
    }
  });
}
