<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

This screen was used in old **Nokia** phones. It is a grey LCD with 84 by 48 pixels, on a red board with a green or blue backlight.

It talks over SPI, with CE to choose it, DC for commands or data and RST to restart it. The BL pin lights the backlight. Its chip, the PCD8544, runs on 3.3 V. More than about 3.6 V on VCC can damage it.

It is used for low-power graphics that are easy to read in daylight.
