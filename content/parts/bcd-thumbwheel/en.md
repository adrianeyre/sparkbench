<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **BCD thumbwheel switch** shows a digit from 0 to 9. Click the + or − to change it. Its four pins give the digit as a binary number: pin 1, pin 2, pin 4 and pin 8.

Each bit that is on joins its pin to the common pin C. Wire C to GND and use INPUT_PULLUP, so a bit that is on reads LOW.

Add up the values of the pins that read LOW to get the digit. For 6, pins 2 and 4 read LOW.
