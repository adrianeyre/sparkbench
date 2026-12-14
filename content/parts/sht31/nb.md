<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SHT31** måler temperatur og fuktighet, og er en av de mer nøyaktige billige sensorene: omtrent ±0,3 °C og ±2 % fuktighet. Den sender hver måling med en sjekksum, så et kort kan se om meldingen ble forvrengt på veien.

Den sitter på et lite blått kort med VIN, GND, SCL, SDA, AD og AL. En regulator lar den gå på 3,3 V eller 5 V. Den snakker I2C på 0x44, eller 0x45 hvis du binder AD høy, så to kan dele en buss. AL er en alarmutgang som kortet kan sette grenser for.

Inni er det en liten varmer. Slå den på, så blir målingen noen grader varmere: den er der for å tørke sensoren etter at den har vært i veldig fuktig luft.
