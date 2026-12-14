<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **ADS1115** is an analog-to-digital converter with 16-bit results. It measures any of its four inputs, **A0** to **A3**, against ground, or one input against another, and sends the result to a board over I2C.

A gain setting picks the full scale, from ±6.144 V down to ±0.256 V, so small voltages can be measured finely. An input can never go above the supply or below ground, whatever the gain. It converts from 8 to 860 times a second: the slower it goes, the less noise there is.

**ADDR** sets its address: open or to GND for 0x48, to VDD for 0x49, to SDA for 0x4A and to SCL for 0x4B. **ALRT** can signal when a reading is ready or goes past a limit. The module has its own pull-ups on SDA and SCL. It runs from 2 V to 5.5 V.

It is used for precise readings from sensors, batteries and bridges, and to give analog inputs to boards that have none.
