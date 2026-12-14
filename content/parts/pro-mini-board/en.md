<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **Pro Mini-style board** is a tiny board built around the ATmega328P, the same chip as the Uno-style board, but with no USB socket and no USB-to-serial chip. That keeps it small and cheap for builds where the board stays inside.

To upload a Program or use the Serial monitor, wire a **USB-serial adapter** to its six-pin programming header: the adapter's TXD to the board's RXI, its RXD to the board's TXO, and GND to GND. Without one, the board's Serial text goes nowhere.

Power it with a steady 5 V or 3.3 V on VCC, or with 6–12 V on RAW through its own regulator. Its Setting picks 5 V or 3.3 V. Over 5.5 V on VCC, over 12 V on RAW, or power the wrong way round damages it.
