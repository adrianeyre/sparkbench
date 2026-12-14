<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **USB-serial adapter** (often called an FTDI adapter, after one maker's chip) turns the computer's USB into a serial port. It lets you upload Programs to, and use the Serial monitor with, a board that has no USB of its own, such as the Pro Mini-style board.

Wire it across: the adapter's **TXD** (what it sends) to the board's RX, its **RXD** (what it receives) to the board's TX, and **GND** to GND. Its VCC can power the board. A jumper Setting picks 5 V or 3.3 V for VCC and the signal levels: match the board, as 5 V into a 3.3 V board damages it.

Its DTR pin goes LOW when the computer opens the port, which resets the board ready for a new Program.
