<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **TCS3200** is een kleurensensor die antwoordt met een blokgolf op zijn OUT-pin. Hoe feller het licht door het gekozen filter, hoe hoger de frequentie. Een board meet hem met `pulseIn`, en je kunt hem op een oscilloscoop bekijken.

Pinnen S2 en S3 kiezen het filter: beide laag voor rood, laag en hoog voor blauw, hoog en laag voor helder (geen filter), beide hoog voor groen. Pinnen S0 en S1 schalen de frequentie: beide laag zet de uitgang uit, dan 2%, 20% of 100% van volle snelheid. OE laag zet de uitgang aan.

Hij zit op een vierkant printje met de sensorchip in het midden en vier witte leds eromheen, die belichten wat ervoor is. Hij past bij kleursorteermachines en lijnvolgers die kleuren onderscheiden.
