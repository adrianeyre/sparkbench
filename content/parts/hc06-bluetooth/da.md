<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HC-06** er et seriel Bluetooth-modul, den enklere fætter til HC-05. Forbind det til et boards serielle port, så går det, boardet sender på TX, over Bluetooth til en telefon, og det, telefonen sender, ankommer på boardets RX, ved 9600 baud.

Det har fire ben (VCC, GND, TXD og RXD), hvor HC-05 har seks: der er ingen EN eller STATE. Det kan kun være slave, så det venter på, at en telefon eller en HC-05-master forbinder sig til det; det kan aldrig selv starte en forbindelse. VCC tager 3,6 til 6 V, og RXD og TXD arbejder ved 3,3 V, så et 5 V-boards TX går gennem en spændingsdeler (1 kΩ og 2 kΩ) til RXD.

Det svarer på AT-kommandoer, når intet er forbundet, uden nogen knap at trykke på. Dets svar har ingen linjeskift: `AT` giver OK, og `AT+NAMEROBOT` omdøber det og giver OKsetname. Det passer til telefonstyrede projekter, hvor boardet bare venter på at blive forbundet.
