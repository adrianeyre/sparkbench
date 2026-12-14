<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

This **OLED screen** is a thin strip, 128 pixels wide and 32 tall. OLED pixels make their own light, so there is no backlight.

It talks over I2C, on the two wires SDA and SCL, at address 0x3C. It uses the same chip as the larger OLED, the SSD1306, so the same code draws on it.

It is used for a slim status line on small builds.
