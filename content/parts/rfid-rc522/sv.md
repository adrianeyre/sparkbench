<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**RFID-läsaren RC522** läser kort och nyckelbrickor som hålls några centimeter bort, via radio på 13,56 MHz. Kopparslingan runt kortet är dess antenn. Varje kort har ett unikt ID, dess UID, som ett kort läser över SPI för att skilja ett kort från ett annat.

Korten är MIFARE Classic 1K: förutom UID har varje kort 1 KB minne i 64 block om 16 byte. Ett Program kan läsa och skriva blocken när det har gett rätt nyckel, så ett kort kan bära ett namn, ett saldo eller en räknare. Block 0 innehåller UID och kan inte ändras.

I simulatorn håller Stimulus **Tagg vid läsaren** kortet, nyckelbrickan, ett okänt kort eller inget mot läsaren. Varje har sitt eget UID, och det ett Program skriver till ett kort stannar på det under resten av Körningen.

Den går bara på 3,3 V: 5 V på dess 3.3V-stift skadar den. Dess SDA-stift är SPI:s chipval.

Den passar för dörrlås, inloggning och allt som öppnas för rätt kort.
