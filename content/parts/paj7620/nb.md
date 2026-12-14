<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PAJ7620** er en bevegelsessensor for håndbevegelser. En infrarød LED lyser på hånden din, og et bitte lite kamera med egen prosessor ser på den, omtrent 5 til 15 cm unna. Den kjenner igjen ni bevegelser: opp, ned, venstre, høyre, mot, bort, en sirkel med klokka, en sirkel mot klokka og en vinking.

Kortet har fem pinner: VCC, GND, SCL, SDA og INT. Regulatoren lar den gå på 3,3 V eller 5 V. Den svarer på I2C-adresse 0x73, og INT går lav hver gang den ser en bevegelse, så kortet kan spørre hvilken.

Den passer til berøringsfrie brytere, lamper og musikkspillere du styrer ved å vinke med hånden.
