<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **misuratore digitale da pannello** mostra volt e ampere nello stesso momento: i volt sulla riga in alto in rosso, gli ampere sulla riga in basso in blu. Legge fino a 100 V e 10 A.

Ha bisogno della sua alimentazione: da 4,5 a 30 V su VCC, con GND al negativo dell'alimentazione. V+ va alla tensione che vuoi misurare. Per la corrente, il negativo del carico va a LOAD: la corrente passa in un minuscolo shunt interno fino a GND, e lo strumento legge la piccola tensione ai suoi capi.

Fa una nuova lettura circa tre volte al secondo.

Si usa per mostrare insieme la tensione e la corrente di un alimentatore.
