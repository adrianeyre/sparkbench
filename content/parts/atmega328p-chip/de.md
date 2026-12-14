<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **ATmega328P** ist der Mikrocontroller eines Arduino Uno, allein in einem Chip mit 28 Pins. Er führt dieselben Programme aus, in C oder Python, mit denselben Pin-Nummern D0 bis D13 und A0 bis A5.

Auf einer Steckplatine musst du ihm geben, was ihm sonst die Platine des Uno gibt: 5 V an VCC (Pin 7) und AVCC (Pin 20), GND an Pin 8 und 22 und einen 10-kΩ-Pull-up von RESET (Pin 1) nach 5 V.

Seine Einstellung **Takt** ist **Intern 8 MHz**, das braucht nichts weiter, oder **Externer Quarz**: Dann braucht er einen 16-MHz-Quarz zwischen XTAL1 und XTAL2 (Pin 9 und 10), mit je einem 22-pF-Kondensator von jedem nach GND.
