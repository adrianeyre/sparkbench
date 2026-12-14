<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **FT232 USB-serial module** joins a board's serial Pins to the computer, like a CH340. Its Pins are in the standard FTDI order: GND, CTS, VCC, TXD, RXD, DTR.

TXD goes to the chip's RX, and RXD goes to its TX. Join the grounds.

DTR goes low when the computer opens the port. Through a 100 nF capacitor, it can reset an Arduino-style chip so that it starts its program again.

Set the baud rate in its Settings to match the program.
