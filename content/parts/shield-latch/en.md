<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **74HC595** is a shift register with a latch: a 16-pin chip that turns three pins into eight outputs. You send it a byte one bit at a time. Each rising edge on the clock pin (SRCLK) shifts the data pin (SER) in, and a rising edge on the latch pin (RCLK) copies all eight bits to the outputs QA to QH at once.

Output enable (OE) must be low for the outputs to drive. QH' passes bits on to a second 595, so you can chain them.

On the motor shield it holds the eight direction bits for the four motors, set by the `AFMotor` library on pins 8, 4 and 12.
