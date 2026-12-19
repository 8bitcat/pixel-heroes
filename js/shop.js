// Köpen i App Store (StoreKit 2 via @capgo/native-purchases, samma tillägg som Santa Surfer och Kurvkungen).
// Produkterna skapas i App Store Connect med asc/asc-iap.mjs (id io.eightbitcat.pixelheroes.<nyckel>).
// Engångsköpen går att återställa. Vinterpokalen (30 dagar, icke förnyande) bokförs per transaktions-id och räknas
// från köpdatumet, så en återställning ger bara de dagar som är kvar. Webben har inga köp ("Finns i appen"). ?testkop=1 låtsas köpa (testerna).
// Mätningen (stats8 version 2, rapporten p202): butik(plats) när ett köp visas, kop_start före Apples ruta, kop med
// produkt-id, kundpris, valuta och plats, kop_avbrutet/kop_fel/kop_vantar och aterstall. Platsen räknas fram ur vilken
// skärm eller ruta som är öppen (platsNu), så att köpknapparna i de andra filerna inte behöver ändras.
import { known } from './font.js';
import { S, kop, persistKop, grantProduct, PRODUCTS, owns, regionOpen, offerLeft, now, persist } from './state.js';
import { G } from './app.js';

const PFX = 'io.eightbitcat.pixelheroes.';
const consumable = (k) => !PRODUCTS[k]?.once;
const TEST = (() => { try { return new URLSearchParams(location.search).has('testkop'); } catch { return false; } })();
const plug = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.NativePurchases || null : null; } catch { return null; } };
export const canBuy = () => !!plug() || TEST;
const prices = {}, belopp = {}, valuta = {};              // priset som text, och som tal med valuta (getProducts)
const s8 = (f, ...a) => { try { window.stats8?.[f]?.(...a); } catch { /* ingen statistik */ } };
let kopPagar = false;                                    // ett köp via buy() pågår (statistiken räknar det där)
export const priceText = (k) => prices[k] || PRODUCTS[k].usd;
const kundpris = (k) => (belopp[k] != null ? [belopp[k], valuta[k]] : [prices[k] || PRODUCTS[k].usd, prices[k] ? undefined : 'USD']);

// ---------- var i spelet köpet visas (plats) ----------
const TRAIN_MODALS = ['trainscene', 'train', 'place'];
export function platsNu() {
  const m = G.modal, d = G.mdata || {};
  if (m === 'offer') return d.why === 'rulle' ? 'erbjudande_rulle' : d.why === 'igen' ? 'erbjudande_igen' : 'erbjudande_vinst';
  if (m === 'busy') return 'fanor_ute';
  if (m === 'horses') return TRAIN_MODALS.includes(G.queue[0]?.[0]) ? 'timglas_traning' : 'timglas_grupp';
  if (m === 'region') return 'karta';
  if (m === 'decor') return 'utseende';
  if (m) return String(m).toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 30);
  if (G.screen === 'shop') return G.shopTab === 'marknad' ? 'rullhandlaren' : 'butik';
  if (G.screen === 'map') return 'karta';
  return String(G.screen || 'okand').slice(0, 30);
}
// ytor vars uppgift är att visa ett köp: där skickas butik_oppnad (en gång per visning)
const BUTIK_YTOR = ['butik', 'rullhandlaren', 'erbjudande_rulle', 'erbjudande_igen', 'erbjudande_vinst', 'fanor_ute', 'timglas_traning', 'timglas_grupp'];
let ytaNu = '';
export function butik(plats) {
  s8('butik', plats);
  if (plats === 'butik') { S.seen.butikN = (S.seen.butikN | 0) + 1; persist(); }   // Butik öppnad (startpaketets andra chans, p208)
}
// ---------- startpaketets andra chans (rapporten p208) ----------
// Erbjudandet visas annars högst två gånger (tredje sessionen och första rullen, samma 72 timmar). En gång till, i 48 timmar,
// från dag 7 (sju kalenderdagar sedan första speldagen) för den som har öppnat Butik minst tre gånger utan att köpa något.
export const SECOND_DAY = 7, SECOND_SHOP = 3;
const dagNr = () => { const f = S.days?.[0]; if (!f) return 0; const [y, m, d] = f.split('-').map(Number); return Math.floor((now() - new Date(y, m - 1, d).getTime()) / 864e5) + 1; };
export function secondChance() {
  if (S.offer2 || !S.offer || offerLeft() > 0 || owns('startgille') || owns('guldnyckel')) return false;
  if (Object.keys(kop.own).some((k) => kop.own[k]) || kop.tx.length || (S.seen.butikN | 0) < SECOND_SHOP || dagNr() < SECOND_DAY) return false;
  S.offer2 = now(); persist();
  return true;
}
// varje bildruta (main.js): en ny köpyta har visats → butik(plats). Låsta områden räknas bara när köpet syns där.
export function shopTick() {
  const p = platsNu(), r = G.modal === 'region' ? G.mdata?.r : -1;
  const kartkop = (r === 3 || r === 4) && !regionOpen(r);   // låst område med kartköpet i rutan (modals.js M.region)
  const yta = BUTIK_YTOR.includes(p) || (p === 'karta' && kartkop) ? p : '';
  if (yta && yta !== ytaNu) butik(yta);
  ytaNu = yta;
}

function book(tx) {
  const id = String(tx?.productIdentifier || '');
  if (!id.startsWith(PFX)) return null;
  const k = id.slice(PFX.length);
  if (!PRODUCTS[k] || tx.revocationDate) return null;
  const tid = String(tx.transactionId || tx.id || '');
  if (tid && kop.tx.includes(tid)) return null;
  const ok = grantProduct(k, tx);
  if (tid) { kop.tx.push(tid); if (kop.tx.length > 400) kop.tx.splice(0, kop.tx.length - 400); }
  persistKop();
  return ok ? k : null;
}

// → 'ok' | 'cancel' | 'pending' | 'error' | 'web' | 'owned'
export async function buy(k) {
  const p = PRODUCTS[k];
  if (!p) return 'error';
  if (p.once && kop.own[k]) return 'owned';
  const NP = plug(), plats = platsNu(), sku = PFX + k;
  if (!NP) { if (TEST) { s8('kopStart', sku, plats); grantProduct(k); s8('kop', sku, ...kundpris(k), plats); return 'ok'; } return 'web'; }
  kopPagar = true;
  s8('kopStart', sku, plats);                             // före Apples ruta
  try {
    const tx = await NP.purchaseProduct({ productIdentifier: sku, productType: 'inapp', quantity: 1, isConsumable: consumable(k) });
    if (!book(tx) && !tx?.transactionId) grantProduct(k, tx);
    s8('kop', sku, ...kundpris(k), plats);
    return 'ok';
  } catch (e) {
    const m = String(e?.message || e || '');
    const r = /pending|deferred/i.test(m) ? 'pending' : /cancel/i.test(m) ? 'cancel' : 'error';
    if (r === 'pending') s8('kopVantar', sku, plats);
    else if (r === 'cancel') s8('kopAvbrutet', sku, plats, 'avbrutet');
    else s8('kopFel', sku, plats, m.slice(0, 80) || 'okant');
    return r;
  } finally { kopPagar = false; }
}
// → antal engångsköp som kom tillbaka, eller 'web' / 'error'
export async function restore(quiet = false) {
  const NP = plug();
  if (!quiet) s8('aterstall');                            // bara när spelaren trycker, inte den tysta vid start
  if (!NP) return TEST ? 0 : 'web';
  try {
    if (!quiet) await NP.restorePurchases();
    const r = await NP.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
    let n = 0;
    for (const tx of r?.purchases || []) {
      const k = String(tx.productIdentifier || '').slice(PFX.length);
      if (PRODUCTS[k]?.pass) { const d = Date.parse(tx.purchaseDate || '') || Number(tx.purchaseDate) || 0; if (d && Date.now() - (d < 1e12 ? d * 1000 : d) > 30 * 864e5) continue; }
      if (book(tx)) n++;
    }
    return n;
  } catch { return 'error'; }
}
// vid start: priser i rätt valuta och köp som blir klara senare (t.ex. när en förälder godkänner)
export function startShop(onBought) {
  const NP = plug();
  if (!NP) return;
  try { NP.addListener?.('transactionUpdated', (tx) => { const k = book(tx); if (k) { if (!kopPagar) s8('kop', PFX + k, ...kundpris(k), 'senare'); onBought?.(k); } }); } catch { /* ok */ }
  NP.getProducts({ productIdentifiers: Object.keys(PRODUCTS).map((k) => PFX + k), productType: 'inapp' })
    .then((r) => { for (const pr of r?.products || []) { const k = String(pr.identifier || pr.productIdentifier || '').slice(PFX.length); if (PRODUCTS[k] && typeof pr.price === 'number') { belopp[k] = pr.price; if (pr.currencyCode) valuta[k] = String(pr.currencyCode); } if (PRODUCTS[k] && pr.priceString) { const ps = String(pr.priceString).replace(/[\u00a0\u202f\u2009]/g, ' '); prices[k] = known(ps) ? ps : (pr.price != null && pr.currencyCode ? `${pr.price} ${pr.currencyCode}` : ps.replace(/[^0-9.,' ]/g, '').trim() || PRODUCTS[k].usd); } } onBought?.(null); })
    .catch(() => {});
  setTimeout(() => { restore(true).then((n) => { if (n > 0) onBought?.(null); }).catch(() => {}); }, 3000);
}
// 1.1: ett nytt köp visas i appen först när App Store har det (så att en äldre binär aldrig visar ett köp som inte går
// att göra). På webben och i proven visas alla.
export const hasProduct = (k) => !PRODUCTS[k]?.nytt || !plug() || !!prices[k];
