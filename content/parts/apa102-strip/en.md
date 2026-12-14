<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **APA102 LED strip** is a row of colour LEDs, each with its own tiny chip. Unlike a WS2812B-style strip, it has two input wires: **CI**, a clock, and **DI**, the data. That makes it SPI: each bit is read when the clock ticks, so the timing doesn't have to be exact and the LEDs can be updated very fast.

A frame starts with 32 zero bits. Then each LED takes 32 bits: a brightness from 0 to 31, then blue, green and red. The first LED keeps the first frame and passes the rest along.

Long strips draw a lot of current, so give them their own 5 V supply and join its ground to the board's.

It is used for fast light effects and persistence-of-vision displays.
