<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **NOR gate** means "not OR". Its output is high only when both inputs are low. The 74HC02 chip holds four of them.

It is a 14-pin chip with a notch or dot marking pin 1, plus power and ground pins. Its pin layout differs from most other gate chips, with outputs before inputs, so check the pins carefully.

Like NAND, NOR is a universal gate. Two NOR gates wired together make the classic set-reset latch, which remembers which input was pressed last.
