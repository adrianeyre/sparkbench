<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **reflecterende sensor** bevat een infrarood-led en een fototransistor naast elkaar in één zwart blokje, allebei in dezelfde richting gericht. Het licht van de led bereikt de transistor alleen door te kaatsen tegen iets ervoor. Een wit oppervlak op een paar millimeter afstand kaatst veel licht terug; een zwart, of een ver weg, kaatst heel weinig terug.

Hij heeft vier pootjes: de anode (A) en kathode (K) van de led, en de collector (C) en emitter (E) van de transistor. Hij heeft geen eigen weerstanden. Zet een weerstand in serie met de led (ongeveer 220 Ω bij 5 V), en een pull-upweerstand van de voeding naar de collector. De spanning op de collector is dan laag boven een wit oppervlak en hoog boven een zwart. Hij werkt het best op ongeveer 2 tot 3 mm van het oppervlak.

Hij is de sensor in de meeste lijnvolgmodules, en wordt gebruikt om een lijn te volgen, streepjes op een wiel te tellen en papier in een printer op te merken.
