<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **TP4056 module** charges one Li-ion cell from 5 V. Join 5 V to IN+ and IN−, and the cell to B+ and B−.

First it charges with a steady current, set by the program resistor. When the cell reaches 4.2 V, it holds 4.2 V and the current slowly falls. When the current is small, it stops. The red light means charging and the blue light means full.

OUT+ and OUT− are joined to the cell, so a project can run from it. If the cell runs very low, the module cuts OUT− off to save it. During a Run the cell charges, so its voltage rises.
