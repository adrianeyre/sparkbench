<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

This **RGB LED matrix** has 64 colour LEDs in an 8 by 8 square, all on one data wire.

The LEDs are chained in rows. In a serpentine matrix, every other row runs backwards, like a snake. In a row-major matrix every row runs the same way. Your Program must know which, to put a pixel in the right place.

At full white the whole matrix can take nearly 4 A, so use a separate 5 V supply for bright pictures.
