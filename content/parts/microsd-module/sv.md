<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MicroSD-kortmodulen** håller ett microSD-kort så att ett kort kan spara filer på det, till exempel en logg med avläsningar med några sekunders mellanrum. Ett kort pratar med minneskortet över SPI: SCK, MOSI, MISO och CS. Filer du skriver visas i panelen **SD card** medan Körningen pågår, där du kan läsa eller ladda ner dem.

Den sitter på ett litet blått kort med en sexpolig stiftlist: GND, VCC, MISO, MOSI, SCK och CS. Ett minneskort behöver 3,3 V, så kortet har en regulator och en nivåväxlare. Ge VCC 5 V: på 3,3 V hänger regulatorn inte med och minneskortet förblir tyst. Ingångsstiften tar 5 V-signaler, och MISO svarar med 3,3 V, vilket 5 V-kort fortfarande läser som hög.

Minneskortet här är låtsas: det har ett FAT-liknande filsystem som lever i Körningen. Tryck **Återställ** så är kortet tomt igen. Att ta ut kortet eller bryta strömmen behåller dess filer. Ett minneskort skrivs i block om 512 byte, så text når det när filen töms (flush) eller stängs.
