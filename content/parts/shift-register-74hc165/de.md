<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **74HC165** ist ein Schieberegister, das über drei Pins der Platine acht Eingänge liest. Ziehst du SH/LD̄ auf LOW, werden die Pegel an A bis H im selben Moment in den Chip kopiert. Ist SH/LD̄ wieder HIGH, schiebt jede steigende Flanke an CLK jedes Bit eine Stelle in Richtung QH, sodass die Platine sie nacheinander an einem einzigen Pin liest.

Er ist ein Chip mit 16 Pins und wird mit 2 bis 6 V versorgt. CLK INH muss LOW sein, damit der Takt wirkt; Q̄H gibt dasselbe Bit invertiert aus. SER füllt das Register vom anderen Ende her: Verbinde es mit QH eines zweiten 74HC165, und die Platine liest sechzehn Eingänge auf einmal.

Jeder Eingang braucht einen eindeutigen Pegel, daher kommen Taster mit einem Pull-up- oder Pull-down-Widerstand. Er eignet sich für Tasterfelder, DIP-Schalter-Einstellungen und Tastaturen. In C liest `shiftIn` ein Byte; in MicroPython taktest du es mit `machine.Pin`.
