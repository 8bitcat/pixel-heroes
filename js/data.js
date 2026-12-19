// Spelets innehåll: hjälteklasser med värden och färdigheter, områden, uppdrag, monster, utrustning, berättelser,
// gåvor och gillets uppgraderingar. All text är par [engelska, svenska]; övriga språk i js/i18n/<id>.js med
// engelskan som nyckel. Världen är Pixel Heroes egen (staden Lanternfall), inte Bramblegates.

// ---------- hjälteklasser ----------
// reg = området som öppnar klassen. st = värden på nivå 1, gr = tillväxt per nivå.
// wpn/arm = vilka vapen- och rustningsfamiljer klassen kan bära. sk = färdigheter [id, nivå], lim = genombrottet.
export const CLASSES = {
  guardian: { name: ['Guardian', 'Väktare'], reg: 0, role: 'tank', wpn: ['blade'], arm: ['heavy'],
    st: { hp: 54, mp: 10, atk: 9, mag: 3, def: 9, spd: 6 }, gr: { hp: 9, mp: 1, atk: 1.6, mag: 0.4, def: 1.7, spd: 0.25 },
    sk: [['wall', 1], ['bash', 3], ['taunt', 6]], lim: 'aegis',
    trait: ['Stands in front. Always. Even in queues.', 'Står längst fram. Alltid. Även i kön.'] },
  mage: { name: ['Spark Mage', 'Gnistmagiker'], reg: 0, role: 'magic', wpn: ['staff'], arm: ['robe'],
    st: { hp: 34, mp: 26, atk: 4, mag: 11, def: 4, spd: 7 }, gr: { hp: 5, mp: 3, atk: 0.5, mag: 2, def: 0.7, spd: 0.3 },
    sk: [['ember', 1], ['frost', 2], ['chain', 5]], lim: 'starfall',
    trait: ['Sets things on fire. Mostly on purpose.', 'Sätter eld på saker. Oftast med flit.'] },
  cleric: { name: ['Cleric', 'Präst'], reg: 0, role: 'heal', wpn: ['staff'], arm: ['robe'],
    st: { hp: 40, mp: 22, atk: 5, mag: 9, def: 6, spd: 6 }, gr: { hp: 6, mp: 2.5, atk: 0.6, mag: 1.7, def: 1, spd: 0.25 },
    sk: [['mend', 1], ['ward', 2], ['glow', 4], ['rekindle', 7]], lim: 'sanctuary',
    trait: ['Heals scrapes, bruises and bad moods.', 'Läker skrapsår, blåmärken och dåligt humör.'] },
  rogue: { name: ['Rogue', 'Skälm'], reg: 1, role: 'fast', wpn: ['blade', 'bow'], arm: ['light'],
    st: { hp: 38, mp: 12, atk: 10, mag: 4, def: 5, spd: 11 }, gr: { hp: 6, mp: 1, atk: 1.7, mag: 0.4, def: 0.9, spd: 0.45 },
    sk: [['pilfer', 1], ['twin', 2], ['venom', 4]], lim: 'flurry',
    trait: ['Strikes first, apologises later.', 'Slår först och ber om ursäkt sen.'] },
  ranger: { name: ['Ranger', 'Jägare'], reg: 2, role: 'range', wpn: ['bow'], arm: ['light'],
    st: { hp: 40, mp: 14, atk: 11, mag: 4, def: 5, spd: 9 }, gr: { hp: 6, mp: 1.2, atk: 1.8, mag: 0.4, def: 0.9, spd: 0.35 },
    sk: [['aim', 1], ['volley', 3], ['mark', 5]], lim: 'storm',
    trait: ['Can hit an apple from a mile. Eats the apple.', 'Träffar ett äpple på en mils håll. Äter äpplet.'] },
  berserker: { name: ['Berserker', 'Bärsärk'], reg: 3, role: 'power', wpn: ['blade'], arm: ['heavy'],
    st: { hp: 62, mp: 8, atk: 13, mag: 2, def: 6, spd: 6 }, gr: { hp: 10, mp: 0.8, atk: 2.2, mag: 0.2, def: 1.1, spd: 0.25 },
    sk: [['roar', 1], ['cleave', 2], ['reckless', 4]], lim: 'quake',
    trait: ['Loud. Strong. Cries at sad songs.', 'Högljudd. Stark. Gråter till sorgliga sånger.'] },
  bard: { name: ['Sky Bard', 'Himlabarde'], reg: 4, role: 'support', wpn: ['staff'], arm: ['light', 'robe'],
    st: { hp: 44, mp: 22, atk: 7, mag: 9, def: 6, spd: 9 }, gr: { hp: 7, mp: 2.2, atk: 1, mag: 1.5, def: 1, spd: 0.35 },
    sk: [['quick', 1], ['hymn', 2], ['lull', 4], ['verse', 6]], lim: 'anthem',
    trait: ['Plays the lute so well that clouds stop to listen.', 'Spelar luta så bra att molnen stannar och lyssnar.'] },
  // Carl 18 dec: «alla 4 plus en rogue, han ska dyka bakom … tål inte mycket, dock så har han bra dodge». Varje område
  // efter det första ger nu två klasser. dodge = chansen att väja för en fiendes slag (hälften mot magi).
  alchemist: { name: ['Alchemist', 'Alkemist'], reg: 1, role: 'bomb', wpn: ['staff'], arm: ['light', 'robe'],
    st: { hp: 38, mp: 22, atk: 6, mag: 10, def: 5, spd: 8 }, gr: { hp: 6, mp: 2.2, atk: 0.7, mag: 1.8, def: 0.9, spd: 0.3 },
    sk: [['firebomb', 1], ['acid', 2], ['tonic', 4], ['smoke', 6]], lim: 'brew',
    trait: ['Labels every flask. Reads none of them.', 'Märker varje flaska. Läser aldrig etiketten.'] },
  harpooner: { name: ['Harpooner', 'Harpunerare'], reg: 2, role: 'range', wpn: ['bow'], arm: ['light', 'heavy'],
    st: { hp: 48, mp: 12, atk: 12, mag: 3, def: 7, spd: 7 }, gr: { hp: 7.5, mp: 1, atk: 1.9, mag: 0.3, def: 1.2, spd: 0.28 },
    sk: [['javelin', 1], ['net', 2], ['reel', 4], ['tide', 6]], lim: 'leviathan',
    trait: ['Once caught a whale. The whale tells it differently.', 'Har fångat en val. Valen berättar det annorlunda.'] },
  shadow: { name: ['Shadow Dancer', 'Skuggdansare'], reg: 3, role: 'stealth', wpn: ['blade'], arm: ['light'], dodge: 0.3,
    st: { hp: 30, mp: 14, atk: 12, mag: 4, def: 3, spd: 12 }, gr: { hp: 4.5, mp: 1.1, atk: 2.0, mag: 0.4, def: 0.6, spd: 0.5 },
    sk: [['backstab', 1], ['vanish', 2], ['shadowstep', 4], ['dance', 6]], lim: 'eclipse',
    trait: ['Always behind you. Yes, now too.', 'Står alltid bakom dig. Ja, nu också.'] },
  tinker: { name: ['Crossbow Tinker', 'Armborstskytt'], reg: 4, role: 'range', wpn: ['bow'], arm: ['light', 'heavy'],
    st: { hp: 44, mp: 14, atk: 11, mag: 5, def: 7, spd: 7 }, gr: { hp: 7, mp: 1.3, atk: 1.8, mag: 0.5, def: 1.2, spd: 0.3 },
    sk: [['pierce', 1], ['trap', 2], ['spread', 4], ['gizmo', 6]], lim: 'barrage',
    trait: ['Has a gadget for everything. Most of them tick.', 'Har en manick för allt. De flesta tickar.'] },
};
export const CLS_ORDER = ['guardian', 'mage', 'cleric', 'rogue', 'ranger', 'berserker', 'bard', 'alchemist', 'harpooner', 'shadow', 'tinker'];
export const ROLE = { tank: ['Protector', 'Beskyddare'], magic: ['Magic damage', 'Magisk skada'], heal: ['Healer', 'Helare'], fast: ['Fast striker', 'Snabb anfallare'], range: ['Archer', 'Skytt'], power: ['Heavy hitter', 'Tung slagare'], support: ['Songs and buffs', 'Sånger och förstärkning'], bomb: ['Bombs and potions', 'Bomber och drycker'], stealth: ['Strikes from behind', 'Slår bakifrån'] };

// ---------- färdigheter ----------
// t: vem den riktas mot ('foe' en fiende, 'foes' alla fiender, 'ally' en vän, 'allies' alla vänner, 'self', 'dead' en fallen vän)
// k: vad den gör ('phys' slag, 'mag' trolldom, 'heal', 'buff', 'debuff', 'revive'), p = styrka, el = element, mp = kostnad
export const SKILLS = {
  // Väktaren
  wall: { n: ['Shield Wall', 'Sköldmur'], d: ['Raises the party’s defence for 3 turns.', 'Höjer gruppens försvar i 3 turer.'], t: 'allies', k: 'buff', buff: 'protect', turns: 3, mp: 4, rar: 'common' },
  bash: { n: ['Shield Bash', 'Sköldslag'], d: ['A heavy blow that may stun.', 'Ett tungt slag som kan bedöva.'], t: 'foe', k: 'phys', p: 1.3, stun: 0.45, mp: 3, rar: 'common' },
  taunt: { n: ['Provoke', 'Utmana'], d: ['Enemies attack the Guardian, who takes less damage.', 'Fienderna anfaller väktaren, som tar mindre skada.'], t: 'self', k: 'buff', buff: 'taunt', turns: 3, mp: 3, rar: 'rare' },
  // Gnistmagikern
  ember: { n: ['Ember', 'Glöd'], d: ['Fire magic on one enemy.', 'Eldmagi mot en fiende.'], t: 'foe', k: 'mag', p: 1.6, el: 'fire', mp: 4, rar: 'common' },
  frost: { n: ['Frost Shard', 'Isskärva'], d: ['Ice magic that slows one enemy.', 'Ismagi som saktar ner en fiende.'], t: 'foe', k: 'mag', p: 1.5, el: 'ice', slow: true, mp: 4, rar: 'common' },
  chain: { n: ['Chain Spark', 'Gnistkedja'], d: ['Lightning on every enemy.', 'Blixt mot alla fiender.'], t: 'foes', k: 'mag', p: 1.0, el: 'bolt', mp: 8, rar: 'rare' },
  // Prästen
  mend: { n: ['Mend', 'Läk'], d: ['Heals one hero.', 'Helar en hjälte.'], t: 'ally', k: 'heal', p: 2.4, mp: 4, rar: 'common' },
  ward: { n: ['Ward', 'Skydd'], d: ['A shield of light on one hero for 3 turns.', 'En sköld av ljus på en hjälte i 3 turer.'], t: 'ally', k: 'buff', buff: 'protect', turns: 3, mp: 3, rar: 'common' },
  glow: { n: ['Soothing Light', 'Lugnande ljus'], d: ['Heals the whole party.', 'Helar hela gruppen.'], t: 'allies', k: 'heal', p: 1.3, mp: 9, rar: 'rare' },
  rekindle: { n: ['Rekindle', 'Återtänd'], d: ['Brings a fallen hero back.', 'Väcker en fallen hjälte.'], t: 'dead', k: 'revive', p: 0.45, mp: 10, rar: 'rare' },
  // Skälmen
  pilfer: { n: ['Pilfer', 'Snatta'], d: ['A quick grab up close that also steals gold.', 'Ett snabbt ryck på nära håll som också stjäl guld.'], t: 'foe', k: 'phys', p: 0.9, steal: true, mp: 2, rar: 'common' },
  twin: { n: ['Twin Knives', 'Dubbelknivar'], d: ['Throws two knives.', 'Kastar två knivar.'], t: 'foe', k: 'phys', p: 0.8, hits: 2, mp: 4, rar: 'common' },
  venom: { n: ['Venom Knife', 'Giftkniv'], d: ['A poisoned throwing knife.', 'En förgiftad kastkniv.'], t: 'foe', k: 'phys', p: 0.9, poison: true, mp: 4, rar: 'rare' },
  // Jägaren
  aim: { n: ['Aimed Shot', 'Siktat skott'], d: ['A careful shot that often lands a critical hit.', 'Ett noga skott som ofta blir en fullträff.'], t: 'foe', k: 'phys', p: 1.8, crit: 0.4, mp: 3, rar: 'common' },
  volley: { n: ['Volley', 'Pilskur'], d: ['Arrows on every enemy.', 'Pilar mot alla fiender.'], t: 'foes', k: 'phys', p: 0.85, mp: 6, rar: 'common' },
  mark: { n: ['Hunter’s Mark', 'Jägarmärke'], d: ['Lowers one enemy’s defence.', 'Sänker en fiendes försvar.'], t: 'foe', k: 'debuff', debuff: 'weak', turns: 3, mp: 3, rar: 'rare' },
  // Bärsärken
  roar: { n: ['War Cry', 'Stridsrop'], d: ['Doubles the Berserker’s strength for 3 turns.', 'Fördubblar bärsärkens styrka i 3 turer.'], t: 'self', k: 'buff', buff: 'brave', turns: 3, mp: 3, rar: 'common' },
  cleave: { n: ['Cleave', 'Klyv'], d: ['A wide swing at every enemy.', 'Ett brett hugg mot alla fiender.'], t: 'foes', k: 'phys', p: 1.0, mp: 5, rar: 'common' },
  reckless: { n: ['Reckless Blow', 'Vilt slag'], d: ['A huge hit that also hurts the Berserker a little.', 'Ett jätteslag som också skadar bärsärken lite.'], t: 'foe', k: 'phys', p: 2.5, recoil: 0.1, mp: 2, rar: 'rare' },
  // Himlabarden
  quick: { n: ['Quick Tune', 'Snabb melodi'], d: ['The party acts more often for 3 turns.', 'Gruppen får fler turer i 3 turer.'], t: 'allies', k: 'buff', buff: 'haste', turns: 3, mp: 6, rar: 'common' },
  hymn: { n: ['Battle Hymn', 'Stridshymn'], d: ['The party hits harder for 3 turns.', 'Gruppen slår hårdare i 3 turer.'], t: 'allies', k: 'buff', buff: 'brave', turns: 3, mp: 7, rar: 'common' },
  lull: { n: ['Lullaby', 'Vaggvisa'], d: ['May put every enemy to sleep.', 'Kan söva alla fiender.'], t: 'foes', k: 'debuff', debuff: 'sleep', turns: 2, chance: 0.6, mp: 6, rar: 'rare' },
  verse: { n: ['Warm Verse', 'Varm vers'], d: ['The party heals a little every turn.', 'Gruppen helas lite varje tur.'], t: 'allies', k: 'buff', buff: 'regen', turns: 4, mp: 6, rar: 'rare' },
  // Alkemisten: flaskor i båge. splash = andelen av skadan som stänker på de andra fienderna
  firebomb: { n: ['Fire Flask', 'Eldflaska'], d: ['Fire on one enemy that splashes onto the rest.', 'Eld mot en fiende som stänker på de andra.'], t: 'foe', k: 'mag', p: 1.4, el: 'fire', splash: 0.4, mp: 4, rar: 'common' },
  acid: { n: ['Acid Flask', 'Syraflaska'], d: ['Burns one enemy and lowers its defence.', 'Fräter på en fiende och sänker försvaret.'], t: 'foe', k: 'mag', p: 1.2, weaken: 3, mp: 4, rar: 'common' },
  tonic: { n: ['Healing Tonic', 'Läkedryck'], d: ['Throws a tonic to a friend.', 'Kastar en dryck till en vän.'], t: 'ally', k: 'heal', p: 2.0, mp: 4, rar: 'rare' },
  smoke: { n: ['Smoke Bomb', 'Rökbomb'], d: ['May slow every enemy.', 'Kan sakta ner alla fiender.'], t: 'foes', k: 'debuff', debuff: 'slow', turns: 3, chance: 0.75, mp: 6, rar: 'rare' },
  // Harpuneraren
  javelin: { n: ['Javelin Throw', 'Spjutkast'], d: ['A hard throw at one enemy.', 'Ett hårt kast mot en fiende.'], t: 'foe', k: 'phys', p: 1.6, mp: 3, rar: 'common' },
  net: { n: ['Net', 'Nät'], d: ['Tangles one enemy so it acts less often.', 'Snärjer en fiende så att den får färre turer.'], t: 'foe', k: 'phys', p: 0.7, slow: 0.9, mp: 3, rar: 'common' },
  reel: { n: ['Reel In', 'Dra in'], d: ['Hauls an enemy close for a blow that may stun.', 'Drar en fiende till sig och ger ett slag som kan bedöva.'], t: 'foe', k: 'phys', p: 1.5, stun: 0.4, pull: true, mp: 4, rar: 'rare' },
  tide: { n: ['Tide Throw', 'Tidvattenkast'], d: ['An icy wave over every enemy.', 'En iskall våg över alla fiender.'], t: 'foes', k: 'phys', p: 0.9, el: 'ice', mp: 6, rar: 'rare' },
  // Skuggdansaren
  backstab: { n: ['Backstab', 'Rygghugg'], d: ['Appears behind an enemy. Often a critical hit.', 'Dyker upp bakom en fiende. Ofta en fullträff.'], t: 'foe', k: 'phys', p: 1.5, crit: 0.35, mp: 3, rar: 'common' },
  vanish: { n: ['Vanish', 'Försvinn'], d: ['Hides in shadow and dodges far more for 2 turns.', 'Gömmer sig i skuggan och väjer mycket mer i 2 turer.'], t: 'self', k: 'buff', buff: 'shadow', turns: 2, mp: 3, rar: 'common' },
  shadowstep: { n: ['Shadow Step', 'Skuggsteg'], d: ['Three cuts from three sides.', 'Tre hugg från tre håll.'], t: 'foe', k: 'phys', p: 0.75, hits: 3, mp: 5, rar: 'rare' },
  dance: { n: ['Death Dance', 'Dödsdans'], d: ['Leaps between all the enemies.', 'Hoppar mellan alla fiender.'], t: 'foes', k: 'phys', p: 1.0, crit: 0.1, mp: 6, rar: 'rare' },
  // Armborstskytten. pierce = hur mycket av försvaret som räknas
  pierce: { n: ['Piercing Bolt', 'Genomborrande bult'], d: ['A bolt that goes through most armour.', 'En bult som går igenom det mesta av försvaret.'], t: 'foe', k: 'phys', p: 1.4, pierce: 0.4, mp: 3, rar: 'common' },
  trap: { n: ['Snap Trap', 'Fälla'], d: ['A trap that may stun.', 'En fälla som kan bedöva.'], t: 'foe', k: 'phys', p: 1.0, stun: 0.5, mp: 3, rar: 'common' },
  spread: { n: ['Spread Shot', 'Spridskott'], d: ['Bolts at every enemy.', 'Bultar mot alla fiender.'], t: 'foes', k: 'phys', p: 0.85, mp: 6, rar: 'rare' },
  gizmo: { n: ['Clockwork Bird', 'Urverksfågel'], d: ['A little brass bird pecks three times.', 'En liten mässingsfågel hackar tre gånger.'], t: 'foe', k: 'phys', p: 0.65, hits: 3, mp: 5, rar: 'rare' },
};
// genombrotten (laddas under striden)
export const LIMITS = {
  aegis: { n: ['Aegis Breaker', 'Sköldbrytaren'], d: ['A crushing blow, and the party is shielded.', 'Ett förkrossande slag, och gruppen skyddas.'], t: 'foe', k: 'phys', p: 4, buff: 'protect', turns: 3 },
  starfall: { n: ['Starfall', 'Stjärnfall'], d: ['Falling stars hit every enemy.', 'Fallande stjärnor träffar alla fiender.'], t: 'foes', k: 'mag', p: 2.8, el: 'holy' },
  sanctuary: { n: ['Sanctuary', 'Helgedom'], d: ['Heals and revives the whole party.', 'Helar och väcker hela gruppen.'], t: 'allies', k: 'heal', p: 9, revive: true, buff: 'regen', turns: 3 },
  flurry: { n: ['Shadow Flurry', 'Skuggvirvel'], d: ['Six lightning-fast strikes.', 'Sex blixtsnabba hugg.'], t: 'rand', k: 'phys', p: 0.9, hits: 6 },
  storm: { n: ['Arrow Storm', 'Pilstorm'], d: ['A storm of arrows on every enemy.', 'En storm av pilar över alla fiender.'], t: 'foes', k: 'phys', p: 2.3 },
  quake: { n: ['Earthsplitter', 'Jordklyvaren'], d: ['Splits the ground under every enemy.', 'Klyver marken under alla fiender.'], t: 'foes', k: 'phys', p: 2.5, stun: 0.5 },
  anthem: { n: ['Heroes’ Anthem', 'Hjältehymnen'], d: ['Heals, hastes and strengthens the party.', 'Helar, snabbar på och stärker gruppen.'], t: 'allies', k: 'heal', p: 3, buffs: ['haste', 'brave', 'protect'], turns: 3 },
  brew: { n: ['Grand Concoction', 'Mästerbrygden'], d: ['Fire on every enemy, and it may poison.', 'Eld mot alla fiender, och den kan förgifta.'], t: 'foes', k: 'mag', p: 2.4, el: 'fire', poison: 0.5 },
  leviathan: { n: ['Leviathan Strike', 'Leviatanstöten'], d: ['A giant throw that may stun.', 'Ett jättekast som kan bedöva.'], t: 'foe', k: 'phys', p: 4.2, stun: 0.7 },
  eclipse: { n: ['Eclipse', 'Förmörkelse'], d: ['The sky goes dark. Five cuts from behind.', 'Himlen mörknar. Fem hugg bakifrån.'], t: 'rand', k: 'phys', p: 1.1, hits: 5, crit: 0.3 },
  barrage: { n: ['Clockwork Barrage', 'Urverksskuren'], d: ['Eight bolts at random enemies.', 'Åtta bultar mot slumpade fiender.'], t: 'rand', k: 'phys', p: 0.8, hits: 8 },
};
export const BUFFS = {
  protect: ['Shield', 'Sköld'], brave: ['Strength', 'Styrka'], haste: ['Haste', 'Fart'], regen: ['Regen', 'Läker'], taunt: ['Provoke', 'Utmanar'],
  weak: ['Weak', 'Svag'], sleep: ['Asleep', 'Sover'], poison: ['Poison', 'Gift'], stun: ['Stunned', 'Bedövad'], slow: ['Slow', 'Långsam'], guard: ['Guard', 'Försvar'], shadow: ['Hidden', 'Gömd'],
};
export const ELEMENTS = { fire: ['fire', 'eld'], ice: ['ice', 'is'], bolt: ['lightning', 'blixt'], holy: ['light', 'ljus'] };

// ---------- områden (öppnas av gillets rykte) ----------
export const REGIONS = [
  { id: 'meadow', name: ['Meadowmarch', 'Ängsmarken'], rep: 0, music: 'vale' },
  { id: 'fen', name: ['Gloomfen', 'Dystermyren'], rep: 20, music: 'mistwood' },
  { id: 'coast', name: ['Wreck Coast', 'Vrakkusten'], rep: 80, music: 'saltcoast' },
  { id: 'cinder', name: ['Cinder Wastes', 'Sotödemarken'], rep: 220, music: 'ashpeaks' },
  { id: 'sky', name: ['Skyreach Ruins', 'Himlaruinerna'], rep: 400, music: 'frostfell' },
  // det sjätte området (rapporten s211): gruvorna under Lanternfall, nivå 25–30, egen kartsida (js/glod.js)
  { id: 'mines', name: ['Emberdeep Mines', 'Glödgruvorna'], rep: 700, music: 'ashpeaks' },
];
export const FROST = 4;          // det femte området (egen kartsida), samma roll som Frostfjällen i förlagan
export const GLOD = 5;           // Glödgruvorna (egen kartsida under staden)
export const TOWN = ['Lanternfall', 'Lanternfall'];

// ---------- uppdragsgivarna ----------
export const CLIENTS = {
  farmer: ['a farmer', 'en bonde'], miller: ['the miller', 'mjölnaren'], baker: ['the baker', 'bagaren'], priest: ['a priest', 'en präst'],
  sailor: ['a sailor', 'en sjöman'], mayor: ['the mayor', 'borgmästaren'], granny: ['a grandmother', 'en farmor'], kid: ['a brave child', 'ett modigt barn'],
  keeper: ['the lighthouse keeper', 'fyrvaktaren'], fisher: ['a fisher', 'en fiskare'], miner: ['a miner', 'en gruvarbetare'], hermit: ['a hermit', 'en eremit'],
  scholar: ['a scholar', 'en lärd'], innkeep: ['the innkeeper', 'värdshusvärden'], tinker: ['a tinker', 'en kittelflickare'],
};
// ---------- uppdrag per område: [titel, typ, uppdragsgivare, område] ----------
// typen väljer monstren (FOES) och trofén
export const QUESTS = [
  // Ängsmarken
  [['Jelly in the Well', 'Gelé i brunnen'], 'slime', 'farmer', 0],
  [['Boars Ate the Turnips', 'Vildsvinen åt rovorna'], 'beast', 'farmer', 0],
  [['Goblins at the Mill', 'Troll vid kvarnen'], 'goblin', 'miller', 0],
  [['The Angry Beehive', 'Den arga bikupan'], 'bug', 'baker', 0],
  [['The Haystack Moves', 'Höstacken rör sig'], 'golem', 'kid', 0],
  [['Guard the Pie Cart', 'Vakta pajvagnen'], 'goblin', 'baker', 0],
  [['Slime on the Road', 'Slem på vägen'], 'slime', 'mayor', 0],
  [['Bees in the Bell Tower', 'Bin i klocktornet'], 'bug', 'priest', 0],
  [['Grandma’s Lost Goat', 'Farmors försvunna get'], 'beast', 'granny', 0],
  [['The Turnip Thief', 'Rovtjuven'], 'goblin', 'farmer', 0],
  // Dystermyren
  [['Lights over the Bog', 'Ljus över mossen'], 'ghost', 'hermit', 1],
  [['The Croaking Choir', 'Kvackkören'], 'beast', 'kid', 1],
  [['Mushrooms That Walk', 'Svampar som går'], 'plant', 'granny', 1],
  [['The Sunken Chapel', 'Det sjunkna kapellet'], 'ghost', 'priest', 1],
  [['Lost in the Reeds', 'Vilse i vassen'], 'plant', 'miller', 1],
  [['Toads in the Tavern', 'Paddor i värdshuset'], 'beast', 'innkeep', 1],
  [['The Whispering Willow', 'Pilträdet som viskar'], 'plant', 'scholar', 1],
  [['Wisps Stole the Lantern', 'Irrbloss stal lyktan'], 'ghost', 'mayor', 1],
  [['Moss on Everything', 'Mossa på allt'], 'plant', 'hermit', 1],
  [['The Bog Ferry', 'Mossfärjan'], 'beast', 'fisher', 1],
  // Vrakkusten
  [['Crabs on the Pier', 'Krabbor på bryggan'], 'crab', 'fisher', 2],
  [['The Drowned Crew', 'Den drunknade besättningen'], 'ghost', 'sailor', 2],
  [['Gulls Took the Map', 'Måsarna tog kartan'], 'bird', 'sailor', 2],
  [['Sparks in the Shallows', 'Gnistor i grundet'], 'sea', 'keeper', 2],
  [['The Wreck of the Pelican', 'Vraket Pelikanen'], 'crab', 'tinker', 2],
  [['Storm at the Lighthouse', 'Storm vid fyren'], 'bird', 'keeper', 2],
  [['Eels in the Fish Market', 'Ålar på fisktorget'], 'sea', 'fisher', 2],
  [['A Ghost Ship at Dawn', 'Ett spökskepp i gryningen'], 'ghost', 'mayor', 2],
  [['The Tide Caves', 'Tidvattengrottorna'], 'sea', 'scholar', 2],
  [['Barnacle Trouble', 'Havstulpanbråk'], 'crab', 'sailor', 2],
  // Sotödemarken
  [['Imps in the Forge', 'Smådjävlar i smedjan'], 'fire', 'miner', 3],
  [['The Magma Golem', 'Magmagolemen'], 'golem', 'miner', 3],
  [['Scorpions at the Oasis', 'Skorpioner vid oasen'], 'bug', 'hermit', 3],
  [['A Drake on the Road', 'En drake på vägen'], 'fire', 'tinker', 3],
  [['The Ash Mines', 'Askgruvorna'], 'golem', 'miner', 3],
  [['Cinder Storm', 'Sotstorm'], 'fire', 'scholar', 3],
  [['The Glass Desert', 'Glasöknen'], 'bug', 'tinker', 3],
  [['Embers in the Tower', 'Glöd i tornet'], 'fire', 'priest', 3],
  [['The Smoking Peak', 'Det rykande berget'], 'golem', 'hermit', 3],
  [['Hot Sand, Cold Feet', 'Het sand, kalla fötter'], 'bug', 'innkeep', 3],
  // Himlaruinerna
  [['The Clockwork Gate', 'Urverksporten'], 'machine', 'scholar', 4],
  [['Rays over the Ruins', 'Rockor över ruinerna'], 'bird', 'tinker', 4],
  [['The Star Garden', 'Stjärnträdgården'], 'star', 'hermit', 4],
  [['The Broken Bridge', 'Den trasiga bron'], 'machine', 'mayor', 4],
  [['Griffin Nest', 'Gripboet'], 'bird', 'kid', 4],
  [['The Silent Bell', 'Den tysta klockan'], 'star', 'priest', 4],
  [['Gears in the Clouds', 'Kugghjul i molnen'], 'machine', 'tinker', 4],
  [['Falling Stars', 'Fallande stjärnor'], 'star', 'scholar', 4],
  [['The Wind Library', 'Vindbiblioteket'], 'machine', 'scholar', 4],
  [['The Sky Lighthouse', 'Himmelsfyren'], 'star', 'keeper', 4],
  [['Feathers Everywhere', 'Fjädrar överallt'], 'bird', 'granny', 4],
  [['The Sleeping Colossus', 'Den sovande kolossen'], 'machine', 'mayor', 4],
  // Glödgruvorna
  [['The Lamplighters’ Tunnel', 'Lykttändarnas gång'], 'ghost', 'miner', 5],
  [['Bats in the Shaft', 'Fladdermöss i schaktet'], 'bird', 'miner', 5],
  [['Crystals That Bite', 'Kristaller som biter'], 'bug', 'scholar', 5],
  [['The Kobold Toll', 'Koboldernas tull'], 'goblin', 'tinker', 5],
  [['Moles Under the Market', 'Mullvadar under torget'], 'beast', 'mayor', 5],
  [['The Flooded Gallery', 'Den översvämmade orten'], 'sea', 'miner', 5],
  [['Lost Lanterns', 'Försvunna lyktor'], 'ghost', 'keeper', 5],
  [['Rails into the Dark', 'Räls in i mörkret'], 'machine', 'tinker', 5],
  [['The Singing Vein', 'Den sjungande ådern'], 'star', 'scholar', 5],
  [['Embers in the Deep', 'Glöd i djupet'], 'fire', 'innkeep', 5],
  [['The Kobold King’s Hoard', 'Koboldkungens skatt'], 'goblin', 'kid', 5],
  [['Where the Light Began', 'Där ljuset började'], 'golem', 'priest', 5],
];

// ---------- monster ----------
// st = multiplikatorer på grundvärdena för monstrets nivå. weak/res = element. act = specialanfall.
// size = 's' liten, 'm' mellan, 'b' boss (ritas i art.js / strid.js)
export const MONSTERS = {
  // Ängsmarken
  jelly: { n: ['Puddle Jelly', 'Pölgelé'], st: { hp: 0.8, atk: 0.8, def: 0.6, mag: 0.6, spd: 0.8 }, weak: ['fire'], res: [], size: 's' },
  boar: { n: ['Thornback Boar', 'Taggsvin'], st: { hp: 1.1, atk: 1.1, def: 1, mag: 0.4, spd: 0.9 }, weak: ['ice'], res: [], size: 'm', act: 'charge' },
  goblin: { n: ['Turnip Goblin', 'Rovtroll'], st: { hp: 0.9, atk: 1, def: 0.8, mag: 0.5, spd: 1.1 }, weak: ['holy'], res: [], size: 's', act: 'steal' },
  bee: { n: ['Bumble Brute', 'Humlebuse'], st: { hp: 0.7, atk: 0.9, def: 0.6, mag: 0.5, spd: 1.3 }, weak: ['ice', 'fire'], res: [], size: 's', fly: true, act: 'sting' },
  haygolem: { n: ['Hay Golem', 'Högolem'], st: { hp: 1.5, atk: 1.1, def: 1.2, mag: 0.4, spd: 0.6 }, weak: ['fire'], res: ['ice'], size: 'm' },
  oak: { n: ['Grumble Oak', 'Muttereken'], st: { hp: 4, atk: 1.3, def: 1.3, mag: 1, spd: 0.6 }, weak: ['fire'], res: ['bolt'], size: 'b', act: 'roots' },
  // Dystermyren
  toad: { n: ['Bog Toad', 'Mossapadda'], st: { hp: 1.1, atk: 1, def: 0.9, mag: 0.6, spd: 0.8 }, weak: ['bolt'], res: [], size: 'm', act: 'tongue' },
  wisp: { n: ['Will-o’-Wisp', 'Irrbloss'], st: { hp: 0.7, atk: 0.5, def: 0.6, mag: 1.3, spd: 1.2 }, weak: ['holy', 'ice'], res: ['fire'], size: 's', fly: true, magic: true, act: 'flame' },
  sporecap: { n: ['Sporecap', 'Sporhatt'], st: { hp: 1, atk: 0.9, def: 1, mag: 0.8, spd: 0.7 }, weak: ['fire'], res: [], size: 's', act: 'spores' },
  bogwraith: { n: ['Bog Wraith', 'Mossvålnad'], st: { hp: 1, atk: 0.7, def: 0.7, mag: 1.2, spd: 1 }, weak: ['holy'], res: ['ice'], size: 'm', fly: true, magic: true, act: 'chill' },
  mire: { n: ['Mire Serpent', 'Myrormen'], st: { hp: 4.2, atk: 1.3, def: 1.2, mag: 1.1, spd: 0.8 }, weak: ['bolt'], res: ['ice'], size: 'b', act: 'venom' },
  // Vrakkusten
  crab: { n: ['Rust Crab', 'Rostkrabba'], st: { hp: 1.1, atk: 1.1, def: 1.5, mag: 0.4, spd: 0.7 }, weak: ['bolt'], res: ['ice'], size: 'm' },
  sailor: { n: ['Drowned Sailor', 'Drunknad sjöman'], st: { hp: 1, atk: 1.1, def: 0.9, mag: 0.8, spd: 0.9 }, weak: ['holy', 'fire'], res: ['ice'], size: 'm' },
  gull: { n: ['Storm Gull', 'Stormmås'], st: { hp: 0.7, atk: 0.9, def: 0.6, mag: 0.7, spd: 1.4 }, weak: ['bolt'], res: [], size: 's', fly: true, act: 'dive' },
  eel: { n: ['Spark Eel', 'Gnistål'], st: { hp: 0.9, atk: 0.7, def: 0.8, mag: 1.2, spd: 1.1 }, weak: ['ice'], res: ['bolt'], size: 'm', magic: true, act: 'zap' },
  kraken: { n: ['Harbour Kraken', 'Hamnkraken'], st: { hp: 4.5, atk: 1.3, def: 1.2, mag: 1.1, spd: 0.8 }, weak: ['bolt'], res: ['ice', 'fire'], size: 'b', act: 'ink' },
  // Sotödemarken
  imp: { n: ['Cinder Imp', 'Sotdjävul'], st: { hp: 0.8, atk: 0.8, def: 0.7, mag: 1.2, spd: 1.2 }, weak: ['ice'], res: ['fire'], size: 's', fly: true, magic: true, act: 'flame' },
  magma: { n: ['Magma Golem', 'Magmagolem'], st: { hp: 1.6, atk: 1.2, def: 1.4, mag: 0.8, spd: 0.6 }, weak: ['ice'], res: ['fire'], size: 'm' },
  scorpion: { n: ['Ash Scorpion', 'Askskorpion'], st: { hp: 1, atk: 1.2, def: 1.1, mag: 0.4, spd: 1 }, weak: ['ice'], res: [], size: 'm', act: 'sting' },
  drake: { n: ['Ember Drake', 'Glöddrake'], st: { hp: 1.2, atk: 1.1, def: 1, mag: 1.1, spd: 1 }, weak: ['ice'], res: ['fire'], size: 'm', fly: true, act: 'breath' },
  dragon: { n: ['Cinder Dragon', 'Sotdraken'], st: { hp: 4.8, atk: 1.4, def: 1.3, mag: 1.3, spd: 0.9 }, weak: ['ice'], res: ['fire'], size: 'b', act: 'breath' },
  // Himlaruinerna
  sentinel: { n: ['Clockwork Sentinel', 'Urverksväktare'], st: { hp: 1.3, atk: 1.2, def: 1.5, mag: 0.6, spd: 0.8 }, weak: ['bolt'], res: [], size: 'm' },
  ray: { n: ['Sky Ray', 'Himmelsrocka'], st: { hp: 0.9, atk: 1, def: 0.8, mag: 1, spd: 1.3 }, weak: ['bolt'], res: ['ice'], size: 'm', fly: true, act: 'dive' },
  griffin: { n: ['Young Griffin', 'Ung grip'], st: { hp: 1.3, atk: 1.3, def: 1, mag: 0.6, spd: 1.1 }, weak: ['ice'], res: [], size: 'm', fly: true, act: 'charge' },
  sprite: { n: ['Star Sprite', 'Stjärnande'], st: { hp: 0.7, atk: 0.5, def: 0.7, mag: 1.4, spd: 1.3 }, weak: ['fire'], res: ['holy'], size: 's', fly: true, magic: true, act: 'zap' },
  colossus: { n: ['Sky Colossus', 'Himmelskolossen'], st: { hp: 5.2, atk: 1.4, def: 1.4, mag: 1.2, spd: 0.8 }, weak: ['bolt'], res: ['holy'], size: 'b', act: 'beam' },
  // Glödgruvorna (ritas i js/glodmonster.js)
  sparkbat: { n: ['Spark Bat', 'Gnistfladdermus'], st: { hp: 0.8, atk: 1.0, def: 0.7, mag: 0.9, spd: 1.4 }, weak: ['ice'], res: ['fire'], size: 's', fly: true, act: 'dive' },
  crawler: { n: ['Crystal Crawler', 'Kristallkrypare'], st: { hp: 1.3, atk: 1.2, def: 1.6, mag: 0.6, spd: 0.8 }, weak: ['bolt'], res: ['ice'], size: 'm', act: 'sting' },
  kobold: { n: ['Pit Kobold', 'Gruvkobold'], st: { hp: 1.0, atk: 1.1, def: 0.9, mag: 0.6, spd: 1.2 }, weak: ['holy'], res: [], size: 's', act: 'steal' },
  wraith: { n: ['Lantern Wraith', 'Lyktvålnad'], st: { hp: 0.9, atk: 0.6, def: 0.8, mag: 1.4, spd: 1.1 }, weak: ['holy'], res: ['fire', 'ice'], size: 'm', fly: true, magic: true, act: 'flame' },
  mole: { n: ['Drill Mole', 'Borrmullvad'], st: { hp: 1.4, atk: 1.3, def: 1.2, mag: 0.5, spd: 0.9 }, weak: ['ice'], res: ['bolt'], size: 'm', act: 'charge' },
  lyktorm: { n: ['Lantern Wyrm', 'Lyktormen'], st: { hp: 5.4, atk: 1.45, def: 1.4, mag: 1.3, spd: 0.85 }, weak: ['ice'], res: ['fire'], size: 'b', act: 'breath' },
};
// vilka monster en uppdragstyp ger i varje område, och bossen för svåra uppdrag
export const FOES = {
  slime: ['jelly goblin', 'sporecap toad', 'crab eel', 'imp magma', 'sprite sentinel', 'kobold crawler'],
  beast: ['boar jelly', 'toad sporecap', 'crab gull', 'scorpion drake', 'griffin ray', 'mole sparkbat'],
  goblin: ['goblin jelly', 'toad wisp', 'sailor crab', 'imp scorpion', 'sentinel sprite', 'kobold sparkbat'],
  bug: ['bee jelly', 'sporecap wisp', 'gull crab', 'scorpion imp', 'ray sprite', 'crawler sparkbat'],
  golem: ['haygolem goblin', 'sporecap toad', 'crab sailor', 'magma imp', 'sentinel ray', 'mole crawler'],
  ghost: ['goblin bee', 'wisp bogwraith', 'sailor gull', 'imp drake', 'sprite ray', 'wraith sparkbat'],
  plant: ['jelly bee', 'sporecap wisp toad', 'eel crab', 'scorpion magma', 'sprite griffin', 'crawler wraith'],
  crab: ['jelly boar', 'toad sporecap', 'crab eel', 'magma scorpion', 'sentinel griffin', 'crawler mole'],
  bird: ['bee goblin', 'wisp toad', 'gull eel', 'drake imp', 'ray griffin', 'sparkbat kobold'],
  sea: ['jelly boar', 'toad bogwraith', 'eel sailor', 'magma imp', 'ray sentinel', 'mole wraith'],
  fire: ['bee boar', 'wisp sporecap', 'eel gull', 'imp drake', 'sprite griffin', 'sparkbat wraith'],
  machine: ['goblin haygolem', 'bogwraith toad', 'crab sailor', 'magma scorpion', 'sentinel griffin', 'kobold mole'],
  star: ['jelly bee', 'wisp bogwraith', 'gull sailor', 'imp drake', 'sprite ray', 'wraith crawler'],
};
export const BOSS = ['oak', 'mire', 'kraken', 'dragon', 'colossus', 'lyktorm'];

// veckouppdraget: en berättelse i tre delar, en per vecka (turvis). Sista delen har bossen.
export const CHAINS = [
  { name: ['The Lantern Thief', 'Lykttjuven'], kind: 'goblin', parts: [['Who took the lanterns?', 'Vem tog lyktorna?'], ['Tracks in the mud', 'Spår i leran'], ['Light the town again', 'Tänd staden igen']] },
  { name: ['The Mayor’s Missing Spoon', 'Borgmästarens försvunna sked'], kind: 'bird', parts: [['A spoon-shaped clue', 'En skedformad ledtråd'], ['The magpie tower', 'Skatornet'], ['Dinner is saved', 'Middagen är räddad']] },
  { name: ['The Midnight Bell', 'Midnattsklockan'], kind: 'ghost', parts: [['Who rings at midnight?', 'Vem ringer vid midnatt?'], ['The bell ringer’s diary', 'Klockringarens dagbok'], ['A song to rest the ghost', 'En sång som söver spöket']] },
  { name: ['The Giant Pumpkin', 'Jättepumpan'], kind: 'plant', parts: [['It is growing too fast', 'Den växer för fort'], ['Roots under the road', 'Rötter under vägen'], ['The pumpkin fair', 'Pumpamarknaden']] },
  { name: ['The Sky Letter', 'Himmelsbrevet'], kind: 'star', parts: [['A letter falls from the clouds', 'Ett brev faller från molnen'], ['Find the sender', 'Hitta avsändaren'], ['Deliver the answer', 'Lämna svaret']] },
];

// ---------- utrustning ----------
// s: w vapen (f: blade/staff/bow), a rustning (f: heavy/light/robe), t amulett. t = område, p = styrka.
// look = hur vapnet ritas i handen (art.js WEAPON)
export const ITEMS = [
  // tier 0
  { id: 'w0a', s: 'w', f: 'blade', look: 'sword', t: 0, p: 3, n: ['Training Sword', 'Övningssvärd'] },
  { id: 'w0b', s: 'w', f: 'staff', look: 'staff', t: 0, p: 3, n: ['Willow Staff', 'Pilstav'] },
  { id: 'w0c', s: 'w', f: 'bow', look: 'bow', t: 0, p: 3, n: ['Hazel Bow', 'Hasselbåge'] },
  { id: 'a0a', s: 'a', f: 'heavy', t: 0, p: 3, n: ['Iron Plate', 'Järnpansar'] },
  { id: 'a0b', s: 'a', f: 'light', t: 0, p: 3, n: ['Leather Vest', 'Läderväst'] },
  { id: 'a0c', s: 'a', f: 'robe', t: 0, p: 3, n: ['Wool Robe', 'Yllekåpa'] },
  { id: 't0a', s: 't', t: 0, p: 2, n: ['Lucky Clover', 'Lyckoklöver'] }, { id: 't0b', s: 't', t: 0, p: 3, n: ['Copper Ring', 'Kopparring'] }, { id: 't0c', s: 't', t: 0, p: 4, n: ['Lantern Pin', 'Lyktnål'] },
  // tier 1
  { id: 'w1a', s: 'w', f: 'blade', look: 'axe', t: 1, p: 7, n: ['Bog Axe', 'Mossyxa'] },
  { id: 'w1b', s: 'w', f: 'staff', look: 'wand', t: 1, p: 7, n: ['Wisp Wand', 'Irrblosstav'] },
  { id: 'w1c', s: 'w', f: 'bow', look: 'bow', t: 1, p: 7, n: ['Reed Bow', 'Vassbåge'] },
  { id: 'a1a', s: 'a', f: 'heavy', t: 1, p: 7, n: ['Moss Mail', 'Mossbrynja'] },
  { id: 'a1b', s: 'a', f: 'light', t: 1, p: 7, n: ['Frog Hide', 'Grodskinn'] },
  { id: 'a1c', s: 'a', f: 'robe', t: 1, p: 7, n: ['Fen Robe', 'Myrkåpa'] },
  { id: 't1a', s: 't', t: 1, p: 6, n: ['Glow Moss', 'Lysmossa'] }, { id: 't1b', s: 't', t: 1, p: 7, n: ['Toad Charm', 'Paddberlock'] }, { id: 't1c', s: 't', t: 1, p: 8, n: ['Moon Drop', 'Måndroppe'] },
  // tier 2
  { id: 'w2a', s: 'w', f: 'blade', look: 'cutlass', t: 2, p: 12, n: ['Captain’s Cutlass', 'Kaptenens sabel'] },
  { id: 'w2b', s: 'w', f: 'staff', look: 'coral', t: 2, p: 12, n: ['Coral Staff', 'Korallstav'] },
  { id: 'w2c', s: 'w', f: 'bow', look: 'harpoon', t: 2, p: 12, n: ['Harpoon Bow', 'Harpunbåge'] },
  { id: 'a2a', s: 'a', f: 'heavy', t: 2, p: 12, n: ['Shell Plate', 'Snäckpansar'] },
  { id: 'a2b', s: 'a', f: 'light', t: 2, p: 12, n: ['Oilskin Coat', 'Oljerock'] },
  { id: 'a2c', s: 'a', f: 'robe', t: 2, p: 12, n: ['Tide Robe', 'Tidvattenkåpa'] },
  { id: 't2a', s: 't', t: 2, p: 11, n: ['Sea Glass', 'Havsglas'] }, { id: 't2b', s: 't', t: 2, p: 12, n: ['Pearl Ring', 'Pärlring'] }, { id: 't2c', s: 't', t: 2, p: 13, n: ['Captain’s Compass', 'Kaptenens kompass'] },
  // tier 3
  { id: 'w3a', s: 'w', f: 'blade', look: 'hammer', t: 3, p: 18, n: ['Ember Hammer', 'Glödhammare'] },
  { id: 'w3b', s: 'w', f: 'staff', look: 'orb', t: 3, p: 18, n: ['Magma Orb Staff', 'Magmaklotstav'] },
  { id: 'w3c', s: 'w', f: 'bow', look: 'longbow', t: 3, p: 18, n: ['Dragonbone Bow', 'Drakbensbåge'] },
  { id: 'a3a', s: 'a', f: 'heavy', t: 3, p: 18, n: ['Obsidian Plate', 'Obsidianpansar'] },
  { id: 'a3b', s: 'a', f: 'light', t: 3, p: 18, n: ['Scorpion Mail', 'Skorpionbrynja'] },
  { id: 'a3c', s: 'a', f: 'robe', t: 3, p: 18, n: ['Ash Mantle', 'Askmantel'] },
  { id: 't3a', s: 't', t: 3, p: 17, n: ['Warm Stone', 'Varm sten'] }, { id: 't3b', s: 't', t: 3, p: 18, n: ['Phoenix Feather', 'Fenixfjäder'] }, { id: 't3c', s: 't', t: 3, p: 19, n: ['Dragon Tooth', 'Drakstand'] },
  // tier 4
  { id: 'w4a', s: 'w', f: 'blade', look: 'greatsword', t: 4, p: 25, n: ['Skyforged Blade', 'Himmelssmidd klinga'] },
  { id: 'w4b', s: 'w', f: 'staff', look: 'star', t: 4, p: 25, n: ['Star Scepter', 'Stjärnspira'] },
  { id: 'w4c', s: 'w', f: 'bow', look: 'skybow', t: 4, p: 25, n: ['Cloud Bow', 'Molnbåge'] },
  { id: 'a4a', s: 'a', f: 'heavy', t: 4, p: 25, n: ['Gilded Plate', 'Förgyllt pansar'] },
  { id: 'a4b', s: 'a', f: 'light', t: 4, p: 25, n: ['Wind Coat', 'Vindrock'] },
  { id: 'a4c', s: 'a', f: 'robe', t: 4, p: 25, n: ['Aurora Robe', 'Norrskenskåpa'] },
  { id: 't4a', s: 't', t: 4, p: 24, n: ['Feather Charm', 'Fjäderberlock'] }, { id: 't4b', s: 't', t: 4, p: 25, n: ['Clockwork Heart', 'Urverkshjärta'] }, { id: 't4c', s: 't', t: 4, p: 26, n: ['Star of Lanternfall', 'Lanternfalls stjärna'] },
  // tier 5: Glödgruvorna (rapporten s211), tolv föremål
  { id: 'w5a', s: 'w', f: 'blade', look: 'greatsword', t: 5, p: 32, n: ['Emberdeep Greatsword', 'Glödgruvans storsvärd'] },
  { id: 'w5b', s: 'w', f: 'blade', look: 'hammer', t: 5, p: 31, n: ['Miner’s Maul', 'Gruvslägga'] },
  { id: 'w5c', s: 'w', f: 'staff', look: 'orb', t: 5, p: 32, n: ['Crystal Lantern Staff', 'Kristallyktstav'] },
  { id: 'w5d', s: 'w', f: 'bow', look: 'longbow', t: 5, p: 32, n: ['Wyrmbone Bow', 'Ormbensbåge'] },
  { id: 'a5a', s: 'a', f: 'heavy', t: 5, p: 32, n: ['Lanternsteel Plate', 'Lyktstålspansar'] },
  { id: 'a5b', s: 'a', f: 'light', t: 5, p: 32, n: ['Tunnel Runner Coat', 'Gruvlöparens rock'] },
  { id: 'a5c', s: 'a', f: 'robe', t: 5, p: 32, n: ['Ember Silk Robe', 'Glödsidenkåpa'] },
  { id: 't5a', s: 't', t: 5, p: 31, n: ['Miner’s Lamp', 'Gruvlampa'] }, { id: 't5b', s: 't', t: 5, p: 32, n: ['Ember Crystal', 'Glödkristall'] },
  { id: 't5c', s: 't', t: 5, p: 33, n: ['Kobold Crown', 'Koboldkrona'] }, { id: 't5d', s: 't', t: 5, p: 33, n: ['Wyrm Scale', 'Ormfjäll'] }, { id: 't5e', s: 't', t: 5, p: 34, n: ['First Light', 'Första ljuset'] },
];
export const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
export const SLOTS = { w: ['Weapon', 'Vapen'], a: ['Armour', 'Rustning'], t: ['Charm', 'Amulett'] };
export const FAMILY = { blade: ['Blade', 'Klinga'], staff: ['Staff', 'Stav'], bow: ['Bow', 'Båge'], heavy: ['Heavy armour', 'Tung rustning'], light: ['Light armour', 'Lätt rustning'], robe: ['Robe', 'Kåpa'] };

// ---------- berättelserna i loggen. {a} {b} {c} = hjältarnas namn ----------
export const STORIES = {
  great: [
    ['{a} stood in front, {b} cast the right spell at the right time, and {c} found the shortcut home. Not a scratch on anyone.', '{a} stod längst fram, {b} kastade rätt trollformel i rätt stund och {c} hittade genvägen hem. Inte en skråma på någon.'],
    ['The monsters never stood a chance. {a} wants it written in the log that it was "a bit too easy".', 'Monstren hade aldrig en chans. {a} vill att det står i loggen att det var "lite för lätt".'],
    ['{b} saved the day with a perfect breakthrough. {a} and {c} have been humming the victory tune ever since.', '{b} räddade dagen med ett perfekt genombrott. {a} och {c} har nynnat på segermelodin sedan dess.'],
    ['A flawless fight. The villagers threw flowers. {c} caught most of them.', 'En felfri strid. Byborna kastade blommor. {c} fångade de flesta.'],
    ['{a} took every hit, {b} healed every bruise and {c} took every coin. Teamwork.', '{a} tog varje slag, {b} läkte varje blåmärke och {c} tog varje mynt. Lagarbete.'],
    ['Done before lunch, home before supper. {b} says that is the best kind of quest.', 'Klart före lunch, hemma före middagen. {b} säger att det är den bästa sortens uppdrag.'],
  ],
  ok: [
    ['They won, but {a} needed a long nap afterwards. {b} carried the loot. {c} carried {a}.', 'De vann, men {a} behövde en lång tupplur efteråt. {b} bar bytet. {c} bar {a}.'],
    ['A close one! {c} says it was all part of the plan. Nobody believes {c}.', 'Det var nära! {c} säger att allt var en del av planen. Ingen tror på {c}.'],
    ['Muddy, tired and paid in full. {a} wants a bath and a medal, in that order.', 'Leriga, trötta och fullt betalda. {a} vill ha ett bad och en medalj, i den ordningen.'],
    ['{b} fell over in the first round but got back up for the last. That counts.', '{b} föll i första rundan men reste sig till den sista. Det räknas.'],
    ['The client paid in coins and a slightly squashed pie. {c} has already eaten the pie.', 'Uppdragsgivaren betalade med mynt och en lite tillplattad paj. {c} har redan ätit pajen.'],
    ['Nothing went to plan, but everything went fine. {a} calls this "the plan".', 'Inget gick enligt planen, men allt gick bra. {a} kallar det "planen".'],
  ],
  fail: [
    ['The monsters were bigger than the note said. Everyone ran home, and {a} ran fastest.', 'Monstren var större än lappen sa. Alla sprang hem, och {a} sprang snabbast.'],
    ['{b} tried a brand new spell. It did not work. They will practise and try again.', '{b} provade en helt ny trollformel. Den fungerade inte. De övar och försöker igen.'],
    ['A tough fight. Some rest, better gear and a stronger party will do it next time.', 'En tuff strid. Lite vila, bättre utrustning och en starkare grupp klarar det nästa gång.'],
    ['{c} says they did not lose, they "retreated with style". The bandages say otherwise.', '{c} säger att de inte förlorade utan "drog sig tillbaka med stil". Bandagen säger något annat.'],
  ],
};
// korta hemkomstrader (pratbubbla i salen, en per klass)
export const BARKS = {
  guardian: [['Nothing gets past this shield!', 'Inget kommer förbi den här skölden!'], ['I could stand guard all day.', 'Jag kunde stå vakt hela dagen.']],
  mage: [['Did you see that spark? Beautiful.', 'Såg ni gnistan? Vacker.'], ['My eyebrows will grow back.', 'Ögonbrynen växer ut igen.']],
  cleric: [['Everyone home in one piece!', 'Alla hemma i ett stycke!'], ['Tea for the brave?', 'Te till de modiga?']],
  rogue: [['I found this. Fairly. Mostly.', 'Jag hittade den här. Ärligt. Nästan.'], ['Too slow, monsters!', 'För långsamma, monster!']],
  ranger: [['Bullseye. Twice.', 'Mitt i prick. Två gånger.'], ['The wind was on my side.', 'Vinden var på min sida.']],
  berserker: [['MORE MONSTERS! Please.', 'FLER MONSTER! Snälla.'], ['That was a good warm-up.', 'Det var en bra uppvärmning.']],
  bard: [['A song for every victory!', 'En sång för varje seger!'], ['The clouds sang along.', 'Molnen sjöng med.']],
  alchemist: [['It was meant to explode. Probably.', 'Den skulle smälla. Troligen.'], ['Has anyone seen my eyebrows?', 'Har någon sett mina ögonbryn?']],
  harpooner: [['Biggest catch of the week!', 'Veckans största fångst!'], ['I only lost one harpoon.', 'Jag tappade bara en harpun.']],
  shadow: [['They never saw me. Did you?', 'De såg mig aldrig. Gjorde ni?'], ['I was behind them the whole time.', 'Jag stod bakom dem hela tiden.']],
  tinker: [['The bird did most of it.', 'Fågeln gjorde det mesta.'], ['Tick, tock, bullseye.', 'Tick, tack, mitt i prick.']],
};

export const NAMES = ['Ash', 'Bryn', 'Cora', 'Dax', 'Edda', 'Finn', 'Gale', 'Hilde', 'Ivo', 'Juno', 'Kip', 'Lyra', 'Milo', 'Nova', 'Odo', 'Pia', 'Quinn', 'Rune', 'Sol', 'Tilde', 'Ulf', 'Vera', 'Wren', 'Yara', 'Zed', 'Arlo', 'Bix', 'Cleo', 'Dune', 'Elio', 'Faye', 'Gus', 'Hana', 'Iris', 'Jax', 'Kaia', 'Leif', 'Mira', 'Nils', 'Orla'];
// startgänget: väktaren, magikern och prästen
export const STARTERS = [
  { cls: 'guardian', name: 'Brannock' }, { cls: 'mage', name: 'Pip' }, { cls: 'cleric', name: 'Sela' },
];
export const NICK_A = ['Brave', 'Shiny', 'Lucky', 'Jolly', 'Clever', 'Quiet', 'Bold', 'Merry', 'Swift', 'Cozy'];
export const NICK_B = ['Badger', 'Otter', 'Fox', 'Heron', 'Toad', 'Owl', 'Hare', 'Stoat', 'Wren', 'Boar'];

// ---------- dagens gåva (sju kort i rad) ----------
export const GIFTS = [
  { gold: 60 }, { potion: 1 }, { gold: 120 }, { horse: 1 }, { gold: 200 }, { potion: 2 }, { gold: 300, chest: 1 },
];

// ---------- gillets uppgraderingar: nivåer med pris ----------
export const UPGRADES = {
  board: { name: ['Bigger Board', 'Större tavla'], desc: ['One more note on the quest board.', 'En lapp till på uppdragstavlan.'], cost: [300, 1200], icon: 'note' },
  stable: { name: ['Waystation', 'Rastställe'], desc: ['Parties get home 10% faster per level.', 'Grupperna kommer hem 10 % fortare per nivå.'], cost: [250, 900, 2600], icon: 'horse' },
  yard: { name: ['Training Yard', 'Övningsgård'], desc: ['+25% experience per level.', '+25 % erfarenhet per nivå.'], cost: [200, 800, 2400], icon: 'sword' },
  infirmary: { name: ['Infirmary', 'Sjukstuga'], desc: ['Wounds heal twice as fast per level.', 'Sår läker dubbelt så fort per nivå.'], cost: [150, 700], icon: 'potion' },
  barracks: { name: ['Bunk Beds', 'Våningssängar'], desc: ['Room for two more heroes.', 'Plats för två hjältar till.'], cost: [200, 900, 2800], icon: 'bed' },
};
// träningsplatserna byggs som allt annat i gillet (Carl 18 dec: «det är först efter man har köpt dessa det ska gå att träna de
// färdigheterna»). place = platsen i traning.js (PLACES). Nivån sätter sällsyntheten som går att träna där (rapporten s107):
// 1 Common, 2 Rare, 3 Very rare, 4 Legendary. De tre första priserna är oförändrade, nivå 4 är ny.
Object.assign(UPGRADES, {
  library: { name: ['The Library', 'Biblioteket'], desc: ['Train here. Higher levels train rarer skills.', 'Träna här. Högre nivå tränar sällsyntare färdigheter.'], cost: [200, 900, 2400, 6000], icon: 'book', place: 'library' },
  weaponyard: { name: ['The Weapon Yard', 'Vapengården'], desc: ['Train here. Higher levels train rarer skills.', 'Träna här. Högre nivå tränar sällsyntare färdigheter.'], cost: [200, 900, 2400, 6000], icon: 'sword', place: 'yard' },
  range: { name: ['The Archery Range', 'Skjutbanan'], desc: ['Train here. Higher levels train rarer skills.', 'Träna här. Högre nivå tränar sällsyntare färdigheter.'], cost: [200, 900, 2400, 6000], icon: 'bow', place: 'range' },
  workshop: { name: ['The Alchemy Workshop', 'Alkemistverkstaden'], desc: ['Train here. Higher levels train rarer skills.', 'Träna här. Högre nivå tränar sällsyntare färdigheter.'], cost: [200, 900, 2400, 6000], icon: 'potion', place: 'workshop' },
  musichall: { name: ['The Music Hall', 'Musiksalen'], desc: ['Train here. Higher levels train rarer skills.', 'Träna här. Högre nivå tränar sällsyntare färdigheter.'], cost: [200, 900, 2400, 6000], icon: 'music', place: 'music' },
});
export const UP_ORDER = ['library', 'weaponyard', 'range', 'workshop', 'musichall', 'board', 'stable', 'yard', 'barracks', 'infirmary'];

// ---------- kuriosahyllan: två saker per område, hittas efter segrar. Hela hyllan ger stjärnräven och guld ----------
export const CURIOS = [
  { id: 'acorn', r: 0, n: ['Golden Acorn', 'Guldekollon'] }, { id: 'bell', r: 0, n: ['Brass Bell', 'Mässingsklockan'] },
  { id: 'whistle', r: 1, n: ['Frog Whistle', 'Grodpipan'] }, { id: 'glowcap', r: 1, n: ['Glowcap Lamp', 'Lyssvamplyktan'] },
  { id: 'bottle', r: 2, n: ['Message in a Bottle', 'Flaskpost'] }, { id: 'pearl', r: 2, n: ['Black Pearl', 'Svarta pärlan'] },
  { id: 'egg', r: 3, n: ['Cooled Dragon Egg', 'Svalnat drakägg'] }, { id: 'jar', r: 3, n: ['Ember in a Jar', 'Glöd i en burk'] },
  { id: 'globe', r: 4, n: ['Cloud in a Globe', 'Moln i en glob'] }, { id: 'horn', r: 4, n: ['Sky Horn', 'Himmelshornet'] },
];
export const CURIO_REWARD = 1500;

// ---------- utseende i salen: fanan över spisen och ett husdjur vid elden ----------
export const BANNERS = [
  { id: 'teal', n: ['Lantern Blue', 'Lyktblå'], how: 'start' },
  { id: 'crimson', n: ['Crimson Sword', 'Röda svärdet'], how: 'great10' },
  { id: 'frost', n: ['Sky Rune', 'Himmelsrunan'], how: 'frost' },
  { id: 'lantern', n: ['Festival Lantern', 'Festlyktan'], how: 'festival' },
  { id: 'star', n: ['Starry Night', 'Stjärnnatten'], how: 'lyktpaket' },
  { id: 'gold', n: ['Golden Crown', 'Guldkronan'], how: 'guldnyckel' },
  { id: 'scroll', n: ['Scroll Master', 'Rullmästaren'], how: 'album' },
];
export const PETS = [
  { id: 'cat', n: ['Guild Cat', 'Gilleskatten'], how: 'quests25' },
  { id: 'hedgehog', n: ['Hedgehog', 'Igelkotten'], how: 'days7' },
  { id: 'pup', n: ['Cloud Pup', 'Molnvalpen'], how: 'frost10' },
  { id: 'fox', n: ['Star Fox', 'Stjärnräven'], how: 'curios' },
  { id: 'owl', n: ['Lantern Owl', 'Lyktugglan'], how: 'lyktpaket' },
];
export const HOW = {
  start: ['From the start', 'Från början'],
  great10: ['Win 10 flawless victories', 'Vinn 10 felfria segrar'],
  frost: ['Open the Skyreach Ruins', 'Öppna Himlaruinerna'],
  festival: ['Finish 5 festival notes', 'Klara 5 festlappar'],
  lyktpaket: ['In the Lantern Pack', 'I Lyktpaketet'],
  guldnyckel: ['With the Hero’s Crown', 'Med hjältekronan'],
  quests25: ['Finish 25 quests', 'Klara 25 uppdrag'],
  days7: ['Play on 7 different days', 'Spela 7 olika dagar'],
  frost10: ['10 quests in the Skyreach Ruins', '10 uppdrag i Himlaruinerna'],
  curios: ['Fill the Curio Shelf', 'Fyll kuriosahyllan'],
  album: ['Fill the Scroll Album', 'Fyll rullalbumet'],
};

// ---------- dagens uppgifter: tre om dagen, 60 guld var och en dryck + 100 guld för alla tre ----------
export const DAILY = {
  send3: { n: 3, t: ['Win 3 battles', 'Vinn 3 strider'] },
  limit2: { n: 2, t: ['Use 2 breakthroughs', 'Använd 2 genombrott'] },
  great1: { n: 1, t: ['Win a flawless victory', 'Vinn en felfri seger'] },
  hard1: { n: 1, t: ['Finish a 3-star quest', 'Klara ett 3-stjärnigt uppdrag'] },
  market1: { n: 1, t: ['Buy something at the market', 'Köp något på marknaden'] },
  equip1: { n: 1, t: ['Give a hero new gear', 'Ge en hjälte ny utrustning'] },
  weak3: { n: 3, t: ['Hit a weak spot 3 times', 'Träffa en svag punkt 3 gånger'] },
  heal5: { n: 5, t: ['Heal or shield heroes 5 times', 'Hela eller skydda hjältar 5 gånger'] },
  frost1: { n: 1, t: ['Finish a quest in the Skyreach Ruins', 'Klara ett uppdrag i Himlaruinerna'], frost: true },
};
export const DAILY_GOLD = 60, DAILY_BONUS = 100;

// ---------- prestationer ----------
export const ACHS = [
  { id: 'first_quest', p: 10, n: ['First Victory', 'Första segern'], d: ['Win your first battle.', 'Vinn din första strid.'] },
  { id: 'quests_25', p: 30, n: ['Busy Board', 'Full tavla'], d: ['Finish 25 quests.', 'Klara 25 uppdrag.'] },
  { id: 'quests_100', p: 80, n: ['Guild of Legend', 'Ett legendariskt gille'], d: ['Finish 100 quests.', 'Klara 100 uppdrag.'] },
  { id: 'great_10', p: 40, n: ['Not a Scratch', 'Inte en skråma'], d: ['Win 10 flawless victories.', 'Vinn 10 felfria segrar.'] },
  { id: 'mistwood', p: 20, n: ['Into the Fen', 'In i myren'], d: ['Open Gloomfen.', 'Öppna Dystermyren.'] },
  { id: 'saltcoast', p: 30, n: ['Salt and Spray', 'Salt och skum'], d: ['Open the Wreck Coast.', 'Öppna Vrakkusten.'] },
  { id: 'ashpeaks', p: 50, n: ['Ember Road', 'Glödvägen'], d: ['Open the Cinder Wastes.', 'Öppna Sotödemarken.'] },
  { id: 'frostfell', p: 60, n: ['Above the Clouds', 'Ovanför molnen'], d: ['Open the Skyreach Ruins.', 'Öppna Himlaruinerna.'] },
  { id: 'frost_10', p: 80, n: ['Head in the Clouds', 'Huvudet i molnen'], d: ['Finish 10 quests in the Skyreach Ruins.', 'Klara 10 uppdrag i Himlaruinerna.'] },
  { id: 'curios_all', p: 100, n: ['Curio Collector', 'Kuriosasamlaren'], d: ['Fill the whole Curio Shelf.', 'Fyll hela kuriosahyllan.'] },
  { id: 'week_quest', p: 40, n: ['Three-Part Tale', 'En saga i tre delar'], d: ['Finish a week quest.', 'Klara ett veckouppdrag.'] },
  { id: 'hero_lv10', p: 50, n: ['Seasoned', 'Erfaren'], d: ['Raise a hero to level 10.', 'Höj en hjälte till nivå 10.'] },
  { id: 'full_guild', p: 40, n: ['Full House', 'Fullt hus'], d: ['Have 10 heroes in the guild.', 'Ha 10 hjältar i gillet.'] },
  { id: 'streak_7', p: 50, n: ['Every Day a Quest', 'Ett uppdrag varje dag'], d: ['Win a battle 7 days in a row.', 'Vinn en strid 7 dagar i rad.'] },
  { id: 'boss_1', p: 50, n: ['Giant Slayer', 'Jättedräpare'], d: ['Defeat a boss.', 'Besegra en boss.'] },
  { id: 'daily_all', p: 30, n: ['Errand Runner', 'Ärendespringare'], d: ['Finish all three daily tasks in one day.', 'Klara alla tre dagens uppgifter samma dag.'] },
];

// ---------- händelsen (datumen styrs från servern, /handelse; av som standard i 1.0) ----------
export const FEST = { id: 'lyktfest', start: '2099-01-01', end: '2099-01-10', notes: 5, gift: 150 };
export const FEST_NAME = ['Lantern Festival', 'Lyktfesten'];
export const FEST_NOTE = ['Festival note: {0}', 'Festlapp: {0}'];

// ======================================================================= RULLARNAS FÄRDIGHETER (s102–s104)
// 33 nya färdigheter, tre per klass: en Rare, en Very rare och en Legendary. rar = sällsyntheten, cls = klassen.
// Rullsystemet (S.scrolls) låser upp dem; nivån i CLASSES[k].sk är hjältens lägsta nivå (4, 8 och 12).
// Nya fält som stridsmotorn (battle.js useSkill/after/hurt) förstår:
//   bounce/decay/back  studsar vidare till fler fiender, svagare för varje studs (back = ensam fiende träffas igen)
//   burn               fienden brinner i 3 turer (5 % av livet per tur)        freeze  redan långsam → fryser fast en tur
//   combo/comboMul     mer skada mot en fiende som har någon av statusarna     critIf/critSelf  säker fullträff
//   leech, groupHeal, partyHeal  läker av skadan                               cleanse  tar bort statusar
//   rounds/roundIf     flera varv mot alla                                     rage    mer skada ju mindre liv
//   echo/echoIf        en smäll till på alla som har en status                 then    följdslag mot slumpade
//   mark               sätter en egen status (bunch = hopdragna, +30 % från nästa slag mot alla)
//   self, selfBuff, extra, foeDebuff, critMore, stealEach, splashAfter, once (en gång per strid)
export const NEW_SKILLS = {
  // ---------- Rare: två saker på en gång ----------
  shieldtoss: { cls: 'guardian', rar: 'rare', n: ['Shield Toss', 'Sköldkast'], d: ['Throws the shield. It bounces on to a second enemy.', 'Kastar skölden. Den studsar vidare till en fiende till.'], t: 'foe', k: 'phys', p: 0.9, bounce: 1, back: 0.6, mp: 4 },
  firewall: { cls: 'mage', rar: 'rare', n: ['Wall of Fire', 'Eldvägg'], d: ['Fire on every enemy, and they burn for 3 turns.', 'Eld mot alla fiender, och de brinner i 3 turer.'], t: 'foes', k: 'mag', p: 0.7, el: 'fire', burn: true, mp: 6 },
  cleanse: { cls: 'cleric', rar: 'rare', n: ['Cleanse', 'Rena'], d: ['Removes poison, sleep and stun from a friend and heals a little.', 'Tar bort gift, sömn och bedövning från en vän och helar lite.'], t: 'ally', k: 'heal', p: 1.0, cleanse: ['poison', 'sleep', 'stun'], mp: 4 },
  knifefan: { cls: 'rogue', rar: 'rare', n: ['Fan of Knives', 'Knivsolfjäder'], d: ['Knives at every enemy. Each may poison.', 'Knivar mot alla fiender. Var och en kan förgifta.'], t: 'foes', k: 'phys', p: 0.6, poison: 0.3, mp: 5 },
  snare: { cls: 'ranger', rar: 'rare', n: ['Snare Arrow', 'Snärjpil'], d: ['Slows one enemy and lowers its defence.', 'Saktar ner en fiende och sänker försvaret.'], t: 'foe', k: 'phys', p: 1.0, slow: true, weaken: 2, mp: 4 },
  bloodthirst: { cls: 'berserker', rar: 'rare', n: ['Bloodthirst', 'Blodtörst'], d: ['A hard blow that heals the Berserker by half the damage.', 'Ett hårt slag som helar bärsärken med halva skadan.'], t: 'foe', k: 'phys', p: 1.4, leech: 0.5, mp: 4 },
  offkey: { cls: 'bard', rar: 'rare', n: ['Sour Note', 'Falsk ton'], d: ['May weaken every enemy for 2 turns.', 'Kan göra alla fiender svaga i 2 turer.'], t: 'foes', k: 'debuff', debuff: 'weak', turns: 2, chance: 0.7, mp: 5 },
  frostflask: { cls: 'alchemist', rar: 'rare', n: ['Frost Flask', 'Frostflaska'], d: ['Ice that splashes and slows the enemy.', 'Is som stänker och saktar ner fienden.'], t: 'foe', k: 'mag', p: 1.3, el: 'ice', splash: 0.4, slow: true, mp: 5 },
  anchor: { cls: 'harpooner', rar: 'rare', n: ['Anchor Blow', 'Ankarslag'], d: ['Swings an anchor on a chain. May stun.', 'Svingar ett ankare i kedja. Kan bedöva.'], t: 'foe', k: 'phys', p: 1.7, stun: 0.3, mp: 4 },
  needle: { cls: 'shadow', rar: 'rare', n: ['Shadow Needle', 'Skuggnål'], d: ['Lowers defence. A critical hit when hidden.', 'Sänker försvaret. Fullträff om man är gömd.'], t: 'foe', k: 'phys', p: 1.1, weaken: 2, critSelf: 'shadow', mp: 4 },
  blastbolt: { cls: 'tinker', rar: 'rare', n: ['Blast Bolt', 'Sprängbult'], d: ['A bolt that explodes and splashes the rest.', 'En bult som smäller och stänker på de andra.'], t: 'foe', k: 'phys', p: 1.3, splash: 0.4, mp: 4 },
  // ---------- Very rare: kombinationer, studsar och följeslagare ----------
  fortress: { cls: 'guardian', rar: 'vrare', n: ['Iron Fortress', 'Järnfästning'], d: ['Shields the party. The Guardian takes half the damage for the weakest friend.', 'Sköld åt gruppen. Väktaren tar halva skadan åt den svagaste vännen.'], t: 'allies', k: 'buff', buff: 'protect', self: 'cover', turns: 3, mp: 8 },
  blizzard: { cls: 'mage', rar: 'vrare', n: ['Ice Storm', 'Isstorm'], d: ['Ice on every enemy. Slowed enemies freeze solid.', 'Is mot alla fiender. Den som redan är långsam fryser fast.'], t: 'foes', k: 'mag', p: 1.2, el: 'ice', freeze: 0.7, mp: 9 },
  lightpillar: { cls: 'cleric', rar: 'vrare', n: ['Pillar of Light', 'Ljuspelare'], d: ['Light on one enemy. The party is healed by part of the damage.', 'Ljus mot en fiende. Gruppen helas med en del av skadan.'], t: 'foe', k: 'mag', p: 1.8, el: 'holy', groupHeal: 0.3, mp: 8 },
  ambush: { cls: 'rogue', rar: 'vrare', n: ['Ambush', 'Lönnhugg'], d: ['Double damage on a poisoned or sleeping enemy. Steals gold.', 'Dubbel skada mot en förgiftad eller sovande fiende. Stjäl guld.'], t: 'foe', k: 'phys', p: 2.0, combo: 'poison sleep'.split(' '), comboMul: 2, steal: true, mp: 7 },
  ricochet: { cls: 'ranger', rar: 'vrare', n: ['Ricochet Arrow', 'Studspil'], d: ['Bounces to three more enemies. A critical hit on marked ones.', 'Studsar till tre fiender till. Fullträff på märkta.'], t: 'foe', k: 'phys', p: 1.4, bounce: 3, decay: 0.2, critIf: 'weak', mp: 7 },
  whirlwind: { cls: 'berserker', rar: 'vrare', n: ['Whirlwind', 'Virvelvind'], d: ['Hits every enemy twice. Three times during War Cry.', 'Träffar alla fiender två gånger. Tre under Stridsrop.'], t: 'foes', k: 'phys', p: 0.7, rounds: 2, roundIf: 'brave', mp: 7 },
  encore: { cls: 'bard', rar: 'vrare', n: ['Encore', 'Extranummer'], d: ['A friend acts again at once, with strength.', 'En vän får en tur till direkt, med styrka.'], t: 'ally', k: 'buff', buff: 'brave', turns: 2, extra: true, mp: 8 },
  chainreact: { cls: 'alchemist', rar: 'vrare', n: ['Chain Reaction', 'Kedjereaktion'], d: ['Then it blows again on every poisoned, weak or slow enemy.', 'Sedan smäller det igen på alla med gift, syra eller som är långsamma.'], t: 'foe', k: 'mag', p: 1.5, echo: 0.8, echoIf: ['poison', 'weak', 'slow', 'burn'], mp: 8 },
  chainharpoon: { cls: 'harpooner', rar: 'vrare', n: ['Chain Harpoon', 'Kedjeharpun'], d: ['Goes through three enemies and pulls them together.', 'Går genom tre fiender och drar ihop dem.'], t: 'foe', k: 'phys', p: 1.2, bounce: 2, decay: 0.1, mark: 'bunch', markTurns: 3, mp: 9 },
  shadowclone: { cls: 'shadow', rar: 'vrare', n: ['Shadow Copy', 'Skuggkopia'], d: ['A shadow repeats every cut at half damage for 3 turns.', 'En skugga upprepar varje hugg med halv skada i 3 turer.'], t: 'self', k: 'buff', buff: 'clone', turns: 4, mp: 7 },
  turret: { cls: 'tinker', rar: 'vrare', n: ['Clockwork Turret', 'Urverkstorn'], d: ['A small turret fires a bolt after each of your turns, 4 turns.', 'Ett litet torn skjuter en bult efter var och en av dina turer, i 4 turer.'], t: 'self', k: 'buff', buff: 'turret', turns: 5, mp: 8 },
  // ---------- Legendary: alla fiender, flera saker samtidigt, en gång per strid ----------
  titan: { cls: 'guardian', rar: 'legendary', once: true, n: ['Titan’s Verdict', 'Titanens dom'], d: ['A leap that hits every enemy and may stun. The party is shielded.', 'Ett hopp som träffar alla fiender och kan bedöva. Gruppen får sköld.'], t: 'foes', k: 'phys', p: 1.6, stun: 0.6, buff: 'protect', turns: 3, mp: 12 },
  meteor: { cls: 'mage', rar: 'legendary', once: true, n: ['Meteor', 'Meteor'], d: ['A huge blast that splashes. Everyone burns. Frozen enemies shatter.', 'En jättesmäll som stänker. Alla brinner. Frusna fiender krossas.'], t: 'foe', k: 'mag', p: 3.2, el: 'fire', splash: 0.6, splashAfter: true, burn: true, combo: 'stun slow'.split(' '), comboMul: 1.5, mp: 14 },
  angel: { cls: 'cleric', rar: 'legendary', once: true, n: ['Guardian Angel', 'Skyddsängel'], d: ['The fallen rise. The next deadly blow leaves 1 HP. Healing for 3 turns.', 'De fallna reser sig. Nästa dödliga slag lämnar 1 liv. Läkning i 3 turer.'], t: 'allies', k: 'heal', p: 0, revive: 0.3, buffs: 'angel regen'.split(' '), turns: 3, mp: 16 },
  thousand: { cls: 'rogue', rar: 'legendary', once: true, n: ['Thousand Knives', 'Tusen knivar'], d: ['Five poisoned knives that steal gold. Each critical hit adds a knife.', 'Fem giftknivar som stjäl guld. Varje fullträff ger en kniv till.'], t: 'rand', k: 'phys', p: 0.7, hits: 5, critMore: 8, poison: true, steal: true, stealEach: true, mp: 12 },
  starshot: { cls: 'ranger', rar: 'legendary', once: true, n: ['Star Shot', 'Stjärnskott'], d: ['One shot straight through every enemy. Half their armour counts.', 'Ett skott rakt igenom alla fiender. Bara halva försvaret räknas.'], t: 'foes', k: 'phys', p: 1.8, pierce: 0.5, critIf: 'weak', mp: 12 },
  mountain: { cls: 'berserker', rar: 'legendary', once: true, n: ['Wrath of the Mountain', 'Bergets vrede'], d: ['A crushing blow with a shockwave. Stronger the less HP is left.', 'Ett krossande slag med chockvåg. Starkare ju mindre liv som är kvar.'], t: 'foe', k: 'phys', p: 3.5, splash: 0.5, splashAfter: true, stun: 0.5, rage: 0.6, mp: 12 },
  symphony: { cls: 'bard', rar: 'legendary', once: true, n: ['Symphony of Clouds', 'Molnens symfoni'], d: ['Haste, strength and healing for the party. Enemies may fall asleep.', 'Fart, styrka och läkning åt gruppen. Fienderna kan somna.'], t: 'allies', k: 'buff', buffs: ['haste', 'brave', 'regen'], turns: 3, foeDebuff: 'sleep', chance: 0.5, dturns: 2, mp: 14 },
  sageflask: { cls: 'alchemist', rar: 'legendary', once: true, n: ['Flask of the Wise', 'De vises flaska'], d: ['Fire, poison and lowered defence on every enemy. The fumes heal the party.', 'Eld, gift och sänkt försvar på alla fiender. Ångorna helar gruppen.'], t: 'foes', k: 'mag', p: 1.8, el: 'fire', poison: true, weaken: 3, partyHeal: 0.8, mp: 14 },
  maelstrom: { cls: 'harpooner', rar: 'legendary', once: true, n: ['The Maelstrom', 'Malströmmen'], d: ['A whirlpool under every enemy. Slowed ones take double damage.', 'En virvel under alla fiender. Den som är långsam tar dubbel skada.'], t: 'foes', k: 'phys', p: 1.8, el: 'ice', combo: ['slow'], comboMul: 2, slow: true, stun: 0.4, mp: 12 },
  midnight: { cls: 'shadow', rar: 'legendary', once: true, n: ['Midnight', 'Midnatt'], d: ['Darkness falls. Every enemy is cut, then seven more cuts. Hidden after.', 'Mörkret faller. Alla fiender huggs, sedan sju hugg till. Gömd efteråt.'], t: 'foes', k: 'phys', p: 1.3, then: { hits: 7, p: 0.6, crit: 0.3 }, selfBuff: 'shadow', selfTurns: 2, mp: 14 },
  masterwork: { cls: 'tinker', rar: 'legendary', once: true, n: ['The Masterpiece', 'Mästerverket'], d: ['A brass dragon: fire on every enemy, three bolts, and traps that may stun.', 'En mässingsdrake: eld mot alla fiender, tre bultar och fällor som kan bedöva.'], t: 'foes', k: 'phys', p: 1.6, el: 'fire', stun: 0.35, then: { hits: 3, p: 0.7 }, mp: 14 },
};
export const NEW_SKILL_LV = { rare: 4, vrare: 8, legendary: 12 };
Object.assign(SKILLS, NEW_SKILLS);
for (const [id, s] of Object.entries(NEW_SKILLS)) CLASSES[s.cls].sk.push([id, NEW_SKILL_LV[s.rar]]);
for (const k of Object.keys(CLASSES)) CLASSES[k].sk.sort((a, b) => a[1] - b[1]);
// statusarna som de nya färdigheterna sätter
Object.assign(BUFFS, { burn: ['Burning', 'Brinner'], cover: ['Bulwark', 'Bålverk'], angel: ['Angel', 'Ängel'], bunch: ['Bunched', 'Hopdragen'], clone: ['Shadow', 'Skugga'], turret: ['Turret', 'Torn'] });
