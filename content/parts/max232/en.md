<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **MAX232** is a chip that lets a board talk to an old RS-232 serial port. A board's serial line is 0 V and 5 V. An RS-232 line swings from about −8 V to +8 V, and it is upside down: idle is −8 V.

The chip makes those high voltages from 5 V. It uses four 1 µF capacitors as a charge pump. Put them on C1+ and C1−, C2+ and C2−, V+ and V−.

T1IN takes the board's TX, and T1OUT sends it out as RS-232. R1IN takes an RS-232 line, and R1OUT gives it to the board's RX.

Two MAX232 chips back to back let two boards talk over a long cable.
