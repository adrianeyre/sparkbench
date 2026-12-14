<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **NOR gate (74HCT02)** chip holds four 2-input NOR gates. A NOR gate's output is high only when both inputs are low.

It is a 14-pin chip with pin 14 to +5 V and pin 7 to ground. Watch out: its pin layout is different from most other gate chips, with each output coming before its inputs. It is HCT, so it accepts TTL levels and runs from 5 V.

Two NOR gates cross-wired make a set and reset latch, a simple memory that remembers one bit.
