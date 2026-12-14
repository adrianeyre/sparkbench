<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **VEML7700** is een lichtsensor die meet in lux, van het zwakke licht in een donkere kamer (ongeveer 0,004 lx per tel) tot fel zonlicht (ongeveer 120 000 lx). Zijn fotodiode heeft een filter dat past bij het menselijk oog, en een tweede, wit kanaal ziet al het zichtbare licht.

Het printje heeft vijf pinnen: VIN, 3Vo, GND, SCL en SDA. Dankzij de spanningsregelaar werkt hij op 3,3 V of 5 V, en 3Vo is de uitgang van die regelaar. Hij antwoordt altijd op I2C-adres 0x10. Een board kiest een versterking en een integratietijd: een langere tijd en een hogere versterking zien zwakker licht.

Hij past bij lichtmeters, plantenlampen en schermen die de helderheid van een kamer volgen.
