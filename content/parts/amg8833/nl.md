<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **AMG8833** (Grid-EYE) is een warmtecamera met 64 pixels: een raster van 8 × 8 infraroodthermometers achter een piepklein lensje. Hij ziet de warmte van mensen, huisdieren, mokken en radiatoren van 0 tot 80 °C, tien beelden per seconde, zelfs in het donker.

Hij zit op een printje met VIN, GND, SCL en SDA, plus INT (een alarm als een pixel boven een ingesteld niveau komt) en AD0. Met AD0 hoog (zoals het printje hem laat) antwoordt hij op I2C-adres 0x69; verbind AD0 met aarde voor 0x68. Elke pixel wordt gelezen in kwart graden; de eigen thermistor van de chip geeft de temperatuur van het printje.

Hij past bij warmtebeelden op een klein scherm, mensentellers en het vinden van warme dingen.
