<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **BME280** is een klein weerstation op één chip. Hij meet temperatuur, luchtvochtigheid (hoeveel waterdamp de lucht bevat, als percentage) en luchtdruk, waaruit je ook je hoogte boven zeeniveau kunt halen.

Hij lijkt op de BMP280 en heeft dezelfde zes pinnen: VCC, GND, SCL, SDA, CSB en SDO. Hij werkt alleen op 3,3 V. Hij praat I2C op 0x76 (0x77 met SDO hoog), of SPI zodra CSB laag wordt getrokken. Zijn chip-ID verschilt van dat van de BMP280, dus een BMP280-bibliotheek start geen BME280, en andersom.

Net als de BMP280 meet hij wanneer je erom vraagt (geforceerde modus) of zelf af en toe (normale modus), en een bibliotheek zet zijn ruwe getallen om in echte eenheden met kalibratiegetallen die in de chip staan.
