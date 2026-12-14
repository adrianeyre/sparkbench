<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LoRa-modulen** är en radio med lång räckvidd. Den använder ett chip som SX1278 eller RFM95, och sprider varje paket över ett brett band i stigande "chirpar", så att även en pytteliten signal kan höras: några kilometer i öppen terräng, från ett batteri som räcker i månader. I gengäld är den långsam och skickar bara några hundra byte per sekund.

Kortet har åtta Pinnar: GND, 3.3V, MISO, MOSI, SCK och NSS för SPI, RST för att återställa den, och DIO0, som går HÖG när ett paket har skickats eller har kommit fram. Den går bara på 3,3 V. Radion sitter under skärmburken av metall, och den hoprullade fjädern är dess antenn.

Två LoRa-moduler hör bara varandra när de delar fyra saker: frekvensen (till exempel 433 MHz), spridningsfaktorn (7 till 12: högre är långsammare men når längre), bandbredden (till exempel 125 kHz) och synkordet (0x12 om inte båda Programmen ändrar det). Biblioteket `LoRa` i C och modulen `lora` i Python ställer in dem. Den passar för väderstationer, fältsensorer och fyrar.
