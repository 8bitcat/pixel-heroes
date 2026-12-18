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
export function icon(c, name, x, y, o = {}) {
  const f = ICON[name];
  if (!f) return;
  const im = spr('i:' + name, 16, 16, f);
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
export function chestSpr(open) {
  return spr(`c:${open ? 1 : 0}`, 22, 18, (P) => {
    P.rect(2, 8, 18, 9, TRA[2]); P.rect(2, 8, 18, 1, TRA[1]); P.rect(2, 15, 18, 2, TRA[3]);
    P.rect(5, 8, 2, 9, STEN[2]); P.rect(15, 8, 2, 9, STEN[2]);
    if (open) { P.rect(2, 1, 18, 5, TRA[3]); P.rect(3, 2, 16, 3, TRA[4]); P.rect(4, 6, 14, 2, GUL[1]); P.px(6, 6, GUL[0]); P.px(11, 5, GUL[0]); P.rect(9, 4, 3, 2, GUL[1]); }
    else { P.rect(2, 3, 18, 5, TRA[1]); P.rect(3, 2, 16, 1, TRA[1]); P.rect(3, 3, 8, 1, TRA[0]); P.rect(5, 2, 2, 6, STEN[2]); P.rect(15, 2, 2, 6, STEN[2]); P.rect(9, 6, 4, 4, GUL[1]); P.px(9, 6, GUL[0]); P.px(10, 8, TRA[4]); }
  });
}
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
const GSTEN = [0xfff0c0, 0xf0d488, 0xd8b060, 0xb08a44, 0x86663a];           // guldsten (Himlaruinerna)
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
export const MAP_H = 240;
// områdenas mittpunkter och platser i normaliserade koordinater (0–1), nycklarna är REGIONS-id i data.js
export const MAP_REG = {
  meadow: { c: [0.4, 0.74], spots: [[0.2, 0.8], [0.56, 0.86], [0.3, 0.64], [0.52, 0.68], [0.16, 0.92], [0.62, 0.78]] },
  fen: { c: [0.18, 0.3], spots: [[0.1, 0.2], [0.26, 0.14], [0.14, 0.44], [0.3, 0.36], [0.06, 0.32], [0.32, 0.24]] },
  coast: { c: [0.8, 0.64], spots: [[0.84, 0.46], [0.86, 0.58], [0.8, 0.8], [0.72, 0.92], [0.93, 0.73], [0.76, 0.54]] },
  cinder: { c: [0.72, 0.22], spots: [[0.58, 0.12], [0.7, 0.08], [0.88, 0.24], [0.64, 0.3], [0.56, 0.24], [0.82, 0.32]] },
  // det femte området har en egen kartsida (frostMapBg): flygande öar ovan molnen
  sky: { c: [0.5, 0.45], spots: [[0.2, 0.31], [0.5, 0.28], [0.8, 0.31], [0.27, 0.55], [0.72, 0.53], [0.5, 0.72], [0.15, 0.78], [0.85, 0.79]] },
};
export const TOWN = [0.5, 0.5];
export const FROST_GATE = [0.46, 0.07];      // himlatrappan på huvudkartan
export const FROST_ENTRY = [0.5, 0.97];      // där trappan kommer upp på Himlaruinernas karta
const FEN = [0x6e7e56, 0x5e6e4a, 0x4a5a3e, 0x34504e, 0x2a4040, 0x5a807a], ASK = [0x9a8a80, 0x84746c, 0x6a5a56, 0x4e4240, 0x3a3030];
function moln(P, cx, cy, s, seed) {
  const puffs = [[0, 0, 1], [-0.8, 0.25, 0.7], [0.85, 0.2, 0.75], [-0.35, -0.35, 0.65], [0.4, -0.3, 0.6]];
  for (const [dx, dy, r] of puffs) P.ellips(Math.round(cx + dx * s), Math.round(cy + dy * s * 0.6 + 2), Math.round(r * s * 0.6), Math.round(r * s * 0.42), 0xc8d6e8);
  for (const [dx, dy, r] of puffs) P.ellips(Math.round(cx + dx * s), Math.round(cy + dy * s * 0.6), Math.round(r * s * 0.6), Math.round(r * s * 0.42), VIT[0]);
  P.ellips(Math.round(cx - 0.35 * s - 1), Math.round(cy - 0.35 * s * 0.6 - 1), Math.max(1, Math.round(0.3 * s)), Math.max(1, Math.round(0.18 * s)), 0xfffdf6);
  void seed;
}
export function mapBg(w) {
  return spr('map:' + w, w, MAP_H, (P) => {
    const H = MAP_H, X = (f) => Math.round(f * w), Y = (f) => Math.round(f * H);
    const wob = (a, b, s) => Math.sin(a * 9 + s) * 0.02 + Math.sin(b * 13 + s * 2) * 0.015;
    const shore = (v) => 0.885 + Math.sin(v * 11) * 0.02 + Math.sin(v * 27) * 0.008 - (v > 0.6 && v < 0.84 ? 0.04 * Math.sin((v - 0.6) / 0.24 * Math.PI) : 0);
    const land = (u, v) => (u > 0.52 + wob(u, v, 1) && v < 0.36 + wob(v, u, 2)) ? 'ash' : (u < 0.38 + wob(u, v, 3) && v < 0.56 + wob(v, u, 4)) ? 'fen' : 'grass';
    const zone = (x, y) => { const u = x / w, v = y / H; if (v > 0.3 && u > shore(v)) return 'sea'; if (v > 0.3 && u > shore(v) - 0.035) return 'sand'; const j = (A.bayer(x, y) - 0.5) * 4; return land((x + j) / w, (y + j) / H); };
    // marken: platta ytor per område, kanterna mellan områdena i ett kort Bayer-mönster
    for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
      const z = zone(x, y), u = x / w, v = y / H, n = A.hash(x >> 3, y >> 3, 1), t = A.hash(x, y, 2); void n;
      let col;
      if (z === 'sea') { const deep = u > shore(v) + 0.06; col = deep ? VAT[3] : VAT[2]; if (u <= shore(v) + 0.008) col = VIT[0]; else if ((x * 3 + y * 7) % 23 === 0 && t < 0.6) col = deep ? VAT[2] : VAT[1]; }
      else if (z === 'sand') col = t < 0.05 ? SAND[0] : u < shore(v) - 0.03 ? SAND[2] : SAND[1];
      else if (z === 'ash') col = t < 0.04 ? ASK[3] : t > 0.97 ? ASK[1] : ASK[0];
      else if (z === 'fen') col = t < 0.05 ? FEN[2] : t > 0.95 ? FEN[1] : FEN[0];
      else col = t < 0.025 ? GRAS[2] : t > 0.975 ? GRAS[0] : GRAS[1];
      P.px(x, y, col);
    }
    // vågor och klippor i havet
    for (let i = 0; i < 22; i++) { const v = 0.34 + R(i, 1) * 0.62, x = X(shore(v) + 0.02 + R(i, 2) * 0.08), y = Y(v); if (zone(x, y) === 'sea' && zone(x + 3, y) === 'sea') { P.rect(x, y, 3, 1, VAT[1]); P.px(x + 1, y - 1, VAT[0]); } }
    for (const [u, v] of [[0.97, 0.5], [0.95, 0.88]]) { const x = X(u), y = Y(v); P.ellips(x + 1, y + 2, 3, 1, VAT[3]); P.ellips(x, y, 3, 2, STEN[2]); P.rect(x - 2, y - 1, 3, 1, STEN[1]); P.rect(x - 3, y + 2, 7, 1, VIT[0]); }
    // Ängsmarken: kullar, vetefält, träd och en väderkvarn
    for (const [u, v, rx, ry] of [[0.1, 0.66, 0.07, 0.045], [0.68, 0.94, 0.08, 0.04], [0.06, 0.86, 0.05, 0.035], [0.36, 0.95, 0.06, 0.03]]) {
      const cx = X(u), cy = Y(v), ax = X(rx), ay = Y(ry);
      for (let y = -ay; y <= ay; y++) for (let x = -ax; x <= ax; x++) { const q = (x * x) / (ax * ax) + (y * y) / (ay * ay); if (q > 1 || zone(cx + x, cy + y) !== 'grass') continue;
        const s = x / ax + y / ay; P.px(cx + x, cy + y, s < -0.5 ? GRAS[0] : q > 0.7 && s > 0.3 ? GRAS[2] : A.mix(GRAS[1], GRAS[0], 0.3)); }
    }
    const FIELDS = [[0.2, 0.6, 0.1, 0.055], [0.32, 0.6, 0.08, 0.05], [0.19, 0.69, 0.08, 0.065], [0.56, 0.6, 0.1, 0.055], [0.48, 0.79, 0.1, 0.06], [0.28, 0.83, 0.11, 0.06], [0.58, 0.7, 0.07, 0.06], [0.42, 0.88, 0.08, 0.05]];
    FIELDS.forEach(([u, v, fw, fh], i) => {
      const x = X(u), y = Y(v), ww = X(fw), hh = Y(fh), k = i % 3;
      const c0 = [GUL[1], GRAS[0], JORD[1]][k], c1 = [GUL[2], GRAS[2], JORD[2]][k], c2 = [GUL[0], 0xc8e888, JORD[0]][k];
      P.rect(x, y, ww, hh, c0); P.rect(x, y, ww, 1, c2); P.rect(x, y, 1, hh, c2); P.rect(x, y + hh - 1, ww, 1, c1); P.rect(x + ww - 1, y, 1, hh, c1);
      for (let yy = y + 2; yy < y + hh - 1; yy += 2) for (let xx = x + 2; xx < x + ww - 2; xx++) if ((xx + yy) % 5) P.px(xx, yy, c1);
      P.rect(x + 1, y + hh, ww, 1, GRAS[3]);
    });
    const inField = (x, y) => FIELDS.some(([u, v, fw, fh]) => x >= X(u) - 4 && x < X(u + fw) + 3 && y >= Y(v) - 6 && y < Y(v + fh) + 3);
    const tree = (x, y) => { P.ellips(x + 2, y + 4, 3, 1, GRAS[3]); P.rect(x, y + 2, 1, 3, TRA[3]); P.ellips(x, y, 3, 3, GRAS[3]); P.ellips(x - 1, y - 1, 2, 2, GRAS[2]); P.px(x - 1, y - 2, GRAS[1]); P.px(x - 2, y - 1, GRAS[1]); };
    for (let i = 0; i < 60; i++) { const x = X(0.03 + R(i, 3) * 0.86), y = Y(0.58 + R(i, 4) * 0.39); if (zone(x, y) === 'grass' && zone(x + 4, y) === 'grass' && !inField(x, y) && Math.hypot((x - X(TOWN[0])) / w, (y - Y(TOWN[1])) / H) > 0.14) tree(x, y); }
    { const mx = X(0.1), my = Y(0.74);   // väderkvarnen
      P.ellips(mx + 3, my + 8, 5, 1, GRAS[3]); P.rect(mx - 3, my, 7, 8, VIT[1]); P.rect(mx - 3, my, 2, 8, VIT[0]); P.rect(mx + 3, my, 1, 8, VIT[2]); P.rect(mx - 1, my + 5, 2, 3, TRA[3]);
      for (let k = 0; k < 4; k++) P.rect(mx - 4 + k, my - 1 - k, 9 - k * 2, 1, k < 2 ? ROD[2] : ROD[1]);
      P.linje(mx - 6, my - 8, mx + 6, my + 4, TRA[4]); P.linje(mx + 6, my - 8, mx - 6, my + 4, TRA[4]);
      P.rect(mx - 6, my - 8, 3, 2, VIT[0]); P.rect(mx + 4, my - 8, 3, 2, VIT[0]); P.rect(mx - 6, my + 3, 3, 2, VIT[1]); P.rect(mx + 4, my + 3, 3, 2, VIT[1]); P.px(mx, my - 2, GUL[2]); }
    for (let i = 0; i < 5; i++) { const x = X(0.22 + R(i, 40) * 0.4), y = Y(0.66 + R(i, 41) * 0.28); if (zone(x, y) === 'grass' && !inField(x, y)) { P.ellips(x + 1, y + 2, 2, 1, GRAS[3]); P.rect(x - 1, y - 1, 3, 3, GUL[2]); P.rect(x - 1, y - 1, 3, 1, GUL[0]); } }
    // Dystermyren: mörka gölar, vass, döda träd, irrbloss och dimband
    for (let i = 0; i < 9; i++) {
      const x = X(0.04 + R(i, 5) * 0.3), y = Y(0.08 + R(i, 6) * 0.44), rx = 5 + Math.round(R(i, 7) * 6), ry = 2 + Math.round(R(i, 8) * 2);
      if (zone(x, y) !== 'fen') continue;
      P.ellips(x, y, rx + 1, ry + 1, FEN[2]); P.ellips(x, y, rx, ry, FEN[3]); P.ellips(x + 1, y + 1, rx - 1, ry - 1, FEN[4]); P.rect(x - rx + 2, y - ry + 1, Math.max(2, rx - 2), 1, FEN[5]);
      for (let k = 0; k < 5; k++) { const rxk = x - rx - 1 + Math.round(R(i * 9 + k, 9) * (rx * 2 + 2)), ryk = y + ry - 1 + (k % 2); P.rect(rxk, ryk - 3, 1, 3, 0x8a8a4a); P.px(rxk, ryk - 4, TRA[3]); }
    }
    for (let i = 0; i < 7; i++) {
      const x = X(0.05 + R(i, 10) * 0.3), y = Y(0.1 + R(i, 11) * 0.42); if (zone(x, y) !== 'fen') continue;
      P.ellips(x + 2, y + 7, 3, 1, FEN[2]); P.rect(x, y, 1, 8, 0x4a3a30); P.linje(x, y + 2, x - 3, y - 1, 0x4a3a30); P.linje(x, y + 1, x + 3, y - 2, 0x5a483c); P.px(x - 3, y - 2, 0x4a3a30); P.px(x + 3, y - 3, 0x5a483c);
    }
    for (let i = 0; i < 6; i++) { const x = X(0.06 + R(i, 12) * 0.28), y = Y(0.12 + R(i, 13) * 0.4); if (zone(x, y) === 'fen') { P.px(x, y, KRI[0]); P.px(x + 1, y, KRI[1], 0.6); P.px(x, y - 1, KRI[1], 0.6); } }
    for (let i = 0; i < 6; i++) { const x0 = X(0.02 + R(i, 14) * 0.24), y = Y(0.1 + i * 0.075), len = 20 + Math.round(R(i, 15) * 22);
      for (let k = 0; k < len; k++) { const x = x0 + k; if (zone(x, y) !== 'fen') continue; const e = Math.min(k, len - 1 - k); if (e > 3 || A.bayer(x, y) < 0.5) { P.px(x, y, 0xdcdce6, 0.55); if (e > 6) P.px(x, y + 1, 0xdcdce6, 0.35); } } }
    // Sotödemarken: vulkanen, lavaströmmar, gölar av glöd, svarta klippor och rök
    const vx = X(0.8), vy = Y(0.14);
    for (let y = 0; y < 22; y++) { const hw = 3 + Math.round(y * 0.95); for (let x = -hw; x <= hw; x++) P.px(vx + x, vy - 8 + y, x < -hw * 0.3 ? ASK[2] : x < hw * 0.4 ? ASK[3] : ASK[4]); }
    P.rect(vx - 3, vy - 9, 7, 2, GLOD[1]); P.rect(vx - 2, vy - 9, 5, 1, GUL[0]);
    const lava = (pts) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]]; P.linje(a[0], a[1], b[0], b[1], GLOD[2]); P.linje(a[0] + 1, a[1], b[0] + 1, b[1], GLOD[1]); if (i % 2) P.px(a[0], a[1], GUL[0]); } };
    lava([[vx, vy - 7], [vx - 3, vy], [vx - 6, vy + 6], [vx - 12, vy + 12], [vx - 16, vy + 20]]);
    lava([[vx + 1, vy - 7], [vx + 4, vy + 2], [vx + 6, vy + 9], [vx + 11, vy + 16]]);
    for (const [u, v] of [[0.62, 0.2], [0.9, 0.3], [0.68, 0.33]]) { const x = X(u), y = Y(v); P.ellips(x, y, 5, 2, ASK[3]); P.ellips(x, y, 4, 1, GLOD[2]); P.rect(x - 2, y, 4, 1, GLOD[1]); P.px(x - 1, y, GUL[0]); }
    for (let i = 0; i < 12; i++) { const x = X(0.55 + R(i, 16) * 0.4), y = Y(0.04 + R(i, 17) * 0.3); if (zone(x, y) !== 'ash' || Math.abs(x - vx) < 18 && y < vy + 14) continue;
      const h = 3 + Math.round(R(i, 18) * 4); P.ellips(x + 2, y + 1, 3, 1, ASK[2]); for (let k = 0; k < h; k++) { const hw = Math.floor(k / 2); P.rect(x - hw, y - h + k, hw + 1, 1, ASK[2]); P.rect(x + 1, y - h + k, hw, 1, ASK[4]); } }
    for (let k = 0; k < 4; k++) { const sx = vx + 2 + k * 2, sy = vy - 12 - k * 5, r = 2 + k; P.ellips(sx, sy, r, Math.max(1, r - 1), 0x8a7e7a); P.ellips(sx - 1, sy - 1, r - 1, Math.max(1, r - 2), 0xb0a6a0); }
    // fyren på udden och vraket i viken
    { const lx = X(0.885), ly = Y(0.42);
      P.ellips(lx + 3, ly + 15, 6, 2, STEN[3]); P.ellips(lx + 2, ly + 14, 6, 2, STEN[2]); P.rect(lx - 3, ly + 13, 5, 1, STEN[1]);
      P.rect(lx, ly, 5, 14, VIT[0]); P.rect(lx + 3, ly, 2, 14, VIT[1]); P.rect(lx, ly + 4, 5, 2, ROD[1]); P.rect(lx, ly + 9, 5, 2, ROD[1]); P.rect(lx + 3, ly + 4, 2, 2, ROD[2]); P.rect(lx + 3, ly + 9, 2, 2, ROD[2]);
      P.rect(lx - 1, ly - 1, 7, 1, SKIF[4]); P.rect(lx, ly - 4, 5, 3, GUL[0]); P.rect(lx + 2, ly - 4, 1, 3, GUL[1]); P.rect(lx - 1, ly - 6, 7, 2, ROD[2]); P.px(lx + 2, ly - 7, ROD[2]);
      for (let k = 2; k < 16; k++) { P.px(lx + 5 + k, ly - 3 - Math.floor(k / 3), GUL[0], 0.6); P.px(lx + 5 + k, ly - 2 + Math.floor(k / 4), GUL[0], 0.45); } }
    { const wx = X(0.93), wy = Y(0.74);
      P.ellips(wx, wy + 4, 9, 2, VAT[1]);
      for (let k = 0; k < 4; k++) P.rect(wx - 7 + k, wy - 1 + k, 14 - k * 2, 1, k ? TRA[3] : TRA[2]);
      P.rect(wx - 6, wy - 1, 4, 1, TRA[1]); P.rect(wx + 2, wy, 1, 2, TRA[4]); P.rect(wx - 3, wy, 1, 2, TRA[4]);
      P.linje(wx - 1, wy - 1, wx + 3, wy - 10, TRA[4]); P.rect(wx + 1, wy - 8, 4, 4, VIT[1]); P.px(wx + 4, wy - 5, VIT[2]); P.px(wx + 3, wy - 4, VIT[2]);
      P.rect(wx - 9, wy + 3, 3, 1, VIT[0]); P.rect(wx + 7, wy + 3, 3, 1, VIT[0]); }
    // vägar från staden: grus på ängen, spänger över myren, mörk aska i öknen
    const road = (a, b, seed) => { const n = 60; for (let i = 0; i <= n; i++) { const t = i / n, x = X(a[0] + (b[0] - a[0]) * t + Math.sin(t * 6 + seed) * 0.015), y = Y(a[1] + (b[1] - a[1]) * t); const z = zone(x, y);
      if (z === 'sea') continue;
      if (z === 'fen') { if (i % 2 === 0) { P.rect(x - 1, y, 3, 2, TRA[2]); P.rect(x - 1, y, 3, 1, TRA[1]); } }
      else if (z === 'ash') P.rect(x, y, 2, 2, ASK[3]);
      else { P.rect(x, y, 2, 2, SAND[1]); P.px(x, y, SAND[0]); } } };
    for (const k of ['meadow', 'fen', 'coast', 'cinder']) road(TOWN, MAP_REG[k].c, k.length);
    road(TOWN, FROST_GATE, 2);
    // himlatrappan i norr: svävande stenplattor upp till ett moln med en guldruin ovanpå
    { const gx = X(FROST_GATE[0]), gy = Y(FROST_GATE[1]);
      moln(P, gx + 2, gy - 6, 14, 1);
      P.rect(gx - 1, gy - 15, 3, 7, GSTEN[1]); P.px(gx - 1, gy - 15, GSTEN[0]); P.rect(gx + 1, gy - 15, 1, 7, GSTEN[3]); P.rect(gx - 2, gy - 16, 5, 1, GSTEN[0]);
      P.rect(gx + 5, gy - 12, 3, 4, GSTEN[1]); P.rect(gx + 4, gy - 13, 5, 1, GSTEN[0]); P.rect(gx + 7, gy - 12, 1, 4, GSTEN[3]);
      for (let k = 0; k < 3; k++) { const sx = gx - 14 + k * 4, sy = gy + 2 - k * 3; P.rect(sx + 1, sy + 2, 5, 1, GRAS[3]); P.rect(sx, sy, 5, 2, SKIF[1]); P.rect(sx, sy, 5, 1, SKIF[0]); } }
    // staden Lanternfall: stenmur med torn, hus med skiffer- och tegeltak, gillets torn med lyktan högst upp
    const tx = X(TOWN[0]), ty = Y(TOWN[1]);
    P.ellips(tx + 2, ty + 3, 25, 13, GRAS[3]);
    P.ellips(tx, ty, 24, 12, SKIF[3]); P.ellips(tx, ty, 22, 10, 0xd8ccb4); 
    for (let x = -21; x <= 21; x++) { const yy = Math.round(-10 * Math.sqrt(Math.max(0, 1 - (x * x) / 484))); P.px(tx + x, ty + yy - 1, SKIF[0]); }
    for (const [dx, dy] of [[-22, 0], [22, 0], [-14, 8], [14, 8], [-14, -8], [14, -8]]) { P.rect(tx + dx - 2, ty + dy - 3, 5, 5, SKIF[2]); P.rect(tx + dx - 2, ty + dy - 3, 2, 5, SKIF[1]); for (let k = 0; k < 3; k++) P.rect(tx + dx - 2 + k, ty + dy - 4 - k, 5 - k * 2, 1, SKIF[4]); }
    const house = (hx, hy, roof) => { const RF = roof ? [ROD[1], ROD[2], ROD[3]] : [SKIF[2], SKIF[3], SKIF[4]];
      P.rect(hx + 1, hy + 9, 9, 1, 0xb0a48c); P.rect(hx, hy + 4, 8, 5, VIT[1]); P.rect(hx, hy + 4, 2, 5, VIT[0]); P.rect(hx + 7, hy + 4, 1, 5, VIT[2]);
      for (let k = 0; k < 4; k++) P.rect(hx - 1 + k, hy + 3 - k, 10 - k * 2, 1, k < 2 ? RF[1] : RF[0]); P.rect(hx - 1, hy + 3, 10, 1, RF[2]);
      P.rect(hx + 2, hy + 5, 2, 2, GUL[0]); P.rect(hx + 5, hy + 6, 2, 3, TRA[3]); };
    for (const [dx, dy, r] of [[-17, -4, 1], [-8, -9, 0], [8, -9, 1], [11, -2, 0], [-14, 2, 0], [4, 1, 1]]) house(tx + dx, ty + dy, r);
    { const gx = tx - 3, gy = ty - 14;   // gillets torn
      P.rect(gx, gy + 4, 7, 14, SKIF[1]); P.rect(gx, gy + 4, 2, 14, SKIF[0]); P.rect(gx + 6, gy + 4, 1, 14, SKIF[3]); P.rect(gx + 2, gy + 13, 3, 5, TRA[3]);
      P.rect(gx - 1, gy + 3, 9, 1, SKIF[4]); sken(P, gx + 3, gy, 7, 0.3); P.rect(gx + 1, gy - 2, 5, 5, SKIF[5]); P.rect(gx + 2, gy - 1, 3, 3, GUL[0]); P.px(gx + 3, gy, VIT[0]);
      for (let k = 0; k < 3; k++) P.rect(gx + 1 + k, gy - 3 - k, 5 - k * 2, 1, BLA[3]); P.px(gx + 3, gy - 6, GUL[1]); }
    for (const [u, v] of [[0.44, 0.6], [0.53, 0.6], [0.38, 0.47], [0.59, 0.46]]) { const x = X(u), y = Y(v); P.rect(x, y, 1, 4, TRA[4]); P.rect(x - 1, y - 2, 3, 2, GUL[0]); }
    // kompassrosen
    const kx = X(0.08), ky = Y(0.95) - 5;
    P.linje(kx, ky - 7, kx, ky + 7, TRA[3]); P.linje(kx - 7, ky, kx + 7, ky, TRA[3]); P.rect(kx - 1, ky - 7, 3, 4, ROD[1]); P.ellips(kx, ky, 2, 2, GUL[1]); P.px(kx - 1, ky - 1, GUL[0]);
    // ramen
    for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) { const e = Math.min(x, y, w - 1 - x, H - 1 - y); if (e < 2) P.px(x, y, TRA[4]); else if (e === 2) P.px(x, y, TRA[2]); }
    P.kontur(0, 0, w, H);
  }, false);
}

// ======================================================================= 1.1: HIMLARUINERNA, KURIOSA, HUSDJUR, FANOR
const ICE = [0xeef8ff, 0xc8e4f6, 0x9cc8e8, 0x6c9cc8, 0x4a6e9c], PINE = [0x5a8a74, 0x3e6e5c, 0x2a5046];
const HIM = [0x7ab4e8, 0x8ec2ee, 0xa4d0f4, 0xbcdef8, 0xd4ecfc];
// öarna på himlasidan: mitt (u, v) och radie (u, v); platserna i MAP_REG.sky står på dem
const ISL = [[0.2, 0.33, 0.12, 0.045], [0.5, 0.3, 0.17, 0.055], [0.8, 0.33, 0.12, 0.045], [0.27, 0.57, 0.11, 0.04], [0.72, 0.55, 0.12, 0.045], [0.5, 0.74, 0.13, 0.045], [0.15, 0.8, 0.1, 0.035], [0.85, 0.81, 0.1, 0.035]];
function pelare(P, x, y, h, bruten) {
  P.rect(x + 1, y, 5, 1, GRAS[3]);
  P.rect(x - 1, y - 1, 6, 1, GSTEN[2]); P.rect(x, y - h, 4, h - 1, GSTEN[1]); P.rect(x, y - h, 1, h - 1, GSTEN[0]); P.rect(x + 3, y - h, 1, h - 1, GSTEN[3]);
  if (bruten) { P.rect(x + 2, y - h, 2, 1, HIM[2]); P.px(x + 3, y - h + 1, GSTEN[2]); }
  else { P.rect(x - 1, y - h - 1, 6, 1, GSTEN[0]); P.rect(x - 1, y - h, 6, 1, GSTEN[2]); }
}
export function frostMapBg(w) {
  return spr('fmap:' + w, w, MAP_H, (P) => {
    const H = MAP_H, X = (f) => Math.round(f * w), Y = (f) => Math.round(f * H);
    // himlen i platta band som ljusnar nedåt, med en kort Bayer-övergång mellan banden
    for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) P.px(x, y, HIM[Math.max(0, Math.min(4, Math.floor(y / H * 5 + (A.bayer(x, y) - 0.5) * 0.12)))]);
    // solen uppe till vänster
    { const sx = X(0.1), sy = Y(0.08); P.ellips(sx, sy, 9, 9, 0xfff4c8, 0.35); P.ellips(sx, sy, 6, 6, GUL[0]); P.ellips(sx - 1, sy - 1, 4, 4, 0xfffbe0); }
    // molnbanken längst ned och små moln
    for (let i = 0; i < 9; i++) moln(P, X(-0.05 + i * 0.14), Y(0.96 + R(i, 30) * 0.03), 16 + Math.round(R(i, 31) * 8), i);
    for (const [u, v, s] of [[0.32, 0.12, 9], [0.78, 0.1, 11], [0.06, 0.5, 8], [0.94, 0.45, 9], [0.4, 0.44, 7], [0.62, 0.66, 7], [0.3, 0.7, 6]]) moln(P, X(u), Y(v), s, 0);
    // guldtrappan upp från molnen till mittön
    for (let k = 0; k < 4; k++) { const sx = X(0.5) - 4 + (k % 2 ? 3 : -3), sy = Y(0.95) - k * 9; P.rect(sx + 1, sy + 3, 7, 1, HIM[1]); P.rect(sx, sy, 8, 3, GSTEN[1]); P.rect(sx, sy, 8, 1, GSTEN[0]); P.rect(sx, sy + 2, 8, 1, GSTEN[3]); }
    // öarna: grästopp, jordsida och en spetsig klippa under, med rötter som hänger
    const top = [];
    ISL.forEach(([u, v, ru, rv], i) => {
      const cx = X(u), cy = Y(v), rx = X(ru), ry = Y(rv), depth = Math.round(rx * 1.1);
      for (let yy = 0; yy < depth; yy++) { const f = yy / depth, hw = Math.round(rx * (1 - Math.pow(f, 0.7)) + (A.hash(yy, i, 33) - 0.5) * 2);
        for (let x = -hw; x <= hw; x++) { const s = x / Math.max(1, hw); P.px(cx + x, cy + 2 + yy, yy % 5 === 4 ? JORD[3] : f > 0.6 ? (s < 0 ? STEN[2] : STEN[3]) : s < -0.4 ? JORD[1] : s < 0.4 ? JORD[2] : JORD[3]); } }
      for (let k = 0; k < 4; k++) { const rxk = cx - rx + 3 + Math.round(R(i * 5 + k, 34) * (rx * 2 - 6)), l = 2 + Math.round(R(i * 5 + k, 35) * 5); P.rect(rxk, cy + ry, 1, l, GRAS[3]); }
      P.ellips(cx, cy + 2, rx, ry, JORD[2]);
      P.ellips(cx, cy, rx, ry, GRAS[2]); P.ellips(cx, cy - 1, rx - 1, ry - 1, GRAS[1]); P.ellips(cx - Math.round(rx * 0.3), cy - Math.round(ry * 0.35), Math.round(rx * 0.5), Math.round(ry * 0.45), GRAS[0]);
      top.push([cx, cy, rx, ry]);
    });
    // vattenfall från vänstra ön ned i molnen
    { const [cx, cy, rx] = top[3]; const fx = cx - rx + 4; for (let y = cy + 2; y < cy + 40; y++) { P.rect(fx, y, 2, 1, VAT[0]); P.px(fx + 1, y, (y % 3) ? VAT[1] : VIT[0]); } moln(P, fx + 1, cy + 42, 5, 0); }
    // repbroar mellan öarna
    const bro = (a, b) => { const [ax, ay] = [top[a][0] + Math.sign(top[b][0] - top[a][0]) * (top[a][2] - 3), top[a][1]], [bx, by] = [top[b][0] - Math.sign(top[b][0] - top[a][0]) * (top[b][2] - 3), top[b][1]];
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)); for (let i = 0; i <= n; i++) { const t = i / n, x = Math.round(ax + (bx - ax) * t), y = Math.round(ay + (by - ay) * t + Math.sin(t * Math.PI) * 4);
        P.px(x, y - 2, TRA[3]); if (i % 2 === 0) { P.rect(x, y, 2, 1, TRA[1]); P.px(x, y + 1, TRA[3]); } } };
    bro(5, 3); bro(5, 4); bro(3, 0); bro(4, 2); bro(3, 6); bro(4, 7); bro(0, 1); bro(2, 1);
    // guldstensruinerna: templet på den stora ön, valv, pelare och nedfallna block
    { const [cx, cy, rx] = top[1], tx = cx - rx + 6;   // templet till vänster på mittön
      P.rect(tx, cy - 3, 18, 2, GSTEN[2]); P.rect(tx, cy - 3, 18, 1, GSTEN[0]); P.rect(tx + 2, cy + -1, 18, 1, GRAS[3]);
      for (let k = 0; k < 4; k++) pelare(P, tx + 1 + k * 4, cy - 3, 11, k === 3);
      for (let k = 0; k < 5; k++) P.rect(tx - 1 + k * 2, cy - 15 - k, 16 - k * 4 > 0 ? 16 - k * 4 : 1, 1, k % 2 ? GSTEN[1] : GSTEN[0]);
      P.rect(tx - 1, cy - 15, 15, 1, GSTEN[2]); P.ellips(tx + 6, cy - 17, 1, 1, GUL[1]);
      P.rect(cx + rx - 12, cy + 1, 4, 3, GSTEN[2]); P.rect(cx + rx - 12, cy + 1, 4, 1, GSTEN[0]); }
    { const [cx, cy, rx] = top[0]; pelare(P, cx - rx + 4, cy + 1, 10, true); pelare(P, cx - rx + 10, cy - 1, 7, true); P.rect(cx + rx - 9, cy, 5, 2, GSTEN[2]); P.rect(cx + rx - 9, cy, 5, 1, GSTEN[0]); }
    { const [cx, cy, rx] = top[2], ax = cx + rx - 16;   // valvet
      pelare(P, ax, cy, 10, false); pelare(P, ax + 10, cy, 10, false);
      for (let k = 0; k <= 10; k++) { const yy = Math.round(Math.sin(k / 10 * Math.PI) * 4); P.rect(ax + k, cy - 12 - yy, 4, 2, GSTEN[1]); P.px(ax + k, cy - 12 - yy, GSTEN[0]); } }
    { const [cx, cy, rx] = top[3]; pelare(P, cx + rx - 9, cy, 8, false); P.rect(cx + rx - 15, cy + 2, 6, 2, GSTEN[2]); P.rect(cx + rx - 15, cy + 2, 6, 1, GSTEN[1]); }
    { const [cx, cy, rx] = top[4]; pelare(P, cx + rx - 8, cy, 12, true); pelare(P, cx + rx - 14, cy + 1, 6, true); }
    { const [cx, cy, rx] = top[5], sx = cx + rx - 12;   // ett litet altare med ett guldklot som lyser
      P.rect(sx, cy - 4, 7, 5, GSTEN[2]); P.rect(sx, cy - 4, 7, 1, GSTEN[0]); P.rect(sx, cy - 4, 1, 5, GSTEN[1]); P.rect(sx + 1, cy + 1, 7, 1, GRAS[3]);
      sken(P, sx + 3, cy - 7, 6, 0.25); P.ellips(sx + 3, cy - 7, 2, 2, GUL[1]); P.px(sx + 2, cy - 8, VIT[0]); }
    { const [cx, cy, rx] = top[6]; pelare(P, cx - rx + 4, cy, 13, false); }
    { const [cx, cy, rx] = top[7]; pelare(P, cx + rx - 8, cy, 9, true); P.rect(cx + rx - 14, cy + 1, 4, 2, GSTEN[2]); P.rect(cx + rx - 14, cy + 1, 4, 1, GSTEN[0]); }
    // fåglar
    for (const [u, v] of [[0.36, 0.2], [0.4, 0.22], [0.66, 0.42]]) { const x = X(u), y = Y(v); P.px(x - 1, y - 1, SKIF[4]); P.px(x, y, SKIF[4]); P.px(x + 1, y - 1, SKIF[4]); }
    // ramen
    for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) { const e = Math.min(x, y, w - 1 - x, H - 1 - y); if (e < 2) P.px(x, y, BLA[3]); else if (e === 2) P.px(x, y, BLA[2]); }
    P.kontur(0, 0, w, H);
  }, false);
}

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
    if (dim) for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { const c = P.get?.(x, y); if (c != null && c >= 0) P.px(x, y, 0x8a7c6c); }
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
export function petSpr(id, f = 0) { return spr(`pet:${id}:${f}`, 17, 13, (P) => PET_DRAW[id]?.(P, f)); }

// fanan över spisen (samma form som den inbakade i hallBg; ritas ovanpå när en annan fana är vald)
const BAN = {
  crimson: { c: [ROD[0], ROD[1], ROD[2]], em(P, x, y) { P.ellips(x + 9, y + 9, 3, 3, LILA[2]); P.ellips(x + 15, y + 11, 3, 3, LILA[2]); P.px(x + 8, y + 8, LILA[0]); P.px(x + 14, y + 10, LILA[0]); P.rect(x + 7, y + 4, 12, 1, GRAS[3]); P.rect(x + 11, y + 14, 4, 5, GUL[1]); } },
  frost: { c: [ICE[1], ICE[2], ICE[3]], em(P, x, y) { const c = VIT[0]; P.rect(x + 12, y + 3, 2, 15, c); P.rect(x + 5, y + 10, 16, 2, c); for (let i = 0; i < 5; i++) { P.px(x + 8 + i, y + 6 + i, c); P.px(x + 17 - i, y + 6 + i, c); P.px(x + 8 + i, y + 15 - i, c); P.px(x + 17 - i, y + 15 - i, c); } } },
  lantern: { c: [PLUM[0], PLUM[1], PLUM[2]], em(P, x, y) { P.rect(x + 10, y + 3, 6, 2, ROD[2]); P.rect(x + 9, y + 5, 8, 10, GUL[1]); P.rect(x + 10, y + 6, 3, 8, GUL[0]); P.rect(x + 9, y + 15, 8, 2, ROD[2]); P.rect(x + 12, y + 1, 2, 2, STEN[3]); } },
  star: { c: [BLA[2], BLA[3], 0x1e3060], em(P, x, y) { P.ellips(x + 16, y + 7, 4, 4, GUL[0]); P.ellips(x + 18, y + 6, 3, 3, BLA[3]); for (const [sx, sy] of [[6, 5], [9, 13], [14, 16], [19, 14], [7, 18]]) { P.px(x + sx, y + sy, GUL[0]); P.px(x + sx + 1, y + sy, VIT[0]); } } },
  gold: { c: [GUL[0], GUL[1], GUL[2]], em(P, x, y) { P.rect(x + 8, y + 4, 10, 9, ROD[1]); P.rect(x + 9, y + 13, 8, 2, ROD[1]); P.rect(x + 11, y + 15, 4, 2, ROD[2]); P.rect(x + 8, y + 4, 10, 1, ROD[0]); P.rect(x + 12, y + 6, 2, 7, GUL[0]); P.rect(x + 10, y + 8, 6, 2, GUL[0]); } },
};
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
    const col = id === 'teal' ? [KRI[1], KRI[2], KRI[3]] : BAN[id].c;
    P.rect(1, 1, 12, 10, col[1]); P.rect(1, 1, 2, 10, col[0]); P.rect(11, 1, 2, 10, col[2]);
    for (let i = 0; i < 4; i++) P.rect(2 + i, 11 + i, 10 - i * 2, 1, col[1]);
    const acc = { teal: GLOD[2], crimson: LILA[2], frost: VIT[0], lantern: GUL[0], star: GUL[0], gold: ROD[1] }[id];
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
