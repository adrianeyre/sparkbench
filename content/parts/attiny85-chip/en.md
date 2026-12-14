<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **ATtiny85** is a tiny microcontroller in an 8-pin chip. It has five I/O Pins, numbered 0 to 4, and runs Programs in C or Python on its own 8 MHz clock.

Pins 0, 1 and 4 can do PWM, and Pins 2, 3 and 4 can read analogue voltages. It has no Serial port, and it talks I2C through its USI hardware, using the **TinyWireM** library instead of Wire.

Give it 5 V on VCC (Pin 8) and GND on Pin 4, and its Program starts.
