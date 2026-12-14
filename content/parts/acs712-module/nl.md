<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **ACS712** meet stroom met het Hall-effect: de stroom loopt door een dik koperen pad in de chip, en een sensor ernaast meet het magnetische veld dat daarbij ontstaat. Het pad is geïsoleerd van de rest van de chip, dus de gemeten schakeling blijft gescheiden van het printje.

De stroom gaat door de schroefklem, van **IP+** naar **IP−**. De uitgang staat zonder stroom op de helft van de voeding en verschuift 185 mV per ampère: omhoog bij stroom de ene kant op en omlaag bij de andere. Een board leest hem uit op een analoge pin.

Hij wordt gebruikt om stromen tot 5 A te meten in monitors voor motoren en opladers.
