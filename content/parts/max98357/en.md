<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MAX98357** is a small class-D amplifier with an I2S input. A board sends it sound as numbers, sample by sample, over three wires: the bit clock (**BCLK**), the left-right clock (**LRC**, also called word select) and the data (**DIN**). The chip turns the numbers back into sound and drives a 4 to 8 Ω speaker with up to 3 W, with no other parts and no analogue wiring to pick up hum.

It sits on a small board with a seven-pin header (LRC, BCLK, DIN, GAIN, SD, GND and Vin) and a two-way screw terminal for the speaker. It runs on 2.5 to 5.5 V. **SD** picks what it plays by its voltage: left open, the average of the left and right channels; tied to Vin, the left; through a resistor, the right; tied to GND, it switches off. **GAIN** sets the loudness: open is 9 dB, to GND 12 dB, to Vin 6 dB, and through 100 kΩ to GND or Vin 15 dB or 3 dB.

It suits ESP32 projects that speak or play sound: alarms, sound effects, speech and internet radio. BCLK and LRC must not be swapped, and DIN goes to the pin the board sends on.
