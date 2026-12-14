<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **INMP441** is a digital MEMS microphone on a small round board. Instead of a voltage, it sends 24-bit sound samples to a board on the I2S bus: the board drives SCK (the bit clock) and WS (which slot, left or right), and the microphone answers on SD.

Its Pins are L/R, WS, SCK, SD, VDD and GND. With L/R to GND (or left open) it sends in the left slot; with L/R to VDD, the right. It runs on 1.8–3.3 V only: 5 V damages it. Read it with the I2S library in C or machine.I2S in MicroPython, on a board with I2S such as the ESP32.

Set the **Sound level** (dB) and the **Pitch of the sound** during a Run: a reading of the samples shows them. The simulator never uses your computer's microphone.
