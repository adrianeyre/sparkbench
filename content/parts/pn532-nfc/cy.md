<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae'r **modiwl PN532** yn darllen tagiau **NFC 13.56 MHz** a chardiau MIFARE, yr un tagiau â'r RC522, a gall ddarllen rhif pob tag (ei UID) a'i gof. Ei antena wedi'i hargraffu yw'r coil rydych chi'n dal tag ato.

Gall siarad mewn tair ffordd, wedi'u dewis gyda'i ddau **switsh DIP** (y Gosodiad **Rhyngwyneb**): **I2C** ar SDA ac SCL yn y cyfeiriad **0x24**, **SPI** ar y pennawd 8 pin (SCK, MISO, MOSI ac SS), neu **UART** ar 115200 baud gyda TXD ar y pin SDA ac RXD ar SCL. Rhaid i'r Rhaglen ddefnyddio'r un ffordd â'r switshis.

Mae ei reoleiddiwr yn gadael iddo redeg ar **3.3 V neu 5 V**. Defnyddiwch yr Ysgogiad **Tag wrth y darllenydd** i ddewis dim tag, cerdyn, ffob allwedd neu gerdyn anhysbys. Mae'n addas ar gyfer cloeon drws, darllenwyr tebyg i dalu digyswllt a darllen sticeri NFC.
