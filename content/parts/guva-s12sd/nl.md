<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **GUVA-S12SD** is een sensor voor ultraviolet licht. Zijn fotodiode is gemaakt van galliumnitride, dat alleen reageert op UV-A- en UV-B-licht (ongeveer 240 tot 370 nm), dus gewone lampen en zichtbaar zonlicht kunnen hem niet voor de gek houden. Een opamp op het printje maakt van zijn piepkleine stroom een spanning.

Het printje heeft drie pinnen: GND, VCC en OUT. Het werkt op 2,5 V tot 5 V. OUT geeft ongeveer **0,1 V voor elke stap van de UV-index**, dus een meting van 0,5 V betekent UV-index 5. Een board leest hem met `analogRead`; er is geen bibliotheek om te leren.

Hij past bij UV-indexmeters, zonnebrandherinneringen en weerstations.
