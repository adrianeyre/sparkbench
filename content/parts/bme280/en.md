<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **BME280** is a small weather station on one chip. It measures temperature, humidity (how much water vapour the air holds, as a percentage) and air pressure, which also gives your height above sea level.

It looks like the BMP280 and has the same six pins: VCC, GND, SCL, SDA, CSB and SDO. It runs on 3.3 V only. It talks I2C at 0x76 (0x77 with SDO high), or SPI once CSB is pulled low. Its chip ID is different from the BMP280's, so a BMP280 library won't start a BME280, and the other way round.

Like the BMP280, it measures when you ask (forced mode) or by itself every so often (normal mode), and a library turns its raw numbers into real units with calibration numbers stored in the chip.
