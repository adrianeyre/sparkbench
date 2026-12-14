<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **solid-state relay** switches a mains load with no moving parts and no click.

Terminals 3 (+) and 4 (−) are the input. Give them 3 to 32 V DC from a board Pin or a battery. Terminals 1 and 2 go in series with the load, like a switch in the live wire.

It only turns on when the mains voltage is near zero. This is called zero crossing, and it stops sudden surges. Once on, it stays on until the current falls to zero, even if you turn the input off.

Mains is dangerous. Only build mains circuits on the Bench.
