<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **TXS0108** level shifter joins two logic voltages on eight lines at once, in both directions, with no direction Pin. The A side runs at the lower voltage, from 1.2 to 3.6 V on VA; the B side at the higher, from 1.65 to 5.5 V on VB. A high on A1 comes out as a high at VB's voltage on B1, and a 5 V high on B1 comes out on A1 at no more than VA.

It sits on a small board with two rows: VA, A1 to A8 and OE on one, VB, B1 to B8 and GND on the other. OE must be high (tie it to VA) for the channels to work; low, both sides float. VA must always be the lower supply.

Each channel passes signals through a switch with weak pull-ups, so it suits logic inputs, such as a 5 V sensor's output into a 3.3 V board, but not LEDs or other loads that need current.
