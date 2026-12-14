<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GUVA-S12SD** er en sensor for ultrafiolett lys. Fotodioden er laget av galliumnitrid, som bare reagerer på UV-A- og UV-B-lys (omtrent 240 til 370 nm), så vanlige lamper og synlig sollys lurer den ikke. En operasjonsforsterker på kortet gjør den bitte lille strømmen om til en spenning.

Kortet har tre pinner: GND, VCC og OUT. Den går på 2,5 V til 5 V. OUT gir omtrent **0,1 V for hvert trinn på UV-indeksen**, så en måling på 0,5 V betyr UV-indeks 5. Et kort leser den med `analogRead`; det er ikke noe bibliotek å lære.

Den passer til UV-indeksmålere, påminnelser om solkrem og værstasjoner.
