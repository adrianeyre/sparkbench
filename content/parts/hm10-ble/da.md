<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HM-10** er et seriel Bluetooth Low Energy-modul (BLE, eller Bluetooth 4.0). Ligesom HC-05 sender det et boards serielle port ved 9600 baud videre til en telefon eller til en anden HM-10, men det bruger den nyere strømsparende slags Bluetooth, som telefoner taler med gennem apps, og som bruger langt mindre strøm.

Fordi BLE er en anden slags radio, kan en HM-10 ikke forbinde sig til en HC-05 eller en HC-06. Den har seks ben: STATE (HIGH, mens den er forbundet), VCC, GND, TXD, RXD og BRK. Trækkes BRK LOW, afbrydes forbindelsen. VCC tager 3,6 til 6 V, og RXD og TXD er 3,3 V, så et 5 V-boards TX skal have en spændingsdeler.

Den svarer på AT-kommandoer, mens intet er forbundet: `AT+NAME?` giver OK+NAME: og dens navn, og `AT+ROLE1` gør den til en central (master), der forbinder sig til en anden HM-10 med samme navn. Den passer til telefonapps og batteriprojekter.
