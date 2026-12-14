<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MCP23017** adds sixteen Pins over I2C, in two ports of eight: **GPA0**–**GPA7** and **GPB0**–**GPB7**. Each Pin can be an input or an output, and each input can turn on a weak pull-up, so a button to ground needs nothing else.

Outputs drive both ways and can light an LED from either side. **INTA** and **INTB** tell the board when an input changes, and remember which Pin changed and how the port looked at that moment.

**A0**, **A1** and **A2** set its address from 0x20 to 0x27. **RESET** must be held HIGH, or the chip stays in reset and answers nothing. It runs from 1.8 V to 5.5 V.

It is used for big button panels, rows of LEDs and anything that needs more Pins than a board has.
