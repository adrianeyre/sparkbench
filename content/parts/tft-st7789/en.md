<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **TFT screen** shows full colour. This one is 1.3 inches across, square, with 240 by 240 pixels on an IPS panel, so it looks sharp from any angle.

It talks over SPI on SCL (the clock) and SDA (the data). DC says command or data, and RES restarts it. This module has **no CS pin**, so it always listens: it can't share its SPI wires with another device. BLK turns the backlight off when pulled low; left open it stays on.

Each pixel is a 16-bit RGB565 colour. IPS panels need the "invert" command to show true colours, which the library sends for you.

It is used for bright gauges, watch faces and pictures.
