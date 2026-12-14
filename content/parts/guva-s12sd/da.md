<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GUVA-S12SD** er en sensor for ultraviolet lys. Dens fotodiode er lavet af galliumnitrid, som kun reagerer på UV-A- og UV-B-lys (ca. 240 til 370 nm), så almindelige lamper og synligt sollys ikke snyder den. En operationsforstærker på printet gør dens lillebitte strøm til en spænding.

Printet har tre ben: GND, VCC og OUT. Det kører på 2,5 V til 5 V. OUT giver ca. **0,1 V for hvert trin på UV-indekset**, så en måling på 0,5 V betyder UV-indeks 5. Et board læser den med `analogRead`; der er intet bibliotek at lære.

Den passer til UV-indeksmålere, solcremepåmindere og vejrstationer.
