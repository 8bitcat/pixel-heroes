# Överlämning – grenen forslag/rapport (worktree pixel-heroes-forslag), 17 dec 2026 kväll

## Läget nu
- **Carls beslut 17 dec: grafiken först.** Bygge 2 (byggrad 157, QUEUED) startas inte förrän Carl säger att grafiken
  räcker. Sessionen «Pixel Heroes» äger master och bygget. Rapportförslagen är pausade.
- Carl underkände första försöket («ser ut som ett barn som pixlat»). Förebilden nu: hans referensbilder och hans egen skiss
  i scratchpad `ref\` (`ref5.png` = huvudstilen, `carl-skiss.png` = hjältarna). Fable (model fable) ritar.
- **Ängsmarken är klar i den nya stilen** och skickad till Carl. Han har inte svarat än.
  - c5f4205: hjältarna efter Carls skiss (`js/form.js`, `js/stridshjalte.js`), 7 klasser, alla poser.
  - 7c73052: Ängsmarkens monster (`js/angsmonster.js`), den målade bakgrunden (`js/angsmark.js`) och bysterna.
  - 2f999ab: stridspanelen längst ner (`drawPanel` i `js/strid.js`): hjältarnas liv/magi/genombrott, en byst för den som
    har turen och kommandona i två kolumner. Scenen fyller allt ovanför.
  - 61479c4: lugnare mark, rättade hjältar och nya hjältestilen i hela spelet (`art.js`, `modals.js`, `screens.js`).
- Proven gick igenom efter 61479c4: stridprov (en tidsberoende miss av fyra körningar före det), guideprov, vagprov och
  i18n-koll.

## Nästa steg
1. Rätta det Carl säger om Ängsmarken.
2. Samma sak för Dystermyren, Vrakkusten, Sotödemarken och Himlaruinerna: monster och bakgrund i Fables stil (`form.js`).
3. Kvar att putsa: jägaren med mörkast hy är mörk under hatten, och den gamla `hero`/`mini` i `js/hjaltar.js` används inte
   längre.
4. Kör proven ett i taget, ta bort den här filen, rebasa på master och merga i samförstånd med «Pixel Heroes». Säg sedan
   till att bygge 2 kan starta.
5. De pausade rapportförslagen: a9, s1–s8 och p1–p6. p7 och p8 kräver Carls uttryckliga ja.

## Bevis
- Bilder i scratchpad `C:\Users\palss\AppData\Local\Temp\claude\s\460622900288\scratchpad\`: `g4\` (senaste),
  `g3\` (panelen), `g2\` (Fables första runda), `g\` (det underkända försöket).
- `shot.mjs` tar en stillbild av en strid (`node shot.mjs <worktree> <ut> <region> <typer> [b h]`), och `ark.mjs` ritar
  monsterarket.
- Ta bort den här filen före merge till master.
