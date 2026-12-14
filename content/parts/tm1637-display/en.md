<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

This **4-digit display** shows numbers on four 7-segment digits, with a colon in the middle for clocks.

It uses its own two-wire protocol on CLK and DIO. The TM1637 chip on the back keeps the digits lit, so the board only sends a message when they change.

It is used for clocks, timers and scoreboards.
