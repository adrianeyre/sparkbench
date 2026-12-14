<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **PCF8574** gives a board eight more Pins, **P0** to **P7**, over I2C. The board writes one byte to set all eight at once and reads one byte to see them all.

A Pin set to 0 pulls hard to ground, so it can sink the current of an LED wired from the supply. A Pin set to 1 is only a weak pull-up, so a button to ground can pull it low, and the board reads it as an input. That is why every Pin starts at 1 and why LEDs on it light when the Pin is 0.

**A0**, **A1** and **A2** set its address from 0x20 to 0x27, so eight can share a bus. **INT** goes low when an input changes, until the board reads the Pins. It runs from 2.5 V to 6 V.

It is the chip on the backpack behind most character LCDs, and is used for extra buttons, LEDs and keypads.
