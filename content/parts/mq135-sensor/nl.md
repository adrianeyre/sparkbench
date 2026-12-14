<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MQ-135**-module heeft een gassensor die **ammoniak, benzeen, rook en kooldioxide (CO2)** ruikt. Onder het gaasdopje wordt een kraal van tindioxide verwarmd tot een paar honderd graden; hoe meer van het gas in de lucht, hoe lager zijn weerstand. Hij meet van ongeveer 10 tot 1000 ppm ammoniak, en frisse lucht leest als ongeveer 400 ppm CO2.

De module heeft vier pinnen: **VCC** (5 V), **GND**, **AO** en **DO**. **AO** is de spanning over een belastingsweerstand in serie met de sensor, dus hij stijgt als het gas toeneemt: lees hem met `analogRead`. **DO** gaat laag als AO het niveau passeert dat met de blauwe knop is ingesteld, voor een eenvoudig alarm zonder programma.

De verwarming neemt ongeveer 150 mA op, te veel voor de 3,3 V-pin van een bord, en heeft ongeveer 20 s nodig om op te warmen: tot die tijd leest AO hoog. De MQ135-bibliotheek zet de meting om in een CO2-schatting: frisse buitenlucht is ongeveer 400 ppm, en boven ongeveer 1000 ppm voelt een kamer bedompt. Gebruik hem om te merken wanneer een kamer frisse lucht nodig heeft.
