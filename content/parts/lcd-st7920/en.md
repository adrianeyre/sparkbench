<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **graphic LCD** shows 128 by 64 dark pixels on a bright backlit panel. Its ST7920 controller can talk on eight parallel data wires, or serially on just three.

For serial mode, tie **PSB** to 0 V. Then **RS** becomes chip select (high to listen), **R/W** carries the data, and **E** is the clock. If PSB is left open, the board's pull-up keeps the screen in parallel mode and it ignores the serial wires.

Power it from 5 V on VDD and VSS, and light the backlight from BLA (+) and BLK (−). The U8g2 library draws into a picture in memory, then sends it all at once.

It is used for menus, graphs and big, readable text.
