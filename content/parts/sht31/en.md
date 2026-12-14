<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **SHT31** measures temperature and humidity, and it is one of the more accurate cheap sensors: about ±0.3 °C and ±2 % humidity. It sends each reading with a checksum, so a board can tell if the message got scrambled on the way.

It sits on a small blue board with VIN, GND, SCL, SDA, AD and AL. A regulator lets it run on 3.3 V or 5 V. It talks I2C at 0x44, or 0x45 if you tie AD high, so two can share one bus. AL is an alert output that the board can set limits for.

Inside is a small heater. Switch it on and the reading warms up by a few degrees: it is there to dry the sensor out after it has been in very damp air.
