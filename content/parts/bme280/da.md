<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BME280** er en lille vejrstation på én chip. Den måler temperatur, luftfugtighed (hvor meget vanddamp luften rummer, i procent) og lufttryk, som også giver din højde over havet.

Den ligner BMP280 og har de samme seks pins: VCC, GND, SCL, SDA, CSB og SDO. Den kører kun på 3,3 V. Den taler I2C på 0x76 (0x77 med SDO høj), eller SPI, når CSB trækkes lav. Dens chip-ID er et andet end BMP280's, så et BMP280-bibliotek kan ikke starte en BME280, og omvendt.

Ligesom BMP280 måler den, når du beder om det (forced mode), eller af sig selv med jævne mellemrum (normal mode), og et bibliotek omsætter dens rå tal til rigtige enheder med kalibreringstal gemt i chippen.
