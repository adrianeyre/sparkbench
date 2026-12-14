<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **BMP280** measures air pressure and temperature. Air pressure is the weight of the air above you: about 1013 hPa at sea level, and less the higher you go. So a board that knows the pressure can work out its height, roughly 1 m for every 0.12 hPa. Pressure also falls before bad weather, which is why barometers forecast rain.

It sits on a small purple board with six pins: VCC, GND, SCL, SDA, CSB and SDO. There is no regulator, so it runs on 3.3 V only: 5 V on VCC damages it. With CSB left alone it talks I2C, at address 0x76, or 0x77 if you tie SDO high. Pull CSB low and it switches to SPI until you turn it off: SCL becomes the clock, SDA the data in and SDO the data out.

The chip holds its own calibration numbers. A library reads them once and uses them to turn each raw reading into degrees and pascals.
