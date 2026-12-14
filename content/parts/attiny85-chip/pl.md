<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ATtiny85** to malutki mikrokontroler w układzie z 8 wyprowadzeniami. Ma pięć pinów wejścia/wyjścia, o numerach od 0 do 4, i uruchamia Programy w C lub Pythonie na własnym zegarze 8 MHz.

Piny 0, 1 i 4 potrafią robić PWM, a piny 2, 3 i 4 potrafią odczytywać napięcia analogowe. Nie ma portu szeregowego, a przez I2C rozmawia za pomocą sprzętu USI, z biblioteką **TinyWireM** zamiast Wire.

Daj mu 5 V na VCC (pin 8) i GND na pin 4, a jego Program ruszy.
