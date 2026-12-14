<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **interruttore ottico a forcella**, o fotointerruttore, ha una fessura in mezzo. Da un lato c'è un LED a infrarossi. Dall'altro lato c'è un fototransistor.

Collega A a 5 V tramite 220 Ω e K a GND. Collega C a un pin della scheda con una resistenza di pull-up da 10 kΩ, ed E a GND.

Quando la fessura è libera, la luce arriva al transistor e il pin si legge LOW. Quando c'è qualcosa nella fessura, la luce è bloccata e il pin si legge HIGH. Conta le fessure in una ruota che gira per misurarne la velocità.

Sul banco, impostalo come bloccato durante un'esecuzione.
