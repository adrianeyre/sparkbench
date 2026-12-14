<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **PN532-module** leest **NFC**-tags op **13,56 MHz** en MIFARE-kaarten, dezelfde tags als de RC522, en kan het nummer van elke tag (zijn UID) en zijn geheugen lezen. Zijn geprinte antenne is de spoel waar je een tag bij houdt.

Hij kan op drie manieren praten, gekozen met zijn twee **DIP-schakelaars** (de instelling **Interface**): **I2C** op SDA en SCL op adres **0x24**, **SPI** op de 8-pins header (SCK, MISO, MOSI en SS), of **UART** op 115200 baud met TXD op de SDA-pin en RXD op SCL. Het programma moet dezelfde manier gebruiken als de schakelaars.

Dankzij zijn spanningsregelaar werkt hij op **3,3 V of 5 V**. Kies met **Tag bij de lezer** geen tag, een kaart, een sleutelhanger of een onbekende kaart. Hij past bij deursloten, lezers zoals bij contactloos betalen en het lezen van NFC-stickers.
