<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **VL53L0X** is een laserafstandssensor. Hij zendt een puls onzichtbaar infrarood laserlicht uit en meet hoe lang het licht erover doet om terug te kaatsen: de vluchttijd. Dat geeft de afstand in millimeters, van een paar centimeter tot ongeveer 2 m, en de kleur van het doel maakt niet uit.

Hij zit op een klein printje met een header van zes pinnen: VIN, GND, SCL, SDA, GPIO1 en XSHUT. Hij werkt op 3,3 V of 5 V en antwoordt op I2C-adres 0x29. Houd XSHUT laag en hij gaat uit; zo geef je twee sensoren verschillende adressen: houd de ene uit, verander het adres van de andere, en laat dan de eerste starten. GPIO1 gaat laag als een meting klaar is.

Elke meting duurt standaard ongeveer 33 ms; een langer tijdsbudget geeft stabielere metingen. Hij is geschikt voor obstakeldetectie bij robots, handdetectie en het nauwkeurig meten van korte afstanden.
