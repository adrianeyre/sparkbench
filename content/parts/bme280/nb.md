<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BME280** er en liten værstasjon på én brikke. Den måler temperatur, fuktighet (hvor mye vanndamp luften holder, i prosent) og lufttrykk, som også gir høyden din over havet.

Den ligner BMP280 og har de samme seks pinnene: VCC, GND, SCL, SDA, CSB og SDO. Den går bare på 3,3 V. Den snakker I2C på 0x76 (0x77 med SDO høy), eller SPI når CSB trekkes lav. Brikke-ID-en er en annen enn BMP280s, så et BMP280-bibliotek starter ikke en BME280, og omvendt.

Som BMP280 måler den når du ber om det (tvunget modus) eller av seg selv med jevne mellomrom (normal modus), og et bibliotek gjør de rå tallene om til ekte enheter med kalibreringstall som er lagret i brikken.
