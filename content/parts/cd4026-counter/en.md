<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **CD4026** is a decade counter that drives a 7-segment display by itself. Join its a to g outputs to a common-cathode display.

Each time CLK goes from low to high, it counts up one and shows the new digit. After 9 it shows 0 again.

DEI must be high to light the display. CO goes high as it goes from 9 to 0, so it can clock the next digit's chip. RST high sets it to 0.

It is a CMOS chip that runs from 3 V to 15 V. Its outputs are weak, so a display on it is dim but needs no resistors.
