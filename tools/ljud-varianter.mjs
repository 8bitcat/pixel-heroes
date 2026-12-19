// Lägger in alla AI-varianter av ljudeffekterna i spelet (Carl 19 dec: «lägg på alla ljudeffekterna som du har och
// cirkla mellan dem … förutom stridsrop där ska du ha ljud 1 … på monster besegrat rätt ljud till rätt monster»).
//   node tools/ljud-varianter.mjs [källmapp] [--val urval.json]
// --val: {"md_goblin": [5, 6, 8], …} = bara de varianterna, numrerade om till 1, 2, 3 i spelet ([] = inget eget ljud).
// Ett ljud som börjar med md_ läggs bara in om det står i urvalet (ai-ljud/ph_md_val.py väljer bort de för korta).
// Källan är valsidans filer (rapporter/pixel-heroes-ljud/v/<namn>_<k>.m4a, gjorda av ai-ljud/ph_valj.py forhand).
// Variant 0 är spelets gamla ljud och tas inte med. Varje ljud med flera varianter kopieras till
// audio/sfx/<namn>_<k>.m4a, och js/ljudvar.js får antalet per ljud, så att sound.js turas om mellan dem.
// ENKEL: ljud där bara en vald variant ska höras, kopieras till audio/sfx/<namn>.m4a.
// md_<monster> är dödsljuden per monster (sound.js dodsljud()).
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv.slice(2), vi = arg.indexOf('--val');
const VAL = vi >= 0 ? JSON.parse(fs.readFileSync(arg[vi + 1], 'utf8')) : {};
if (vi >= 0) arg.splice(vi, 2);
const SRC = arg[0] || 'D:/GamesProjects/kontrolltorn/app/rapporter/pixel-heroes-ljud/v';
const UT = path.join(ROOT, 'audio', 'sfx');
const ENKEL = { shout: 1 };
const VAR = {};
for (const f of fs.readdirSync(SRC).sort()) {
  const m = f.match(/^(.+)_([1-9])\.m4a$/); if (!m) continue;
  const [, n, k] = m;
  if (ENKEL[n]) { if (+k === ENKEL[n]) fs.copyFileSync(path.join(SRC, f), path.join(UT, `${n}.m4a`)); continue; }
  if (VAL[n] || n.startsWith('md_')) continue;   // urvalet läggs in nedan
  fs.copyFileSync(path.join(SRC, f), path.join(UT, f));
  VAR[n] = Math.max(VAR[n] || 0, +k);
}
for (const [n, lista] of Object.entries(VAL)) {
  for (const f of fs.readdirSync(UT)) if (f.startsWith(n + '_') && /_\d+\.m4a$/.test(f)) fs.rmSync(path.join(UT, f));   // gamla urval bort
  lista.forEach((k, i) => fs.copyFileSync(path.join(SRC, `${n}_${k}.m4a`), path.join(UT, `${n}_${i + 1}.m4a`)));
  if (lista.length) VAR[n] = lista.length;
}
// numreringen måste vara hel (1..k), annars blir det hål i rotationen
for (const [n, k] of Object.entries(VAR)) for (let i = 1; i <= k; i++) if (!fs.existsSync(path.join(UT, `${n}_${i}.m4a`))) throw new Error(`saknas: ${n}_${i}.m4a`);
const rader = Object.entries(VAR).map(([n, k]) => `${n}: ${k}`);
let ut = '// Skrivs av tools/ljud-varianter.mjs. Antal AI-varianter per ljudeffekt i audio/sfx/<namn>_<k>.m4a.\n// sound.js spelar dem i tur och ordning. Rör inte för hand.\nexport const VAR = {\n';
for (let i = 0; i < rader.length; i += 8) ut += '  ' + rader.slice(i, i + 8).join(', ') + ',\n';
ut += '};\n';
fs.writeFileSync(path.join(ROOT, 'js', 'ljudvar.js'), ut);
const md = Object.keys(VAR).filter((n) => n.startsWith('md_')).length;
console.log(`${Object.keys(VAR).length} ljud med varianter (${md} dödsljud per monster), ${Object.values(VAR).reduce((a, b) => a + b, 0)} filer, enkla: ${Object.keys(ENKEL).join(', ')}`);
