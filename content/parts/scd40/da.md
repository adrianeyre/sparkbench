<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SCD40** er en lillebitte CO₂-sensor, der måler rigtig kuldioxid med lyd: en lyspuls varmer CO₂'en i dens kammer, og en lillebitte mikrofon hører det (fotoakustisk måling). Den måler også temperatur og luftfugtighed og aflæser 400 til 2000 ppm.

Den sidder på et lille print med VIN, GND, SCL og SDA og taler I2C på adresse 0x62, hvor hvert ord følges af en kontrolbyte. Start periodisk måling, så giver den en ny måling hvert 5. sekund; spørg, om data er klar, før du læser dem.

Den passer til små CO₂-monitorer til soveværelser og klasseværelser.
