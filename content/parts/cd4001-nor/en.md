<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **CD4001** holds four NOR gates. A NOR gate's output goes high only when both of its inputs are low. If either input is high, the output is low.

It is a 14-pin chip, with pin 14 to the positive supply and pin 7 to ground. Like the rest of the CMOS 4000 series, it runs from 3 V to 15 V, so a 9 V battery is fine. Connect any unused inputs to the supply or ground.

Two NOR gates wired together make a set-reset latch that remembers which button was pressed last. It is also used for simple oscillators.
