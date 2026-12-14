<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

This **OLED screen** is the 0.96 inch, 128 by 64 screen, but it talks over SPI instead of I2C. SPI is faster, so animations are smooth.

It has seven pins. D0 is the clock (SCK) and D1 is the data in (MOSI). CS chooses the screen, DC says whether a byte is a command or a picture, and RES restarts it.

It is used for fast graphs and animations.
