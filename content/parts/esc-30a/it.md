<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **ESC** (regolatore elettronico di velocità) pilota un motore brushless da una batteria.

Accetta gli impulsi da servo, quindi usa la libreria Servo. Un impulso da 1 ms è fermo, e 2 ms è la massima velocità.

Quando si accende, suona tre note che salgono. Poi aspetta un impulso di fermo prima di partire. Questo si chiama armare. Se vede prima la massima velocità, fa un bip e resta spento.

Il suo filo 5V è un BEC: un'alimentazione a 5 V che può alimentare la tua scheda.
