<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **4-digit 7-segment display** holds four digits in one block, on just 12 pins. On this common cathode version, each digit has its own common pin (D1 to D4), joined to the cathodes of its eight LEDs. The segment pins (a to g and dp) are shared by all four digits.

So you can't light all four digits at once with different numbers. Instead you **multiplex**: pull one digit's pin low, set the segments for its number, wait a few milliseconds, then move on to the next digit. Done fast enough, your eye blends the flashes and all four digits seem lit. This is called persistence of vision.

Put a resistor on each segment pin, not on the digit pins, so every segment gets the same safe current. Each digit is only lit a quarter of the time, so it looks a little dimmer than a single digit.

It is used for clocks, timers and counters.
