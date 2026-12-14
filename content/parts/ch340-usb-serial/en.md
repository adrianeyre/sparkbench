<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **CH340 USB-serial module** joins a board's serial Pins to the computer. Plug it into USB, and the Serial monitor shows what the board sends.

Cross the lines. The module's TXD goes to the board's RX, and its RXD goes to the board's TX. Join the grounds too.

Set the baud rate in its Settings to match the program. If they don't match, the text comes out as junk.

A jumper picks 5 V or 3.3 V logic. The 5V and 3V3 Pins can also power a small circuit from USB.
