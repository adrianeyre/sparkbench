<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **IRF520 module** is a MOSFET on a small board. It switches a motor, lamp or LED strip.

Join SIG to a board Pin and GND to GND. Join your supply to VIN and GND, and the load to V+ and V−.

The IRF520 needs about 5 V on SIG to turn fully on. From a 3.3 V board it barely turns on: only a few milliamps flow and the motor hardly moves. For a 3.3 V board, use a logic-level MOSFET instead.

Its LED shows when SIG is on.
