<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MAX98357** is een kleine klasse D-versterker met een I2S-ingang. Een board stuurt hem geluid als getallen, sample voor sample, over drie draden: de bitklok (**BCLK**), de links-rechtsklok (**LRC**, ook word select genoemd) en de data (**DIN**). De chip maakt van de getallen weer geluid en stuurt een luidspreker van 4 tot 8 Ω aan met tot 3 W, zonder andere onderdelen en zonder analoge bedrading die brom kan oppikken.

Hij zit op een klein printje met een rij van zeven pinnen (LRC, BCLK, DIN, GAIN, SD, GND en Vin) en een schroefklem met twee aansluitingen voor de luidspreker. Hij werkt op 2,5 tot 5,5 V. **SD** kiest met zijn spanning wat hij speelt: open het gemiddelde van het linker- en rechterkanaal; aan Vin het linker; via een weerstand het rechter; aan GND gaat hij uit. **GAIN** bepaalt het volume: open is 9 dB, aan GND 12 dB, aan Vin 6 dB, en via 100 kΩ naar GND of Vin 15 dB of 3 dB.

Hij past bij ESP32-projecten die praten of geluid maken: alarmen, geluidseffecten, spraak en internetradio. BCLK en LRC mogen niet verwisseld worden, en DIN gaat naar de pin waarop het board zendt.
