<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **DAC0808** is an 8-bit digital-to-analogue converter (DAC). It reads a number from 0 to 255 on its pins A1 to A8, where A1 is the most significant bit. Its IOUT pin then sinks that many 256ths of the reference current. The reference current is what flows into VREF(+) through a resistor, such as 10 kΩ from 5 V for 0.5 mA.

It is a 16-pin chip. VCC takes +5 V, and **VEE** needs a negative supply, such as −9 V. That lets IOUT work at 0 V. IOUT gives a current, not a voltage, so it usually feeds the − input of an op-amp. A resistor from the op-amp's output back to that input turns the current into a voltage: 0.5 mA through 5 kΩ is 2.5 V.

A board can write a number to its eight pins and get a steady voltage out. Change the number quickly and it makes ramps, triangles and sine waves.
