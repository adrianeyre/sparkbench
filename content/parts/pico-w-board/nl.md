<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **Pico W-achtig board** is het Pico-achtige board met wifi erbij. Het heeft dezelfde RP2040-chip, dezelfde 40 pinnen in dezelfde volgorde en dezelfde 3,3 V-logica, plus een wifichip onder een klein metalen kapje, met de antenne op het uiteinde van het board geprint.

Zijn eigen led zit aan de wifichip, niet aan de RP2040. In MicroPython laat je hem branden met `Pin("LED")`; `Pin(25)` doet niets wat je kunt zien. Houd 5 V-signalen uit de buurt van zijn pinnen.

Gebruik het voor MicroPython- of C-projecten die via wifi praten: sensormetingen naar een server sturen en ze op een ander board weer teruglezen. In Sparkbench is het netwerk een nepnetwerk in je browser.
