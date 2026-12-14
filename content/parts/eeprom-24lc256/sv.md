<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**24LC256** är ett EEPROM: det sparar 32 KB data, 32 768 byte, även utan ström. Ett kort skriver och läser det över I2C, med en tvåbytesadress för varje byte.

Det skriver i sidor om 64 byte. En skrivning som går förbi slutet av en sida lindas runt till början av samma sida. Efter varje skrivning är chippet upptaget i upp till 5 ms och svarar inte på bussen, så programmet måste vänta eller fråga igen.

**A0**, **A1** och **A2** bestämmer adressen från 0x50 till 0x57. Medan **WP** är HIGH ignorerar det skrivningar. Det går på 2,5 V till 5,5 V, och varje byte kan skrivas ungefär en miljon gånger.

Det används för att spara inställningar, rekord och loggade avläsningar genom ett strömavbrott.
