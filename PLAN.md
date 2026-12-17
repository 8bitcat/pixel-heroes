# Pixel Heroes: Guild Battles – plan

## Namn
- **«Pixel Heroes» är upptaget.** App Store Connect svarade 17 dec «The App Name you entered is already being used» (ett
  annat konto har namnet reserverat, fast inget släppt spel heter exakt så).
- **Appen heter «Pixel Heroes: Guild Battles»**, som var reservnamnet i idén. Den är skapad i App Store Connect med
  Apple ID **6848614609**, bundle-id `io.eightbitcat.pixelheroes` och SKU `pixelheroes`. Namnet visas på alla språk.
- I spelet står «Pixel Heroes» som titel. Undertiteln i App Store är «Turn-based guild RPG».

## Vad spelaren gör
Du driver ett litet hjältegille i gränsstaden Lanternfall. Bybor, sjöfolk och eremiter spikar upp uppdrag på tavlan.
- **Välj och sätt ihop:** du väljer en lapp och sätter ihop en grupp på tre hjältar.
- **Strid direkt:** när du skickar ut gruppen hamnar du direkt i en turbaserad strid. Hjältarna står till höger och
  monstren till vänster, och en turordning syns överst.
- **Varje hjälte har fem val:** Anfall, Färdighet (trollformler som helar, skyddar och ger buffar, eller
  specialattacker), Försvar (sköld), Föremål (drycker) och **Genombrott**. Genombrottet är hjältens egen
  specialattack, och den laddas när hjälten slår och tar skada.
- **Vinsten:** du får guld, erfarenhet och byte direkt. Sedan vandrar gruppen hem på en riktig timer och kan inte
  skickas ut igen förrän den är hemma.
- **Utrustningen syns:** vapen, rustning och amulett syns på figuren och ändrar värdena i striden.
- **Allt annat som i Bramblegate Guild:** gillesalen, rekryter vid dörren, marknaden, gillets uppgraderingar, rykte som
  öppnar fem områden på kartan, veckouppdrag i tre delar, kuriosahyllan, fanor och husdjur, dagens uppgifter,
  prestationer, dagens gåva i sju dagar, svit, kompisar som lånar ut hjältar, notiser, köp och statistik.

## Tre skäl att komma tillbaka
1. **Hemvägen är en riktig timer.** Grupperna vandrar hem medan du är borta, och notisen säger till när de är tillbaka
   och redo för nästa strid. Fler bord ger fler grupper ute samtidigt.
2. **Tavlan får nya lappar varje dag,** och veckouppdraget har en berättelse i tre delar med en boss i sista delen.
   Dagens tre uppgifter och dagens gåva (sju kort, förlåtande svit) väntar varje dag.
3. **Hjältarna växer synligt.** Nya nivåer ger nya färdigheter, och ny utrustning syns på figuren. Rykte öppnar nya
   områden med egna monster, och kompisarnas hjältar kan följa med som fjärde man och skicka tackguld.

## Vad som kostar pengar (USD, USA som basland)
| Köp | Pris | Innehåll | Visas |
|---|---|---|---|
| Hemvägsrulle / Homeward Scroll (förbrukas) | $0.99 | Alla grupper på hemväg är hemma direkt | När en grupp har mer än 10 minuter kvar |
| Startpaket / Starter Pack | $1.99 | En skälm, ett extra bord för alltid, 500 guld och 3 drycker | En gång efter första vinsten mot ett svårt uppdrag, från session 3, i 72 timmar |
| Tredje fanan / Third Banner | $4.99 | Ytterligare en grupp kan vara ute samtidigt, för alltid (Populärast) | När alla bord är upptagna och tavlan har lappar |
| Askvidderna / Cinder Wastes Map | $9.99 | Öppnar Askvidderna och bärsärken direkt | På kartan vid det låsta området |
| Himlaruinerna / Skyreach Map | $4.99 | Öppnar Himlaruinerna (kartans sida 2) och himlabarden Lio | På kartans sida 2 och på det låsta området |
| Lyktpaketet / Lantern Pack | $1.99 | Fanan Stjärnnatten, en snöuggla vid brasan och 300 guld | I salens utsmyckning (Lyktfesten) |
| Hjältekronan / Hero’s Crown | $19.99 | Alla områden och klasser, dubbelt guld och en guldfana i salen (Bäst värde) | Överst i butiken som jämförelse |

Game Center i 1.0: 16 utmärkelser och två topplistor (Flawless Victories, Quests Won).

Inga annonser och inga slumpdragningar. Allt kan låsas upp genom att spela, och köpen ger tid och platser.

## Stil
Pixel i Drömgården-stilen (`rules/pixelstil.md`, `kit.js`): 1 bildpunkt = 1 spelpixel i heltalsskala, ljus uppifrån
vänster, sel-out-kontur och varma ramper.
- **Större figurer än i Bramblegate:** hjältarna är 24×32 bildpunkter i striden. Vapnet ritas i handen, och rustningen
  ändrar figuren efter typ och nivå.
- **Egna menyer:** nattblå stenpaneler med mässingsram och kristallhörn, i stället för Bramblegates pergament i träram.
- **Skillnad mot Dawnkeep Heroes:** det spelet har detaljerad, icke-pixlad grafik. Pixel Heroes är pixelvarianten och
  har en egen värld med egna namn.
