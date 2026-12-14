## title

En boll på SPI-OLED:en

## summary

Den här OLED:en har sju stift, inte fyra. Koppla den till kortets SPI-stift och låt en boll rulla över skärmen.

## complete

Bollen rullar. SPI använder en klocktråd och en datatråd, plus tre till: en för att välja skärmen, en som säger ”det här är ett kommando eller en prick” och en för att nollställa den. Den är snabbare än I2C men behöver fler kablar.

## step:add-power

Kortet har ett **C**-program som rullar en boll. Markera kortet för att läsa det.

Lägg till **OLED-skärm (SPI, 7 stift)**. Koppla **GND** till **GND** och **VCC** till **5V**. Sedan de fem signalkablarna. **SCK** (klockan) går till **D13** och **MOSI** (datan) till **D11**. **CS** går till **D10**, **DC** till **D9** och **RES** till **D8**.

## step:run-it

Tryck på **Kör**. Bollen rullar över skärmen.

## tip:run-it

Tryck på **Kör** och titta på OLED:en.

## hint:needs-oled

Dra en **OLED-skärm (SPI, 7 stift)** från lådan **Delar**.

## hint:oled-not-powered

OLED:en behöver **GND** på **GND** och **VCC** på **5V**.

## hint:oled-not-wired

Kontrollera de fem signalkablarna: **SCK** till **D13**, **MOSI** till **D11**, **CS** till **D10**, **DC** till **D9** och **RES** till **D8**.

## hint:oled-blank

Skärmen visar inget än. Kontrollera att **SCK** och **MOSI** inte är ombytta och tryck sedan på **Kör**.

## deeper:spi

På SPI skickar kortet, mastern, bitar ner längs MOSI, och en puls på SCK säger ”läs en nu”. Chip select, CS, går låg för att väcka bara den här skärmen, så flera delar kan dela SCK och MOSI.
