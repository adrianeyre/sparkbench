<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **UV sensor** measures ultraviolet light, the part of sunlight that causes sunburn. This one is a small board with the VEML6070 chip, which counts the UV light falling on its little window and gives the count as a number. A higher count means a higher UV index.

Its pins are VIN, GND, SCL, SDA and ACK. It talks over I2C, using the addresses 0x38 and 0x39. This board has no pull-up resistors, so SDA and SCL each need a resistor to the supply (4.7 kΩ is usual). The integration time, set by a command from the board, is how long the chip counts for each reading: a longer time gives bigger, more sensitive readings, but they come more slowly. ACK is an alert output you can leave unconnected.

It is used in weather stations and wearable UV meters, to warn when it is time to find some shade.
