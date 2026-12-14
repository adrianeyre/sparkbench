<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MLX90614** er et infrarødt termometer: det måler temperaturen på det det peker på uten å røre det, fra −70 til 380 °C, og sin egen temperatur (rommets) også. Det ser gjennom et lite vindu på toppen av den runde metallkapselen, med et synsfelt på omtrent 90°, så gå nær små gjenstander.

Det sitter på et lite kort (ofte merket GY-906) med fire pinner: VIN, GND, SCL og SDA. Det snakker I2C på adresse 0x5A, med SMBus-meldinger som har en kontrollbyte (PEC) til slutt. Målingene er klare et kvart sekund etter at det får strøm.

Det passer til pannetermometre, til å sjekke et krus eller en radiator, og til å finne varme punkter i en krets.
