<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

This **LED matrix** has 64 red LEDs in a square of 8 by 8. A MAX7219 chip on the board lights them, one row at a time, faster than the eye can see.

It talks over SPI on DIN, CLK and CS. Its DOUT pin passes data on to the next module, so you can chain four or more in a line. Chained modules can scroll a message from one to the next.

It is used for scrolling signs, icons and simple games.
