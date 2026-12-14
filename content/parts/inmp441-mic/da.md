<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INMP441** er en digital MEMS-mikrofon på et lille rundt print. I stedet for en spænding sender den 24-bit lydsamples til et board på I2S-bussen: boardet driver SCK (bitclocken) og WS (hvilken plads, venstre eller højre), og mikrofonen svarer på SD.

Dens ben er L/R, WS, SCK, SD, VDD og GND. Med L/R til GND (eller åben) sender den i venstre plads; med L/R til VDD i højre. Den kører kun på 1,8–3,3 V: 5 V ødelægger den. Læs den med I2S-biblioteket i C eller machine.I2S i MicroPython, på et board med I2S som ESP32.

Indstil **Lydniveau** (dB) og **Lydens tonehøjde** under en kørsel: en aflæsning af samplene viser dem. Simulatoren bruger aldrig din computers mikrofon.
