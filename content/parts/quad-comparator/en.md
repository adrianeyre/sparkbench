<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **LM339** holds four comparators in one chip. A comparator checks which of its two inputs has the higher voltage and switches its output to say so.

It is a 14-pin chip with a notch or dot marking pin 1. Pin 3 goes to the positive supply and pin 12 goes to ground. Its outputs are open-collector: they can pull down to ground but cannot push up. Each output needs a pull-up resistor to the supply to give a high.

Use it to build window detectors that notice when a voltage is too high or too low, and LED level meters.
