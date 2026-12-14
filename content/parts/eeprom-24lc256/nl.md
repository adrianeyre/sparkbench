<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **24LC256** is een EEPROM: hij bewaart 32 KB aan gegevens, 32.768 bytes, ook zonder stroom. Een bord schrijft en leest hem via I2C, met een adres van twee bytes voor elke byte.

Hij schrijft in pagina's van 64 bytes. Een schrijfactie die voorbij het einde van een pagina loopt, begint weer aan het begin van dezelfde pagina. Na elke schrijfactie is de chip tot 5 ms bezig en antwoordt hij niet op de bus, dus het programma moet wachten of het opnieuw proberen.

**A0**, **A1** en **A2** stellen zijn adres in van 0x50 tot 0x57. Zolang **WP** HIGH is, negeert hij schrijfacties. Hij werkt op 2,5 V tot 5,5 V, en elke byte kan ongeveer een miljoen keer worden beschreven.

Hij wordt gebruikt om instellingen, topscores en gelogde metingen te bewaren door een stroomuitval heen.
