<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **CD4040** is a 12-stage binary counter. It counts each time CLK goes from high to low.

Q1 changes on every count, Q2 on every second one, Q3 on every fourth, and so on up to Q12. Read Q1 to Q12 as a binary number and you get the count, up to 4095.

Each output is half the speed of the one before, so it can also slow a clock down: Q4 is the clock ÷ 16.

A high on RST sets it back to 0. It is a CMOS chip that runs from 3 V to 15 V. Tie inputs you don't use to −.
