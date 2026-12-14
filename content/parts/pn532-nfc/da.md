<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PN532-modulet** læser **13,56 MHz NFC**-brikker og MIFARE-kort, de samme brikker som RC522, og kan læse hver briks nummer (dens UID) og dens hukommelse. Dets trykte antenne er den spole, du holder en brik hen til.

Det kan tale på tre måder, som du vælger med dets to **DIP-kontakter** (indstillingen **Interface**): **I2C** på SDA og SCL på adressen **0x24**, **SPI** på stiftrækken med 8 ben (SCK, MISO, MOSI og SS) eller **UART** ved 115200 baud med TXD på SDA-benet og RXD på SCL. Programmet skal bruge den samme måde som kontakterne.

Takket være sin regulator kan det køre på **3,3 V eller 5 V**. Brug stimulussen **Brik holdt mod læseren** til at vælge ingen brik, et kort, en nøglebrik eller et ukendt kort. Det passer til dørlåse, læsere som ved kontaktløs betaling og til at læse NFC-klistermærker.
