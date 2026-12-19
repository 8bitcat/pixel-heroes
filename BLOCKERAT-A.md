# Blockerat, grupp A (19 dec, rapport 2)

## p209 Anpassade produktsidor: sökorden
- **Jag försökte** koppla sökorden till de tre sidorna (`POST /v1/appCustomProductPageLocalizations/{id}/relationships/searchKeywords`, legendary/scroll/loot, tower och tactics).
- Apple svarar 409 STATE_ERROR.NO_RELEASED_LOCALIZATION. Sökord kan kopplas först när appen har en släppt version.
- **Det här är klart:** sidorna Legendary skills, The Endless Tower och Guild tactics finns i App Store Connect. Varje sida har reklamtext på 15 språk och egen bildordning. Texter, bildordning och sökord står i asc/cpp-texter.json.
- **Förslag:** när 1.0 är ute, kör `node asc/asc-cpp.mjs skapa` igen. Verktyget hoppar över det som redan är gjort och kopplar sökorden. Skicka sedan in sidorna till granskning.
