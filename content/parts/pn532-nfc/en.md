<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **PN532 module** reads **13.56 MHz NFC** tags and MIFARE cards, the same tags as the RC522, and can read each tag's number (its UID) and its memory. Its printed antenna is the coil you hold a tag to.

It can talk three ways, picked with its two **DIP switches** (the **Interface** Setting): **I2C** on SDA and SCL at address **0x24**, **SPI** on the 8-pin header (SCK, MISO, MOSI and SS), or **UART** at 115200 baud with TXD on the SDA pin and RXD on SCL. The Program must use the same one as the switches.

Its regulator lets it run on **3.3 V or 5 V**. Use the **Tag held to the reader** Stimulus to choose no tag, a card, a key fob or an unknown card. It suits door locks, tap-to-pay style readers and reading NFC stickers.
