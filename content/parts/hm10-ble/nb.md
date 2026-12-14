<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HM-10** er en seriell modul for Bluetooth Low Energy (BLE, eller Bluetooth 4.0). Som HC-05 sender den den serielle porten til et kort videre på 9600 baud til en telefon, eller til en annen HM-10, men den bruker den nyere lavenergi-typen Bluetooth, som telefoner snakker med gjennom apper, og som bruker mye mindre strøm.

Fordi BLE er en annen type radio, kan ikke en HM-10 koble seg til en HC-05 eller en HC-06. Den har seks pinner: STATE (HIGH mens den er koblet til), VCC, GND, TXD, RXD og BRK. Trekker du BRK LOW, brytes koblingen. VCC tåler 3,6 til 6 V, og RXD og TXD er 3,3 V, så TX fra et 5 V-kort trenger en spenningsdeler.

Den svarer på AT-kommandoer mens ingenting er koblet til: `AT+NAME?` gir OK+NAME: og navnet, og `AT+ROLE1` gjør den til en sentral (master) som kobler seg til en annen HM-10 med samme navn. Den passer til telefonapper og batteriprosjekter.
