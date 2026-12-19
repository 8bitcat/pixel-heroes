// Hjältens väg (rapporten s209): vid nivå 20 väljer hjälten en av två vägar, två per klass för alla elva klasser.
// Vägen ger ett eget genombrott och nya färger på tyget och rustningen (palettbyte på figuren, samma pixelstorlek).
// Den här filen är bara data och regler, så att den går i node (tools/stridsim.mjs). Rutan där man väljer och raden i
// hjälterutan ritas i js/vagvy.js.
//   anim = vilket av klassens genombrott som spelas upp i striden, ton/rgb = färgen på laddningen, bilden och blixten
//   look = { cloth, metal }: tyget och metallen på figuren (js/stridshjalte.js)
import { CLASSES, LIMITS } from './data.js';

export const PATH_LV = 20;
export const PATH_COST = 800;   // första valet är gratis, att byta väg kostar guld
const P = (id, n, d, lim, anim, ton, rgb, cloth, metal) => ({ id, n, d, lim, anim, ton, rgb, look: { cloth, metal } });
export const PATHS = {
  guardian: [
    P('bastion', ['Bastion', 'Bastion'], ['Holds the line and shields the whole party.', 'Håller linjen och skyddar hela gruppen.'],
      { n: ['Bastion Wall', 'Bastionsmuren'], d: ['A heavy blow. The party gets a shield for 4 turns and the Guardian draws the attacks.', 'Ett tungt slag. Gruppen får sköld i 4 turer och väktaren drar till sig anfallen.'], t: 'foe', k: 'phys', p: 3.6, buff: 'protect', turns: 4, selfBuff: 'taunt', selfTurns: 3 },
      'aegis', 'steel', '200,214,236', 0x3a5a86, 0xb8c4d8),
    P('avenger', ['Avenger', 'Hämnare'], ['Hits harder the more it is hurt.', 'Slår hårdare ju mer skadad den är.'],
      { n: ['Vengeance', 'Hämnden'], d: ['A furious blow that grows with lost life and may stun.', 'Ett rasande slag som växer med förlorat liv och kan bedöva.'], t: 'foe', k: 'phys', p: 4.2, rage: 1.0, stun: 0.5 },
      'aegis', 'blood', '255,96,80', 0x7a2630, 0x4e4252),
  ],
  mage: [
    P('pyre', ['Pyromancer', 'Eldväktare'], ['Fire that keeps on burning.', 'Eld som fortsätter att brinna.'],
      { n: ['Pyre Rain', 'Bålregnet'], d: ['Fire on every enemy that may set them burning.', 'Eld över alla fiender som kan sätta dem i brand.'], t: 'foes', k: 'mag', p: 2.9, el: 'fire', burn: 0.7 },
      'starfall', 'fire', '255,150,70', 0x8a2e24, 0xd8a048),
    P('rime', ['Frostweaver', 'Frostvävare'], ['Ice that freezes enemies in place.', 'Is som fryser fast fienderna.'],
      { n: ['White Silence', 'Vita tystnaden'], d: ['Ice on every enemy. Slow ones freeze solid.', 'Is över alla fiender. De långsamma fryser fast.'], t: 'foes', k: 'mag', p: 2.6, el: 'ice', freeze: 0.9 },
      'starfall', 'ice', '170,220,255', 0x2e5a8a, 0xc8e0f0),
  ],
  cleric: [
    P('dawn', ['Dawnkeeper', 'Gryningsväktare'], ['A stronger healer who never gives up.', 'En starkare helare som aldrig ger upp.'],
      { n: ['First Light', 'Första ljuset'], d: ['Heals and revives the party and gives regen and a shield.', 'Helar och väcker gruppen och ger läkning och sköld.'], t: 'allies', k: 'heal', p: 10, revive: 0.7, buffs: 'regen protect'.split(' '), turns: 3 },
      'sanctuary', 'holy', '255,240,190', 0xe8d8a0, 0xf0d070),
    P('judge', ['Judge', 'Domare'], ['Light that strikes the enemy and heals friends.', 'Ljus som slår fienden och helar vännerna.'],
      { n: ['Verdict', 'Domslutet'], d: ['Light on every enemy, and the party is healed.', 'Ljus över alla fiender, och gruppen helas.'], t: 'foes', k: 'mag', p: 2.6, el: 'holy', partyHeal: 0.9 },
      'starfall', 'holy', '255,248,200', 0x6a3a7a, 0xe0c060),
  ],
  rogue: [
    P('cutthroat', ['Cutthroat', 'Strupskärare'], ['More critical hits.', 'Fler fullträffar.'],
      { n: ['Red Flurry', 'Röda virveln'], d: ['Six strikes that often land critical hits.', 'Sex hugg som ofta blir fullträffar.'], t: 'rand', k: 'phys', p: 1.0, hits: 6, crit: 0.35 },
      'flurry', 'blood', '230,70,80', 0x5a1e2a, 0x3a3040),
    P('heist', ['Master Thief', 'Mästertjuv'], ['Poison and stolen gold.', 'Gift och stulet guld.'],
      { n: ['Grand Heist', 'Den stora kuppen'], d: ['Six poisoned strikes, and every strike steals gold.', 'Sex förgiftade hugg, och varje hugg stjäl guld.'], t: 'rand', k: 'phys', p: 0.85, hits: 6, poison: 0.4, steal: true, stealEach: true },
      'flurry', 'gold', '255,210,90', 0x2e4a3a, 0xc8a040),
  ],
  ranger: [
    P('deadeye', ['Deadeye', 'Prickskytt'], ['Arrows that go through armour.', 'Pilar som går igenom rustningen.'],
      { n: ['Piercing Storm', 'Genomborrande storm'], d: ['Arrows through the armour of every enemy, and their defence drops.', 'Pilar genom rustningen på alla fiender, och försvaret sjunker.'], t: 'foes', k: 'phys', p: 2.2, pierce: 0.4, weaken: 2 },
      'storm', 'steel', '220,230,240', 0x4a5a6a, 0x9ab0c0),
    P('thorns', ['Thornwarden', 'Törnväktare'], ['Poison and thorns that slow.', 'Gift och taggar som saktar ner.'],
      { n: ['Thorn Rain', 'Törnregnet'], d: ['Thorny arrows on every enemy that may poison and slow.', 'Taggiga pilar över alla fiender som kan förgifta och sakta ner.'], t: 'foes', k: 'phys', p: 2.1, poison: 0.6, slow: 0.6 },
      'storm', 'venom', '150,220,90', 0x3a6a2e, 0x8a6a3a),
  ],
  berserker: [
    P('warlord', ['Warlord', 'Krigsherre'], ['Leads the charge. The party grows stronger.', 'Leder anfallet. Gruppen blir starkare.'],
      { n: ['War Banner', 'Krigsfanan'], d: ['Splits the ground under every enemy, and the party hits harder.', 'Klyver marken under alla fiender, och gruppen slår hårdare.'], t: 'foes', k: 'phys', p: 2.3, stun: 0.5, buff: 'brave', turns: 2 },
      'quake', 'gold', '255,200,90', 0x2e3a6a, 0xc0a050),
    P('rampage', ['Bloodrager', 'Blodrasare'], ['Fury that heals itself.', 'Raseri som helar sig självt.'],
      { n: ['Blood Quake', 'Blodskalvet'], d: ['Splits the ground. Hits harder when hurt and heals from the damage.', 'Klyver marken. Slår hårdare vid skada och helas av skadan.'], t: 'foes', k: 'phys', p: 2.4, rage: 1.0, leech: 0.2 },
      'quake', 'blood', '255,80,70', 0x5a1a1e, 0x5a4a4a),
  ],
  bard: [
    P('skald', ['Skald', 'Skald'], ['Songs that heal and strengthen.', 'Sånger som helar och stärker.'],
      { n: ['Saga of Heroes', 'Hjältesagan'], d: ['Heals the party and gives haste, strength, a shield and regen.', 'Helar gruppen och ger fart, styrka, sköld och läkning.'], t: 'allies', k: 'heal', p: 3.4, buffs: ['haste', 'brave', 'protect', 'regen'], turns: 3 },
      'anthem', 'gold', '255,220,120', 0x7a4a1e, 0xd0a050),
    P('siren', ['Siren', 'Siren'], ['Songs that lull enemies to sleep.', 'Sånger som söver fienderna.'],
      { n: ['Siren Song', 'Sirensången'], d: ['Strengthens the party and may put every enemy to sleep.', 'Stärker gruppen och kan söva alla fiender.'], t: 'allies', k: 'buff', buffs: ['haste', 'brave', 'protect'], turns: 3, foeDebuff: 'sleep', chance: 0.6, dturns: 2 },
      'anthem', 'water', '120,210,230', 0x1e5a6a, 0x9ad0d8),
  ],
  alchemist: [
    P('bomber', ['Bombardier', 'Bombkastare'], ['Bigger bombs.', 'Större bomber.'],
      { n: ['Great Bomb', 'Storbomben'], d: ['A rain of flasks: fire on every enemy that may burn and poison.', 'En skur av flaskor: eld över alla fiender som kan bränna och förgifta.'], t: 'foes', k: 'mag', p: 2.6, el: 'fire', burn: 0.5, poison: 0.5 },
      'brew', 'fire', '255,140,60', 0x6a3a1e, 0xc08040),
    P('panacea', ['Apothecary', 'Apotekare'], ['Potions that heal and cleanse.', 'Drycker som helar och renar.'],
      { n: ['Panacea', 'Universalkuren'], d: ['Heals, revives and cleanses the party.', 'Helar, väcker och renar gruppen.'], t: 'allies', k: 'heal', p: 6, revive: 0.5, cleanse: ['poison', 'sleep', 'stun', 'slow', 'weak'], buff: 'regen', turns: 3 },
      'sanctuary', 'heal', '160,240,160', 0xc0d8c0, 0x8ac0a0),
  ],
  harpooner: [
    P('whaler', ['Whaler', 'Valfångare'], ['One huge throw.', 'Ett enda jättekast.'],
      { n: ['Harpoon of the Deep', 'Djupets harpun'], d: ['A giant throw at one enemy that often stuns.', 'Ett jättekast mot en fiende som ofta bedövar.'], t: 'foe', k: 'phys', p: 4.8, stun: 0.8 },
      'leviathan', 'water', '90,170,220', 0x2a4a6e, 0x8aa0b0),
    P('squall', ['Stormcaller', 'Stormkallare'], ['Icy waves over every enemy.', 'Iskalla vågor över alla fiender.'],
      { n: ['Squall', 'Stormbyn'], d: ['Icy harpoons on every enemy that slow them.', 'Iskalla harpuner över alla fiender som saktar ner dem.'], t: 'foes', k: 'phys', p: 2.3, el: 'ice', slow: 0.8 },
      'storm', 'ice', '160,220,250', 0xd8d0b0, 0x6a8aa8),
  ],
  shadow: [
    P('nightblade', ['Nightblade', 'Nattklinga'], ['Deadlier cuts from behind.', 'Dödligare hugg bakifrån.'],
      { n: ['Black Moon', 'Svarta månen'], d: ['Five cuts from behind that often land critical hits.', 'Fem hugg bakifrån som ofta blir fullträffar.'], t: 'rand', k: 'phys', p: 1.25, hits: 5, crit: 0.5 },
      'eclipse', 'dark', '130,90,200', 0x1e1a2e, 0x4a3a6a),
    P('phantom', ['Phantom', 'Fantom'], ['Strikes and hides at the same time.', 'Hugger och gömmer sig på samma gång.'],
      { n: ['Pale Eclipse', 'Bleka förmörkelsen'], d: ['Five cuts from behind, then it hides for 3 turns.', 'Fem hugg bakifrån, och sedan gömmer den sig i 3 turer.'], t: 'rand', k: 'phys', p: 1.1, hits: 5, crit: 0.3, selfBuff: 'shadow', selfTurns: 3 },
      'eclipse', 'shade', '190,200,230', 0x5a6078, 0xb8c0d8),
  ],
  tinker: [
    P('overclock', ['Gearwright', 'Kuggmästare'], ['More bolts, faster.', 'Fler bultar, fortare.'],
      { n: ['Overclock', 'Övervarv'], d: ['Eleven bolts at random enemies.', 'Elva bultar mot slumpade fiender.'], t: 'rand', k: 'phys', p: 0.72, hits: 11 },
      'barrage', 'brass', '240,190,90', 0x6a4a2a, 0xd0a040),
    P('siege', ['Siege Engineer', 'Belägrare'], ['Heavy bolts that pierce armour.', 'Tunga bultar som går igenom rustningen.'],
      { n: ['Siege Volley', 'Belägringssalvan'], d: ['Heavy bolts on every enemy that pierce armour and may stun.', 'Tunga bultar över alla fiender som går igenom rustningen och kan bedöva.'], t: 'foes', k: 'phys', p: 2.3, pierce: 0.5, stun: 0.35 },
      'storm', 'steel', '200,210,220', 0x3a3a4a, 0x8a9098),
  ],
};
// vägarnas genombrott läggs in bland de andra, med klassen och animationen de lånar
for (const cls in PATHS) for (const p of PATHS[cls]) if (!LIMITS[p.id]) LIMITS[p.id] = { ...p.lim, cls, path: p.id, anim: p.anim, ton: p.ton, rgb: p.rgb };

export const pathsOf = (cls) => PATHS[cls] || [];
// vägen gäller från nivå 20. En okänd väg (en sparfil från en nyare version) räknas som ingen väg.
export const pathOf = (h) => (h && h.path && h.lvl >= PATH_LV ? pathsOf(h.cls).find((p) => p.id === h.path) || null : null);
export const pathLim = (h) => pathOf(h)?.id || CLASSES[h.cls]?.lim || 'aegis';
export const pathLook = (h) => pathOf(h)?.look || null;
export const pathName = (h) => pathOf(h)?.n || null;
