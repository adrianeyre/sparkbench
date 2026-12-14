<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **24LC256** is an EEPROM: it keeps 32 KB of data, 32,768 bytes, even with the power off. A board writes and reads it over I2C, using a two-byte address for each byte.

It writes in pages of 64 bytes. A write that runs past the end of a page wraps round to the start of the same page. After each write the chip is busy for up to 5 ms and doesn't answer on the bus, so the program has to wait or ask again.

**A0**, **A1** and **A2** set its address from 0x50 to 0x57. While **WP** is HIGH, it ignores writes. It runs from 2.5 V to 5.5 V, and each byte can be written about a million times.

It is used to keep settings, high scores and logged readings through a power cut.
