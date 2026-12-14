<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MCP4131** is a digital potentiometer. It has a resistor track from P0A to P0B and a wiper, P0W, that slides along it, just like a knob. A board moves the wiper over SPI instead of a hand. There are 129 positions: 0 puts the wiper at P0B and 128 at P0A, and it starts in the middle. The whole track is 5 kΩ, 10 kΩ, 50 kΩ or 100 kΩ, chosen by the part's Resistance setting.

It is an 8-pin chip. CS, SCK and SDI/SDO are its SPI pins, and VSS and VDD power it from 1.8 V to 5.5 V. To set the wiper, pull CS LOW and send two bytes: 0x00, then the position. A single byte of 0x04 moves it one step up, and 0x08 one step down. The track's ends must stay between VSS and VDD.

Use it where a program should turn the knob: a volume control, a screen's contrast, or an amplifier's gain.
