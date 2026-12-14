<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **TCS34725** is a colour sensor. Behind its tiny window are photodiodes with red, green and blue filters and one with no filter (clear). It counts the light each one gets and sends the four counts to a board over I2C, at address 0x29.

It sits on a small board with a white LED beside the sensor. The LED lights the thing you hold in front of it, so colours read the same in a dark box; pull the LED pin low to turn it off. You can set the gain (1×, 4×, 16× or 60×) and how long it collects light (2.4 ms to 614 ms). Its INT pin can go low when the light leaves a range you set.

It suits colour sorters, colour matching games and lamps that copy the colour of a card.
