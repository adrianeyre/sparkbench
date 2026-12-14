<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **ADXL345** is een versnellingsmeter met drie assen. Hij voelt welke kant de zwaartekracht op trekt, zodat een bord kan zien hoe ver het gekanteld is, en hij kan zelf een tik of dubbele tik herkennen en een interruptpin activeren.

Hij zit op een klein printje met een header van acht pinnen: GND, VCC, CS, INT1, INT2, SDO, SDA en SCL. Met CS hoog (de module trekt hem omhoog) praat hij I2C: SDO laag of open antwoordt op adres 0x53, SDO hoog op 0x1D. Trek CS laag en hij praat in plaats daarvan SPI, met SDA als data-in, SDO als data-uit en SCL als klok.

Zijn bereik is ±2 g, ±4 g, ±8 g of ±16 g, en in modus met volledige resolutie is elke stap ongeveer 4 mg. Hij is geschikt voor kantelalarmen, tikbediening, waterpassen en valdetectors.
