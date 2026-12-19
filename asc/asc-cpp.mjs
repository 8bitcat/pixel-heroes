// Anpassade produktsidor (custom product pages, rapporten p209) via App Store Connect API. Texterna och bildordningen
// står i asc/cpp-texter.json. Sidorna skapas med 1.0-versionens produktsida som mall (alla språk och skärmbilder följer
// med), får egen reklamtext per språk, skärmbilderna i sidans egen ordning och kopplas till sina sökord där API:t tillåter.
// Skickar aldrig något till granskning: sidorna granskas när Carl eller en senare session skickar in dem.
//   node asc/asc-cpp.mjs koll     vilka sidor som finns, språk, bilder och sökord
//   node asc/asc-cpp.mjs skapa    skapa det som saknas och uppdatera texter, bildordning och sökord
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const HAR = path.dirname(fileURLToPath(import.meta.url));
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53';
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const BUNDLE = 'io.eightbitcat.pixelheroes';
const cmd = process.argv[2] || 'koll';
const T = JSON.parse(fs.readFileSync(path.join(HAR, 'cpp-texter.json'), 'utf8'));
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000), h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body) {
  for (let f = 1; ; f++) {
    const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const txt = await r.text(); let j = null; try { j = JSON.parse(txt); } catch { /* tomt */ }
    if (r.status >= 500 && f < 4) { await new Promise((ok) => setTimeout(ok, f * 4000)); continue; }
    if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 700)}`); e.status = r.status; throw e; }
    return j;
  }
}
async function alla(p) { const out = []; let n = p; while (n) { const j = await call('GET', n); out.push(...(j.data || [])); n = j.links?.next || null; } return out; }
const rel = (type, id) => ({ data: { type, id } });

async function appen() { const j = await call('GET', `/v1/apps?filter[bundleId]=${BUNDLE}`); return j.data.find((a) => a.attributes.bundleId === BUNDLE); }
async function version(app) {
  const vs = await alla(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS&limit=10`);
  return vs.find((v) => /PREPARE_FOR_SUBMISSION|READY_FOR_REVIEW|WAITING_FOR_REVIEW|IN_REVIEW|READY_FOR_SALE|DEVELOPER_REJECTED|REJECTED/.test(v.attributes.appStoreState || ''));
}
const sidorAv = (app) => alla(`/v1/apps/${app.id}/appCustomProductPages?limit=50`);
async function lokaler(sida) {
  const vs = await alla(`/v1/appCustomProductPages/${sida.id}/appCustomProductPageVersions?limit=10`);
  const v = vs.find((x) => /PREPARE_FOR_SUBMISSION|REJECTED/.test(x.attributes.state || '')) || vs[0];
  return { v, lok: v ? await alla(`/v1/appCustomProductPageVersions/${v.id}/appCustomProductPageLocalizations?limit=50`) : [] };
}

async function koll() {
  const app = await appen();
  for (const s of await sidorAv(app)) {
    const { v, lok } = await lokaler(s);
    console.log(`${s.attributes.name} (${s.id}) synlig=${s.attributes.visible} url=${s.attributes.url || '-'} version=${v?.attributes.state || '-'}`);
    for (const l of lok) {
      const sets = await alla(`/v1/appCustomProductPageLocalizations/${l.id}/appScreenshotSets`);
      const b = []; for (const st of sets) b.push(`${st.attributes.screenshotDisplayType}=${(await alla(`/v1/appScreenshotSets/${st.id}/appScreenshots`)).map((x) => (x.attributes.fileName || '').replace(/\D+(\d+)\.png$/, '$1')).join('')}`);
      let kw = '';
      try { kw = (await alla(`/v1/appCustomProductPageLocalizations/${l.id}/searchKeywords`)).map((k) => k.id || k.attributes?.name).join(','); } catch (e) { kw = `(sökord: ${e.status})`; }
      console.log(`  ${l.attributes.locale}: «${(l.attributes.promotionalText || '').slice(0, 60)}…» ${b.join(' ')} ${kw}`);
    }
  }
}

async function skapa() {
  const app = await appen(), av = await version(app);
  if (!av) throw new Error('ingen appversion att använda som mall');
  let finns = await sidorAv(app);
  for (const S of T.sidor) {
    let sida = finns.find((x) => x.attributes.name === S.namn);
    if (!sida) {
      const body = { data: { type: 'appCustomProductPages', attributes: { name: S.namn }, relationships: { app: rel('apps', app.id), appStoreVersionTemplate: rel('appStoreVersions', av.id), appCustomProductPageVersions: { data: [{ type: 'appCustomProductPageVersions', id: '${v1}' }] } } },
        included: [{ type: 'appCustomProductPageVersions', id: '${v1}', relationships: { appCustomProductPageLocalizations: { data: [{ type: 'appCustomProductPageLocalizations', id: '${l1}' }] } } },
          { type: 'appCustomProductPageLocalizations', id: '${l1}', attributes: { locale: 'en-US', promotionalText: S.promo['en-US'] } }] };
      try { sida = (await call('POST', '/v1/appCustomProductPages', body)).data; }
      catch (e) {
        // utan inline-versionen (vissa API-versioner vill bara ha mallen)
        if (e.status !== 409 && e.status !== 422) throw e;
        console.log(`  (första försöket: ${e.message.replace(/\s+/g, ' ').slice(0, 900)})`);
        sida = (await call('POST', '/v1/appCustomProductPages', { data: { type: 'appCustomProductPages', attributes: { name: S.namn }, relationships: { app: rel('apps', app.id), appStoreVersionTemplate: rel('appStoreVersions', av.id) } } })).data;
      }
      console.log(`+ ${S.namn} (${sida.id})`);
    } else console.log(`= ${S.namn} (${sida.id})`);
    const { v, lok } = await lokaler(sida);
    if (!v) { console.log('  ✗ ingen version på sidan'); continue; }
    for (const [locale, promo] of Object.entries(S.promo)) {
      let l = lok.find((x) => x.attributes.locale === locale);
      if (!l) l = (await call('POST', '/v1/appCustomProductPageLocalizations', { data: { type: 'appCustomProductPageLocalizations', attributes: { locale, promotionalText: promo }, relationships: { appCustomProductPageVersion: rel('appCustomProductPageVersions', v.id) } } })).data;
      else if (l.attributes.promotionalText !== promo) await call('PATCH', `/v1/appCustomProductPageLocalizations/${l.id}`, { data: { type: 'appCustomProductPageLocalizations', id: l.id, attributes: { promotionalText: promo } } });
      // skärmbilderna i sidans ordning (filnamnen från mallen: iphone69-3.png osv.)
      const sets = await alla(`/v1/appCustomProductPageLocalizations/${l.id}/appScreenshotSets`);
      let flyttade = 0;
      for (const st of sets) {
        const bilder = await alla(`/v1/appScreenshotSets/${st.id}/appScreenshots`);
        const nr = (b) => +((b.attributes.fileName || '').match(/-(\d+)\.png$/) || [])[1];
        const ordning = S.bilder.map((n) => bilder.find((b) => nr(b) === n)).filter(Boolean);
        for (const b of bilder) if (!ordning.includes(b)) ordning.push(b);
        if (ordning.map((b) => b.id).join() !== bilder.map((b) => b.id).join()) {
          await call('PATCH', `/v1/appScreenshotSets/${st.id}/relationships/appScreenshots`, { data: ordning.map((b) => ({ type: 'appScreenshots', id: b.id })) });
          flyttade++;
        }
      }
      // sökorden (bara de som finns i appens nyckelord för språket)
      let kw = '';
      const ord = S.nyckelord[locale];
      if (ord) {
        try { await call('POST', `/v1/appCustomProductPageLocalizations/${l.id}/relationships/searchKeywords`, { data: ord.map((k) => ({ type: 'appKeywords', id: k })) }); kw = ` sökord ${ord.join(',')}`; }
        catch (e) { kw = ` sökord gick inte (${e.status}: ${e.message.replace(/^.*?→ \d+: /, '').slice(0, 160).replace(/\s+/g, ' ')})`; }
      }
      console.log(`  ${locale}: text ${promo.length} tecken, ${sets.length} bilduppsättningar${flyttade ? `, ${flyttade} omordnade` : ''}${kw}`);
    }
  }
}

if (cmd === 'skapa') await skapa(); else await koll();
