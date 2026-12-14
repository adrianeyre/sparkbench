<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **PN532-Modul** liest **13,56-MHz-NFC**-Tags und MIFARE-Karten, dieselben Tags wie der RC522, und kann die Nummer jedes Tags (seine UID) und seinen Speicher lesen. Seine gedruckte Antenne ist die Spule, an die du einen Tag hältst.

Es kann auf drei Arten sprechen, die du mit seinen zwei **DIP-Schaltern** wählst (die Einstellung **Schnittstelle**): **I2C** an SDA und SCL unter der Adresse **0x24**, **SPI** an der 8-poligen Stiftleiste (SCK, MISO, MOSI und SS) oder **UART** mit 115200 Baud, mit TXD am SDA-Pin und RXD an SCL. Das Programm muss dieselbe Art benutzen wie die Schalter.

Dank seines Spannungsreglers läuft es mit **3,3 V oder 5 V**. Mit dem Stimulus **Tag am Leser** wählst du keinen Tag, eine Karte, einen Schlüsselanhänger oder eine unbekannte Karte. Es passt zu Türschlössern, Lesern wie beim kontaktlosen Bezahlen und zum Lesen von NFC-Aufklebern.
