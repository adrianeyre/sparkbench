<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **ESP32-C3-achtig board** is een piepklein board van 3,3 V, gebouwd rond de ESP32-C3-chip. Anders dan de grotere ESP32 heeft het één RISC-V-processorkern, wifi en Bluetooth LE, en eigen USB, met een kleine keramische antenne aan één kant.

Het heeft 13 GPIO-pinnen, en GPIO 0 tot 4 kunnen analoge spanningen lezen. De BOOT-knop is aangesloten op GPIO 9, dus je programma kan hem lezen als knop (ingedrukt is LOW). Zijn blauwe led zit op GPIO 8 en brandt als die pin LOW is. Houd signalen van 5 V weg van zijn pinnen.

Gebruik het, in C of MicroPython, voor kleine wifi-apparaatjes zoals een deurbelknop die een bericht naar het netwerk stuurt. In Sparkbench is het netwerk nep, binnen je browser.
