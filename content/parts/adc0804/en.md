<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **ADC0804** is an 8-bit analogue-to-digital converter (ADC). It turns the voltage between VIN(+) and VIN(−) into a number from 0 to 255, and puts all eight bits on its pins DB0 to DB7 at once. This is a parallel output: no bus, just eight wires.

It is a 20-pin chip that runs on 5 V. Three control lines talk to the board. A pulse on **WR** starts a reading, **INTR** goes LOW when it is done, and pulling **RD** LOW puts the number on the data pins. **CS** must be LOW for any of this. VREF/2 sets the full range: left open it sits at half of VCC, so 5 V reads as 255. Its clock comes from a resistor and capacitor on CLK R and CLK IN, and one reading takes about 100 µs.

It shows how a converter hands over its result. With WR tied to INTR, and CS and RD to ground, it runs by itself, and LEDs on its data pins count up as the voltage rises. Its outputs swing to 5 V, which is too much for a 3.3 V board.
