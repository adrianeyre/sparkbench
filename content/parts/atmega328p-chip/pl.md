<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ATmega328P** to mikrokontroler z Arduino Uno, sam, w układzie z 28 wyprowadzeniami. Uruchamia te same Programy, w C lub Pythonie, z tymi samymi numerami pinów D0 do D13 i A0 do A5.

Na płytce stykowej musisz dać mu to, co daje mu płytka Uno: 5 V na VCC (pin 7) i AVCC (pin 20), GND na piny 8 i 22 oraz rezystor podciągający 10 kΩ od RESET (pin 1) do 5 V.

Jego Ustawienie **Zegar** to **Wewnętrzny 8 MHz**, który niczego więcej nie potrzebuje, albo **Zewnętrzny kwarc**: wtedy potrzebuje kwarcu 16 MHz między XTAL1 a XTAL2 (piny 9 i 10) oraz kondensatora 22 pF od każdego z nich do GND.
