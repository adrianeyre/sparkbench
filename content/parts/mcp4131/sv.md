<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP4131** är en digital potentiometer. Den har en motståndsbana från P0A till P0B och en släpkontakt, P0W, som glider längs den, precis som en vridratt. Ett kort flyttar släpkontakten via SPI i stället för en hand. Det finns 129 lägen: 0 sätter släpkontakten vid P0B och 128 vid P0A, och den startar i mitten. Hela banan är 5 kΩ, 10 kΩ, 50 kΩ eller 100 kΩ, vald med delens inställning Resistans.

Det är ett chip med 8 stift. CS, SCK och SDI/SDO är dess SPI-stift, och VSS och VDD matar det från 1,8 V till 5,5 V. För att ställa släpkontakten, dra CS LÅG och skicka två byte: 0x00, sedan läget. En enda byte 0x04 flyttar den ett steg upp, och 0x08 ett steg ner. Banans ändar måste hålla sig mellan VSS och VDD.

Använd den där ett program ska vrida på ratten: en volymkontroll, en skärms kontrast eller en förstärkares förstärkning.
