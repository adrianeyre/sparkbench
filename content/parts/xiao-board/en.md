<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **XIAO-style board** is a thumb-sized 3.3 V board built around the SAMD21, an ARM chip. It has 11 pins, D0 to D10, along two edges, with half-holes so it can also be soldered flat onto another board.

Pin A0 (D0) is a **DAC**: analogWrite on it gives a true voltage from 0 to 3.3 V. Every other pin can read analog voltages, and most can do PWM.

It runs C or MicroPython, which names its pins A0_D0 to A10_D10. Its yellow user LED lights when its pin is LOW. Its pins take 3.3 V only.
