<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **commutatore contraves BCD** mostra una cifra da 0 a 9. Clicca il + o il − per cambiarla. I suoi quattro pin danno la cifra come numero binario: pin 1, pin 2, pin 4 e pin 8.

Ogni bit acceso collega il suo pin al pin comune C. Collega C a GND e usa INPUT_PULLUP, così un bit acceso si legge LOW.

Somma i valori dei pin che si leggono LOW per avere la cifra. Per 6, i pin 2 e 4 si leggono LOW.
