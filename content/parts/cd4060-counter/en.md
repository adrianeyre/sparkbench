<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **CD4060** is a counter with its own clock. Add two resistors and a capacitor and it ticks by itself.

Put a resistor from φŌ (Pin 10) to a joining point, a capacitor from φO (Pin 9) to the same point, and a bigger resistor from there to φI (Pin 11). It ticks at about 1 ÷ (2.2 × R × C).

Each output ticks half as fast as the one before. Q4 is the clock ÷ 16, and Q14 is ÷ 16,384. So a fast tick becomes a slow blink, or a long timer.

A high on MR stops the clock and sets the count to 0. It is a CMOS chip that runs from 3 V to 15 V.
