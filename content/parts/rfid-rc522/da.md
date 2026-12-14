<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**RC522 RFID-læseren** læser kort og nøglebrikker, der holdes få centimeter væk, med radio på 13,56 MHz. Kobbersløjfen rundt om printet er dens antenne. Hvert kort har et unikt ID, dets UID, som et kort læser over SPI for at kende ét kort fra et andet.

Kortene er MIFARE Classic 1K: Udover UID'et har hvert 1 KB hukommelse i 64 blokke på 16 bytes. Et Program kan læse og skrive blokkene, når det har givet den rigtige nøgle, så et kort kan bære et navn, en saldo eller en tæller. Blok 0 rummer UID'et og kan ikke ændres.

I simulatoren holder stimulusen **Tag ved læseren** kortet, nøglebrikken eller et ukendt kort hen til læseren, eller ingen. Hver har sit eget UID, og det, et Program skriver til et kort, bliver på det resten af kørslen.

Den kører kun på 3,3 V: 5 V på dens 3.3V-pin ødelægger den. Dens SDA-pin er SPI-chipvalget.

Den passer til dørlåse, login og alt, der åbner for det rigtige kort.
