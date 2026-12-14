<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **round TFT screen** shows full colour in a circle 1.28 inches across. Its memory still holds a square picture of 240 by 240 pixels, but only the circle in the middle can be seen: anything you draw in the corners falls outside the glass.

It talks over SPI on SCL (the clock) and SDA (the data). CS chooses it, DC says command or data, and RST restarts it. BL turns the backlight off when pulled low.

Draw round things centred on pixel (120, 120): dials, gauges and clock hands fit it perfectly.

It is used for dials, gauges and smartwatch faces.
