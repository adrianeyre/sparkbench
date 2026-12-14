<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MicroSD-kortmodulen** holder et microSD-kort så et kort kan lagre filer på det, som en logg over målinger hvert par sekunder. Kortet snakker med microSD-kortet over SPI: SCK, MOSI, MISO og CS. Filene du skriver vises i **SD card**-panelet mens kjøringen pågår, der du kan lese dem eller laste dem ned.

Den sitter på et lite blått kort med en sekspinners kontakt: GND, VCC, MISO, MOSI, SCK og CS. Et microSD-kort trenger 3,3 V, så modulen har en regulator og en nivåomformer. Gi VCC 5 V: på 3,3 V klarer ikke regulatoren seg, og kortet forblir stille. Inngangspinnene tåler 5 V-signaler, og MISO svarer med 3,3 V, som 5 V-kort fortsatt leser som høy.

Kortet her er tilgjort: det har et FAT-lignende filsystem som lever i kjøringen. Trykk **Nullstill**, og kortet er tomt igjen. Å ta ut kortet eller kutte strømmen beholder filene. Et kort skrives i blokker på 512 byte, så tekst kommer dit når filen tømmes (flush) eller lukkes.
