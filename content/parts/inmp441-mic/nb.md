<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INMP441** er en digital MEMS-mikrofon på et lite rundt kort. I stedet for en spenning sender den 24-biters lydprøver til et kort over I2S-bussen: kortet driver SCK (bitklokken) og WS (hvilken plass, venstre eller høyre), og mikrofonen svarer på SD.

Pinnene er L/R, WS, SCK, SD, VDD og GND. Med L/R til GND (eller åpen) sender den på venstre plass; med L/R til VDD, på høyre. Den går bare på 1,8–3,3 V: 5 V ødelegger den. Les den med I2S-biblioteket i C eller machine.I2S i MicroPython, på et kort med I2S, som ESP32.

Still inn **Lydnivå** (dB) og **Lydens tonehøyde** under en kjøring: en lesing av prøvene viser dem. Simulatoren bruker aldri mikrofonen på datamaskinen din.
