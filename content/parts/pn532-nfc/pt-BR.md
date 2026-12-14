<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **módulo PN532** lê etiquetas **NFC de 13,56 MHz** e cartões MIFARE, as mesmas etiquetas do RC522, e consegue ler o número de cada etiqueta (o seu UID) e a memória dela. A antena impressa dele é a bobina perto da qual você segura uma etiqueta.

Ele pode conversar de três jeitos, escolhidos com as duas **chaves DIP** (a Configuração **Interface**): **I2C** em SDA e SCL no endereço **0x24**, **SPI** no conector de 8 pinos (SCK, MISO, MOSI e SS), ou **UART** a 115200 baud com TXD no pino SDA e RXD no SCL. O Programa precisa usar o mesmo jeito das chaves.

Graças ao regulador, ele funciona com **3,3 V ou 5 V**. Use o Estímulo **Etiqueta junto ao leitor** para escolher nenhuma etiqueta, um cartão, um chaveiro ou um cartão desconhecido. Serve para fechaduras, leitores no estilo de pagamento por aproximação e para ler adesivos NFC.
