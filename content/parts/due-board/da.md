<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **board i Due-stil** er et stort, hurtigt board bygget omkring SAM3X8E, en 32-bit ARM-chip, der kører på 84 MHz. Det har samme benlayout som boardet i Mega-stil, men det arbejder ved **3,3 V**: et 5 V-signal på et ben ødelægger det.

Det har 12 analoge indgange, A0 til A11, og to **DAC**-ben, DAC0 og DAC1. En DAC (digital-til-analog-konverter) giver en ægte, jævn spænding, ikke en PWM-puls: analogWrite på et DAC-ben sætter et niveau mellem ca. 0,55 V og 2,75 V.

Dets indbyggede USB-port lader det opføre sig som et tastatur eller en mus. Giv det strøm fra USB eller med 7–12 V på VIN.
