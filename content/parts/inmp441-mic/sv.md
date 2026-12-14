<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INMP441** är en digital MEMS-mikrofon på ett litet runt kort. I stället för en spänning skickar den 24-bitars ljudsampel till ett kort på I2S-bussen: kortet driver SCK (bitklockan) och WS (vilken plats, vänster eller höger), och mikrofonen svarar på SD.

Dess Pinnar är L/R, WS, SCK, SD, VDD och GND. Med L/R till GND (eller öppen) skickar den på vänster plats; med L/R till VDD, på höger. Den går bara på 1,8–3,3 V: 5 V skadar den. Läs den med I2S-biblioteket i C eller machine.I2S i MicroPython, på ett kort med I2S som ESP32.

Ställ in **Ljudnivå** (dB) och **Ljudets tonhöjd** under en Körning: en avläsning av samplen visar dem. Simulatorn använder aldrig din dators mikrofon.
