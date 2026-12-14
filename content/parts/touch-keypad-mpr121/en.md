<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **touch keypad** has 12 pads, 0 to 11, that feel your finger with no moving parts. An MPR121-style chip measures each pad. A finger near a pad changes how much charge it holds, and its reading drops.

The chip talks over **I2C** at address 0x5A, or 0x5B to 0x5D if you change it. Its **IRQ** Pin goes LOW when a touch starts or ends. It lets go when the Program reads which pads are touched.

It runs on 3.3 V. Joining it to 5 V can damage it.

On the Bench, touch a pad during a Run to hold it.
