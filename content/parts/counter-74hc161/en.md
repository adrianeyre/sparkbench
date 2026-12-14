<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **74HC161** is a 4-bit binary counter. Q0 to Q3 give the count, from 0 to 15.

It counts when CP goes from low to high, but only while CEP and CET are both high. All four bits change at the same moment.

A low on MR̄ sets it to 0 at once. A low on PĒ loads the number on D0 to D3 at the next clock. TC goes high at 15, ready to clock the next chip.

It runs from 2 V to 6 V. Tie inputs you don't use to + or −.
