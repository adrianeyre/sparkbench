<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **modulo IRF520** è un MOSFET su una piccola scheda. Accende e spegne un motore, una lampada o una striscia LED.

Collega SIG a un pin della scheda e GND a GND. Collega la tua alimentazione a VIN e GND, e il carico a V+ e V−.

L'IRF520 ha bisogno di circa 5 V su SIG per accendersi del tutto. Da una scheda a 3,3 V si accende appena: passano solo pochi milliampere e il motore si muove a malapena. Per una scheda a 3,3 V, usa invece un MOSFET a livello logico.

Il suo LED mostra quando SIG è acceso.
