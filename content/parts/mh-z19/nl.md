<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MH-Z19** meet koolstofdioxide (CO₂) met infraroodlicht (NDIR): CO₂ slorpt één kleur infrarood op, dus hoe minder van dat licht door zijn goudkleurige kamer komt, hoe meer CO₂ er is. Hij leest 400 tot 5000 ppm. Frisse buitenlucht is ongeveer 420 ppm; een bedompt klaslokaal kan boven de 1500 komen.

Hij beantwoordt opdrachten van 9 bytes via serieel op 9600 baud (niveaus van 3,3 V, dus hij werkt met boards van 5 V en 3,3 V) en geeft het niveau ook via PWM: in elke cyclus van 1004 ms hoog voor 2 ms plus 1 ms voor elke 5 ppm, te lezen met pulseIn. Hij heeft 5 V nodig en warmt ongeveer een minuut op; tot dan leest hij 400 ppm. HD 7 seconden laag houden stelt het huidige niveau in als 400 ppm.

Hij past bij CO₂-meters die een kamer vertellen wanneer er een raam open moet.
