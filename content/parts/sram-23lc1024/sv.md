<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**23LC1024** är ett minneschip: 1 Mbit statiskt RAM, vilket är 131072 byte. Ett kort sparar byte i det och läser tillbaka dem via SPI. Som allt RAM glömmer det allt när strömmen går.

Det är ett chip med 8 stift som går på 2,5 V till 5,5 V. CS, SCK, SI och SO är dess SPI-stift. **HOLD** måste kopplas HÖG, annars pausar chipet och bryr sig inte om klockan. För att skriva drar du CS LÅG och skickar 0x02, en adress på tre byte, sedan datan. För att läsa skickar du 0x03 och adressen, och fortsätter sedan klocka för att få tillbaka bytena. I sitt vanliga sekventiella läge räknar adressen upp av sig själv, så ett långt block av byte går i ett enda meddelande.

Det ger ett litet kort mycket mer minne än det har inuti, för ljudsampel, skärmbuffertar eller en logg med värden.
