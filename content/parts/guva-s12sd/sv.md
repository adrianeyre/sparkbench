<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GUVA-S12SD** är en sensor för ultraviolett ljus. Dess fotodiod är gjord av galliumnitrid, som bara reagerar på UV-A- och UV-B-ljus (ungefär 240 till 370 nm), så vanliga lampor och synligt solljus lurar den inte. En operationsförstärkare på kortet gör om dess pyttelilla ström till en spänning.

Kortet har tre stift: GND, VCC och OUT. Det går på 2,5 V till 5 V. OUT ger ungefär **0,1 V för varje steg på UV-index**, så ett värde på 0,5 V betyder UV-index 5. Ett kort läser den med `analogRead`; det finns inget bibliotek att lära sig.

Den passar för UV-indexmätare, påminnelser om solkräm och väderstationer.
