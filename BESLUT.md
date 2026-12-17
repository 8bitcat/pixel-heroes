# Beslut – Pixel Heroes: Guild Battles (Carl frågas inte – rekommenderat val, en rad per beslut)

**Apple ID 6848614609** («Pixel Heroes: Guild Battles», bundle io.eightbitcat.pixelheroes, App ID 3M424UJ72G, SKU pixelheroes).

## 17 dec
- 2026-12-17 Startsignal från Kontrolltornet (IDE.md). Repot skapades först (1e299f7).
- 2026-12-17 Mappen ligger kvar på D: i stället för C: med junction (rules/appstore.md säger NVMe). VS Code-fönstret och sessionen står i mappen, och Windows låter inte en öppen mapp flyttas. Rekommenderat: flytta när fönstret är stängt (robocopy till C:\GamesProjects\pixel-heroes + mklink /J). Inget annat beror på var den ligger.
- 2026-12-17 Namnet: «Pixel Heroes» var upptaget i App Store Connect («already being used» av ett annat konto). Appen skapades som «Pixel Heroes: Guild Battles», reservnamnet i idén. Ikonnamnet på hemskärmen är «Pixel Heroes».
- 2026-12-17 App ID skapat via ASC API med Push Notifications, In-App Purchase och Game Center. DSA traderAppOverride = false (syns i EU).
- 2026-12-17 Skalet tas från Bramblegate Guild master 96a7a77 (git archive, ingen annans ocommittade ändring): köp (StoreKit 2), notiser, stats8, betygsfråga, kompisserver, självuppdatering, hemmabygge (ios-linux), ASC-verktyg, 15 språk. Identiteten bytt: bundle, Apple ID, server pixelheroes.8bitcat.io, GitHub 8bitcat/pixel-heroes, statistiknamn och sparnycklar `pixelheroes`.
- 2026-12-17 Egen värld och egna namn i stället för Bramblegates: staden Lanternfall, fem nya områden, nya klasser, uppdrag, monster, föremål och berättelser. Två nästan likadana spel från samma konto riskerar avslag enligt Apples regel 4.3 (spam), och idén vill att Pixel Heroes ska vara ett eget spel.
- 2026-12-17 Striden är turbaserad med en synlig turordning överst. Hjältarna agerar i tur efter fart. Rundbaserad strid (alla väljer, sedan körs rundan) och laddmätare i realtid valdes bort: turordningen är lättast att läsa på en telefon och fungerar när appen stängs mitt i striden (läget sparas).
- 2026-12-17 Gruppen slåss direkt när den skickas ut, och belöningen kommer direkt efter vinsten. Sedan vandrar gruppen hem på en riktig timer (2 min–2 h), och borden räknas som i Bramblegate. Det håller kvar «gruppen är hemma»-notisen, borden och hemvägsrullen utan att motorn räknar fram utgången.
- 17 dec: Stridsbalansen provkörd med `tools/stridsim.mjs` (automatisk strid, 120–200 strider per område och svårighet). På rätt nivå vinner gruppen 86–100 %, två nivåer under blir 4–5-stjärniga uppdrag svåra (48–90 %). Rekommenderat: hellre lite för snällt i början än att nya spelare förlorar sin första strid.
- 17 dec: Skademodellen är A²/(A+F) (anfall mot försvar) i stället för en fast subtraktion, så att låga nivåer inte gör 1 i skada och höga inte blir odödliga. Magi tar 70 % av försvaret, svag punkt ×1,6, tål ×0,5, fullträff ×1,6.
- 17 dec: Genombrottet laddas när hjälten slår (4–10), blir träffad (andel av livet ×90) och när en vän faller (+18). Amuletten laddar snabbare. Det ger ett genombrott ungefär var tredje–fjärde strid för varje hjälte, oftare i bossstrider.
- 17 dec: Fly = ingen belöning och lappen är borta, men ingen blir skadad. Förlust = 25 % guld och halv erfarenhet, hjältarna vilar 6 min × svårighet (halveras av sjukstugan). Rekommenderat: att förlora ska kännas men aldrig stoppa spelet.
- 17 dec: Hemvägen efter striden är kortare än gillets resor (2–5 min för 1 stjärna, 60–120 min för 5), eftersom spelaren redan har spelat striden. Bordet (fanan) är upptaget tills gruppen är hemma, och hemfärdsrullen ($0.99) tar hem alla direkt.
- 17 dec: Auto-knappen finns från början och kommer ihåg valet. Den gör en enkel men vettig taktik (helar, skyddar, slår på svaga punkter), så spelare som bara vill se striden kan det.
- 17 dec: Klasserna bär bara sina sorter (väktare: klinga och tung rustning, magiker och präst: stav och kåpa osv.). Utrustningen syns på figuren och ändrar värdena i striden.
- 17 dec: Spara under striden: hela striden ligger i S.battle och sparas efter varje handling, så appen kan stängas mitt i och startar i striden igen.
- 2026-12-17: Game Center tas bort ur 1.0 (rättighet, plugin och knapp). Prestationerna finns kvar i spelet. Game Center kräver att prestationer och topplistor skapas i App Store Connect först, och det kan komma i en senare version. Versionen sätts till 1.0.0.
