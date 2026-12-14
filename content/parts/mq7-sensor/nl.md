<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MQ-7**-module heeft een gassensor die **koolmonoxide (CO)** ruikt. Onder het gaasdopje wordt een kraal van tindioxide verwarmd tot een paar honderd graden; hoe meer van het gas in de lucht, hoe lager zijn weerstand. Hij meet van ongeveer 20 tot 2000 ppm.

De module heeft vier pinnen: **VCC** (5 V), **GND**, **AO** en **DO**. **AO** is de spanning over een belastingsweerstand in serie met de sensor, dus hij stijgt als het gas toeneemt: lees hem met `analogRead`. **DO** gaat laag als AO het niveau passeert dat met de blauwe knop is ingesteld, voor een eenvoudig alarm zonder programma.

De verwarming neemt ongeveer 150 mA op, te veel voor de 3,3 V-pin van een bord, en heeft ongeveer 30 s nodig om op te warmen: tot die tijd leest AO hoog. De echte MQ-7 hoort zijn verwarming te wisselen tussen 5 V en 1,4 V; deze houdt hem aan, zoals de meeste hobbymodules worden gebruikt. Gebruik hem voor een koolmonoxidewaarschuwing bij een ketel of kachel, nooit als enige alarm in een huis.
