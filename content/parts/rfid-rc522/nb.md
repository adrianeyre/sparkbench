<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**RC522 RFID-leseren** leser kort og nøkkelringer holdt noen centimeter unna, med radio på 13,56 MHz. Kobbersløyfen rundt kortet er antennen. Hvert kort har en unik ID, UID-en, som et kort leser over SPI for å skille ett kort fra et annet.

Kortene er MIFARE Classic 1K: i tillegg til UID-en har hvert 1 KB minne i 64 blokker på 16 byte. Et program kan lese og skrive blokkene når det har gitt riktig nøkkel, så et kort kan bære et navn, en saldo eller en teller. Blokk 0 har UID-en og kan ikke endres.

I simulatoren holder Stimulus-en **Brikke ved leseren** kortet, nøkkelringen eller et ukjent kort mot leseren, eller ingen. Hver har sin egen UID, og det et program skriver til et kort blir værende på det resten av kjøringen.

Den går bare på 3,3 V: 5 V på 3.3V-pinnen skader den. SDA-pinnen er SPI-brikkevalget.

Den passer til dørlåser, innsjekking og alt som åpner seg for riktig kort.
