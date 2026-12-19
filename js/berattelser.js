// Hjältarnas egna berättelser (rapporten s210): varje klass har tre egna uppdrag, vid nivå 5, 12 och 20, skrivna som
// veckans saga (ett namn och tre delar). Varje berättelse har en egen boss: ett av områdenas stora monster med ny
// palett och en ny färdighet. Den växer med hjälten och kommer tillbaka i alla tre delarna. Den sista delen ger en
// mantel i klassens färg som syns på figuren (js/stridshjalte.js).
// Den här filen är bara data och regler, så att den går i node. Bossarnas bild, lappen och rutorna ritas i js/vagvy.js.
//   boss.base = monstret som får ny palett, hue = hur många grader färgtonen vrids, sat/lum = mättnad och ljus
//   r = områdets bakgrund per del, m = följeslagarna per del (del 1 och 2 två, del 3 tre), som text så att
//   tools/texter.mjs inte tar monstrens id för texter
import { MONSTERS, QUESTS } from './data.js';

export const STORY_LV = [5, 12, 20];
export const STORY_GOLD = 600;   // extra guld när hela berättelsen är klar
const B = (id, base, n, act, actN, st, weak, res, hue, sat = 1, lum = 1, tint = null) => ({ id, base, n, act, actN, st, weak, res, hue, sat, lum, tint });
export const STORY = {
  guardian: {
    name: ['The Rusted Oath', 'Den rostiga eden'], mantle: 0x2c4c9a,
    boss: B('rustcolossus', 'colossus', ['Rusted Colossus', 'Rostkolossen'], 'charge', ['Crushing Stride', 'Krossande kliv'], { hp: 5, atk: 1.45, def: 1.5, mag: 0.9, spd: 0.75 }, ['bolt'], ['ice'], 340, 1.7, 0.8, [18, 0.45]),
    r: [0, 2, 4], m: ['boar haygolem', 'crab sailor', 'sentinel griffin ray'],
    parts: [['A broken shield', 'En bruten sköld'], ['The rust road', 'Rostvägen'], ['The Rusted Colossus', 'Rostkolossen']],
    text: [
      ['{a} found an old shield in the mud, split in two. Something huge had stepped on it, and the tracks led north.', '{a} hittade en gammal sköld i leran, kluven i två delar. Något enormt hade trampat på den, och spåren ledde norrut.'],
      ['Every village on the road had rusty gates and frightened guards. {a} promised them all the same thing: I will stand in front.', 'Varje by längs vägen hade rostiga grindar och rädda vakter. {a} lovade dem samma sak: jag står längst fram.'],
      ['The Colossus fell like a tower of old pans. The villages sewed {a} a mantle, blue as a guard’s banner.', 'Kolossen föll som ett torn av gamla kastruller. Byarna sydde en mantel åt {a}, blå som en vaktfana.'],
    ] },
  mage: {
    name: ['The Cold Star', 'Den kalla stjärnan'], mantle: 0x3e2c86,
    boss: B('frostdragon', 'dragon', ['Frost Dragon', 'Frostdraken'], 'chill', ['Frost Breath', 'Frostande'], { hp: 4.6, atk: 1.3, def: 1.2, mag: 1.5, spd: 0.9 }, ['fire'], ['ice'], 190, 0.9, 1.1, [205, 0.35]),
    r: [1, 2, 3], m: ['wisp bogwraith', 'eel gull', 'imp drake magma'],
    parts: [['Snow in summer', 'Snö mitt i sommaren'], ['The frozen tower', 'Det frusna tornet'], ['The Frost Dragon', 'Frostdraken']],
    text: [
      ['Snow fell on the meadow in the middle of summer. {a} melted a snowflake and saw a dragon’s eye inside it.', 'Det snöade över ängen mitt i sommaren. {a} smälte en snöflinga och såg en drakes öga i den.'],
      ['An old wizard tower was frozen solid. {a} thawed it room by room and found notes about the Frost Dragon.', 'Ett gammalt trollkarlstorn var fruset rakt igenom. {a} tinade det rum för rum och hittade anteckningar om Frostdraken.'],
      ['Fire against ice, all night long. At dawn the dragon was a puddle, and {a} had a new mantle, warm as a hearth.', 'Eld mot is, hela natten. I gryningen var draken en pöl, och {a} hade en ny mantel, varm som en härd.'],
    ] },
  cleric: {
    name: ['The Withered Grove', 'Den vissnade lunden'], mantle: 0xe4dcc4,
    boss: B('blightoak', 'oak', ['Blight Oak', 'Röteken'], 'venom', ['Blight Rain', 'Röteregn'], { hp: 4.6, atk: 1.25, def: 1.35, mag: 1.3, spd: 0.65 }, ['holy', 'fire'], ['ice'], 210, 0.75, 0.85),
    r: [1, 2, 1], m: ['sporecap toad', 'sailor crab', 'bogwraith sporecap wisp'],
    parts: [['Sick flowers', 'Sjuka blommor'], ['The black roots', 'De svarta rötterna'], ['The Blight Oak', 'Röteken']],
    text: [
      ['The flowers by the temple turned grey overnight. {a} healed them one by one, but the rot came back.', 'Blommorna vid templet blev grå på en natt. {a} helade dem en i taget, men rötan kom tillbaka.'],
      ['Black roots ran under the fields, all toward the same old grove. {a} followed them with a lantern and a prayer.', 'Svarta rötter löpte under åkrarna, alla mot samma gamla lund. {a} följde dem med en lykta och en bön.'],
      ['The Blight Oak creaked, cracked and fell silent. Green shoots came up where it stood, and the grove gave {a} a mantle.', 'Röteken knakade, sprack och tystnade. Gröna skott kom upp där den stått, och lunden gav {a} en mantel.'],
    ] },
  rogue: {
    name: ['The Golden Grip', 'Guldgreppet'], mantle: 0x26222e,
    boss: B('goldkraken', 'kraken', ['Gilded Kraken', 'Guldkraken'], 'steal', ['Golden Grab', 'Guldgreppet'], { hp: 4.4, atk: 1.4, def: 1.2, mag: 1, spd: 0.95 }, ['bolt'], ['ice'], 75, 1.7, 1.1),
    r: [0, 2, 2], m: ['goblin bee', 'gull sailor', 'eel sailor crab'],
    parts: [['A stolen purse', 'En stulen börs'], ['The thieves’ harbour', 'Tjuvarnas hamn'], ['The Gilded Kraken', 'Guldkraken']],
    text: [
      ['Someone stole {a}’s purse. That had never happened before. The thief left a trail of wet gold coins.', 'Någon stal {a}s börs. Det hade aldrig hänt förut. Tjuven lämnade ett spår av blöta guldmynt.'],
      ['In the harbour every thief whispered about a giant squid that hoards gold. {a} bought them all a drink and learned where.', 'I hamnen viskade alla tjuvar om en jättebläckfisk som samlar guld. {a} bjöd dem alla på en dryck och fick veta var.'],
      ['Eight arms, eight pockets, all empty now. {a} got the purse back, and a mantle from the squid’s hoard.', 'Åtta armar, åtta fickor, alla tomma nu. {a} fick tillbaka börsen och en mantel ur bläckfiskens skatt.'],
    ] },
  ranger: {
    name: ['The Strangled Forest', 'Den strypta skogen'], mantle: 0x2e5e2a,
    boss: B('thornserpent', 'mire', ['Thorn Serpent', 'Taggormen'], 'roots', ['Strangling Vines', 'Strypande rankor'], { hp: 4.3, atk: 1.35, def: 1.2, mag: 1, spd: 0.9 }, ['fire'], ['bolt'], 340, 1.2, 0.8),
    r: [0, 1, 1], m: ['bee boar', 'toad sporecap', 'bogwraith toad sporecap'],
    parts: [['Silent birds', 'Tysta fåglar'], ['The thorn path', 'Törnstigen'], ['The Thorn Serpent', 'Taggormen']],
    text: [
      ['The birds in the forest stopped singing. {a} found their nests wrapped in thorny vines.', 'Fåglarna i skogen slutade sjunga. {a} hittade deras bon inlindade i taggiga rankor.'],
      ['The vines grew thicker with every step. {a} cut a path and marked every tree for the way home.', 'Rankorna blev tjockare för varje steg. {a} högg en stig och märkte varje träd för vägen hem.'],
      ['One arrow through the serpent’s eye, and the vines let go. The birds sang again, and {a} wore a mantle green as moss.', 'En pil genom ormens öga, och rankorna släppte. Fåglarna sjöng igen, och {a} bar en mantel grön som mossa.'],
    ] },
  berserker: {
    name: ['The Blood Wyrm', 'Blodormen'], mantle: 0x6e4a30,
    boss: B('bloodwyrm', 'lyktorm', ['Blood Wyrm', 'Blodormen'], 'charge', ['Blood Rush', 'Blodrusning'], { hp: 5, atk: 1.55, def: 1.25, mag: 0.9, spd: 0.9 }, ['holy'], ['fire'], 330, 1.4, 0.85, [350, 0.4]),
    r: [0, 2, 5], m: ['boar goblin', 'crab eel', 'mole kobold crawler'],
    parts: [['A roar in the mine', 'Ett vrål i gruvan'], ['The red tunnels', 'De röda tunnlarna'], ['The Blood Wyrm', 'Blodormen']],
    text: [
      ['Something deep in the mines roared louder than {a}. That could not be allowed.', 'Något djupt nere i gruvorna vrålade högre än {a}. Det kunde inte tillåtas.'],
      ['The tunnels glowed red and smelled of iron. {a} roared back so hard that pebbles fell from the roof.', 'Tunnlarna glödde röda och luktade järn. {a} vrålade tillbaka så hårt att småsten föll från taket.'],
      ['The wyrm roared one last time, and then {a} roared louder. The miners made a mantle from its scales.', 'Ormen vrålade en sista gång, och sedan vrålade {a} högre. Gruvarbetarna gjorde en mantel av dess fjäll.'],
    ] },
  bard: {
    name: ['The Silent Song', 'Den tysta sången'], mantle: 0x8e3462,
    boss: B('silentcolossus', 'colossus', ['Silent Colossus', 'Tysta kolossen'], 'spores', ['Silent Dirge', 'Tyst klagosång'], { hp: 4.8, atk: 1.3, def: 1.4, mag: 1.3, spd: 0.8 }, ['bolt'], ['holy'], 120, 0.8, 0.95, [280, 0.28]),
    r: [1, 2, 4], m: ['wisp sporecap', 'gull eel', 'sprite ray sentinel'],
    parts: [['A missing melody', 'En försvunnen melodi'], ['The echo halls', 'Ekosalarna'], ['The Silent Colossus', 'Tysta kolossen']],
    text: [
      ['Every song in the sky city went silent. {a} plucked the lute and heard nothing at all.', 'Alla sånger i himmelsstaden tystnade. {a} knäppte på lutan och hörde ingenting alls.'],
      ['In the old echo halls the stolen songs whispered from the walls. {a} hummed along and followed them.', 'I de gamla ekosalarna viskade de stulna sångerna från väggarna. {a} nynnade med och följde dem.'],
      ['When the Colossus broke, every song flew home at once. The city sang for {a} and gave a mantle the colour of dusk.', 'När kolossen bröts flög alla sånger hem på en gång. Staden sjöng för {a} och gav en mantel i skymningens färg.'],
    ] },
  alchemist: {
    name: ['The Acid Recipe', 'Syrareceptet'], mantle: 0x4a6a26,
    boss: B('aciddragon', 'dragon', ['Acid Dragon', 'Syradraken'], 'venom', ['Acid Breath', 'Syraande'], { hp: 4.6, atk: 1.3, def: 1.25, mag: 1.4, spd: 0.9 }, ['ice'], ['fire'], 95, 1.1, 1.05, [100, 0.3]),
    r: [1, 2, 3], m: ['toad sporecap', 'eel crab', 'scorpion imp magma'],
    parts: [['A burnt page', 'En bränd sida'], ['The poisoned well', 'Den förgiftade brunnen'], ['The Acid Dragon', 'Syradraken']],
    text: [
      ['A page in {a}’s recipe book was burnt through by green acid. Only one word was left: dragon.', 'En sida i {a}s receptbok var genombränd av grön syra. Bara ett ord fanns kvar: drake.'],
      ['The village well bubbled green. {a} mixed an antidote and found dragon scales at the bottom.', 'Byns brunn bubblade grönt. {a} blandade ett motgift och hittade drakfjäll på botten.'],
      ['The right potion at the right moment, and the dragon fizzled out. {a} finished the recipe and got a mantle that never stains.', 'Rätt dryck i rätt ögonblick, och draken fräste ut. {a} skrev klart receptet och fick en mantel som aldrig får fläckar.'],
    ] },
  harpooner: {
    name: ['The Deep Shock', 'Stöten från djupet'], mantle: 0x1e4a6e,
    boss: B('abysskraken', 'kraken', ['Abyss Kraken', 'Djupkraken'], 'zap', ['Abyss Shock', 'Djupets stöt'], { hp: 4.6, atk: 1.3, def: 1.25, mag: 1.35, spd: 0.85 }, ['fire'], ['ice', 'bolt'], 230, 1.1, 0.8),
    r: [0, 2, 2], m: ['bee goblin', 'sailor gull', 'eel crab sailor'],
    parts: [['Empty nets', 'Tomma nät'], ['The lightning reef', 'Blixtrevet'], ['The Abyss Kraken', 'Djupkraken']],
    text: [
      ['For a whole week {a}’s nets came up empty and crackling with sparks.', 'En hel vecka kom {a}s nät upp tomma och sprakande av gnistor.'],
      ['Out by the reef the water glowed blue. {a} dived down and saw two huge eyes in the dark.', 'Ute vid revet lyste vattnet blått. {a} dök ner och såg två enorma ögon i mörkret.'],
      ['One throw, one pull, and the kraken was hauled into the light. The fishers gave {a} a mantle the colour of the deep sea.', 'Ett kast, ett ryck, och djupkraken drogs upp i ljuset. Fiskarna gav {a} en mantel i djuphavets färg.'],
    ] },
  shadow: {
    name: ['The Pale Lantern', 'Den bleka lyktan'], mantle: 0x6a1e2c,
    boss: B('palewyrm', 'lyktorm', ['Pale Wyrm', 'Bleka ormen'], 'beam', ['Blinding Light', 'Bländande ljus'], { hp: 4.8, atk: 1.35, def: 1.3, mag: 1.45, spd: 0.9 }, ['ice'], ['holy'], 180, 0.35, 1.2, [210, 0.12]),
    r: [1, 2, 5], m: ['bogwraith wisp', 'sailor eel', 'wraith sparkbat kobold'],
    parts: [['No more shadows', 'Inga skuggor kvar'], ['The white light', 'Det vita ljuset'], ['The Pale Wyrm', 'Bleka ormen']],
    text: [
      ['One morning there were no shadows anywhere. {a} had nowhere to hide and did not like it at all.', 'En morgon fanns det inga skuggor någonstans. {a} hade ingenstans att gömma sig och tyckte inte alls om det.'],
      ['A cold white light shone from the mines, brighter every night. {a} wrapped up in a cloak and walked toward it.', 'Ett kallt vitt ljus lyste från gruvorna, starkare varje natt. {a} svepte in sig i en kappa och gick mot det.'],
      ['With the wyrm’s lantern broken, the shadows came back. {a} stepped into one, wearing a new mantle, dark red like dusk.', 'När ormens lykta var krossad kom skuggorna tillbaka. {a} klev in i en av dem, med en ny mantel, mörkröd som skymningen.'],
    ] },
  tinker: {
    name: ['The Clockwork Serpent', 'Urverksormen'], mantle: 0x6e4c1e,
    boss: B('clockserpent', 'mire', ['Clockwork Serpent', 'Urverksormen'], 'zap', ['Spark Coil', 'Gnistspolen'], { hp: 4.5, atk: 1.3, def: 1.45, mag: 1.2, spd: 0.85 }, ['bolt'], ['fire'], 300, 3.5, 0.95, [40, 0.6]),
    r: [0, 2, 4], m: ['goblin haygolem', 'crab gull', 'sentinel sprite griffin'],
    parts: [['Missing gears', 'Försvunna kugghjul'], ['The ticking ruins', 'De tickande ruinerna'], ['The Clockwork Serpent', 'Urverksormen']],
    text: [
      ['Gears kept vanishing from {a}’s workbench. Something small and buzzing had taken them.', 'Kugghjul försvann hela tiden från {a}s arbetsbänk. Något litet och surrande hade tagit dem.'],
      ['In the sky ruins everything ticked. {a} followed the ticking to a door with a huge keyhole.', 'I himlaruinerna tickade allt. {a} följde tickandet till en dörr med ett enormt nyckelhål.'],
      ['A bolt in the right gear, and the serpent wound down. {a} took the gears back and sewed a mantle with brass buttons.', 'En bult i rätt kugghjul, och ormen stannade. {a} tog tillbaka kugghjulen och sydde en mantel med mässingsknappar.'],
    ] },
};
// bossarna läggs in bland monstren (de räknas som bossar eftersom de är stora, se isBossType i battle.js)
for (const cls in STORY) { const b = STORY[cls].boss, m = MONSTERS[b.base]; if (!MONSTERS[b.id]) MONSTERS[b.id] = { n: b.n, st: b.st, weak: b.weak, res: b.res, size: 'b', fly: m?.fly, magic: m?.magic, act: b.act, actN: b.actN, story: cls }; }

export const storyOf = (cls) => STORY[cls] || null;
export const storyPart = (h) => Math.min(3, h.story | 0);
export const storyReady = (h) => !!STORY[h.cls] && storyPart(h) < 3 && h.lvl >= STORY_LV[storyPart(h)];
// uppdraget för hjältens nästa del (en lapp på tavlan med guldkant, som veckouppdraget)
export function storyQuest(h) {
  const S0 = STORY[h.cls], p = storyPart(h); if (!S0 || p >= 3) return null;
  const r = S0.r[p], m = S0.m[p].split(' '), nem = S0.boss.id, qi = Math.max(0, QUESTS.findIndex((x) => x[3] === r));
  const waves = p === 0 ? [[m[0], m[1]], [nem]] : p === 1 ? [[m[0], m[1]], [m[1], m[0], m[1]], [nem, m[0]]] : [[m[0], m[1], m[2]], [m[2], m[0], m[1]], [nem, m[2], m[0]]];
  return {
    id: `story-${h.id}-${p}`, qi, r, d: [2, 4, 5][p], kind: QUESTS[qi][1], client: QUESTS[qi][2], min: [20, 40, 60][p],
    gold: [100, 300, 800][p], xp: [30, 60, 110][p], rep: [3, 5, 8][p], rec: STORY_LV[p] + (p ? 1 : 0), waves, name: S0.parts[p], story: { h: h.id, cls: h.cls, p },
  };
}
// striden är vunnen: nästa del, och efter den tredje manteln och extra guld (anropas från finishBattle via setStoryHook)
export function storyWin(q, hs) {
  const h = hs.find((x) => x.id === q.story.h);
  if (!h || storyPart(h) !== q.story.p) return null;
  h.story = q.story.p + 1;
  const done = h.story >= 3; if (done) h.mantle = STORY[h.cls].mantle;
  return { cls: h.cls, p: q.story.p, hid: h.id, name: h.name, mantle: done ? h.mantle : 0, gold: done ? STORY_GOLD : 0 };
}
