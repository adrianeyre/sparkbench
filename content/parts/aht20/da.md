<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AHT20** er en billig sensor til temperatur og luftfugtighed. Den måler temperaturen til omkring ±0,3 °C og fugtigheden til omkring ±2 %, hvilket er rigeligt til et værelse, et skab eller en urtepotte.

Den har fire pins: VIN, GND, SCL og SDA. Den kører på 2,2 V til 5,5 V og svarer altid på I2C-adresse 0x38, så der kan kun sidde én på en bus. Et kort beder den om at måle, venter omkring 80 ms, mens et optaget-flag er sat, og læser derefter temperatur og fugtighed sammen.

Den afløser den ældre AHT10, og biblioteker til den ene virker som regel også med den anden.
