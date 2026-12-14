<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MAX6675** reads a **K-type thermocouple**: two different metals welded together at the tip, which make a tiny voltage, about 41 µV per degree. The chip amplifies it, corrects for the temperature of its own terminals, and turns it into a number from **0 to 1023.75 °C** in quarter degrees.

It only sends, over SPI: the board pulls **CS** low and clocks 16 bits out of **SO** with **SCK**. Bit 2 is set when the thermocouple is open, unplugged or broken, and the library then reads NaN. A new reading is ready every 0.22 s.

Thermocouples measure where other sensors melt: ovens, kilns, smokers, soldering irons and 3D-printer nozzles.
