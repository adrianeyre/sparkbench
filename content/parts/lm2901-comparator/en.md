<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **LM2901 quad comparator** holds four comparators. Each one checks which of its two inputs is at a higher voltage and switches its output to match. It is closely related to the LM339.

It is a 14-pin chip with a dot or notch marking pin 1, and it shares the LM339's pin layout. The outputs are open-collector, so they can only pull down, and each needs a pull-up resistor.

With four in one chip, it is good for bar-graph meters and window detectors, which check whether a voltage sits between two limits.
