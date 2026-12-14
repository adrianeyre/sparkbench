<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **16-segment display** shows one character using sixteen bar-shaped LEDs and a dot. Besides the outline of a 7-segment digit (with its top, bottom and middle bars split in two), it has six inner strokes: three going up from the middle and three going down.

With those it can draw letters as well as numbers, like the letters on an old-style sign.

On this common cathode version, all the LED cathodes are joined to the COM pin. Connect COM to 0 V and drive each segment pin high through its own resistor. Several of these can be multiplexed, one character at a time, like a 4-digit display.

It is used to show letters and short words.
