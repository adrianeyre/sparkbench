<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MPU6050** is een bewegingssensor met zes assen: een versnellingsmeter met drie assen, die voelt welke kant de zwaartekracht op trekt en dus hoe ver het bord gekanteld is, en een gyroscoop met drie assen, die meet hoe snel hij draait. Hij heeft ook een temperatuursensor, en stuurt alles via I2C naar een bord.

Hij zit op een klein blauw printje met een header van acht pinnen: VCC, GND, SCL, SDA, XDA, XCL, AD0 en INT. Het printje heeft een eigen regelaar van 3,3 V en eigen pull-ups, dus hij werkt op 3,3 V of 5 V. Laat AD0 open of laag en hij antwoordt op adres 0x68; maak AD0 hoog en hij antwoordt op 0x69, zodat twee een bus kunnen delen. INT wordt hoog als de chip nieuws heeft voor het bord, zoals een plotselinge beweging. XDA en XCL zijn voor een tweede sensor die je zelden zult gebruiken.

De chip wordt slapend wakker: de begin() van een bibliotheek maakt hem wakker. Zijn versnellingsmeter meet standaard tot ±2 g, zijn gyroscoop tot ±250 °/s. Hij is geschikt voor balancerende robots, waterpassen, gebarenbesturing en stappentellers.
