<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **ADXL345** is a three-axis accelerometer. It feels which way gravity pulls, so a board can tell how far it is tilted, and it can spot a sharp tap or a double tap on its own and raise an interrupt pin.

It sits on a small board with an eight-pin header: GND, VCC, CS, INT1, INT2, SDO, SDA and SCL. With CS high (the module pulls it up) it talks I2C: SDO low or open answers at address 0x53, SDO high at 0x1D. Pull CS low and it talks SPI instead, with SDA as data in, SDO as data out and SCL as the clock.

Its range is ±2 g, ±4 g, ±8 g or ±16 g, and in full-resolution mode each step is about 4 mg. It suits tilt alarms, tap controls, spirit levels and fall detectors.
