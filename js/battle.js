// Stridsmotorn: turbaserad strid med synlig turordning (den snabbaste agerar oftast). Ren logik, inget ritas här.
// Hela striden ligger i ett vanligt objekt (S.battle) så att appen kan stängas mitt i och fortsätta där den var.
// Varje handling ger en lista händelser (B.ev) som stridsskärmen spelar upp: slag, siffror, buffar, KO, nästa våg.
import { CLASSES, SKILLS, LIMITS, MONSTERS, FOES, BOSS, ITEM } from './data.js';
import { applyBands } from './band.js';   // gillets band (rapporten s205)
import { pathLim } from './vagar.js';

// ---------- slump med sparat läge (samma strid om den laddas om) ----------
function rnd(B) { let s = (B.rs = (B.rs + 0x6D2B79F5) | 0); let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const pickR = (B, a) => a[Math.floor(rnd(B) * a.length) % a.length];

// ---------- hjältens värden: klass + nivå + utrustning ----------
const CRIT = { rogue: 0.16, ranger: 0.1, shadow: 0.18, tinker: 0.1, harpooner: 0.08 };   // chansen till fullträff per klass
export function heroStats(h) {
  const C = CLASSES[h.cls] || CLASSES.guardian, l = (h.lvl || 1) - 1;
  const s = {}; for (const k of ['hp', 'mp', 'atk', 'mag', 'def', 'spd']) s[k] = C.st[k] + C.gr[k] * l;
  s.chg = 1; s.crit = CRIT[h.cls] ?? 0.06; s.dodge = C.dodge || 0;
  const g = h.gear || {};
  const w = ITEM[g.w], a = ITEM[g.a], t = ITEM[g.t];
  if (w) { if (w.f === 'staff') { s.mag += w.p; s.atk += w.p / 3; } else s.atk += w.p; }
  if (a) { const p = a.p; if (a.f === 'heavy') { s.def += p * 0.8; s.hp += p * 3; } else if (a.f === 'light') { s.def += p * 0.5; s.hp += p * 2; s.spd += p * 0.1; } else { s.def += p * 0.35; s.mp += p; s.mag += p * 0.3; s.hp += p * 2; } }
  if (t) { s.hp += t.p * 2; s.spd += t.p * 0.15; s.chg += t.p / 50; }
  for (const k of ['hp', 'mp', 'atk', 'mag', 'def']) s[k] = Math.round(s[k]);
  s.spd = Math.round(s.spd * 10) / 10;
  return s;
}
// vilka färdigheter hjälten har med sig. Rullsystemet (js/rullar.js) anmäler sin regel här: de högst fyra hjälten har
// lärt sig och valt. Utan den (balansprovet i node) gäller nivålistan i CLASSES.sk.
let loadoutOf = null;
export const setLoadout = (fn) => { loadoutOf = fn; };
export const heroSkills = (h) => (loadoutOf && loadoutOf(h)) || (CLASSES[h.cls]?.sk || []).filter(([, lv]) => (h.lvl || 1) >= lv).map(([id]) => id);
export const nextSkill = (h) => (CLASSES[h.cls]?.sk || []).find(([, lv]) => (h.lvl || 1) < lv) || null;

// ---------- monstren ----------
export const recLevel = (q) => q.rec || Math.max(1, Math.min(30, Math.round(q.r * 5 + q.d * 1.2)));   // Glödgruvorna (s211) når taket 30
// en boss: områdenas bossar och de egna bossarna (hjältarnas berättelser, js/berattelser.js) som har size 'b'
export const isBossType = (t) => BOSS.includes(t) || MONSTERS[t]?.size === 'b';
export function monStats(type, lv) {
  const m = MONSTERS[type], st = m.st;
  const T = globalThis.__MT || [12, 4.2, 14, 4.8, 2, 0.9];
  return { hp: Math.round((T[0] + lv * T[1]) * st.hp), mp: 0, atk: Math.round((T[2] + lv * T[3]) * st.atk), mag: Math.round((T[2] + lv * T[3]) * st.mag), def: Math.round((T[4] + lv * T[5]) * st.def), spd: Math.round((6 + lv * 0.25) * st.spd * 10) / 10 };
}
// vilka vågor ett uppdrag har (samma varje gång för samma lapp).
// Carl 18 dec: «varje uppdrag mycket längre … 5–10 svärmar med fiender och en boss i slutet, så man får kistan».
// Svårighet 1 ger 5 svärmar, svårighet 5 ger 9–10, och sist kommer alltid områdets boss. Guidens första strid är kortare.
// tutNext: state.js anmäler hur man vet att nästa strid är guidens, så att listan, lappen och striden räknar lika (m101)
let tutNext = () => false;
export const setTutCheck = (fn) => { tutNext = fn; };
export const swarms = (q, tut = tutNext()) => (tut ? 2 : Math.min(10, 4 + q.d + (q.d >= 4 && seedOf(q) % 2 ? 1 : 0)));
const seedOf = (q) => { let s = 0; for (const ch of String(q.id)) s = (s * 31 + ch.charCodeAt(0)) | 0; return Math.abs(s); };
export function plan(q, tut = tutNext()) {
  if (q.waves) return q.waves.map((w) => w.slice());   // egna lägen (tornet, veckans boss) har sina vågor färdiga
  const pool = (FOES[q.kind] || FOES.slime)[q.r].split(' ');
  const B = { rs: seedOf(q) ^ 0x2f1 };
  const nW = swarms(q, tut), waves = [];
  for (let w = 0; w < nW; w++) {
    // svärmarna: 1–3 monster, fler ju svårare uppdraget och ju längre in man kommer
    const n = Math.min(4, 1 + (rnd(B) < 0.45 + q.d * 0.05 ? 1 : 0) + (w >= 2 && q.d >= 2 && rnd(B) < 0.12 * q.d ? 1 : 0) + (w >= 4 && q.d >= 4 && rnd(B) < 0.3 ? 1 : 0));
    const list = []; for (let i = 0; i < (w === 0 ? Math.min(2, n) : n); i++) list.push(pickR(B, pool));
    waves.push(list);
  }
  // bossen med sina följeslagare
  const extra = q.d >= 5 ? 2 : q.d >= 3 ? 1 : 0, last = [BOSS[q.r]];
  for (let i = 0; i < extra; i++) last.push(pickR(B, pool));
  waves.push(last);
  return waves;
}
// alla olika monster i uppdraget (för lappen)
export const foesOf = (q) => [...new Set(plan(q).flat())];

// hur farligt uppdraget ser ut för en grupp: 0 Lätt, 1 Jämnt, 2 Svårt, 3 Livsfarligt
export function threat(q, heroes) {
  if (!heroes.length) return 3;
  const rec = recLevel(q);
  const lv = heroes.reduce((a, h) => a + (h.lvl || 1) + gearLv(h), 0) / heroes.length;
  const n = heroes.length, f = (lv / rec) * (0.55 + 0.15 * n);
  return f >= 1.25 ? 0 : f >= 0.95 ? 1 : f >= 0.7 ? 2 : 3;
}
const gearLv = (h) => ['w', 'a', 't'].reduce((a, s) => a + (h.gear?.[s] ? ITEM[h.gear[s]].p : 0), 0) / 12;

// ---------- en ny strid ----------
// heroes: hjältarna som går (objekt ur S.heroes), guest: vänns hjälte {klass, niva, namn, kod} eller null
export function newBattle(q, heroes, guest, potions = 0, seed, tut = false) {
  const B = { v: 1, tut: !!tut, q, rs: seed ?? Math.floor(Math.random() * 2 ** 31), waves: plan(q, tut), wave: 0, units: [], pot: potions, potUsed: 0, loot: 0, stolen: 0, round: 0, turns: 0, over: '', ev: [], cur: '' };
  heroes.forEach((h, i) => { const u = heroUnit(h, i); u.skr = { ...(h.skr || {}) }; if (h.sks) u.sks = { ...h.sks }; B.units.push(u); });   // skr = färdigheternas rang (träningen), sks = stjärnorna efter rang V (s202)
  if (guest && B.units.length < 4) { const g = { id: 'g', name: guest.namn, cls: guest.klass, lvl: guest.niva || 1, gear: guest.gear || {}, skin: guest.skin ?? 2, hair: guest.hair ?? 3 }; B.units.push(heroUnit(g, B.units.length, true)); }
  applyBands(B);
  spawn(B);
  B.units.forEach((u) => { u.t = 100 / u.spd * (0.6 + rnd(B) * 0.5); });
  nextTurn(B);
  return B;
}
function heroUnit(h, slot, guest) {
  if (!CLASSES[h.cls]) h = { ...h, cls: 'guardian' };   // en väns hjälte från en nyare version: okänd klass får inte krascha striden
  const s = heroStats(h);
  return { id: guest ? 'g' : 'h' + h.id, hid: guest ? 0 : h.id, side: 'h', slot, name: h.name, cls: h.cls, dodge: s.dodge, lvl: h.lvl, gear: { ...(h.gear || {}) }, skin: h.skin, hair: h.hair, path: h.path, mantle: h.mantle,
    hp: s.hp, mhp: s.hp, mp: s.mp, mmp: s.mp, atk: s.atk, mag: s.mag, def: s.def, spd: s.spd, crit: s.crit, chg: s.chg, lim: 0, limId: pathLim(h), sk: heroSkills(h), b: {}, ko: false, t: 0, dmg: 0, guest: !!guest };
}
function spawn(B) {
  B.units = B.units.filter((u) => u.side === 'h');
  const rec = modeLevel(B), list = B.waves[B.wave];
  list.forEach((type, i) => {
    const m = MONSTERS[type], boss = isBossType(type), lv = rec + (boss ? 1 : 0) + (B.wave > 0 && !boss ? 0 : 0);
    // bossen kommer nu i alla uppdrag: på lätta lappar är den svagare (d1 ungefär hälften av en svår boss)
    const s = monStats(type, lv); modeMod(B, s); if (boss) { s.spd = Math.round(s.spd * 1.3 * 10) / 10; s.hp = Math.round(s.hp * (globalThis.__BH || 0.6) * (B.tut ? 0.45 : 0.55 + 0.1 * B.q.d)); if (B.q.d <= 2) { s.atk = Math.round(s.atk * 0.85); s.mag = Math.round(s.mag * 0.85); } modeBoss(B, s); }
    B.units.push({ id: 'm' + B.wave + i, side: 'm', slot: i, type, name: m.n, lvl: lv, boss, hp: s.hp, mhp: s.hp, mp: 0, mmp: 0, atk: s.atk, mag: s.mag, def: s.def, spd: s.spd, crit: 0.05, b: {}, ko: false, t: 0, weak: m.weak, res: m.res });
  });
  const tNow = Math.min(...B.units.filter((u) => u.side === 'h').map((u) => u.t || 0));
  B.units.filter((u) => u.side === 'm').forEach((u) => { u.t = (tNow || 0) + 100 / u.spd * (0.5 + rnd(B) * 0.6); });
}

// ---------- hjälpare ----------
export const unit = (B, id) => B.units.find((u) => u.id === id);
// hjältens genombrott: vägens (js/vagar.js, rapporten s209) eller klassens. En sparad strid utan limId får klassens.
export const limOf = (u) => (u.limId && LIMITS[u.limId] ? u.limId : CLASSES[u.cls]?.lim);
export const heroesOf = (B) => B.units.filter((u) => u.side === 'h');
export const foesOf2 = (B) => B.units.filter((u) => u.side === 'm');
const alive = (B, side) => B.units.filter((u) => u.side === side && !u.ko);
export const current = (B) => unit(B, B.cur);
const effSpd = (u) => u.spd * (u.b.haste ? 1.5 : 1) * (u.b.slow ? 0.6 : 1);
function nextTurn(B) {
  const live = B.units.filter((u) => !u.ko);
  if (!live.length) return;
  live.sort((a, b) => a.t - b.t || (a.side === 'h' ? -1 : 1));
  B.cur = live[0].id;
}
// kommande turer (för turordningsraden)
export function order(B, n = 8) {
  const live = B.units.filter((u) => !u.ko).map((u) => ({ id: u.id, t: u.t, d: 100 / effSpd(u), side: u.side }));
  const out = [];
  for (let i = 0; i < n && live.length; i++) { live.sort((a, b) => a.t - b.t || (a.side === 'h' ? -1 : 1)); out.push(live[0].id); live[0].t += live[0].d; }
  return out;
}

// ---------- skada och läkning ----------
function hurt(B, src, tgt, p, kind, el, opt = {}) {
  if (tgt.ko) return 0;
  // undanmanövern (Skuggdansaren): en hjälte med dodge väjer för en fiendes slag, hälften så ofta för magi.
  // Gömd (buffen shadow) ger +50 procentenheter. Den som sover eller är bedövad väjer inte.
  if (tgt.dodge && tgt.side === 'h' && src.side === 'm' && !tgt.b.stun && !tgt.b.sleep) {
    const ch = Math.min(0.85, tgt.dodge + (tgt.b.shadow ? 0.5 : 0)) * (kind === 'mag' ? 0.5 : 1);
    if (rnd(B) < ch) { B.ev.push({ e: 'dodge', u: tgt.id, src: src.id }); charge(tgt, 5); return 0; }
  }
  const A = (kind === 'mag' ? src.mag : src.atk) * (src.b.brave ? 1.5 : 1);
  let D = tgt.def * (tgt.b.weak ? 0.6 : 1); if (kind === 'mag') D *= 0.7;
  if (opt.pierce) D *= opt.pierce;   // genomborrande: bara en del av försvaret räknas
  let dmg = p * A * A / (A + D) * 0.95 * (0.9 + rnd(B) * 0.2);
  const crit = kind !== 'mag' && (rnd(B) < (src.crit || 0.05) + (opt.crit || 0) || !!opt.forceCrit);
  if (crit) dmg *= 1.6;
  if (opt.mult) dmg *= opt.mult;   // kombinationer: mer mot en fiende som redan har en status, bärsärkens vrede
  const bunch = opt.aoe && tgt.b.bunch;   // hopdragna fiender (Kedjeharpun): nästa slag mot alla gör +30 %
  if (bunch) dmg *= 1.3;
  let weak = false, res = false;
  if (el && tgt.weak?.includes(el)) { dmg *= 1.6; weak = true; }
  if (el && tgt.res?.includes(el)) { dmg *= 0.5; res = true; }
  if (tgt.b.protect) dmg *= 0.65;
  if (tgt.b.guard) dmg *= 0.5;
  if (tgt.b.taunt) dmg *= 0.8;
  if (B.band && tgt.side === 'm') { if (tgt.b.weak) dmg *= B.band.weak || 1; if (tgt.b.slow) dmg *= B.band.slow || 1; }   // gillets band: märkta och snärjda fiender
  if (tgt.tough) dmg *= tgt.tough;
  // guidens första strid: monstren slår lösare och ingen hjälte faller
  if (B.tut && tgt.side === 'h') dmg *= 0.6;
  dmg = Math.max(1, Math.round(dmg));
  // Järnfästning: väktaren tar halva skadan åt den vän som har minst liv
  let cov = null, half = 0;
  if (tgt.side === 'h' && src.side === 'm' && !tgt.b.cover) {
    cov = B.units.find((x) => x.side === 'h' && !x.ko && x.b.cover && x !== tgt);
    if (cov && dmg > 1 && !B.units.some((x) => x.side === 'h' && !x.ko && !x.b.cover && x.hp < tgt.hp)) { half = Math.floor(dmg / 2); dmg -= half; } else cov = null;
  }
  // Skyddsängeln: nästa dödliga slag lämnar 1 liv
  let saved = false;
  if (tgt.side === 'h' && tgt.b.angel && tgt.hp - dmg <= 0) { dmg = Math.max(0, tgt.hp - 1); saved = true; delete tgt.b.angel; }
  tgt.hp = Math.max(B.tut && tgt.side === 'h' ? 1 : 0, tgt.hp - dmg);
  B.ev.push({ e: 'dmg', u: tgt.id, src: src.id, n: dmg, crit, weak, res, el: el || '', ...(opt.tag ? { tag: opt.tag } : null) });
  if (saved) B.ev.push({ e: 'saved', u: tgt.id });
  if (bunch) { delete tgt.b.bunch; B.ev.push({ e: 'unbuff', u: tgt.id, b: 'bunch' }); }
  if (cov) { cov.hp = Math.max(1, cov.hp - half); B.ev.push({ e: 'dmg', u: cov.id, src: src.id, n: half, tag: 'cover' }); charge(cov, half / cov.mhp * 90); }
  if (tgt.b.sleep) { delete tgt.b.sleep; }
  if (src.side === 'h') { src.dmg += dmg; charge(src, 4 + (crit ? 3 : 0) + (weak ? 3 : 0)); }
  if (tgt.side === 'h') charge(tgt, dmg / tgt.mhp * 90);
  if (tgt.hp <= 0) down(B, tgt);
  // Skuggkopia: en skugga upprepar varje hugg med halv skada
  if (src.b.clone && src.side === 'h' && !tgt.ko && !AUX.has(opt.tag)) {
    const n = Math.max(1, Math.round(dmg / 2)); tgt.hp = Math.max(0, tgt.hp - n); src.dmg += n;
    B.ev.push({ e: 'dmg', u: tgt.id, src: src.id, n, tag: 'clone' });
    if (tgt.hp <= 0) down(B, tgt);
  }
  return dmg;
}
const AUX = new Set(['clone', 'cover', 'turret']);   // skada som följer med av sig själv (ingen egen koreografi)
function charge(u, n) { if (u.side !== 'h' || u.ko) return; u.lim = Math.min(100, u.lim + n * (u.chg || 1)); }
function down(B, u) {
  u.ko = true; u.hp = 0; u.b = {};
  B.ev.push({ e: 'ko', u: u.id });
  if (u.side === 'h') alive(B, 'h').forEach((x) => charge(x, 18));
}
function heal(B, u, n) {
  if (u.ko) return 0;
  if (u.side === 'h' && B.band?.heal) n *= B.band.heal;
  const v = Math.max(1, Math.round(Math.min(u.mhp - u.hp, n)));
  u.hp += v; B.ev.push({ e: 'heal', u: u.id, n: v });
  return v;
}
function revive(B, u, frac) {
  if (!u.ko) return;
  u.ko = false; u.hp = Math.max(1, Math.round(u.mhp * frac)); u.t = Math.max(u.t, Math.min(...B.units.filter((x) => !x.ko && x !== u).map((x) => x.t)) + 20);
  B.ev.push({ e: 'revive', u: u.id, n: u.hp });
}
function buff(B, u, b, turns) {
  if (u.ko) return;
  u.b[b] = Math.max(u.b[b] || 0, turns);
  if (b === 'slow') delete u.b.haste;
  if (b === 'haste') delete u.b.slow;
  B.ev.push({ e: 'buff', u: u.id, b });
}

// träningen (js/traning.js): varje rang ger +10 % på färdighetens skada och läkning. Buffar och debuffar utan styrka
// varar en tur längre vid rang 3 och 5, och chansen stiger 5 procentenheter per rang.
// Stjärnrangen (s202): efter rang V ger varje stjärna +4 % kraft (högst fem, +20 %). Stjärnor kräver rang V.
export const STAR_P = 0.04, MAX_STARS = 5;
export function rankSkill(s, r, st = 0) {
  r = Math.max(0, Math.min(5, r | 0)); if (!r || !s) return s;
  const o = { ...s }, k = (1 + 0.1 * r) * (r >= 5 ? 1 + STAR_P * Math.max(0, Math.min(MAX_STARS, st | 0)) : 1);
  if (s.p) o.p = s.p * k; else if (s.turns) o.turns = s.turns + (r >= 3 ? 1 : 0) + (r >= 5 ? 1 : 0);
  if (s.then) o.then = { ...s.then, p: s.then.p * k };
  if (s.echo) o.echo = s.echo * k;
  if (s.chance) o.chance = Math.min(0.95, s.chance + 0.05 * r);
  return o;
}

// ---------- hjältens handling ----------
// cmd: { k: 'attack'|'skill'|'defend'|'item'|'limit', id?: skill-id, tgt?: unit-id }
export function targetsFor(B, src, t) {
  if (t === 'foe' || t === 'foes' || t === 'rand') return alive(B, src.side === 'h' ? 'm' : 'h');
  if (t === 'ally' || t === 'allies') return alive(B, src.side);
  if (t === 'dead') return B.units.filter((u) => u.side === src.side && u.ko);
  if (t === 'any') return B.units.filter((u) => u.side === src.side);   // dryck: levande eller fallen
  return [src];
}
export function canUse(B, u, cmd) {
  if (B.over || u.id !== B.cur || u.side !== 'h') return false;
  if (cmd.k === 'skill') { const s = SKILLS[cmd.id]; return !!s && u.sk.includes(cmd.id) && u.mp >= s.mp && !(s.once && u.used?.[cmd.id]) && targetsFor(B, u, s.t).length > 0; }
  if (cmd.k === 'limit') return u.lim >= 100;
  if (cmd.k === 'item') return B.pot - B.potUsed > 0;
  return true;
}
export function heroAct(B, cmd) {
  const u = current(B); B.ev = [];
  if (!u || !canUse(B, u, cmd)) return B.ev;
  if (cmd.k === 'attack') {
    const tg = pickTarget(B, u, 'foe', cmd.tgt);
    B.ev.push({ e: 'act', u: u.id, k: 'attack', tgt: tg?.id });
    if (tg) hurt(B, u, tg, 1, 'phys', '');
  } else if (cmd.k === 'defend') {
    B.ev.push({ e: 'act', u: u.id, k: 'defend' });
    buff(B, u, 'guard', 1); charge(u, 8);
    const mp = Math.min(u.mmp - u.mp, Math.max(1, Math.round(u.mmp * 0.1))); if (mp > 0) { u.mp += mp; B.ev.push({ e: 'mp', u: u.id, n: mp }); }
  } else if (cmd.k === 'item') {
    const tg = cmd.tgt ? unit(B, cmd.tgt) : u;
    B.potUsed++;
    B.ev.push({ e: 'act', u: u.id, k: 'item', tgt: tg.id });
    if (tg.ko) revive(B, tg, 0.35); else heal(B, tg, tg.mhp * 0.5);
  } else if (cmd.k === 'skill') {
    const s = SKILLS[cmd.id]; u.mp -= s.mp; if (s.once) (u.used ||= {})[cmd.id] = 1;
    B.ev.push({ e: 'act', u: u.id, k: 'skill', id: cmd.id, tgt: cmd.tgt || '' });
    useSkill(B, u, rankSkill(s, u.skr?.[cmd.id], u.sks?.[cmd.id]), cmd.tgt);
  } else if (cmd.k === 'limit') {
    const L = LIMITS[limOf(u)]; u.lim = 0;
    B.ev.push({ e: 'act', u: u.id, k: 'limit', id: limOf(u), tgt: cmd.tgt || '' });
    useSkill(B, u, L, cmd.tgt, true);
  }
  endTurn(B, u);
  return B.ev;
}
function pickTarget(B, u, t, want) {
  const list = targetsFor(B, u, t);
  return list.find((x) => x.id === want) || list.slice().sort((a, b) => a.hp - b.hp)[0];
}
function useSkill(B, u, s, want, isLimit) {
  const foes = alive(B, u.side === 'h' ? 'm' : 'h'), friends = alive(B, u.side);
  const kind = s.k;
  if (kind === 'phys' || kind === 'mag') {
    const hits = s.hits || 1, rage = s.rage ? 1 + s.rage * (1 - u.hp / u.mhp) : 1;
    // X = det som gäller just det här slaget: kombinationen (mer mot en fiende med status), vreden och säker fullträff
    const X = (f, o) => ({ ...s, mult: (s.combo && s.combo.some((b) => f.b[b]) ? s.comboMul || 2 : 1) * rage, forceCrit: (s.critIf && !!f.b[s.critIf]) || (s.critSelf && !!u.b[s.critSelf]), ...o });
    const strike = (f, p, o) => { const d = hurt(B, u, f, p, kind, s.el, X(f, o)); if (d && s.leech) heal(B, u, d * s.leech); return d; };
    let total = 0, knives = 0;
    if (s.t === 'foes') {
      const R = (s.rounds || 1) + (s.roundIf && u.b[s.roundIf] ? 1 : 0);   // Virvelvind: flera varv
      for (let r = 0; r < R; r++) for (const f of foes) { if (f.ko) continue; total += strike(f, s.p, { aoe: true }); if (r === R - 1) after(B, u, f, s); }
    }
    else if (s.t === 'rand') {
      const got = new Set(); let n = hits;
      for (let i = 0; i < n; i++) {
        const l = alive(B, 'm'); if (!l.length) break; const f = pickR(B, l), e0 = B.ev.length; total += strike(f, s.p); got.add(f); knives++;
        if (s.critMore && n < s.critMore && B.ev.slice(e0).some((e) => e.e === 'dmg' && e.crit)) n++;   // Tusen knivar: en fullträff ger en kniv till
      }
      if (s.stun || s.poison || s.slow) for (const f of got) after(B, u, f, s);
    }
    else {
      const tg = pickTarget(B, u, 'foe', want); for (let i = 0; i < hits && tg && !tg.ko; i++) total += strike(tg, s.p); if (tg) after(B, u, tg, s);
      if (s.splash && tg) for (const f of foes) if (f !== tg && !f.ko) { hurt(B, u, f, s.p * s.splash, kind, s.el, { tag: 'splash', mult: rage }); if (s.splashAfter) after(B, u, f, s); }   // stänket träffar de andra
      if (s.bounce && tg) {   // studsen: vidare till fiender som inte är träffade, svagare för varje studs
        const seen = new Set([tg]); let p = s.p;
        for (let i = 0; i < s.bounce; i++) {
          const l = foes.filter((f) => !f.ko && !seen.has(f)); p *= 1 - (s.decay || 0);
          if (!l.length) { if (s.back && i === 0 && !tg.ko) total += strike(tg, p * s.back, { tag: 'bounce' }); break; }   // ingen annan: skölden går igenom samma fiende på vägen hem
          const f = pickR(B, l); seen.add(f); total += strike(f, p, { tag: 'bounce' }); after(B, u, f, s);
        }
      }
      if (s.echo && tg) for (const f of foes) if (!f.ko && s.echoIf.some((b) => f.b[b])) total += hurt(B, u, f, s.echo, kind, s.el, { tag: 'echo' });   // Kedjereaktion
    }
    if (s.then) for (let i = 0; i < s.then.hits; i++) { const l = alive(B, 'm'); if (!l.length) break; total += hurt(B, u, pickR(B, l), s.then.p, kind, s.then.el || '', { crit: s.then.crit, tag: 'then' }); }   // följdslagen
    if (s.recoil) { const r = Math.max(1, Math.round(u.mhp * s.recoil)); u.hp = Math.max(1, u.hp - r); B.ev.push({ e: 'dmg', u: u.id, src: u.id, n: r, recoil: true }); }
    if (s.steal) { const g = s.stealEach ? Math.max(1, Math.round((3 + (u.lvl || 1) * 2) * 0.4 * knives)) : 3 + (u.lvl || 1) * 2; B.loot += g; B.ev.push({ e: 'steal', u: u.id, n: g }); }
    if (s.groupHeal && total) for (const f of friends) heal(B, f, total * s.groupHeal);   // Ljuspelare: gruppen helas med en del av skadan
    if (s.partyHeal) for (const f of friends) heal(B, f, u.mag * s.partyHeal * (0.95 + rnd(B) * 0.1));
    if (s.buff) for (const f of friends) buff(B, f, s.buff, s.turns);
    if (s.selfBuff && !u.ko) buff(B, u, s.selfBuff, s.selfTurns || 2);
  } else if (kind === 'heal') {
    const list = s.t === 'allies' ? B.units.filter((x) => x.side === u.side && (!x.ko || s.revive)) : [pickTarget(B, u, 'ally', want)];
    for (const f of list) { if (!f) continue; if (f.ko && s.revive) revive(B, f, typeof s.revive === 'number' ? s.revive : 0.5); else if (s.p) heal(B, f, u.mag * s.p * (0.95 + rnd(B) * 0.1)); }
    if (s.cleanse) for (const f of list) if (f && !f.ko) for (const b of s.cleanse) if (f.b[b]) { delete f.b[b]; B.ev.push({ e: 'unbuff', u: f.id, b, clean: true }); }   // Rena
    if (s.buff) for (const f of alive(B, u.side)) buff(B, f, s.buff, s.turns);
    if (s.buffs) for (const f of alive(B, u.side)) for (const b of s.buffs) buff(B, f, b, s.turns);
  } else if (kind === 'revive') {
    const tg = B.units.find((x) => x.id === want && x.ko) || B.units.find((x) => x.side === u.side && x.ko);
    if (tg) revive(B, tg, s.p);
  } else if (kind === 'buff') {
    let list = s.t === 'allies' ? friends : s.t === 'self' ? [u] : [pickTarget(B, u, 'ally', want)];
    // Extranummer ges alltid till någon annan: valde man sig själv går det till den som slår hårdast
    if (s.extra && list[0] === u) list = [friends.filter((f) => f !== u).sort((a, b) => Math.max(b.atk, b.mag) - Math.max(a.atk, a.mag))[0]];
    for (const f of list) if (f) for (const b of s.buffs || [s.buff]) buff(B, f, b, s.turns);
    if (s.self) buff(B, u, s.self, s.turns);   // Järnfästning: väktaren själv står i vägen
    if (s.extra) for (const f of list) if (f) { f.t = Math.min(...B.units.filter((x) => !x.ko).map((x) => x.t)) - 1; B.ev.push({ e: 'extra', u: f.id }); }   // en tur till, direkt
    if (s.foeDebuff) for (const f of foes) { if (rnd(B) > s.chance * (f.boss ? 0.4 : 1)) B.ev.push({ e: 'miss', u: f.id }); else buff(B, f, s.foeDebuff, s.dturns || 2); }   // Molnens symfoni
  } else if (kind === 'debuff') {
    const list = s.t === 'foes' ? foes : [pickTarget(B, u, 'foe', want)];
    for (const f of list) { if (!f) continue; if (s.chance && (rnd(B) > s.chance * (f.boss ? 0.4 : 1))) { B.ev.push({ e: 'miss', u: f.id }); continue; } buff(B, f, s.debuff, s.turns); }
  }
  if (isLimit) B.ev.push({ e: 'limitdone', u: u.id });
}
function after(B, u, f, s) {
  if (f.ko) return;
  if (s.stun && rnd(B) < s.stun * (f.boss ? 0.35 : 1)) buff(B, f, 'stun', 1);
  if (s.slow && (s.slow === true || rnd(B) < s.slow * (f.boss ? 0.7 : 1))) buff(B, f, 'slow', 3);
  if (s.poison && (s.poison === true || rnd(B) < s.poison)) buff(B, f, 'poison', 4 + (B.band?.dot | 0));
  if (s.weaken) buff(B, f, 'weak', s.weaken);
  if (s.freeze) { if (f.b.slow && rnd(B) < s.freeze * (f.boss ? 0.5 : 1)) buff(B, f, 'stun', 1); else buff(B, f, 'slow', 3); }   // Isstorm: den som redan är långsam fryser fast
  if (s.burn && (s.burn === true || rnd(B) < s.burn)) buff(B, f, 'burn', 3 + (B.band?.dot | 0));
  if (s.mark) buff(B, f, s.mark, s.markTurns || 2);
}

// ---------- turens slut: buffar räknas ner, gift och läkning, nästa i tur ----------
function endTurn(B, u) {
  B.turns++;
  if (!u.ko && u.side === 'h' && u.b.turret) { const l = alive(B, 'm'); if (l.length) { const f = pickR(B, l); B.ev.push({ e: 'turret', u: u.id, tgt: f.id }); hurt(B, u, f, 0.6, 'phys', '', { tag: 'turret' }); } }
  if (!u.ko) {
    if (u.b.burn) { const n = Math.max(1, Math.round(u.mhp * 0.05)); u.hp = Math.max(u.side === 'h' ? 1 : 0, u.hp - n); B.ev.push({ e: 'tick', u: u.id, n, b: 'burn' }); if (u.hp <= 0) down(B, u); }
  }
  if (!u.ko) {
    if (u.b.poison) { const n = Math.max(1, Math.round(u.mhp * 0.07)); u.hp = Math.max(u.side === 'h' ? 1 : 0, u.hp - n); B.ev.push({ e: 'tick', u: u.id, n, b: 'poison' }); if (u.hp <= 0) down(B, u); }
    if (!u.ko && u.b.regen) { const n = Math.round(u.mhp * 0.08); if (u.hp < u.mhp) { u.hp = Math.min(u.mhp, u.hp + n); B.ev.push({ e: 'tick', u: u.id, n, b: 'regen' }); } }
    for (const k of Object.keys(u.b)) { if (k === 'guard') continue; if (--u.b[k] <= 0) { delete u.b[k]; B.ev.push({ e: 'unbuff', u: u.id, b: k }); } }
  }
  u.t += 100 / effSpd(u);
  modeTurn(B, u);
  check(B);
  if (!B.over) { nextTurn(B); startTurn(B); }
}
// i början av sin tur: vakten släpper, sovande/bedövade hoppar över
function startTurn(B) {
  for (let guard = 0; guard < 20 && !B.over; guard++) {
    const u = current(B); if (!u) return;
    if (u.b.guard) delete u.b.guard;
    if (u.b.stun || u.b.sleep) {
      B.ev.push({ e: 'skip', u: u.id, b: u.b.stun ? 'stun' : 'sleep' });
      if (u.b.stun) delete u.b.stun; else if (--u.b.sleep <= 0) delete u.b.sleep;
      u.t += 100 / effSpd(u); nextTurn(B); continue;
    }
    return;
  }
}
function check(B) {
  if (!alive(B, 'h').length) { B.over = 'lose'; B.ev.push({ e: 'lose' }); return; }
  if (!alive(B, 'm').length) {
    modeMore(B);
    if (B.wave < B.waves.length - 1) {
      B.wave++; spawn(B);
      // andhämtning mellan svärmarna: de som står upp får tillbaka lite liv och magi (annars räcker de inte till tio vågor)
      for (const u of alive(B, 'h')) { u.hp = Math.min(u.mhp, u.hp + Math.round(u.mhp * 0.2)); u.mp = Math.min(u.mmp, u.mp + Math.round(u.mmp * 0.25)); }
      B.ev.push({ e: 'wave', n: B.wave + 1, boss: B.units.some((u) => u.side === 'm' && u.boss) });
    }
    else { B.over = 'win'; B.ev.push({ e: 'win' }); }
  }
}
export function flee(B) { B.ev = [{ e: 'flee' }]; B.over = 'fled'; return B.ev; }

// ---------- egna lägen (js/torn.js): det ändlösa tornet och veckans boss ----------
// Lägena använder samma strid. Uppdraget q bär det som skiljer: q.mode ('tower' | 'weekly'), q.waves (färdiga vågor),
// q.rec (nivån som visas), q.lv0 + q.lvStep (monstrens nivå per våg), q.from (tornets första våning),
// q.boss = { hp, atk, def, spd } (veckobossens faktorer), q.mods (samma sorts faktorer för alla monster i tornet) och q.turns (veckobossen ger sig av efter så många turer).
function modeLevel(B) { const q = B.q; return q.lv0 != null ? Math.max(1, Math.round(q.lv0 + (q.lvStep || 0) * B.wave)) : recLevel(q); }
function modeBoss(B, s) { modeFac(s, B.q.mode === 'weekly' && B.q.boss); }
// tornets särdrag för veckan (q.mods, rapporten s207) gäller varje monster i tornet
function modeMod(B, s) { modeFac(s, B.q.mode === 'tower' && B.q.mods); }
function modeFac(s, m) {
  if (!m) return;
  s.hp = Math.round(s.hp * (m.hp || 1)); s.atk = Math.round(s.atk * (m.atk || 1)); s.mag = Math.round(s.mag * (m.atk || 1));
  s.def = Math.round(s.def * (m.def || 1)); s.spd = Math.round(s.spd * (m.spd || 1) * 10) / 10;
}
// tornets våningar from … from+n−1: var femte är en boss (områdenas bossar i tur och ordning), däremellan svärmar som växer
export function towerWaves(from, n = 5) {
  const out = [], R = { rs: (from * 7919) ^ 0x70e4 }, kinds = Object.keys(FOES);
  for (let f = from; f < from + n; f++) {
    const blk = Math.floor((f - 1) / 5), reg = blk % 5, pool = FOES[kinds[(blk * 3 + f) % kinds.length]][reg].split(' ');
    if (f % 5 === 0) { const l = [BOSS[reg]]; if (f >= 20) l.push(pickR(R, pool)); if (f >= 40) l.push(pickR(R, pool)); out.push(l); continue; }
    const cnt = Math.min(4, 1 + (f > 1 ? 1 : 0) + (rnd(R) < Math.min(0.8, 0.1 + f * 0.03) ? 1 : 0) + (f > 15 && rnd(R) < 0.3 ? 1 : 0));
    const l = []; for (let i = 0; i < cnt; i++) l.push(pickR(R, pool));
    out.push(l);
  }
  return out;
}
// tornet tar aldrig slut: när sista vågen är klar läggs fem våningar till
function modeMore(B) { if (B.q.mode === 'tower' && B.wave >= B.waves.length - 1) B.waves.push(...towerWaves((B.q.from || 1) + B.waves.length, 5)); }
// veckans boss blir argare för varje tur den tar, och när turerna är slut ger den sig av (striden är vunnen: skadan räknas)
function modeTurn(B, u) {
  const q = B.q; if (q.mode !== 'weekly' || B.over) return;
  const boss = B.units.find((x) => x.side === 'm' && x.boss && !x.ko); if (!boss) return;
  if (u === boss) { boss.atk = Math.round(boss.atk * 1.05); boss.mag = Math.round(boss.mag * 1.05); }
  if (q.turns && B.turns >= q.turns) { B.score = boss.mhp - boss.hp; down(B, boss); }
}
// skadan gruppen har gjort på veckans boss
export function bossDamage(B) { if (B.score != null) return B.score; const b = B.units.find((x) => x.side === 'm' && x.boss); return b ? b.mhp - b.hp : 0; }

// ---------- monstrets handling ----------
const SPECIAL = {
  charge: { t: 'foe', k: 'phys', p: 1.45 }, steal: { t: 'foe', k: 'phys', p: 0.8, steal: true }, sting: { t: 'foe', k: 'phys', p: 0.9, poison: true },
  roots: { t: 'foes', k: 'phys', p: 0.7, slow: 0.5 }, tongue: { t: 'foe', k: 'phys', p: 1.1, stun: 0.3 }, flame: { t: 'foe', k: 'mag', p: 1.35, el: 'fire' },
  spores: { t: 'foes', k: 'debuff', debuff: 'sleep', turns: 1, chance: 0.3 }, chill: { t: 'foe', k: 'mag', p: 1.15, el: 'ice', slow: 1 },
  venom: { t: 'foes', k: 'mag', p: 0.65, poison: 0.6 }, dive: { t: 'foe', k: 'phys', p: 1.5 }, zap: { t: 'foe', k: 'mag', p: 1.2, el: 'bolt', stun: 0.2 },
  ink: { t: 'foes', k: 'mag', p: 0.6, weak: 0.6 }, breath: { t: 'foes', k: 'mag', p: 0.95, el: 'fire' }, beam: { t: 'foes', k: 'mag', p: 1.0, el: 'holy' },
};
function monTarget(B) {
  const hs = alive(B, 'h'), tank = hs.find((h) => h.b.taunt);
  if (tank && rnd(B) < 0.75) return tank;
  // lite oftare mot den som står först och de som slår hårt
  const w = hs.map((h) => 1 + (h.slot === 0 ? 0.4 : 0) + h.dmg / Math.max(1, B.turns * 20));
  let r = rnd(B) * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < hs.length; i++) { r -= w[i]; if (r <= 0) return hs[i]; }
  return hs[hs.length - 1];
}
export function monsterAct(B) {
  const u = current(B); B.ev = [];
  if (!u || u.side !== 'm' || B.over) return B.ev;
  const m = MONSTERS[u.type], sp = m.act && SPECIAL[m.act];
  const useSp = sp && rnd(B) < (u.boss ? 0.42 : 0.28);
  if (useSp) {
    B.ev.push({ e: 'act', u: u.id, k: 'special', id: m.act });
    const list = sp.t === 'foes' ? alive(B, 'h') : [monTarget(B)];
    for (const h of list) {
      if (sp.k === 'debuff') { if (rnd(B) < sp.chance) buff(B, h, sp.debuff, sp.turns); else B.ev.push({ e: 'miss', u: h.id }); continue; }
      const dm = hurt(B, u, h, sp.p, sp.k, sp.el || '');
      if (h.ko || !dm) continue;   // den som väjde slipper också giftet och bedövningen
      if (sp.poison && rnd(B) < (sp.poison === true ? 1 : sp.poison)) buff(B, h, 'poison', 3);
      if (sp.slow && rnd(B) < sp.slow) buff(B, h, 'slow', 2);
      if (sp.stun && rnd(B) < sp.stun) buff(B, h, 'stun', 1);
      if (sp.weak && rnd(B) < sp.weak) buff(B, h, 'weak', 2);
    }
    if (sp.steal) { const g = 2 + u.lvl; B.stolen += g; B.ev.push({ e: 'steal', u: u.id, n: -g }); }
  } else {
    const h = monTarget(B);
    B.ev.push({ e: 'act', u: u.id, k: 'attack', tgt: h.id });
    hurt(B, u, h, 1, m.magic ? 'mag' : 'phys', '');
  }
  endTurn(B, u);
  return B.ev;
}

// ---------- automatiskt val (knappen Auto, och provet) ----------
export function autoCmd(B) {
  const u = current(B); if (!u || u.side !== 'h') return null;
  const foes = alive(B, 'm'), hs = alive(B, 'h'), dead = B.units.filter((x) => x.side === 'h' && x.ko);
  const can = (id) => u.sk.includes(id) && u.mp >= SKILLS[id].mp && !(SKILLS[id].once && u.used?.[id]);
  const low = hs.filter((h) => h.hp / h.mhp < 0.45).sort((a, b) => a.hp / a.mhp - b.hp / b.mhp);
  const weakest = foes.slice().sort((a, b) => a.hp - b.hp)[0];
  const boss = foes.find((f) => f.boss);
  if (u.lim >= 100) {
    const L = LIMITS[limOf(u)];
    if (L.k !== 'heal' || low.length || dead.length || hs.some((h) => h.hp / h.mhp < 0.7)) return { k: 'limit', tgt: (boss || weakest)?.id };
  }
  const many = foes.length >= 3, some = foes.length >= 2, big = boss || weakest, stat = (f, ...bs) => bs.some((b) => f.b[b]);
  { // de nya färdigheterna (rullarna): Legendary när det lönar sig, kombinationerna när fienden redan har en status
    const c = u.cls, go = (id, tgt) => ({ k: 'skill', id, ...(tgt ? { tgt: tgt.id } : null) });
    if (c === 'guardian') { if (can('titan') && (boss || many)) return go('titan'); if (can('fortress') && !u.b.cover && hs.length > 1 && (boss || many)) return go('fortress'); }
    if (c === 'mage') { if (can('meteor') && (boss || many)) return go('meteor', boss || foes.slice().sort((a, b) => b.hp - a.hp)[0]); if (can('blizzard') && (many || (some && foes.some((f) => f.b.slow)))) return go('blizzard'); if (can('firewall') && many && !foes.some((f) => f.b.burn)) return go('firewall'); }
    if (c === 'cleric') { if (can('angel') && (dead.length || low.length >= 2)) return go('angel'); const sick = hs.find((h) => stat(h, 'poison', 'sleep', 'stun')); if (sick && can('cleanse') && !low.length) return go('cleanse', sick); }
    if (c === 'rogue') { if (can('thousand') && (boss || many)) return go('thousand'); const p = foes.filter((f) => stat(f, 'poison', 'sleep')).sort((a, b) => b.hp - a.hp)[0]; if (p && can('ambush')) return go('ambush', p); if (can('knifefan') && many) return go('knifefan'); }
    if (c === 'ranger') { if (can('starshot') && (many || (boss && boss.b.weak))) return go('starshot'); if (can('ricochet') && some) return go('ricochet', foes.find((f) => f.b.weak) || big); if (can('snare') && boss && !boss.b.slow) return go('snare', boss); }
    if (c === 'berserker') { if (can('mountain') && (boss || some)) return go('mountain', boss || foes.slice().sort((a, b) => b.hp - a.hp)[0]); if (can('whirlwind') && some) return go('whirlwind'); if (can('bloodthirst') && u.hp / u.mhp < 0.65) return go('bloodthirst', big); }
    if (c === 'bard') { if (can('symphony') && (boss || many)) return go('symphony'); const best = hs.filter((h) => h !== u).sort((a, b) => Math.max(b.atk, b.mag) - Math.max(a.atk, a.mag))[0]; if (can('encore') && best && boss && hs.some((h) => h.b.brave || h.b.haste)) return go('encore', best); }
    if (c === 'alchemist') { if (can('sageflask') && (boss || many)) return go('sageflask'); const n = foes.filter((f) => stat(f, 'poison', 'weak', 'slow', 'burn')).length; if (can('chainreact') && n >= 2 && !low.length) return go('chainreact', foes.find((f) => stat(f, 'poison', 'weak', 'slow', 'burn'))); if (can('frostflask') && some && !low.length && !foes.some((f) => f.b.slow)) { const f = foes.filter((x) => !x.res.includes('ice')).sort((a, b) => b.hp - a.hp)[0]; if (f) return go('frostflask', f); } }
    if (c === 'harpooner') { if (can('maelstrom') && (boss || many)) return go('maelstrom'); if (can('chainharpoon') && many && !foes.some((f) => f.b.bunch)) return go('chainharpoon', big); if (can('anchor') && boss && boss.b.slow && !boss.b.stun) return go('anchor', boss); }
    if (c === 'shadow') { if (can('midnight') && (boss || many)) return go('midnight'); if (can('shadowclone') && !u.b.clone && boss) return go('shadowclone'); if (can('needle') && boss && !boss.b.weak) return go('needle', boss); }
    if (c === 'tinker') { if (can('masterwork') && (boss || many)) return go('masterwork'); if (can('turret') && !u.b.turret && boss) return go('turret'); if (can('blastbolt') && many) return go('blastbolt', foes.slice().sort((a, b) => b.hp - a.hp)[0]); }
  }
  if (u.cls === 'cleric') {
    if (dead.length && can('rekindle')) return { k: 'skill', id: 'rekindle', tgt: dead[0].id };
    if (hs.filter((h) => h.hp / h.mhp < 0.6).length >= 2 && can('glow')) return { k: 'skill', id: 'glow' };
    if (low.length && can('mend')) return { k: 'skill', id: 'mend', tgt: low[0].id };
    if (can('lightpillar') && !low.length && hs.some((h) => h.hp / h.mhp < 0.8) && u.mp >= 17) return { k: 'skill', id: 'lightpillar', tgt: (boss || weakest).id };
    if (boss && can('ward')) { const t = hs.find((h) => !h.b.protect && h.slot === 0); if (t) return { k: 'skill', id: 'ward', tgt: t.id }; }
  }
  const healer = hs.some((h) => h.cls === 'cleric' && h.mp >= 4) ;
  if (!healer && (B.pot - B.potUsed) > 0) { const t = low.find((h) => h.hp / h.mhp < 0.3) || (dead.length && dead[0]); if (t) return { k: 'item', tgt: t.id }; }
  if (u.cls === 'mage') {
    if (foes.length >= 3 && can('chain')) return { k: 'skill', id: 'chain' };
    for (const id of ['frost', 'ember']) { if (!can(id)) continue; const el = SKILLS[id].el, f = foes.filter((x) => x.weak.includes(el)).sort((a, b) => a.hp - b.hp)[0]; if (f) return { k: 'skill', id, tgt: f.id }; }
    const ok = foes.find((x) => !x.res.includes('fire')); if (can('ember') && ok) return { k: 'skill', id: 'ember', tgt: (boss && !boss.res.includes('fire') ? boss : ok).id };
    if (can('frost')) return { k: 'skill', id: 'frost', tgt: (boss || weakest).id };
  }
  if (u.cls === 'guardian') {
    if (can('taunt') && !u.b.taunt && hs.length > 1) return { k: 'skill', id: 'taunt' };
    if (can('wall') && !hs.some((h) => h.b.protect) && (boss || foes.length >= 3)) return { k: 'skill', id: 'wall' };
    if (can('bash') && boss && !boss.b.stun) return { k: 'skill', id: 'bash', tgt: boss.id };
  }
  if (u.cls === 'rogue') { if (can('venom') && boss && !boss.b.poison) return { k: 'skill', id: 'venom', tgt: boss.id }; if (can('twin')) return { k: 'skill', id: 'twin', tgt: weakest.id }; }
  if (u.cls === 'ranger') { if (foes.length >= 3 && can('volley')) return { k: 'skill', id: 'volley' }; if (can('mark') && boss && !boss.b.weak) return { k: 'skill', id: 'mark', tgt: boss.id }; if (can('aim')) return { k: 'skill', id: 'aim', tgt: (boss || weakest).id }; }
  if (u.cls === 'berserker') { if (can('roar') && !u.b.brave) return { k: 'skill', id: 'roar' }; if (foes.length >= 2 && can('cleave')) return { k: 'skill', id: 'cleave' }; if (can('reckless') && u.hp / u.mhp > 0.5) return { k: 'skill', id: 'reckless', tgt: (boss || weakest).id }; }
  if (u.cls === 'alchemist') {
    const bad = low.find((h) => h.hp / h.mhp < (healer ? 0.3 : 0.45)); if (bad && can('tonic')) return { k: 'skill', id: 'tonic', tgt: bad.id };
    if (can('smoke') && foes.length >= 3 && !foes.some((f) => f.b.slow)) return { k: 'skill', id: 'smoke' };
    if (can('acid') && boss && !boss.b.weak) return { k: 'skill', id: 'acid', tgt: boss.id };
    if (can('firebomb')) { const ok = foes.filter((x) => !x.res.includes('fire')), f = ok.filter((x) => x.weak.includes('fire')).sort((a, b) => a.hp - b.hp)[0] || (boss && ok.includes(boss) ? boss : ok.slice().sort((a, b) => b.hp - a.hp)[0]); if (f) return { k: 'skill', id: 'firebomb', tgt: f.id }; }
    if (can('acid')) return { k: 'skill', id: 'acid', tgt: (boss || weakest).id };
  }
  if (u.cls === 'harpooner') {
    if (foes.length >= 3 && can('tide')) return { k: 'skill', id: 'tide' };
    if (can('net') && boss && !boss.b.slow) return { k: 'skill', id: 'net', tgt: boss.id };
    if (can('reel')) { const t = boss && !boss.b.stun ? boss : weakest; return { k: 'skill', id: 'reel', tgt: t.id }; }
    if (can('javelin')) return { k: 'skill', id: 'javelin', tgt: (boss || weakest).id };
  }
  if (u.cls === 'shadow') {
    if (can('vanish') && !u.b.shadow && (u.hp / u.mhp < 0.6 || (boss && foes.length === 1))) return { k: 'skill', id: 'vanish' };
    if (foes.length >= 3 && can('dance')) return { k: 'skill', id: 'dance' };
    if (can('shadowstep') && (boss || weakest.hp > u.atk * 1.2)) return { k: 'skill', id: 'shadowstep', tgt: (boss || weakest).id };
    if (can('backstab')) return { k: 'skill', id: 'backstab', tgt: (boss || weakest).id };
  }
  if (u.cls === 'tinker') {
    if (foes.length >= 3 && can('spread')) return { k: 'skill', id: 'spread' };
    if (can('trap') && boss && !boss.b.stun) return { k: 'skill', id: 'trap', tgt: boss.id };
    if (can('gizmo')) return { k: 'skill', id: 'gizmo', tgt: (boss || weakest).id };
    if (can('pierce')) return { k: 'skill', id: 'pierce', tgt: (boss || foes.slice().sort((a, b) => b.def - a.def)[0]).id };
  }
  if (u.cls === 'bard') {
    if (can('verse') && hs.filter((h) => h.hp / h.mhp < 0.7).length >= 2 && !hs.some((h) => h.b.regen)) return { k: 'skill', id: 'verse' };
    if (can('quick') && !hs.some((h) => h.b.haste)) return { k: 'skill', id: 'quick' };
    if (can('hymn') && !hs.some((h) => h.b.brave)) return { k: 'skill', id: 'hymn' };
    if (can('lull') && foes.length >= 3 && !foes.some((f) => f.b.sleep)) return { k: 'skill', id: 'lull' };
  }
  // de Rare som ersätter ett vanligt anfall när klassens egna val är gjorda
  if (u.cls === 'guardian' && can('shieldtoss') && some) return { k: 'skill', id: 'shieldtoss', tgt: weakest.id };
  if (u.cls === 'bard' && can('offkey') && (boss ? !boss.b.weak : many && !foes.some((f) => f.b.weak))) return { k: 'skill', id: 'offkey' };
  if (u.mp < u.mmp * 0.15 && u.mmp > 12 && (u.cls === 'mage' || u.cls === 'cleric') && !low.length) return { k: 'defend' };
  return { k: 'attack', tgt: (boss && foes.length === 1 ? boss : weakest).id };
}
// spelar klart striden automatiskt (provet och "Auto")
export function autoStep(B) {
  if (B.over) return B.ev = [];
  const u = current(B);
  return u.side === 'm' ? monsterAct(B) : heroAct(B, autoCmd(B));
}

