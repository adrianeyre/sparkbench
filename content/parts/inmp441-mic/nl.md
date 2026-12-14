<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **INMP441** is een digitale MEMS-microfoon op een klein rond printje. In plaats van een spanning stuurt hij 24-bits geluidssamples naar een board via de I2S-bus: het board stuurt SCK (de bitklok) en WS (welk vakje, links of rechts), en de microfoon antwoordt op SD.

Zijn pinnen zijn L/R, WS, SCK, SD, VDD en GND. Met L/R aan GND (of open) zendt hij in het linker vakje; met L/R aan VDD in het rechter. Hij werkt alleen op 1,8–3,3 V: 5 V maakt hem kapot. Lees hem met de I2S-bibliotheek in C of machine.I2S in MicroPython, op een board met I2S, zoals de ESP32.

Stel tijdens het draaien het **Geluidsniveau** (dB) en de **Toonhoogte** in: als je de samples leest, zie je ze. De simulator gebruikt nooit de microfoon van je computer.
