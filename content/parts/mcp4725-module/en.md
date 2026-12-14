<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MCP4725** is a digital-to-analog converter. A board sends it a number from 0 to 4095 over I2C, and **OUT** gives a steady voltage from 0 V up to the supply in 4096 steps. At 5 V each step is about 1.2 mV.

It can also save the number in its own EEPROM. Then it starts with that voltage every time it is powered, before any board has spoken to it. Saving takes about 25 ms.

**A0** picks between two addresses: 0x62 when it is low (as the module leaves it) and 0x63 when it is HIGH. The module has its own pull-ups on SDA and SCL. It runs from 2.7 V to 5.5 V.

It is used to make steady set voltages, slow waveforms and test signals for analog circuits.
