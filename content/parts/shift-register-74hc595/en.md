<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **74HC595** is a shift register that turns three board Pins into eight outputs. The board sends a byte one bit at a time: it sets SER high or low, then pulses SRCLK, and each pulse moves every bit one place along. Once all eight are in, a pulse on RCLK copies them to the outputs QA to QH at the same moment, so the LEDs never flicker while the next byte goes in.

It is a 16-pin chip. VCC and GND power it from 2 to 6 V. OĒ must be low for the outputs to work, and SRCLR̄ must be high, or the register is held empty. QH' is the bit that falls off the end: wire it to SER of a second 74HC595, clock both together, and three Pins drive sixteen outputs, or more with more chips.

Each output can drive an LED through a resistor. It suits rows of LEDs, 7-segment digits, LED bar graphs and relay boards. In C, `shiftOut` sends a byte; in MicroPython, the `sr_74hc595_bitbang` driver does.
