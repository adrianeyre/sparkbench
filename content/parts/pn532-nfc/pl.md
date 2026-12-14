<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł PN532** odczytuje znaczniki **NFC 13,56 MHz** i karty MIFARE, te same znaczniki co RC522, i potrafi odczytać numer każdego znacznika (jego UID) oraz jego pamięć. Jego wydrukowana antena to cewka, do której przykładasz znacznik.

Może rozmawiać na trzy sposoby, wybierane dwoma **przełącznikami DIP** (Ustawienie **Interfejs**): **I2C** na SDA i SCL pod adresem **0x24**, **SPI** na 8-pinowym złączu (SCK, MISO, MOSI i SS) albo **UART** z prędkością 115200 bodów, z TXD na pinie SDA i RXD na SCL. Program musi używać tego samego sposobu co przełączniki.

Dzięki stabilizatorowi działa na **3,3 V lub 5 V**. Wybierz bodźcem **Znacznik przy czytniku**: brak znacznika, kartę, brelok albo nieznaną kartę. Nadaje się do zamków w drzwiach, czytników w stylu płatności zbliżeniowych i odczytywania naklejek NFC.
