<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **TFT screen** shows full colour. This one is 1.8 inches, with 128 by 160 pixels.

It talks over SPI. CS chooses it, A0 (also called DC) says command or data, and RESET restarts it. The LED pin lights the backlight; without it the screen stays dark.

Each pixel is a 16-bit colour called RGB565: 5 bits of red, 6 of green and 5 of blue. Some panels swap red and blue, which is why the library asks which tab colour your screen has.

It is used for colour icons, gauges and small pictures.
