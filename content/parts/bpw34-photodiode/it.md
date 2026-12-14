<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **fotodiodo BPW34** è un sensore di luce piatto con una grande finestra quadrata. La luce che ci cade sopra produce una piccola corrente.

Collegalo al contrario: il catodo (K) al + e l'anodo (A) tramite una resistenza a GND. Così la sua corrente cresce con la luce. In una stanza luminosa è circa 70 µA. Con 10 kΩ, sono circa 0,7 V ai capi della resistenza, che analogRead può misurare.

Da solo, senza niente altro nel circuito, produce circa 0,35 V in piena luce, come una minuscola cella solare.

Sul banco, trascinalo su o giù durante un'esecuzione per cambiare la luce.
