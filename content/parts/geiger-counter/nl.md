<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **geigerteller** telt ioniserende straling. Zijn lange glazen geiger-müllerbuis is gevuld met gas op 400 V: elk deeltje dat erdoorheen gaat, maakt een piepkleine lawine van stroom, en het printje maakt daar een klik op zijn zoemer van, een knipper van zijn led en een puls op zijn uitgang.

Zijn rij van drie pinnen heeft GND, 5V en VIN. Ondanks de naam is VIN de uitgang: hij is omhooggetrokken en wordt voor elke tel ongeveer 100 µs laag. Sluit hem aan op een pin van het board en tel de dalende flanken met een interrupt. Tellen komen willekeurig: ongeveer 151,5 per minuut voor elke µSv/h, dus achtergrondstraling (ongeveer 0,1 µSv/h) geeft zo'n 15 per minuut.

Stel tijdens het draaien het **Stralingsniveau** in µSv/h in.
