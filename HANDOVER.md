# Överlämning – grenen forslag/rapport (worktree pixel-heroes-forslag), 17 dec 2026

## Läget nu
- **Carls beslut 17 dec: grafiken först.** Stridsgrafiken ska lyftas (stora detaljerade monster, en tecknad bakgrund
  per område, en stridspanel, tydligare hjältar) innan bygge 2 skickas. Rapportförslagen är pausade.
- **Ängsmarken är klar som prov** (commit 3ad2bc9). Carl har fått bilden före och efter samt monsterarket och **ska
  svara om stil och storlek är rätt**. Inget arbete pågår, och det finns inga bakgrundsjobb eller vakter.
- Bygge 2 (byggrad 157) står QUEUED och startas inte förrän Carl säger att grafiken räcker. Sessionen «Pixel Heroes»
  äger master och bygget.

## Klart på grenen (rebasad på master f3ced39)
- Rapportförslagen u2–u8, m3, m6, m8, m11, m12, m14 och a1–a8 (21 av 39, markerade i framsteg.mjs).
- Grafiken i Ängsmarken:
  - `js/monster.js`: skuggningshjälparna `boll`, `stav`, `gren`, `vinge` och `flytta`, samt sex nya monster (jelly,
    boar, goblin, bee, haygolem och bossen oak) med `face` för ikonen i turordningen.
  - `js/strid.js`: scenen fyller hela höjden. `SC` och `depthY` ger fötterna, och `drawMeadow` ritar lagren
    (`mClouds`, `mFar`, `mMid`, `mGround`). De andra områdena använder den gamla bilden, flyttad så att marken
    börjar där fältet börjar.

## Nästa steg (när Carl har svarat)
1. Rätta Ängsmarken om Carl vill ha något annorlunda.
2. Gör samma sak för Dystermyren, Vrakkusten, Sotödemarken och Himlaruinerna: monstren i `MON` (vanliga ca 30–56
   bildpunkter höga, bossar ca 100) och en egen bakgrund i stil med `drawMeadow`.
3. Bygg stridspanelen längst ner, där rutan mellan hjältelistan och knapparna i dag är tom.
4. Gör hjältarna tydligare (`js/hjaltar.js`). De ser små ut bredvid de nya monstren.
5. Efter det:
   - kör proven ett i taget: `node tools/stridprov.mjs sv`, `node tools/guideprov.mjs sv`, `node tools/vagprov.mjs` och
     `node tools/i18n-koll.mjs`,
   - rebasa på master och merga i samförstånd med «Pixel Heroes»,
   - säg till «Pixel Heroes» att bygge 2 kan starta.
6. De pausade rapportförslagen: a9, s1–s8 och p1–p6. p7 (festpasset) och p8 (reklamvideo) kräver Carls uttryckliga ja.

## Öppna frågor
- Carls omdöme om Ängsmarken före och efter (stil, storlek, mängden himmel).

## Bevis
- Skärmbilderna ligger i scratchpad `C:\Users\palss\AppData\Local\Temp\claude\s\460622900288\scratchpad\g\`
  (`fore-efter.png`, `ark1.png`, `efter-liten.png`).
- Skript i samma scratchpad: `shot.mjs` tar en stillbild av en strid med valda monster (`node shot.mjs <worktree> <ut>
  <region> <typer> [b h]`), och `ark.mjs` ritar monsterarket.
- Ta bort den här filen före merge till master.
