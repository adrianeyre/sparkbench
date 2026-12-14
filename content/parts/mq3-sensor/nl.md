<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MQ-3**-module heeft een gassensor die **alcoholdamp** ruikt. Onder het gaasdopje wordt een kraal van tindioxide verwarmd tot een paar honderd graden; hoe meer van het gas in de lucht, hoe lager zijn weerstand. Hij meet van ongeveer 0,05 tot 10 mg/L alcohol in lucht.

De module heeft vier pinnen: **VCC** (5 V), **GND**, **AO** en **DO**. **AO** is de spanning over een belastingsweerstand in serie met de sensor, dus hij stijgt als het gas toeneemt: lees hem met `analogRead`. **DO** gaat laag als AO het niveau passeert dat met de blauwe knop is ingesteld, voor een eenvoudig alarm zonder programma.

De verwarming neemt ongeveer 150 mA op, te veel voor de 3,3 V-pin van een bord, en heeft ongeveer 10 s nodig om op te warmen: tot die tijd leest AO hoog. Alcoholtesters gebruiken dezelfde sensor, met een kalibratie aan de hand van bekende monsters. Gebruik hem voor blaastesterprojecten en om gemorste drank op te sporen.
