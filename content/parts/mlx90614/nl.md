<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MLX90614** is een infraroodthermometer: hij meet de temperatuur van alles waar hij op gericht is zonder het aan te raken, van −70 tot 380 °C, en ook zijn eigen temperatuur (die van de kamer). Hij kijkt door een venstertje boven in zijn ronde metalen busje, met een gezichtsveld van ongeveer 90°, dus ga dicht bij kleine voorwerpen.

Hij zit op een klein printje (vaak met GY-906 erop) met vier pinnen: VIN, GND, SCL en SDA. Hij praat I2C op adres 0x5A, met SMBus-berichten met een controlebyte (PEC) aan het eind. Metingen zijn klaar een kwart seconde nadat hij aangaat.

Hij past bij voorhoofdthermometers, een mok of radiator controleren, en hete plekken vinden in een schakeling.
