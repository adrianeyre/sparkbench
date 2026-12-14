<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **vridenkoder** är en ratt som vrids runt och runt utan ändstopp. Den klickar när den vrids. Varje klick är ett **steg**.

Inuti finns två brytarkontakter. När du vrider ett klick går pinnarna CLK och DT LÅGA och tillbaka HÖGA, den ena strax före den andra. Vilken som ändras först talar om för Programmet åt vilket håll du vred. Det kallas en **kvadratursignal**. Kortet har 10 kΩ pull-up på CLK och DT, så koppla + och GND också.

Tryck ner ratten så kopplas SW-pinnen till GND. SW har ingen pull-up, så använd INPUT_PULLUP.

På Arbetsbänken: dra i ratten eller scrolla över den under en Körning för att vrida ett klick i taget. Encoder-biblioteket räknar fyra steg för varje klick.
