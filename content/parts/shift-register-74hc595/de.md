<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **74HC595** ist ein Schieberegister, das drei Pins der Platine in acht Ausgänge verwandelt. Die Platine schickt ein Byte Bit für Bit: Sie setzt SER auf HIGH oder LOW und gibt dann einen Impuls auf SRCLK, und jeder Impuls schiebt jedes Bit eine Stelle weiter. Sind alle acht drin, kopiert ein Impuls auf RCLK sie im selben Moment auf die Ausgänge QA bis QH, sodass die LEDs nie flackern, während das nächste Byte hineinläuft.

Er ist ein Chip mit 16 Pins. VCC und GND versorgen ihn mit 2 bis 6 V. OĒ muss LOW sein, damit die Ausgänge arbeiten, und SRCLR̄ muss HIGH sein, sonst wird das Register leer gehalten. QH' ist das Bit, das am Ende herausfällt: Verbinde es mit SER eines zweiten 74HC595, takte beide zusammen, und drei Pins steuern sechzehn Ausgänge, oder mehr mit mehr Chips.

Jeder Ausgang kann über einen Widerstand eine LED treiben. Er eignet sich für LED-Reihen, 7-Segment-Ziffern, LED-Balkenanzeigen und Relaisplatinen. In C sendet `shiftOut` ein Byte; in MicroPython tut es der Treiber `sr_74hc595_bitbang`.
