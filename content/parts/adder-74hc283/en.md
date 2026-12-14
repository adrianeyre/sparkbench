<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **74HC283** adds two 4-bit numbers. Put one on A0 to A3 and the other on B0 to B3.

The sum comes out on S0 to S3, in binary. If the sum is more than 15, COUT goes high. That is the carry, worth 16.

CIN adds one more. Join COUT of one chip to CIN of the next to add bigger numbers.

It runs from 2 V to 6 V. Tie CIN to − if you don't use it.
