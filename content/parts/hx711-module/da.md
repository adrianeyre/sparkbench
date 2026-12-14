<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HX711** er en forstærker og konverter lavet til vejeceller. En vejecelles udgang er lille, ca. en tusindedel af dens forsyning ved fuld belastning, så HX711 forstærker den 128 gange og gør den til et 24-bit tal.

Den taler med et board over to egne ledninger, ikke I2C: Boardet pulser **SCK** og læser hvert bit på **DT**. Kanal A (A+ og A−) læser med en forstærkning på 128 eller 64, kanal B (B+ og B−) med 32. Den tager 10 målinger i sekundet. **E+** og **E−** giver strøm til vejecellens bro.

Den er hjertet i køkkenvægte, bagagevægte og bistadevægte.
