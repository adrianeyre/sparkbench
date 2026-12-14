<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AS7341** er en spektral farvesensor. I stedet for bare rød, grøn og blå deler den lyset op i otte smalle farvebånd, fra violet (415 nm) til dyb rød (680 nm), og måler også klart lys og nær-infrarødt: elleve kanaler i alt. Den aflæser farven foran sig.

Printet har syv ben: VIN, 3Vo, GND, SCL, SDA, INT og GPIO. Dets regulator lader det køre på 3,3 V eller 5 V, og det svarer på I2C-adresse 0x39. Chippen har seks konvertere, så et board læser først F1 til F4 og derefter F5 til F8 og skifter dem om inde i chippen.

Den passer til farvematchning, kontrol af plantelys og simple spektrometre.
