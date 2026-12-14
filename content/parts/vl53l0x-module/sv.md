<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VL53L0X** är en laseravståndssensor. Den skickar ut en puls av osynligt infrarött laserljus och tar tid på hur länge ljuset behöver för att studsa tillbaka: dess flygtid. Det ger avståndet i millimeter, från några centimeter upp till cirka 2 m, och den bryr sig inte om vilken färg målet har.

Den sitter på ett litet kort med en sexpolig stiftlist: VIN, GND, SCL, SDA, GPIO1 och XSHUT. Den går på 3,3 V eller 5 V och svarar på I2C-adress 0x29. Håll XSHUT låg så stängs den av; så ger du två sensorer olika adresser: håll den ena avstängd, ändra den andras adress och låt sedan den första starta. GPIO1 går låg när en avläsning är klar.

Varje avläsning tar som standard cirka 33 ms; en längre tidsbudget ger stadigare avläsningar. Den passar för robotars hinderavkänning, handavkänning och för att mäta korta avstånd exakt.
