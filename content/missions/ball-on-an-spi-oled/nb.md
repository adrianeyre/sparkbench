## title

En ball på SPI-OLED-en

## summary

Denne OLED-en har sju pinner, ikke fire. Koble den til kortets SPI-pinner og la en ball rulle over skjermen.

## complete

Ballen ruller. SPI bruker en klokkeledning og en dataledning, pluss tre til: én for å velge skjermen, én som sier «dette er en kommando eller en prikk», og én for å nullstille den. Den er raskere enn I2C, men trenger flere ledninger.

## step:add-power

Kortet har et **C**-program som ruller en ball. Velg kortet for å lese det.

Legg til **OLED-skjerm (SPI, 7 pinner)**. Koble **GND** til **GND** og **VCC** til **5V**. Så de fem signalledningene. **SCK** (klokken) går til **D13** og **MOSI** (dataene) til **D11**. **CS** går til **D10**, **DC** til **D9** og **RES** til **D8**.

## step:run-it

Trykk på **Kjør**. Ballen ruller over skjermen.

## tip:run-it

Trykk på **Kjør** og se på OLED-en.

## hint:needs-oled

Dra en **OLED-skjerm (SPI, 7 pinner)** fra skuffen **Deler**.

## hint:oled-not-powered

OLED-en trenger **GND** på **GND** og **VCC** på **5V**.

## hint:oled-not-wired

Sjekk de fem signalledningene: **SCK** til **D13**, **MOSI** til **D11**, **CS** til **D10**, **DC** til **D9** og **RES** til **D8**.

## hint:oled-blank

Skjermen viser ingenting ennå. Sjekk at **SCK** og **MOSI** ikke er byttet om, og trykk så på **Kjør**.

## deeper:spi

På SPI sender kortet, masteren, bits nedover MOSI, og én puls på SCK sier «les én nå». Chip select, CS, går lav for å vekke bare denne skjermen, så flere deler kan dele SCK og MOSI.
