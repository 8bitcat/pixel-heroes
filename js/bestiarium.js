// Bestiariet (rapporten 19 dec, s206): en bok med alla monster och bossar, ett kapitel per område. Varje monster får
// en sida som fylls i efter 1 seger (bild och namn), 10 segrar (berättelsen) och 50 segrar (svag punkt). När alla
// monster i ett område har 10 segrar får gillet områdets fana till salen. Segrarna räknas i S.kills (state.js countKills).
// Boken ligger på kuriosahyllan i salen och nås också från kuriosahyllans ruta (Mer-menyn är full).
import { PAL, text, textW, blit, shadow, surface, panel, meter } from './gfx.js';
import { para, LINE } from './font.js';
import { hit, button, modal, iconButton, dot } from './ui.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import { M } from './modals.js';
import { S, persist, setHowHook, setKillHook } from './state.js';
import { MONSTERS, BOSS, BANNERS, HOW, ELEMENTS } from './data.js';
import { fit, regName } from './screens.js';
import { play } from './sound.js';
import { monSpr, monSize } from './monster.js';
import { Form, ramp } from './form.js';
import { IKON } from './ikoner.js';
import * as A from './art.js';
import { HALL_BANNER } from './sal.js';

// ---------- reglerna ----------
export const CHAP = [
  ['jelly', 'boar', 'goblin', 'bee', 'haygolem', 'oak'],
  ['toad', 'wisp', 'sporecap', 'bogwraith', 'mire'],
  ['crab', 'sailor', 'gull', 'eel', 'kraken'],
  ['imp', 'magma', 'scorpion', 'drake', 'dragon'],
  ['sentinel', 'ray', 'griffin', 'sprite', 'colossus'],
  ['sparkbat', 'crawler', 'kobold', 'wraith', 'mole', 'lyktorm'],   // Glödgruvorna (s211)
];
// hjältarnas berättelsebossar (js/berattelser.js, s210) står inte i boken: de är omfärgade bossar som bara finns i en
// klass egen berättelse och har markeringen story i MONSTERS
export const inBook = (t) => !!MONSTERS[t] && !MONSTERS[t].story;
export const STEPS = [1, 10, 50];          // bild, berättelse, svag punkt
export const BAN_NEED = 10;                // segrar över varje monster i området för fanan
const STEP_N = [['Picture', 'Bild'], ['Story', 'Berättelse'], ['Weak point', 'Svag punkt']];
export const kills = (t) => (S.kills && S.kills[t]) | 0;
export const stage = (t) => STEPS.filter((n) => kills(t) >= n).length;
export const regionDone = (r) => CHAP[r].every((t) => kills(t) >= BAN_NEED);
export const pagesOpen = () => CHAP.flat().reduce((a, t) => a + stage(t), 0);
export const PAGES = CHAP.flat().length * STEPS.length;
export const hasNew = () => pagesOpen() > (S.bestSeen | 0);

// ---------- berättelserna och den svaga punkten ----------
const STORY = {
  jelly: ['It wakes when rain fills the wells and slurps up whatever falls in. Farmers say it once swallowed a whole bucket, handle and all.', 'Den vaknar när regnet fyller brunnarna och sörplar i sig allt som faller ner. Bönderna säger att den en gång svalde en hel hink, med handtag och allt.'],
  boar: ['It sharpens its back on the thorn hedges every morning. When it lowers its head, it is about to charge.', 'Den vässar ryggen mot taggiga häckar varje morgon. När den sänker huvudet är den på väg att rusa.'],
  goblin: ['It steals turnips at night and coins by day. It counts its loot under a bridge and always gets the sum wrong.', 'Den stjäl rovor på natten och mynt på dagen. Den räknar bytet under en bro och räknar alltid fel.'],
  bee: ['Bigger than a cat and twice as grumpy. It guards the clover fields as if every flower were its own.', 'Större än en katt och dubbelt så sur. Den vaktar klöverfälten som om varje blomma var dess egen.'],
  haygolem: ['A scarecrow that the summer lightning woke up. It still keeps the crows away, and everyone else too.', 'En fågelskrämma som sommarblixten väckte till liv. Den håller fortfarande kråkorna borta, och alla andra också.'],
  oak: ['The oldest tree in the meadow grumbles in its sleep. Its roots reach every field, and it remembers every axe.', 'Ängens äldsta träd muttrar i sömnen. Rötterna når varje åker, och den minns varje yxa.'],
  toad: ['Its croak can be heard three bogs away. Its tongue is longer than a fishing rod and just as sticky.', 'Kvaket hörs tre myrar bort. Tungan är längre än ett metspö och lika klibbig.'],
  wisp: ['It lights the way for lost travellers, straight into the mire. Some say each wisp was once a lantern someone forgot.', 'Den lyser vägen för vilsna vandrare, rakt ut i myren. Det sägs att varje irrbloss en gång var en lykta någon glömde.'],
  sporecap: ['A mushroom that walked off on its own one damp autumn. A puff of its spores makes heroes sneeze for days.', 'En svamp som gick sin väg en fuktig höst. Ett pust av sporerna får hjältar att nysa i flera dagar.'],
  bogwraith: ['A cold mist that took the shape of a person. It whispers names, but never its own.', 'En kall dimma som tog formen av en människa. Den viskar namn, men aldrig sitt eget.'],
  mire: ['It sleeps under the whole fen, and the ground breathes when it does. Its venom turns water black.', 'Den sover under hela myren, och marken andas när den andas. Giftet gör vattnet svart.'],
  crab: ['It wears a shell of rusted ship plates. Every storm brings it a new piece of armour.', 'Den bär ett skal av rostiga skeppsplåtar. Varje storm ger den en ny bit rustning.'],
  sailor: ['He still waits for his ship to come home. He walks the beach at low tide, counting the waves.', 'Han väntar fortfarande på att skeppet ska komma hem. Han går längs stranden vid ebb och räknar vågorna.'],
  gull: ['It rides the storm winds and steals fish from the gods. It dives faster than an arrow.', 'Den rider på stormvindarna och stjäl fisk från gudarna. Den dyker fortare än en pil.'],
  eel: ['It lights up the harbour at night like a string of lanterns. Fishermen let go of their nets when it bites.', 'Den lyser upp hamnen om natten som en rad lyktor. Fiskarna släpper näten när den biter.'],
  kraken: ['It moved into the harbour when the lighthouse went dark. Eight arms, one eye and a great love of shiny things.', 'Den flyttade in i hamnen när fyren slocknade. Åtta armar, ett öga och en stor kärlek till blanka saker.'],
  imp: ['It is born in the sparks of a dying fire. It laughs at everything, most of all at burnt dinners.', 'Den föds i gnistorna från en döende eld. Den skrattar åt allt, mest åt brända middagar.'],
  magma: ['A mountain that got up and walked. The ground melts under its feet.', 'Ett berg som reste sig och gick. Marken smälter under dess fötter.'],
  scorpion: ['It hides in the ash with only its sting showing. Its tail can pierce a shield.', 'Den gömmer sig i askan med bara gadden synlig. Svansen kan gå rakt genom en sköld.'],
  drake: ['A young dragon that has not yet learned to keep its fire in. Its wings leave trails of smoke.', 'En ung drake som ännu inte lärt sig hålla elden inne. Vingarna lämnar rökspår efter sig.'],
  dragon: ['It sleeps on a hoard of melted crowns. When it wakes, the sky over the wastes turns black.', 'Den sover på en skatt av smälta kronor. När den vaknar blir himlen över ödemarken svart.'],
  sentinel: ['Built to guard the ruins, it still does, though nobody remembers what. It ticks when it thinks.', 'Byggd för att vakta ruinerna, och det gör den fortfarande, fast ingen minns vad. Den tickar när den tänker.'],
  ray: ['It swims through the clouds as if they were the sea. Its shadow glides over the ruins like a slow wave.', 'Den simmar genom molnen som om de vore hav. Skuggan glider över ruinerna som en långsam våg.'],
  griffin: ['Half eagle, half lion, all stubborn. It wants to prove it is as big as its parents.', 'Halvt örn, halvt lejon, helt envis. Den vill visa att den är lika stor som föräldrarna.'],
  sprite: ['A falling star that refused to land. It plays tricks on anyone who makes a wish.', 'Ett stjärnfall som vägrade landa. Den spelar spratt med alla som önskar något.'],
  colossus: ['The ruins were once its home, and it wants them back. Its eye opens once every hundred years, and it is open now.', 'Ruinerna var en gång dess hem, och den vill ha dem tillbaka. Ögat öppnas en gång vart hundrade år, och nu är det öppet.'],
  sparkbat: ['It sleeps upside down in the warm shafts and wakes at the sound of a pickaxe. Every flap of its wings throws sparks.', 'Den sover upp och ner i de varma schakten och vaknar när den hör en hacka. Varje vingslag kastar gnistor.'],
  crawler: ['It eats rock and grows a new crystal for every wall it chews through. Miners follow its glow to find the best veins.', 'Den äter sten och får en ny kristall för varje vägg den tuggar sig igenom. Gruvarbetarna följer skenet till de bästa ådrorna.'],
  kobold: ['It wears a candle stub on its helmet and carries a sack of other people’s gold. It swears it found every coin.', 'Den har en ljusstump på hjälmen och bär en säck med andras guld. Den svär på att den hittat varje mynt.'],
  wraith: ['A miner who went looking for the way out and never stopped. It still holds up its lantern, but the light is cold.', 'En gruvarbetare som letade efter vägen ut och aldrig slutade. Den håller fortfarande upp lyktan, men ljuset är kallt.'],
  mole: ['It dug the first tunnels long before anyone else came. Someone strapped a drill to its arm, and now it never stops.', 'Den grävde de första gångarna långt innan någon annan kom. Någon spände fast en borr på armen, och nu slutar den aldrig.'],
  lyktorm: ['Deep in the dark it swings an old lantern in front of its jaws. Whoever follows the light walks straight into its mouth.', 'Djupt nere i mörkret svänger den en gammal lykta framför gapet. Den som följer ljuset går rakt in i munnen.'],
};
const TIP = {
  jelly: ['Fire boils it away in a few hits.', 'Eld kokar bort den på några slag.'],
  boar: ['Ice slows its charge. Let the Guardian take the hit.', 'Is bromsar rusningen. Låt väktaren ta smällen.'],
  goblin: ['Light scares it. Strike before it steals.', 'Ljus skrämmer den. Slå till innan den stjäl.'],
  bee: ['Ice or fire both work. It is fast but fragile.', 'Både is och eld biter. Den är snabb men skör.'],
  haygolem: ['Fire burns straw. Ice barely tickles it.', 'Eld tar i halm. Is kittlar den knappt.'],
  oak: ['Fire hurts it most. Lightning just runs into the ground.', 'Eld biter mest. Blixten rinner bara ner i marken.'],
  toad: ['Lightning makes it jump out of its skin.', 'Blixt får den att hoppa ur skinnet.'],
  wisp: ['Light or ice puts it out. Fire only feeds it.', 'Ljus eller is släcker den. Eld göder den bara.'],
  sporecap: ['Burn it before it spreads its spores.', 'Bränn den innan sporerna sprids.'],
  bogwraith: ['Light breaks it apart. Ice is its home.', 'Ljus slår sönder den. Is är dess hem.'],
  mire: ['Lightning through the wet scales. Cure the poison fast.', 'Blixt genom de våta fjällen. Bota giftet snabbt.'],
  crab: ['Lightning goes through metal. Swords just bounce.', 'Blixt går genom metall. Svärd studsar bara.'],
  sailor: ['Light or fire. The sea has made him proof against cold.', 'Ljus eller eld. Havet har gjort honom köldtålig.'],
  gull: ['Lightning brings it down. Hit it when it dives.', 'Blixt tar ner den. Slå när den dyker.'],
  eel: ['Ice dims its spark. Lightning only charges it.', 'Is dämpar gnistan. Blixt laddar den bara.'],
  kraken: ['Lightning through the water. Ice and fire do little.', 'Blixt genom vattnet. Is och eld gör lite.'],
  imp: ['Ice puts it out. Never use fire.', 'Is släcker den. Använd aldrig eld.'],
  magma: ['Ice cracks its crust. Then everyone hits.', 'Is spräcker skorpan. Sedan slår alla.'],
  scorpion: ['Ice makes it slow. Watch out for the sting.', 'Is gör den långsam. Akta gadden.'],
  drake: ['Ice clips its wings. Fire does nothing.', 'Is stukar vingarna. Eld biter inte.'],
  dragon: ['Ice and more ice. Heal up before it breathes fire.', 'Is och mer is. Läk gruppen innan den sprutar eld.'],
  sentinel: ['Lightning jams its gears.', 'Blixt får kugghjulen att hacka.'],
  ray: ['Lightning stops it in the middle of a dive.', 'Blixt stoppar den mitt i dyket.'],
  griffin: ['Ice stiffens its feathers. Be ready when it charges.', 'Is gör fjädrarna stela. Var redo när den rusar.'],
  sprite: ['Fire scorches it. Light only makes it shine.', 'Eld bränner den. Ljus får den bara att lysa.'],
  colossus: ['Lightning cracks its stone. Light does nothing.', 'Blixt spräcker stenen. Ljus biter inte.'],
  sparkbat: ['Ice puts out its sparks. Fire only makes it brighter.', 'Is släcker gnistorna. Eld gör den bara ljusare.'],
  crawler: ['Lightning cracks its crystals. Ice slides off the shell.', 'Blixt spräcker kristallerna. Is glider av skalet.'],
  kobold: ['Light blinds it. Strike before it runs off with your gold.', 'Ljus bländar den. Slå till innan den springer iväg med ditt guld.'],
  wraith: ['Only light breaks it. Fire and ice pass right through.', 'Bara ljus slår sönder den. Eld och is går rakt igenom.'],
  mole: ['Ice jams its drill. Lightning does nothing to it.', 'Is får borren att fastna. Blixt biter inte på den.'],
  lyktorm: ['Ice cools its glowing scales. Heal up before it breathes fire.', 'Is kyler de glödande fjällen. Läk gruppen innan den sprutar eld.'],
};

// ---------- fanorna: en per område ----------
const BAN = [
  { id: 'best0', n: ['Oak Leaf', 'Ekbladet'], how: ['Bestiary: Meadowmarch', 'Bestiariet: Ängsmarken'], col: 0x4c7a3a, acc: 0xa8d65a },
  { id: 'best1', n: ['Serpent Coil', 'Ormslingan'], how: ['Bestiary: Gloomfen', 'Bestiariet: Dystermyren'], col: 0x3e5a4a, acc: 0xb8ec58 },
  { id: 'best2', n: ['Kraken Arm', 'Krakenarmen'], how: ['Bestiary: Wreck Coast', 'Bestiariet: Vrakkusten'], col: 0x2a5a80, acc: 0xe0b8f0 },
  { id: 'best3', n: ['Dragon Scale', 'Drakfjället'], how: ['Bestiary: Cinder Wastes', 'Bestiariet: Sotödemarken'], col: 0x7a2e2a, acc: 0xffb070 },
  { id: 'best4', n: ['Colossus Eye', 'Kolossögat'], how: ['Bestiary: Skyreach Ruins', 'Bestiariet: Himlaruinerna'], col: 0x4a4a78, acc: 0xb8d8ff },
  { id: 'best5', n: ['Ember Vein', 'Glödådran'], how: ['Bestiary: Emberdeep Mines', 'Bestiariet: Glödgruvorna'], col: 0x3c4250, acc: 0xffc048 },
];
const r6 = (c, o) => ramp(c, 6, { mid: 2, ...o }), r5 = (c, o) => ramp(c, 5, { mid: 1, ...o });
const GOLD = r5(0xcda448, { cool: 20, shift: 18 }), EMBC = [0xfff6c8, 0xffe08a, 0xffc048, 0xe8902c, 0xb05a28], ROCKB = r5(0x5e5868, { cool: 262 }), LEAF = r5(0x86c04a), VENOM = r5(0x9ad06a), INKP = r5(0xb87ad0), SCALE = r5(0xf0843c), SKY = r5(0xb8d8ff);
// emblemen i salens stora fana (26×34, emblemet inom ungefär 7…19 × 6…20)
const EMB = [
  (F) => { F.poly([[13, 6], [18, 10], [17, 16], [13, 20], [9, 16], [8, 10]], LEAF, { l: 0.5, bev: 0.3 }); F.pxs(0x386c2e, 13, 8, 13, 9, 13, 10, 13, 11, 13, 12, 13, 13, 13, 14, 13, 15, 13, 16, 13, 17, 11, 11, 12, 12, 15, 11, 14, 12, 11, 14, 12, 15, 15, 14, 14, 15); },
  (F) => { F.ell(13, 9, 4.2, 3.4, VENOM, { flat: 0.4 }); F.ell(13, 9, 2, 1.4, r5(0x3e5a4a), { flat: 1 }); F.ell(13, 16, 4.2, 3.4, VENOM, { flat: 0.4 }); F.pxs(0xfff8ec, 15, 15, 16, 16); F.pxs(0xc23e3a, 10, 18, 9, 19); },
  (F) => { F.cap(10, 19, 12, 12, 2.2, 1.6, INKP); F.cap(12, 12, 16, 8, 1.6, 1.1, INKP); F.pxs(0x52307c, 11, 17, 12, 15, 13, 13, 14, 11); F.pxs(0xfff8ec, 10, 16, 11, 14, 13, 11); },
  (F) => { F.poly([[13, 6], [18, 10], [18, 15], [13, 20], [8, 15], [8, 10]], SCALE, { l: 0.5, bev: 0.35 }); F.pxs(0x9a3420, 10, 12, 11, 13, 12, 13, 13, 12, 14, 13, 15, 13, 16, 12, 10, 16, 11, 17, 12, 17, 13, 16, 14, 17, 15, 17, 16, 16); F.pxs(0xfff0a0, 11, 9, 12, 8); },
  (F) => { F.ell(13, 13, 5.6, 3.6, SKY, { flat: 0.3 }); F.ell(13, 13, 2.4, 2.4, GOLD, { flat: 0.6 }); F.pxs(0x2a1c26, 13, 12, 13, 13, 13, 14); F.pxs(0xfff8ec, 11, 11); },
  // Glödådran: tre bärnstenskristaller ur en gruvsten, mörk högersida och en glimt
  (F) => {
    const kr = (pts, cx) => F.poly(pts, EMBC, { l: 0.1, bev: 0.4, f: (x) => (x > cx ? -0.5 : 0.05) });
    kr([[8, 19], [8, 13], [10, 10], [12, 13], [12, 19]], 10); kr([[14, 19], [14, 14], [17, 11], [19, 14], [18, 19]], 16.5);
    kr([[11, 19], [11, 10], [13, 6], [15, 10], [15, 19]], 13);
    F.ell(13, 20, 6, 1.8, ROCKB, { flat: 0.5 }); F.pxs(0xfff8ec, 12, 9, 12, 10, 9, 13, 15, 14);
  },
];
// ikonen (16×16) i gillets utseende: samma emblem, platt i ARK.Pix
const EMI = [
  (P, x, y) => { P.rect(x + 10, y + 5, 6, 14, 0x86c04a); P.rect(x + 8, y + 8, 10, 8, 0x86c04a); P.rect(x + 12, y + 6, 2, 12, 0x386c2e); },
  (P, x, y) => { P.rect(x + 9, y + 6, 8, 5, 0x9ad06a); P.rect(x + 9, y + 13, 8, 5, 0x9ad06a); P.rect(x + 11, y + 8, 4, 2, 0x3e5a4a); P.px(x + 9, y + 18, 0xc23e3a); },
  (P, x, y) => { P.rect(x + 9, y + 14, 4, 5, 0xb87ad0); P.rect(x + 11, y + 11, 3, 4, 0xb87ad0); P.rect(x + 13, y + 8, 3, 4, 0xb87ad0); P.px(x + 10, y + 16, 0xfff8ec); },
  (P, x, y) => { P.rect(x + 9, y + 7, 8, 11, 0xf0843c); P.rect(x + 8, y + 9, 10, 7, 0xf0843c); P.rect(x + 9, y + 12, 8, 1, 0x9a3420); P.px(x + 10, y + 8, 0xfff0a0); },
  (P, x, y) => { P.rect(x + 7, y + 10, 12, 6, 0xb8d8ff); P.rect(x + 9, y + 9, 8, 8, 0xb8d8ff); P.rect(x + 11, y + 11, 4, 4, 0xcda448); P.rect(x + 12, y + 12, 2, 2, 0x2a1c26); },
  (P, x, y) => {
    P.rect(x + 8, y + 10, 3, 7, 0xffc048); P.px(x + 9, y + 9, 0xffe08a); P.rect(x + 10, y + 10, 1, 7, 0xe8902c);
    P.rect(x + 15, y + 11, 3, 6, 0xffc048); P.px(x + 16, y + 10, 0xffe08a); P.rect(x + 17, y + 11, 1, 6, 0xe8902c);
    P.rect(x + 11, y + 6, 4, 11, 0xffc048); P.rect(x + 12, y + 5, 2, 1, 0xffe08a); P.rect(x + 11, y + 6, 1, 11, 0xffe08a); P.rect(x + 14, y + 6, 1, 11, 0xe8902c);
    P.rect(x + 7, y + 17, 12, 2, 0x5e5868); P.rect(x + 7, y + 18, 12, 1, 0x3e3a4a); P.px(x + 12, y + 8, 0xfff8ec);
  },
];
BAN.forEach((b, i) => {
  BANNERS.push({ id: b.id, n: b.n, how: b.id });
  HOW[b.id] = b.how;
  setHowHook(b.id, () => regionDone(i));
  HALL_BANNER[b.id] = [b.col, EMB[i]];
  const C = ramp(b.col, 5);
  A.BAN_ADD[b.id] = { c: [C[1], C[2], C[3]], acc: b.acc, em: EMI[i] };
});
export const bannerOf = (r) => BAN[r];

// ---------- när en strid är slut: nya sidor och fanor ----------
setKillHook((got) => {
  const n = {}; for (const t of got) if (inBook(t)) n[t] = (n[t] | 0) + 1;   // berättelsebossarna ger inga sidor
  let page = null, ban = null;
  for (const [t, k] of Object.entries(n)) {
    const after = kills(t), before = after - k;
    for (const s of STEPS) if (before < s && after >= s && s > 1) page = t;
    if (before < BAN_NEED && after >= BAN_NEED) { const r = CHAP.findIndex((c) => c.includes(t)); if (r >= 0 && regionDone(r)) ban = r; }
  }
  if (ban != null) { say1(L(['Bestiary banner {0} is yours! Hang it in Guild looks.', 'Bestiariets fana {0} är din! Häng upp den i Gillets utseende.'], L(BAN[ban].n))); G.st8?.('bestiarie_fana'); }
  else if (page) say1(L(['New page in the Bestiary: {0}', 'Ny sida i bestiariet: {0}'], L(MONSTERS[page].n)));
});

// ---------- grafiken ----------
const LEATH = r6(0x3e6a4a), PAGE = r5(0xecd8a8), PAGE2 = r5(0xe0c890);
// ikonen (16×16): en stängd bok i grönt läder med ett guldöga
IKON.bestiary = (F) => {
  F.part(); F.rect(11, 3, 3, 11, PAGE, { l: 0.3, bev: 0.2 });
  F.part(); F.rect(2, 2, 10, 12, LEATH, { l: 0.3, bev: 0.35 });
  F.part({ shadow: false }); F.rect(2, 2, 2, 12, r5(0x2c4c36), { l: 0.1, bev: 0.2 });
  F.part({ shadow: false }); F.ell(7.5, 8, 2.8, 2, GOLD, { flat: 0.4 });
  F.pxs(0x2a1c26, 7, 7, 7, 8, 7, 9); F.pxs(0xf6d050, 11, 2, 11, 13, 4, 2, 4, 13);
};
// pilarna i bokens kapitelrad
IKON.bpl = (F) => { F.part(); F.poly([[3, 8], [11, 2], [11, 14]], GOLD, { l: 0.5, bev: 0.3 }); };
IKON.bpr = (F) => { F.part(); F.poly([[13, 8], [5, 2], [5, 14]], GOLD, { l: 0.5, bev: 0.3 }); };
const cache = new Map();
const once = (key, w, h, draw) => { let c = cache.get(key); if (!c) { const F = Form(w, h); draw(F); c = F.bake().canvas(); cache.set(key, c); } return c; };
// den uppslagna boken: grönt läder, två pergamentsidor och en mörk rygg i mitten
const spreadSpr = (w, h) => once('spread:' + w + ':' + h, w, h, (F) => {
  const hw = w >> 1;
  F.part(); F.rect(0, 1, w, h - 1, LEATH, { l: 0.2, bev: 0.35 });
  F.part(); F.rect(4, 3, hw - 4, h - 7, PAGE, { l: 0.5, bev: 0.2 }); F.rect(hw, 3, hw - 4, h - 7, PAGE, { l: 0.35, bev: 0.2 });
  for (let y = 3; y < h - 4; y++) { F.add(hw, y, -0.55); F.add(hw - 1, y, -0.3); F.add(hw + 1, y, -0.2); }
  for (let x = 6; x < w - 6; x += 2) F.add(x, h - 5, -0.15);
  F.pxs(0xf6d050, 1, 2, 2, 2, 1, 3, w - 2, 2, w - 3, 2, w - 2, 3, 1, h - 2, 2, h - 2, w - 2, h - 2, w - 3, h - 2);
});
// bokpulpeten bredvid dörren under kuriosahyllan (16×22): ett lutande bord i trä med boken uppslagen
const WOODB = r5(0x8e6038), WOODD = r5(0x5e3e26);
const lectern = () => once('pulpet', 16, 22, (F) => {
  F.part(); F.rect(3, 19, 10, 3, WOODD, { l: 0.3, bev: 0.3 });
  F.part(); F.rect(7, 9, 3, 11, WOODB, { l: 0.4, bev: 0.3 });
  F.part(); F.poly([[1, 8], [15, 4], [15, 8], [1, 12]], WOODB, { l: 0.5, bev: 0.3 });
  F.part(); F.poly([[1, 6], [8, 4], [8, 8], [1, 10]], PAGE, { l: 0.6, bev: 0.2 }); F.poly([[8, 4], [15, 2], [15, 6], [8, 8]], PAGE, { l: 0.4, bev: 0.2 });
  F.part({ shadow: false }); F.rect(7, 4, 2, 5, LEATH, { l: 0.2, bev: 0.2 });
  F.pxs(0x9c7a48, 3, 7, 4, 7, 5, 6, 3, 9, 4, 8, 10, 5, 11, 5, 12, 4, 10, 7, 11, 6);
  F.pxs(0xf6d050, 12, 6, 13, 6);
});
// bossarna är större än sidan: var huvudet sitter (andel av bildens bredd och höjd)
const FOCUS = { oak: [0.5, 0.42], mire: [0.8, 0.28], kraken: [0.5, 0.36], dragon: [0.8, 0.3], colossus: [0.5, 0.3], lyktorm: [0.74, 0.34] };
// monstret som skugga (inte mött än)
const sil = new Map();
function silSpr(t) {
  let c = sil.get(t);
  if (!c) { const im = monSpr(t, 0); c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#2a1c2e'; x.fillRect(0, 0, c.width, c.height); sil.set(t, c); }
  return c;
}
// tre små stenar under bilden: brons (1), silver (10), guld (50)
const PIP = ['#c98e52', '#d8d0c0', '#f6d050'];
function pips(c, x, y, st) {
  for (let i = 0; i < 3; i++) { const px = x + i * 6; c.fillStyle = '#2a1c1e'; c.fillRect(px, y, 5, 5); c.fillStyle = i < st ? PIP[i] : '#54405a'; c.fillRect(px + 1, y + 1, 3, 3); if (i < st) { c.fillStyle = '#fff8ec'; c.fillRect(px + 1, y + 1, 1, 1); } }
}

// ---------- boken ----------
const firstChap = () => { const i = CHAP.findIndex((l) => l.some((t) => stage(t) > 0 && stage(t) < 3)); return i < 0 ? 0 : i; };
M.bestiary = (c) => {
  const d = G.mdata || (G.mdata = {});
  if (d.r == null) d.r = firstChap();
  const list = CHAP[d.r];
  if (!list.includes(d.t)) d.t = list.find((t) => stage(t) > 0) || list[0];
  const open = pagesOpen(); if ((S.bestSeen | 0) !== open) { S.bestSeen = open; persist(); }
  const r = modal(c, 228, 376, L(['Bestiary', 'Bestiariet']), () => G.close());
  let y = r.y;
  // kapitlet: ◀ området ▶
  const nav = (dir) => { d.r = (d.r + dir + CHAP.length) % CHAP.length; d.t = null; play('blip', 0.4); };
  iconButton(c, r.x, y - 3, 'bpl', () => nav(-1), { size: 20 });
  iconButton(c, r.x + r.w - 20, y - 3, 'bpr', () => nav(1), { size: 20 });
  G.rects.bestprev = { x: r.x, y: y - 3, w: 20, h: 20 }; G.rects.bestnext = { x: r.x + r.w - 20, y: y - 3, w: 20, h: 20 };
  const met = list.filter((t) => stage(t) > 0).length;
  text(c, fit(regName(d.r), r.w - 54), r.x + r.w / 2, y - 1, { align: 'c', color: PAL.tra3 });
  text(c, fit(L(['Chapter {0} · {1} of {2} met', 'Kapitel {0} · {1} av {2} mötta'], d.r + 1, met, list.length), r.w - 54), r.x + r.w / 2, y + 9, { align: 'c', color: PAL.ink2 });
  y += 24;
  // monstren i kapitlet
  const cw = Math.floor(r.w / list.length), th = 42;
  list.forEach((t, i) => {
    const x = r.x + i * cw, st = stage(t), sz = monSize(t), ih = th - 10;
    panel(c, x + 1, y, cw - 2, th, t === d.t ? 'gold' : st ? 'pap' : 'dark');
    if (st) {
      c.save(); c.beginPath(); c.rect(x + 2, y + 1, cw - 4, ih); c.clip();
      c.drawImage(monSpr(t, 0), Math.round(x + cw / 2 - sz.w / 2), Math.round(y + 1 + ih - sz.h + (sz.h > ih ? (sz.h - ih) * 0.45 : 0)));
      c.restore();
    } else text(c, '?', x + cw / 2, y + 9, { align: 'c', color: PAL.sten3, scale: 2 });
    pips(c, Math.round(x + cw / 2 - 8), y + th - 8, st);
    hit(x, y, cw, th, () => { d.t = t; play('blip', 0.4); });
    G.rects['best_' + t] = { x, y, w: cw, h: th };
  });
  y += th + 4;
  // uppslaget: bilden till vänster, namnet och stegen till höger
  const t = d.t, m = MONSTERS[t], st = stage(t), k = kills(t), bh = 110, hw = r.w >> 1;
  c.drawImage(spreadSpr(r.w, bh), r.x, y); surface(r.x + 4, y + 3, r.w - 8, bh - 7, 1);
  // bilden i sin egen storlek (aldrig förstorad eller förminskad). Bossarna är större än sidan och klipps, huvudet syns
  const sz = monSize(t), bx = r.x + 5, bw = hw - 7, byy = y + 4, bhh = bh - 10, px = bx + (bw >> 1);
  const fits = sz.h <= bhh - 10 && sz.w <= bw, im = st ? monSpr(t, Math.floor(G.t * 2) % 2) : silSpr(t);
  c.save(); c.beginPath(); c.rect(bx, byy, bw, bhh); c.clip();
  if (fits) { const base = y + bh - 18; shadow(c, px, base, Math.max(6, sz.w / 3), 2); c.drawImage(im, Math.round(px - sz.w / 2), Math.round(base + 2 - sz.h)); }
  else { const [fx, fy] = FOCUS[t] || [0.5, 0.4], cl = (v, a, b) => Math.max(a, Math.min(b, v)); c.drawImage(im, Math.round(cl(px - fx * sz.w, bx + bw - sz.w, bx)), Math.round(cl(byy + bhh / 2 - fy * sz.h, byy + bhh - sz.h, byy))); }
  c.restore();
  text(c, L(['No. {0}', 'Nr {0}'], CHAP.flat().indexOf(t) + 1), r.x + hw - 6, y + 6, { align: 'r', color: PAL.pap4 });
  if (!st) text(c, '?', px, y + 14, { align: 'c', color: PAL.pap4, scale: 2 });
  if (BOSS.includes(t)) text(c, L(['Boss', 'Boss']), r.x + 8, y + 6, { color: PAL.rod2 });
  const rx = r.x + hw + 5, rw = hw - 11;
  let yy = y + 7;
  text(c, fit(st ? L(m.n) : '???', rw), rx, yy, { color: PAL.ink }); yy += 11;
  text(c, fit(L(['Wins: {0}', 'Segrar: {0}'], k), rw), rx, yy, { color: PAL.ink2 }); yy += 13;
  STEPS.forEach((n, i) => {
    const ok = k >= n;
    A.icon(c, ok ? 'check' : 'lock', rx - 3, yy - 4, ok ? {} : { alpha: 0.55 });
    text(c, fit(`${n} · ${L(STEP_N[i])}`, rw - 14), rx + 14, yy, { color: ok ? PAL.gras4 : PAL.pap4 });
    yy += 14;
  });
  const nx = STEPS.find((n) => k < n);
  if (nx) { const pv = STEPS[STEPS.indexOf(nx) - 1] || 0; meter(c, rx, yy + 1, rw, 6, (k - pv) / (nx - pv), 'gul'); text(c, fit(nx - k === 1 ? L(['1 more win', '1 seger till']) : L(['{0} more wins', '{0} segrar till'], nx - k), rw), rx + rw, yy + 9, { align: 'r', color: PAL.ink2 }); }
  else text(c, fit(L(['Every page found!', 'Alla sidor hittade!']), rw), rx, yy + 2, { color: PAL.gras4 });
  y += bh + 4;
  // sidan med texten: berättelsen och den svaga punkten
  const tpH = r.y + r.h - 52 - y;
  panel(c, r.x, y, r.w, tpH, 'perg');
  let ty = y + 5;
  const tw = r.w - 12, tx = r.x + 6;
  text(c, L(STEP_N[1]), tx, ty, { color: PAL.tra3 }); ty += 11;
  if (k >= STEPS[1]) ty += para(c, L(STORY[t]), tx, ty, tw, { color: PAL.ink }) * LINE;
  else ty += para(c, L(['Win {0} more times against it to read its story.', 'Vinn {0} gånger till mot den för att läsa berättelsen.'], STEPS[1] - k), tx, ty, tw, { color: PAL.pap4 }) * LINE;
  ty += 4;
  text(c, L(STEP_N[2]), tx, ty, { color: PAL.tra3 }); ty += 11;
  const els = (l) => l.map((e) => L(ELEMENTS[e])).join(', ') || '–';
  if (k >= STEPS[2]) {
    text(c, fit(L(['Weak to: {0}', 'Svag mot: {0}'], els(m.weak)) + '  ·  ' + L(['Resists: {0}', 'Tål: {0}'], els(m.res)), tw), tx, ty, { color: PAL.rod2 }); ty += 11;
    para(c, L(TIP[t]), tx, ty, tw, { color: PAL.ink });
  } else para(c, L(['Win {0} more times against it to find its weak point.', 'Vinn {0} gånger till mot den för att hitta dess svaga punkt.'], STEPS[2] - k), tx, ty, tw, { color: PAL.pap4 });
  // områdets fana
  const by = r.y + r.h - 47, b = BAN[d.r], done = regionDone(d.r), cnt = list.filter((x) => kills(x) >= BAN_NEED).length;
  if (done) blit(c, A.bannerIcon(b.id), r.x + 2, by); else { c.save(); c.globalAlpha = 0.35; blit(c, A.bannerIcon(b.id), r.x + 2, by); c.restore(); A.icon(c, 'lock', r.x + 2, by + 2, { alpha: 0.8 }); }
  para(c, done ? L(['The banner {0} is yours! Choose it in Guild looks.', 'Fanan {0} är din! Välj den i Gillets utseende.'], L(b.n)) : L(['Banner {0}: {1} of {2} monsters have 10 wins.', 'Fanan {0}: {1} av {2} monster har 10 segrar.'], L(b.n), cnt, list.length), r.x + 22, by, r.w - 22, { color: done ? PAL.gras4 : PAL.ink2 });
  button(c, r.x + 30, r.y + r.h - 24, r.w - 60, 22, 'OK', () => G.close(), { kind: 'go' });
  G.rects.bestok = { x: r.x + 30, y: r.y + r.h - 24, w: r.w - 60, h: 22 };
};
const openBook = (swap) => { G.st8?.('bestiarie'); (swap ? G.swap : G.show)('bestiary', {}); };

// ---------- vägarna in ----------
// boken på kuriosahyllan i salen (sal.js ritar hyllan och anropar den här)
G.bookOnShelf = (c, sx, y0, live) => {
  const x = sx + 6, y = y0 + 96 - 22;   // golvlinjen i salen (sal.js FL = 96), till vänster om dörren
  shadow(c, x + 8, y + 21, 6, 1);
  blit(c, lectern(), x, y);
  if (hasNew()) dot(c, x + 12, y - 2);
  if (live) { hit(x - 2, y - 6, 20, 28, () => openBook(false)); G.rects.bestbook = { x: x - 2, y: y - 6, w: 20, h: 28 }; }
};
// knappen uppe till vänster i kuriosahyllans ruta
G.bestBtn = (c, r) => {
  const lab = L(['Bestiary', 'Bestiariet']), bw = Math.min(86, textW(lab) + 34), x = r.x - 6, y = r.y - 23;
  button(c, x, y, bw, 21, fit(lab, bw - 26), () => openBook(true), { kind: 'wood', icon: 'bestiary', dot: hasNew() });
  G.rects.curiobest = { x, y, w: bw, h: 21 };
};
