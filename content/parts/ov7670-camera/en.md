<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **OV7670** is a small camera module: a 640 × 480 image sensor behind a lens in a threaded holder. A board sets it up by writing its registers over SCCB (I2C at address 0x21, on SIOC and SIOD), gives it a clock on XCLK, and reads each frame a byte at a time from D0–D7, timed by PCLK, HREF and VSYNC.

Its 2 × 9 header has 3V3, GND, SIOC, SIOD, VSYNC, HREF, PCLK, XCLK, D7–D0, RESET and PWDN. SIOC and SIOD need 4.7 kΩ pull-ups to 3.3 V, which the module hasn't got. It runs on 3.3 V only: 5 V damages it. RESET is pulled high and PWDN low on the board.

Choose the **Picture in front of the camera** during a Run; a Program reading a frame sees that picture.
