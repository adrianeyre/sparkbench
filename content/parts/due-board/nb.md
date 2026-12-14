<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **Due-lignende kort** er et stort, raskt kort bygget rundt SAM3X8E, en 32-bits ARM-brikke som går på 84 MHz. Det har samme pinneoppsett som det Mega-lignende kortet, men det går på **3,3 V**: et 5 V-signal på en pinne ødelegger det.

Det har 12 analoge innganger, A0 til A11, og to **DAC**-pinner, DAC0 og DAC1. En DAC (digital-til-analog-omformer) gir en ekte, jevn spenning, ikke en PWM-puls: analogWrite på en DAC-pinne setter et nivå mellom omtrent 0,55 V og 2,75 V.

Den innebygde USB-porten lar det fungere som tastatur eller mus. Gi det strøm fra USB eller med 7–12 V på VIN.
