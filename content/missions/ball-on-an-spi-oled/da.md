## title

En bold på SPI-OLED'en

## summary

Denne OLED har syv ben, ikke fire. Forbind den til printets SPI-ben, og rul en bold hen over skærmen.

## complete

Bolden ruller. SPI bruger en ur-ledning og en datatråd, plus tre til: én til at vælge skærmen, én til at sige "det her er en kommando eller en prik", og én til at nulstille den. Den er hurtigere end I2C, men kræver flere ledninger.

## step:add-power

Printet har et **C**-program, der ruller en bold. Markér printet for at læse det.

Tilføj **OLED-skærm (SPI, 7 ben)**. Forbind **GND** til **GND** og **VCC** til **5V**. Så de fem signalledninger. **SCK** (uret) går til **D13** og **MOSI** (data) til **D11**. **CS** går til **D10**, **DC** til **D9** og **RES** til **D8**.

## step:run-it

Tryk på **Kør**. Bolden ruller hen over skærmen.

## tip:run-it

Tryk på **Kør** og se på OLED'en.

## hint:needs-oled

Træk en **OLED-skærm (SPI, 7 ben)** fra skuffen **Dele**.

## hint:oled-not-powered

OLED'en skal have **GND** på **GND** og **VCC** på **5V**.

## hint:oled-not-wired

Tjek de fem signalledninger: **SCK** til **D13**, **MOSI** til **D11**, **CS** til **D10**, **DC** til **D9** og **RES** til **D8**.

## hint:oled-blank

Skærmen viser ikke noget endnu. Tjek, at **SCK** og **MOSI** ikke er byttet om, og tryk så på **Kør**.

## deeper:spi

På SPI sender printet, masteren, bits ned ad MOSI, og ét pulsslag på SCK siger "læs ét nu". Chip select, CS, går lav for kun at vække denne skærm, så flere dele kan dele SCK og MOSI.
