<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MAX31865** reads a **PT100** probe: a thin platinum wire whose resistance is 100 Ω at 0 °C and rises about 0.39 Ω for each degree. The chip passes a small current through the probe and compares it with an accurate 430 Ω reference resistor, then sends the ratio over SPI as a 15-bit number. That is accurate to a fraction of a degree from −200 to 550 °C.

The board has VIN, GND, 3V3 (its own regulator's output), CLK, SDO, SDI and CS, plus DRDY, which goes low when a reading is ready. The probe goes into the green screw terminal with two, three or four wires: tell the library which. A conversion takes about 60 ms. If the probe comes unplugged, the fault register says so.

It suits accurate thermometers for brewing, cooking, ovens and science experiments.
