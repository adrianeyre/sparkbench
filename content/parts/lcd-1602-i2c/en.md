<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

This **LCD 1602** has a small board on its back called an I2C backpack. The backpack turns two I2C wires, SDA and SCL, into the 16 wires the screen needs. So the screen uses only four pins: power, ground, SDA and SCL.

The backpack answers at address 0x27 or 0x3F. It has a blue knob for the contrast, and a jumper that must be on for the backlight to light.

It is used for text when a board has few pins to spare.
