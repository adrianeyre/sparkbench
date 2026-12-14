<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **modulo PN532** legge tag **NFC a 13,56 MHz** e tessere MIFARE, gli stessi tag dell'RC522, e può leggere il numero di ogni tag (il suo UID) e la sua memoria. La sua antenna stampata è la bobina a cui avvicini un tag.

Può comunicare in tre modi, scelti con i suoi due **interruttori DIP** (l'impostazione **Interfaccia**): **I2C** su SDA e SCL all'indirizzo **0x24**, **SPI** sul connettore a 8 pin (SCK, MISO, MOSI e SS), oppure **UART** a 115200 baud con TXD sul pin SDA e RXD su SCL. Il programma deve usare lo stesso modo degli interruttori.

Grazie al suo regolatore funziona a **3,3 V o 5 V**. Usa lo stimolo **Tag davanti al lettore** per scegliere nessun tag, una tessera, un portachiavi o una tessera sconosciuta. Va bene per serrature, lettori in stile pagamento contactless e per leggere adesivi NFC.
