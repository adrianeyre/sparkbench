<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

This **OLED screen** is 1.3 inches across, a little bigger than the usual 0.96 inch one. It has 128 by 64 pixels and talks over I2C.

Its chip is the SH1106, not the SSD1306. The SH1106 has 132 columns of memory and shows columns 2 to 129. If you use a driver for the SSD1306, the picture shifts two pixels and leaves a stripe at the edge. Use the SH1106 driver instead.

It is used for bigger text and icons.
