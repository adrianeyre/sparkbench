<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BME280** är en liten väderstation på ett enda chip. Den mäter temperatur, luftfuktighet (hur mycket vattenånga luften håller, i procent) och lufttryck, vilket också ger din höjd över havet.

Den ser ut som BMP280 och har samma sex stift: VCC, GND, SCL, SDA, CSB och SDO. Den går bara på 3,3 V. Den pratar I2C på 0x76 (0x77 med SDO hög), eller SPI när CSB dras låg. Chip-ID:t skiljer sig från BMP280:s, så ett BMP280-bibliotek startar inte en BME280, och tvärtom.

Liksom BMP280 mäter den när du ber om det (forcerat läge) eller av sig själv med jämna mellanrum (normalt läge), och ett bibliotek gör om dess råa tal till riktiga enheter med kalibreringstal som sparats i chippet.
