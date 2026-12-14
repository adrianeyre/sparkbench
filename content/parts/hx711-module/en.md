<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **HX711** is an amplifier and converter made for load cells. A load cell's output is tiny, about a thousandth of its supply at full load, so the HX711 amplifies it 128 times and turns it into a 24-bit number.

It talks to a board on two wires of its own, not I2C: the board pulses **SCK** and reads each bit on **DT**. Channel A (A+ and A−) reads at a gain of 128 or 64, channel B (B+ and B−) at 32. It makes 10 readings a second. **E+** and **E−** power the load cell's bridge.

It is the heart of kitchen scales, luggage scales and beehive scales.
