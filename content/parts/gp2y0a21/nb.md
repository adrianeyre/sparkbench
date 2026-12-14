<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GP2Y0A21** er en infrarød avstandssensor. Det ene vinduet sender ut en infrarød stråle; det andre ser hvor det reflekterte punktet lander, og vinkelen forteller hvor langt unna objektet er. Den gjør det om til en spenning på Vo: omtrent 0,4 V ved 80 cm, stigende til omtrent 2,3 V ved 10 cm og til toppen på omtrent 3,1 V ved 7 cm.

Kurven er ikke en rett linje: spenningen følger omtrent én delt på avstanden, så et kort gjør den om til centimeter med en formel eller en tabell. Måleområdet er 10 til 80 cm. Nærmere enn omtrent 7 cm faller spenningen igjen, så et veldig nært objekt ser ut som det er lenger unna. Hold ting utenfor det området, eller monter sensoren litt inn fra kanten på roboten.

Den har tre pinner, Vo, GND og VCC, og går på omtrent 5 V. Les Vo med analogRead. Den passer til hindringsdeteksjon for roboter, veggfølging og automatiske kraner.
