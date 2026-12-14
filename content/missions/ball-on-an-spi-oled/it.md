## title

Una palla sull’OLED SPI

## summary

Questo OLED ha sette piedini, non quattro. Collegalo ai piedini SPI della scheda e fai rotolare una palla sullo schermo.

## complete

La palla rotola. L’SPI usa un filo di clock e un filo di dati, più altri tre: uno per scegliere lo schermo, uno per dire «questo è un comando o un punto» e uno per azzerarlo. È più veloce dell’I2C, ma servono più fili.

## step:add-power

La scheda ha un programma in **C** che fa rotolare una palla. Seleziona la scheda per leggerlo.

Aggiungi lo **Schermo OLED (SPI, 7 pin)**. Collega **GND** a **GND** e **VCC** a **5V**. Poi i cinque fili di segnale. **SCK** (il clock) va a **D13** e **MOSI** (i dati) a **D11**. **CS** va a **D10**, **DC** a **D9** e **RES** a **D8**.

## step:run-it

Premi **Avvia**. La palla rotola sullo schermo.

## tip:run-it

Premi **Avvia** e guarda l’OLED.

## hint:needs-oled

Trascina uno **Schermo OLED (SPI, 7 pin)** dal cassetto **Parti**.

## hint:oled-not-powered

L’OLED ha bisogno di **GND** su **GND** e di **VCC** su **5V**.

## hint:oled-not-wired

Controlla i cinque fili di segnale: **SCK** a **D13**, **MOSI** a **D11**, **CS** a **D10**, **DC** a **D9** e **RES** a **D8**.

## hint:oled-blank

Lo schermo non mostra ancora niente. Controlla che **SCK** e **MOSI** non siano scambiati, poi premi **Avvia**.

## deeper:spi

Sull’SPI la scheda, il master, manda bit lungo MOSI, e un impulso su SCK dice «leggine uno adesso». La selezione del chip, CS, va a livello basso per svegliare solo questo schermo, così più parti possono condividere SCK e MOSI.
