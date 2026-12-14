<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **AHT20** is a low-cost temperature and humidity sensor. It reads temperature to about ±0.3 °C and humidity to about ±2 %, which is plenty for a room, a cupboard or a plant pot.

It has four pins: VIN, GND, SCL and SDA. It runs on 2.2 V to 5.5 V and always answers at I2C address 0x38, so only one can sit on a bus. A board asks it to measure, waits about 80 ms while a busy flag is set, then reads the temperature and humidity together.

It replaces the older AHT10, and libraries for one usually work with the other.
