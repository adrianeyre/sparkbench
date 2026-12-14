<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **IRF540N** is a big N-channel MOSFET that can switch loads of up to 100 V. It is not a logic-level part.

It comes in a TO-220 body with a metal tab. With the writing towards you and the legs down, the legs are gate, drain and source. The metal tab is joined to the drain.

Here is the catch. It needs about 10 V on its gate to turn fully on. From a 5 V or 3.3 V board Pin it is only part on, so it wastes power and gets hot. Drive it from 10 V or 12 V, or pick a logic-level MOSFET such as the IRLZ44N.
