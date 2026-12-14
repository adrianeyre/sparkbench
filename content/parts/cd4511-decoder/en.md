<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **CD4511** turns a 4-bit number into a digit on a 7-segment display. It drives a common-cathode display, with a resistor on each segment.

Put the number on A, B, C and D in binary. A is worth 1, B 2, C 4 and D 8. Numbers above 9 show nothing.

Keep LT̄ and BĪ high, or every segment lights or none do. While LE is low the display follows the inputs. Make LE high and it holds the number.

It runs from 3 V to 15 V. Look at its 6 and 9: they have no tails, so 6 looks like a small b.
