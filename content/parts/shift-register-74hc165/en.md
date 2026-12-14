<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **74HC165** is a shift register that reads eight inputs through three board Pins. Pulling SH/LD̄ low copies the levels on A to H into the chip at the same moment. With SH/LD̄ high again, each rising edge on CLK moves every bit one place towards QH, so the board reads them one after another on a single Pin.

It is a 16-pin chip powered from 2 to 6 V. CLK INH must be low for the clock to work; Q̄H gives the same bit inverted. SER fills the register from the other end: wire it to QH of a second 74HC165 and the board reads sixteen inputs in one go.

Each input needs a definite level, so buttons go with a pull-up or pull-down resistor. It suits button panels, DIP switch settings and keyboards. In C, `shiftIn` reads a byte; in MicroPython you clock it with `machine.Pin`.
