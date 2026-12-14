<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **IR-modtager** opfanger det usynlige infrarøde (IR) lys fra en fjernbetjening. Den lytter kun efter lys, der flimrer 38.000 gange i sekundet (38 kHz), så sollys og lamper ikke snyder den. Den fjerner flimmeret og giver dig kun mønsteret af udbrud.

Den er en lille sort kuppel på tre ben. Med kuplen mod dig er benene OUT, GND og VCC, i den rækkefølge. Den virker fra 2,7 V til 5,5 V. OUT ligger HØJ og går LAV, så længe hvert udbrud varer, så den er **aktiv lav**.

En fjernbetjening sender en **IR-besked** i NEC-koden. Den begynder med et 9 ms udbrud og en 4,5 ms pause. Så kommer 32 bits: adressen, adressen vendt om, kommandoen og kommandoen vendt om. Korte pauser mellem udbrud betyder 0, og lange pauser betyder 1. Mens en tast holdes nede, sender fjernbetjeningen i stedet en kort gentagelseskode.

På Værkbænken hører hver IR-modtager, der ikke er tildækket, hver IR-besked, så du behøver ikke pege på noget. Sæt kryds ved dens indstilling **Tildækket** for at lægge en hånd over den: Så hører den ingenting.

Brug den til at styre lamper, robotter og menuer med en fjernbetjening eller til at lade ét board sende beskeder til et andet med en infrarød LED.
