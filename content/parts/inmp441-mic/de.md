<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **INMP441** ist ein digitales MEMS-Mikrofon auf einer kleinen runden Platine. Statt einer Spannung schickt es 24-Bit-Tonsamples über den I2S-Bus an ein Board: Das Board treibt SCK (den Bittakt) und WS (welcher Platz, links oder rechts), und das Mikrofon antwortet auf SD.

Seine Pins sind L/R, WS, SCK, SD, VDD und GND. Mit L/R an GND (oder offen) sendet es im linken Platz; mit L/R an VDD im rechten. Es läuft nur mit 1,8–3,3 V: 5 V beschädigen es. Lies es mit der I2S-Bibliothek in C oder mit machine.I2S in MicroPython, auf einem Board mit I2S wie dem ESP32.

Stelle während eines Starts die **Lautstärke** (dB) und die **Tonhöhe** ein: Wenn du die Samples liest, siehst du sie. Der Simulator benutzt nie das Mikrofon deines Computers.
