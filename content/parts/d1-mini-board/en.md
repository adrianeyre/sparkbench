<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **D1 mini-style board** is a small ESP8266 Wi-Fi board, about the size of a stamp. The Wi-Fi chip and its flash memory sit under a metal can right on the board. It works at 3.3 V, with pins D0 to D8, one analog input (A0), and 5 V and 3.3 V pins for the rest of your Circuit.

Its blue LED is on D4 and lights when that pin is LOW. You program it in C or MicroPython. To save a battery it can go into deep sleep, but it only wakes up again if you wire D0 to RST: when the sleep ends, D0 pulses LOW and resets the board.

Use it for Wi-Fi sensors that wake up, post a reading and go back to sleep. In Sparkbench the network is a pretend one inside your browser.
