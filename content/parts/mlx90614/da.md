<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MLX90614** er et infrarødt termometer: Det måler temperaturen på det, det peger på, uden at røre det, fra −70 til 380 °C, og også sin egen (rummets) temperatur. Det kigger gennem et lille vindue i toppen af sin runde metaldåse med et synsfelt på ca. 90°, så gå tæt på små ting.

Det sidder på et lille print (tit mærket GY-906) med fire ben: VIN, GND, SCL og SDA. Det taler I2C på adresse 0x5A og bruger SMBus-beskeder med en kontrolbyte (PEC) til sidst. Målingerne er klar et kvart sekund efter, at det har fået strøm.

Det passer til pandetermometre, til at tjekke et krus eller en radiator og til at finde varme steder i et kredsløb.
