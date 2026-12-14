<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **74HC138** is a 3-to-8 decoder. It has three address inputs, A0 to A2, and eight outputs, Ȳ0 to Ȳ7.

The address is a number from 0 to 7. The output with that number goes low, and all the others stay high. So three Pins can pick one of eight things.

It only works when Ē1 and Ē2 are low and E3 is high. Otherwise every output is high.

An LED from + through a resistor to an output lights when that output is picked. It runs from 2 V to 6 V.
