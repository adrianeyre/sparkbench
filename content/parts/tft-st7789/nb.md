<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **TFT-skjerm** viser alle farger. Denne er 1,3 tommer bred, kvadratisk, med 240 ganger 240 piksler på et IPS-panel, så den ser skarp ut fra alle vinkler.

Den snakker over SPI på SCL (klokken) og SDA (dataene). DC sier om det er kommando eller data, og RES starter den på nytt. Denne modulen har **ingen CS-pinne**, så den lytter alltid: den kan ikke dele SPI-ledningene sine med en annen enhet. BLK slår av bakgrunnslyset når den trekkes lav; står den åpen, er lyset på.

Hver piksel er en 16-bits RGB565-farge. IPS-paneler trenger kommandoen "invert" for å vise ekte farger, og den sender biblioteket for deg.

Den brukes til lyse målere, urskiver og bilder.
