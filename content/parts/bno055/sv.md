<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BNO055** är en sensor för absolut orientering. Som andra niaxliga sensorer har den en accelerometer, ett gyroskop och en kompass, men den har också en liten processor som slår ihop deras värden. Så den ger riktning, rollvinkel och tippvinkel direkt, i grader, utan någon matte på kortet.

Kortet har nio stift: VIN, GND, SDA, SCL, RST, INT, ADR, PS0 och PS1. Dess spänningsregulator gör att det kan gå på 3 V till 5 V. Den svarar på I2C-adress 0x28, eller 0x29 med ADR hög. Det tar ungefär två tredjedels sekund för den att starta; att hålla RST låg startar om den.

Den passar för robotar som behöver veta åt vilket håll de är vända, kamerastabilisatorer och rörelsespårare. På en robot i Arenan läser den robotens verkliga läge.
