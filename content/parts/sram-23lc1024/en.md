<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **23LC1024** is a memory chip: 1 Mbit of static RAM, which is 131072 bytes. A board stores bytes in it and reads them back over SPI. Like all RAM it forgets everything when the power goes off.

It is an 8-pin chip that runs on 2.5 V to 5.5 V. CS, SCK, SI and SO are its SPI pins. **HOLD** must be tied HIGH, or the chip pauses and ignores the clock. To write, pull CS LOW and send 0x02, a three-byte address, then the data. To read, send 0x03 and the address, then keep clocking to get the bytes back. In its usual sequential mode the address counts up by itself, so a long block of bytes goes in one message.

It gives a small board far more memory than it has inside, for sound samples, screen buffers or a log of readings.
