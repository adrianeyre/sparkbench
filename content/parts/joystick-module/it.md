<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **modulo joystick** è una levetta per il pollice su una piccola scheda. Sotto la levetta ci sono due potenziometri da 10 kΩ. Uno è per sinistra e destra, su VRx. L'altro è per giù e su, su VRy.

Quando la levetta è al centro, ogni uscita è a metà dell'alimentazione, quindi analogRead dà circa 512. Spingila fino in fondo e la lettura va vicino a 0 o vicino a 1023.

Premi la levetta verso il basso per collegare SW a GND. SW non ha pull-up, quindi usa INPUT_PULLUP.

Sul Banco, trascina la levetta durante un'esecuzione. Lasciala e torna al centro.
