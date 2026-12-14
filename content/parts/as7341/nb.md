<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AS7341** er en spektral fargesensor. I stedet for bare rødt, grønt og blått deler den lyset i åtte smale fargebånd, fra fiolett (415 nm) til dyp rød (680 nm), og måler også klart lys og nær-infrarødt: elleve kanaler i alt. Den leser fargen foran seg.

Kortet har sju pinner: VIN, 3Vo, GND, SCL, SDA, INT og GPIO. Regulatoren lar det gå på 3,3 V eller 5 V, og det svarer på I2C-adresse 0x39. Brikken har seks omformere, så et kort leser F1 til F4 først og deretter F5 til F8, og bytter dem om inne i brikken.

Den passer til fargematching, sjekking av plantelys og enkle spektrometre.
