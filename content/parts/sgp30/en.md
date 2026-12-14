<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **SGP30** tells you how fresh the air is. It has a tiny hot plate whose resistance changes when gases touch it. From that it estimates two numbers: eCO₂, an equivalent carbon dioxide level in ppm (about 400 outdoors, over 1000 in a stuffy room), and TVOC, the total of other gases such as smells and solvents, in ppb.

It has four pins: VIN, GND, SCL and SDA, with a regulator for 3.3 V or 5 V. It answers at I2C address 0x58. The hot plate draws about 48 mA, much more than most sensors.

After a board starts it, the SGP30 reads a fixed 400 ppm and 0 ppb for the first 15 seconds while the plate warms up. After that it should be read once a second, so it can keep track of what clean air looks like.
