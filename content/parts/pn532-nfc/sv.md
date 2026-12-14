<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PN532-modulen** läser **13,56 MHz NFC**-taggar och MIFARE-kort, samma taggar som RC522, och kan läsa varje taggs nummer (dess UID) och dess minne. Dess tryckta antenn är spolen du håller en tagg mot.

Den kan prata på tre sätt, som väljs med dess två **DIP-omkopplare** (Inställningen **Gränssnitt**): **I2C** på SDA och SCL på adressen **0x24**, **SPI** på stiftlisten med 8 stift (SCK, MISO, MOSI och SS), eller **UART** på 115200 baud med TXD på SDA-stiftet och RXD på SCL. Programmet måste använda samma sätt som omkopplarna.

Tack vare sin regulator kan den drivas med **3,3 V eller 5 V**. Använd Stimulus **Bricka vid läsaren** för att välja ingen tagg, ett kort, en nyckelbricka eller ett okänt kort. Den passar för dörrlås, läsare som vid kontaktlös betalning och för att läsa NFC-klistermärken.
