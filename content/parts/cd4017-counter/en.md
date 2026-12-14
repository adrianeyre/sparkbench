<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **CD4017** is a decade counter. It has ten outputs, Q0 to Q9, and only one is high at a time.

Each time CLK goes from low to high, the high output moves on by one. After Q9 it goes back to Q0. Put an LED on each output and the light runs along the row. That is an LED chaser.

Hold CLK INH high to stop it. A high on RST sends it back to Q0. Join Q5 to RST and it counts only to 4. CO is high for counts 0 to 4, so it can clock a second chip.

It is a CMOS chip. It runs from 3 V to 15 V and is slow, about 300 ns. Tie inputs you don't use to + or −.
