<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PN532-modulen** leser **13,56 MHz NFC**-brikker og MIFARE-kort, de samme brikkene som RC522, og kan lese nummeret til hver brikke (UID-en) og minnet i den. Den trykte antennen er spolen du holder en brikke mot.

Den kan snakke på tre måter, som du velger med de to **DIP-bryterne** (innstillingen **Grensesnitt**): **I2C** på SDA og SCL på adressen **0x24**, **SPI** på stiftrekken med 8 pinner (SCK, MISO, MOSI og SS) eller **UART** på 115200 baud med TXD på SDA-pinnen og RXD på SCL. Programmet må bruke samme måte som bryterne.

Takket være regulatoren kan den gå på **3,3 V eller 5 V**. Bruk stimulusen **Brikke holdt mot leseren** for å velge ingen brikke, et kort, en nøkkelbrikke eller et ukjent kort. Den passer til dørlåser, lesere som ved kontaktløs betaling og til å lese NFC-klistremerker.
