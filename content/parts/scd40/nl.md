<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **SCD40** is een piepkleine CO₂-sensor die echte koolstofdioxide meet met geluid: een lichtpuls verwarmt de CO₂ in zijn kamertje en een piepklein microfoontje hoort dat (foto-akoestisch meten). Hij meet ook temperatuur en luchtvochtigheid, en leest 400 tot 2000 ppm.

Hij zit op een klein printje met VIN, GND, SCL en SDA en praat I2C op adres 0x62, met na elk woord een controlebyte. Start de periodieke meting en hij geeft elke 5 seconden een nieuwe meting; vraag eerst of er data klaar is voordat je die leest.

Hij past bij kleine CO₂-monitors voor slaapkamers en klaslokalen.
