<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PCF8574** ger ett kort åtta stift till, **P0** till **P7**, över I2C. Kortet skriver en byte för att ställa alla åtta på en gång och läser en byte för att se dem alla.

Ett stift satt till 0 drar hårt mot jord, så det kan ta emot strömmen från en lysdiod kopplad från matningen. Ett stift satt till 1 är bara ett svagt pull-up, så en knapp till jord kan dra det lågt, och kortet läser det som en ingång. Därför börjar varje stift på 1 och därför lyser lysdioder på det när stiftet är 0.

**A0**, **A1** och **A2** bestämmer adressen från 0x20 till 0x27, så åtta kan dela en buss. **INT** går låg när en ingång ändras, tills kortet läser stiften. Det går på 2,5 V till 6 V.

Det är chippet på ryggkortet bakom de flesta teckendisplayer (LCD), och används för extra knappar, lysdioder och knappsatser.
