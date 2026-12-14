<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MCP3008** is an analogue-to-digital converter (ADC) with eight inputs. It measures the voltage on any of its channels, CH0 to CH7, as a number from 0 to 1023, where 1023 is the voltage on its VREF pin. It sends that number to a board over SPI. Two channels can also be read as a pair, to measure the difference between them.

It is a 16-pin chip with a notch at the pin-1 end. The eight channels run along one side. Along the other side are its power (VDD and VREF, then AGND and DGND) and its four SPI pins: CLK, DOUT, DIN and CS. A reading starts when CS goes LOW and a start bit arrives on DIN. The answer comes back on DOUT, one bit per clock.

It gives a board with no analogue inputs, such as the Pi-style computer, eight of them. Use it for knobs, joysticks and light or temperature sensors. Power it at 3.3 V for a 3.3 V board, so DOUT never goes above what the board's pins can take.
