<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **RDM6300** leest EM4100-tags op **125 kHz**, de oudere soort kaarten en sleutelhangers voor deuren en prikklokken. Hij heeft geen bibliotheek nodig om te starten: als er een tag bij zijn platte antennespoel komt, stuurt hij de ID van de tag via **TX** op **9600 baud**, steeds opnieuw zolang de tag daar blijft.

Elk bericht is 14 bytes: **0x02** om te beginnen, **10 hextekens** (een versiebyte en de ID van 4 bytes), **2 hextekens** controlegetal (alle vijf bytes met XOR gecombineerd) en **0x03** om te eindigen. Verbind zijn TX met de RX van het board; zijn RX wordt niet gebruikt.

Hij werkt alleen op **5 V**. Zijn tags zijn niet hetzelfde als MIFARE-kaarten op 13,56 MHz: een RC522 of PN532 kan ze niet lezen, en hij kan die van hen niet lezen. Kies met **Tag bij de lezer** een tag. Hij past bij deurtoegang, prikklokken en voerbakken voor huisdieren die elke tag herkennen.
