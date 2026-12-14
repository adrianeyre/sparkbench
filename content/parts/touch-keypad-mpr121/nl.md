<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **aanraaktoetsenbord** heeft 12 vlakjes, 0 tot 11, die je vinger voelen zonder bewegende delen. Een chip in MPR121-stijl meet elk vlakje. Een vinger bij een vlakje verandert hoeveel lading het vasthoudt, en zijn meting daalt.

De chip praat via **I2C** op adres 0x5A, of 0x5B tot 0x5D als je het verandert. Zijn **IRQ**-pin gaat LOW als een aanraking begint of eindigt. Hij laat los als het programma leest welke vlakjes worden aangeraakt.

Het werkt op 3,3 V. Aansluiten op 5 V kan het beschadigen.

Op de werkbank raak je tijdens het draaien een vlakje aan om het vast te houden.
