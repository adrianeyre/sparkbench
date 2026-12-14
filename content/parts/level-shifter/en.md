<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **level shifter** lets 5 V logic and 3.3 V logic talk safely. This one has four channels, and signals can pass in either direction.

It is a small board with a low-voltage (LV) side and a high-voltage (HV) side. Connect LV to 3.3 V, HV to 5 V and ground to both. Each channel uses one transistor with a pull-up resistor on each side, so each side rests at its own supply.

Use it whenever a 5 V board and a 3.3 V board must share signals, so 5 V never reaches the 3.3 V pins.
