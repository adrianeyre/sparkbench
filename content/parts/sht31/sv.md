<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SHT31** mäter temperatur och luftfuktighet, och är en av de noggrannare billiga sensorerna: cirka ±0,3 °C och ±2 % fuktighet. Den skickar varje avläsning med en kontrollsumma, så ett kort kan se om meddelandet blandats ihop på vägen.

Den sitter på ett litet blått kort med VIN, GND, SCL, SDA, AD och AL. En regulator låter den gå på 3,3 V eller 5 V. Den pratar I2C på 0x44, eller 0x45 om du kopplar AD högt, så två kan dela en buss. AL är en larmutgång som kortet kan ställa in gränser för.

Inuti finns en liten värmare. Slå på den så värms avläsningen upp några grader: den finns för att torka sensorn efter att den varit i mycket fuktig luft.
