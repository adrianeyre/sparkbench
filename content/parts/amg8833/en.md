<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **AMG8833** (Grid-EYE) is a thermal camera with 64 pixels: an 8 × 8 grid of infrared thermometers behind a tiny lens. It sees the heat of people, pets, mugs and radiators from 0 to 80 °C, ten pictures a second, even in the dark.

It sits on a board with VIN, GND, SCL and SDA, plus INT (an alarm when a pixel passes a set level) and AD0. With AD0 high (as the board leaves it) it answers at I2C address 0x69; tie AD0 to ground for 0x68. Each pixel is read in quarter degrees; the chip's own thermistor gives the board's temperature.

It suits heat pictures on a small screen, people counters and finding warm things.
