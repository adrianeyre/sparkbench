<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **ESP-01-style module** is a tiny board that is little more than an ESP8266 Wi-Fi chip, its flash memory and an antenna printed in copper. It works at 3.3 V and has just eight pins in two rows: 3.3 V, GND, RST, CH_PD, TX, RX, GPIO 0 and GPIO 2.

It has no USB socket, no voltage regulator and no reset circuit of its own. Wire CH_PD (chip enable) to 3.3 V, or it never starts, and never give it 5 V. Its blue LED is on the TX pin and lights when that pin is LOW. Two rows of pins this close together don't fit a breadboard, so it sits on the Bench and you wire each pin.

Use it to add Wi-Fi to a small gadget: a button on GPIO 0 or an LED on GPIO 2 that reports to the network, programmed in C. In Sparkbench the network is a pretend one inside your browser.
