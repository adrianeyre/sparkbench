<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **crystal oscillator module** is a crystal and the circuit that makes it ring, sealed in one metal can with four Pins in the corners of a 14-pin chip's footprint.

Give it 5 V on VCC and 0 V on GND and its OUT Pin gives a square wave at its frequency. No capacitors or resistors are needed.

Wire OUT to a microcontroller's XTAL1 to clock it, or to a logic chip that needs a clock. Its **Frequency** Setting picks 1 MHz to 20 MHz.
