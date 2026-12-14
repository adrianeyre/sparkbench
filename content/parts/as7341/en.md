<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **AS7341** is a spectral colour sensor. Instead of just red, green and blue, it splits light into eight narrow colour bands, from violet (415 nm) to deep red (680 nm), and also measures clear light and near-infrared: eleven channels in all. It reads the colour in front of it.

The board has seven pins: VIN, 3Vo, GND, SCL, SDA, INT and GPIO. Its regulator lets it run from 3.3 V or 5 V, and it answers at I2C address 0x39. The chip has six converters, so a board reads F1 to F4 first and then F5 to F8, switching them over inside the chip.

It suits colour matching, checking plant lights and simple spectrometers.
