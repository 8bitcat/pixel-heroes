// Lärlingens rullpaket (rapporten p107): ett engångsköp med tre sällsynta rullar för klasser gillet har, och 1 000 guld.
// Köpet heter larlingspaket (io.eightbitcat.pixelheroes.larlingspaket). Aldrig Very rare eller Legendary för pengar.
// state.js delar ut köpet (grantProduct) och ropar hit för rullarna.
import { S, setGrantHook } from './state.js';
import { addScroll, pickScroll } from './rullar.js';
import { SKILLS } from './data.js';
import { L } from './i18n.js';

export const PACK_GOLD = 1000, PACK_SCROLLS = 3;
let last = null;   // det senaste paketet: { ids, shown }

setGrantHook('larlingspaket', () => {
  const own = [...new Set(S.heroes.map((h) => h.cls))], ids = [];
  for (let i = 0; i < PACK_SCROLLS; i++) {
    // helst en rulle gillet inte har (noDup), i en klass gillet har; sällsyntheten är Rare (index 1), aldrig högre
    const id = pickScroll(Math.random, 1, { classes: own, noDup: true });
    if (id && addScroll(id)) ids.push(id);
  }
  S.gold += PACK_GOLD;
  last = { ids, shown: false };
});
export const packPending = () => !!last && !last.shown;
// raden i tackrutan: vilka rullar det blev
export function packText() {
  if (!last) return '';
  last.shown = true;
  const names = last.ids.map((id) => L(SKILLS[id].n)).join(', ');
  return L(['1,000 gold and three scrolls are yours: {0}. Train them in the guild!', '1 000 guld och tre rullar är dina: {0}. Träna dem i gillet!'], names);
}
