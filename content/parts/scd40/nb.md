<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SCD40** er en bitte liten CO₂-sensor som måler ekte karbondioksid med lyd: en lyspuls varmer opp CO₂-en i kammeret, og en bitte liten mikrofon hører det (fotoakustisk måling). Den måler også temperatur og luftfuktighet, og leser fra 400 til 2000 ppm.

Den sitter på et lite kort med VIN, GND, SCL og SDA og snakker I2C på adresse 0x62, der hvert ord følges av en kontrollsum-byte. Start periodisk måling, så gir den en ny måling hvert 5. sekund; spør om dataene er klare før du leser dem.

Den passer til små CO₂-målere for soverom og klasserom.
