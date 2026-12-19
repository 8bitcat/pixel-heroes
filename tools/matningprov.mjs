// Mätningsprov (rapporten p202, p203, p206, p208): stats8 version 2 som spelet faktiskt skickar det.
// Spelar guiden som en ny spelare och kollar guide_steg_1 … guide_steg_14, öppnar Butik och erbjudandena, köper med
// ?testkop=1 och kollar plats, produkt-id, pris och valuta, Återställ köp, ett fel som skickas av sig självt, kanalen
// testflight (window.STATS8_KANAL som iOS-delen sätter) och startpaketets andra chans. Sändningarna fångas, inget når servern.
// node tools/matningprov.mjs [port]   (bilder i shots/matning-*.png)
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const PORT = +(process.argv[2] || 9101);
fs.mkdirSync('shots', { recursive: true });
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const fel = [], ok = [];
const koll = (villkor, text) => (villkor ? ok : fel).push(text);

async function sida(init) {
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  const errs = [], kroppar = [];
  pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  await pg.addInitScript(() => {
    // stats8 skickar aldrig från automatiska tester: låtsas vara en vanlig webbläsare och sätt kanalen som iOS-delen gör
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
    window.STATS8_KANAL = 'testflight';
    window.__s8 = [];
    let real;
    Object.defineProperty(window, 'stats8', { configurable: true, get: () => real, set(v) {
      real = v;
      for (const f of Object.keys(v)) if (typeof v[f] === 'function') { const o = v[f]; v[f] = (...a) => { window.__s8.push([f, ...a]); return o(...a); }; }
    } });
  });
  if (init) await pg.addInitScript(init);
  await pg.route('**/stats.8bitcat.io/**', (r) => { try { kroppar.push(JSON.parse(r.request().postData() || 'null')); } catch { /* ok */ } r.fulfill({ status: 204, body: '' }); });
  await pg.route('**/pixelheroes.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=en&notch=1&testkop=1&stats8=1`);
  await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 });
  return { pg, ctx, errs, kroppar };
}
const s8 = (pg) => pg.evaluate(() => window.__s8.slice());
const hNamn = (logg) => logg.filter((x) => x[0] === 'h').map((x) => x[1]);

// ---------- A: guiden som en ny spelare (p203) ----------
{
  const { pg, ctx, errs, kroppar } = await sida();
  const ev = (f, a) => pg.evaluate(f, a);
  const tap = async (lx, ly) => { const p = await ev(([x, y]) => { const v = window.__sh.V, r = document.getElementById('game').getBoundingClientRect(); return [r.left + x * r.width / v.W, r.top + y * r.height / v.H]; }, [lx, ly]); await pg.mouse.click(p[0], p[1]); };
  const W = { 0: ['note0'], 1: ['send'], 2: ['cmd0', 'tgt0'], 3: ['cmd1', 'skill0', 'tgt0'], 4: ['cont', 'chest', 'cmd0', 'tgt0'], 5: ['result_ok'], 6: ['recruit'], 7: ['hire0'], 8: ['tab_heroes'], 9: ['tab_map'], 10: ['guide_at'], 11: ['guide_at'], 12: ['guide_at'], 13: ['guide_at'] };
  for (let k = 0; k < 400; k++) {
    const g = await ev(() => window.__sh.S.seen.guide | 0);
    if (g >= 99) break;
    const gear = g === 9 && await ev(() => { const { S } = window.__sh, h = S.heroes.find((x) => x.id === S.seen.gearHero); return h && !h.gear.w && S.inv.includes(S.seen.gearItem) ? h.id : 0; });
    const r = await ev((names) => { const R = window.__sh.G.rects; for (const nm of names) if (R[nm]) return { nm, ...R[nm] }; return null; }, gear ? ['equip_sel', 'gear_w', 'hero_' + gear] : W[g] || []);
    if (!r) { await pg.waitForTimeout(250); continue; }
    await pg.waitForTimeout(200);
    await tap(r.x + r.w / 2, r.y + r.h / 2);
    await pg.waitForTimeout(400);
  }
  const steg = hNamn(await s8(pg)).filter((n) => /^guide_(steg_\d+|klar|hoppad)$/.test(n));
  const vantat = [...Array(14)].map((_, i) => 'guide_steg_' + (i + 1));
  koll(vantat.every((n) => steg.filter((x) => x === n).length === 1), `guiden: guide_steg_1…14 en gång var (${steg.filter((n) => n.startsWith('guide_steg')).length} st)`);
  koll(steg.includes('guide_klar'), 'guide_klar skickas');
  console.log('guidens händelser:', steg.join(' '));
  // laddas om: inga nya steg (S.seen.gst sparas)
  await pg.reload(); await pg.waitForFunction(() => window.__sh?.ready, null, { timeout: 20000 }); await pg.waitForTimeout(800);
  koll(!hNamn(await s8(pg)).some((n) => n.startsWith('guide_steg')), 'efter omstart skickas inga guidesteg igen');
  koll(!errs.length, 'A inga sidfel ' + errs.join(' | '));
  await ctx.close();
}

// ---------- B: butik, köp, erbjudanden, återställ, fel och sändningen (p202, p206) ----------
{
  const { pg, ctx, errs, kroppar } = await sida();
  const ev = (f, a) => pg.evaluate(f, a);
  await ev(() => { const { G, S } = window.__sh; S.seen.guide = 99; G.go('shop'); });
  await pg.waitForTimeout(700);
  await pg.screenshot({ path: 'shots/matning-butik.png' });
  await ev(async () => { const shop = await import('./js/shop.js'); window.__r = [await shop.buy('hastar')]; });
  await ev(() => { window.__sh.G.shopTab = 'marknad'; });
  await pg.waitForTimeout(300);
  await ev(() => { const { G } = window.__sh; G.shopTab = 'kista'; G.go('guild'); G.show('offer', { why: 'rulle' }); });
  await pg.waitForTimeout(400);
  await ev(async () => { const shop = await import('./js/shop.js'); window.__r.push(await shop.buy('startgille')); window.__sh.G.close(); });
  await ev(() => { const { G } = window.__sh; G.show('busy'); });
  await pg.waitForTimeout(300);
  await ev(async () => { const shop = await import('./js/shop.js'); window.__r.push(await shop.buy('bord3')); window.__sh.G.close(); });
  await ev(async () => { const shop = await import('./js/shop.js'); window.__r.push(await shop.restore()); });
  await ev(() => { setTimeout(() => { throw new Error('provfel i matningsprov'); }, 0); });
  await pg.waitForTimeout(3500);   // stats8 skickar 1,5 s efter senaste händelsen
  const logg = await s8(pg);
  const anrop = (f) => logg.filter((x) => x[0] === f);
  const butiker = anrop('butik').map((x) => x[1]);
  console.log('butik:', butiker.join(' '), '| kopStart:', anrop('kopStart').map((x) => x.slice(1).join(':')).join(' '), '| kop:', anrop('kop').map((x) => x.slice(1).join(':')).join(' '));
  koll(butiker[0] === 'butik', 'Butik öppnad → butik(«butik»)');
  koll(butiker.includes('rullhandlaren'), 'marknadsfliken → butik(«rullhandlaren»)');
  koll(butiker.includes('erbjudande_rulle'), 'erbjudandet efter första rullen → butik(«erbjudande_rulle»)');
  koll(butiker.includes('fanor_ute'), 'alla fanor ute → butik(«fanor_ute»)');
  const k1 = anrop('kop')[0] || [];
  koll(k1[1] === 'io.eightbitcat.pixelheroes.hastar' && k1[2] === '$0.99' && k1[3] === 'USD' && k1[4] === 'butik', 'kop(sku, pris, valuta, plats) för timglaset i Butik');
  koll(anrop('kopStart').length === 3 && anrop('kop').length === 3, 'kop_start före varje köp (3) och kop efter (3)');
  koll((anrop('kop')[1] || [])[4] === 'erbjudande_rulle' && (anrop('kop')[2] || [])[4] === 'fanor_ute', 'köpets plats följer rutan (erbjudande_rulle, fanor_ute)');
  koll(anrop('aterstall').length === 1, 'Återställ köp → aterstall');
  // sändningen
  const alla = kroppar.filter(Boolean), h = alla.flatMap((b) => b.h || []);
  koll(alla.length > 0 && alla.every((b) => b.k === 'testflight'), `kanalen testflight i varje sändning (${alla.length} sändningar)`);
  koll(alla.some((b) => b.sn >= 1), 'sessioner (sn) skickas');
  const kopH = h.filter((e) => e && e.n === 'kop');
  koll(kopH.length === 3 && kopH[0].sku === 'io.eightbitcat.pixelheroes.hastar' && kopH[0].pris === 0.99 && kopH[0].valuta === 'USD' && kopH[0].plats === 'butik', 'köphändelsen har sku, pris som tal, valuta och plats');
  koll(h.some((e) => e && e.n === 'kop_start') && h.some((e) => e && e.n === 'butik_oppnad' && e.plats === 'butik'), 'kop_start och butik_oppnad med plats skickas');
  const felH = h.find((e) => e && e.n === 'fel');
  koll(felH && /provfel/.test(felH.text), 'ett okänt fel skickas av sig självt (fel med text)');
  koll(!h.some((e) => typeof e === 'string' && /^fel:/.test(e)), 'de gamla fel:fil:rad-händelserna är borta');
  koll(!h.some((e) => e === 'butik_oppnad'), 'butik_oppnad skickas inte längre utan plats');
  const errsB = errs.filter((e) => !/provfel i matningsprov/.test(e));   // felet provet kastar själv
  koll(!errsB.length, 'B inga sidfel ' + errsB.join(' | '));
  await ctx.close();
}

// ---------- C: avbrutet och misslyckat köp (låtsasplugin) ----------
{
  const { pg, ctx, errs } = await sida(() => {
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { NativePurchases: {
      getProducts: async () => ({ products: [{ identifier: 'io.eightbitcat.pixelheroes.hastar', priceString: '12,00 kr', price: 12, currencyCode: 'SEK' }] }),
      purchaseProduct: async ({ productIdentifier }) => { if (window.__nasta === 'cancel') throw new Error('User cancelled'); if (window.__nasta === 'fel') throw new Error('Network down'); return { productIdentifier, transactionId: 't' + Date.now() }; },
      getPurchases: async () => ({ purchases: [] }), restorePurchases: async () => ({}), addListener: () => {},
    } } };
  });
  const ev = (f, a) => pg.evaluate(f, a);
  await pg.waitForTimeout(500);
  await ev(async () => { const { G, S } = window.__sh; S.seen.guide = 99; G.go('shop'); });
  await pg.waitForTimeout(400);
  await ev(async () => { const shop = await import('./js/shop.js'); window.__nasta = 'cancel'; await shop.buy('hastar'); window.__nasta = 'fel'; await shop.buy('hastar'); window.__nasta = ''; await shop.buy('hastar'); });
  const logg = await s8(pg), a = (f) => logg.filter((x) => x[0] === f);
  koll(a('kopAvbrutet').length === 1 && a('kopAvbrutet')[0][2] === 'butik', 'avbrutet köp → kop_avbrutet med plats');
  koll(a('kopFel').length === 1 && /Network/.test(a('kopFel')[0][3]), 'misslyckat köp → kop_fel med feltext');
  koll(a('kop').length === 1 && a('kop')[0][2] === 12 && a('kop')[0][3] === 'SEK', `kundpriset från App Store (12 SEK): ${JSON.stringify(a('kop')[0])}`);
  koll(!errs.length, 'C inga sidfel ' + errs.join(' | '));
  await ctx.close();
}

// ---------- D: startpaketets andra chans (p208) ----------
{
  const { pg, ctx, errs } = await sida();
  const ev = (f, a) => pg.evaluate(f, a);
  const r = await ev(async () => {
    const { S, G, now } = window.__sh, shop = await import('./js/shop.js'), st = await import('./js/state.js'), out = {};
    S.seen.guide = 99; G.close();
    const dag = (n) => { const d = new Date(now() - n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    S.offer = now() - 4 * 864e5; delete S.offer2; S.seen.butikN = 2; S.days = [dag(7), dag(1)];
    out.tvaButik = shop.secondChance();
    S.seen.butikN = 3; S.days = [dag(5)];
    out.dag6 = shop.secondChance();
    S.days = [dag(6)];
    out.dag7 = shop.secondChance();
    out.kvar = Math.round(st.offerLeft() / 3600e3);
    out.igen = shop.secondChance();
    delete S.offer2; S.offer = now() - 864e5;
    out.forstaPagar = shop.secondChance();
    S.offer = now() - 4 * 864e5; st.kop.own.lyktpaket = true;
    out.harKopt = shop.secondChance();
    delete st.kop.own.lyktpaket; delete S.offer2;
    return out;
  });
  koll(r.tvaButik === false, 'andra chansen: inte med två butiksbesök');
  koll(r.dag6 === false, 'andra chansen: inte dag 6');
  koll(r.dag7 === true && r.kvar === 48, `andra chansen: dag 7 med tre butiksbesök, 48 timmar (${r.kvar} h)`);
  koll(r.igen === false, 'andra chansen: bara en gång');
  koll(r.forstaPagar === false, 'andra chansen: inte medan första erbjudandet pågår');
  koll(r.harKopt === false, 'andra chansen: inte för den som har köpt något');
  // rutan efter en strid, som spelaren ser den
  await ev(() => { const { S, G, now } = window.__sh; const d = new Date(now() - 6 * 864e5); S.days = [`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`]; S.offer = now() - 4 * 864e5; S.seen.butikN = 3; S.sessions = 9; S.hardWin = 1; S.stats.quests = 5; G.go('guild'); G.afterResult({ res: 'ok' }); });
  await pg.waitForTimeout(600);
  const m = await ev(() => [window.__sh.G.modal, window.__sh.G.mdata?.why]);
  koll(m[0] === 'offer' && m[1] === 'igen', `efter striden visas erbjudandet igen (${m.join(' ')})`);
  await pg.screenshot({ path: 'shots/matning-andra-chansen.png' });
  const b = hNamn(await s8(pg));
  koll(b.includes('startgille_visad_igen'), 'startgille_visad_igen skickas');
  koll((await s8(pg)).some((x) => x[0] === 'butik' && x[1] === 'erbjudande_igen'), 'butik(«erbjudande_igen») när rutan visas');
  koll(!errs.length, 'D inga sidfel ' + errs.join(' | '));
  await ctx.close();
}

console.log(ok.map((t) => '✓ ' + t).join('\n'));
if (fel.length) console.log(fel.map((t) => '✗ ' + t).join('\n'));
console.log(`${ok.length} rätt, ${fel.length} fel`);
await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
