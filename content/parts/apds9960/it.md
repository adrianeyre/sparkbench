<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**APDS-9960** è formato da tre sensori in un piccolo contenitore. Dice quanto è vicino qualcosa (un numero di prossimità da 0, lontano, a 255, vicinissimo), legge la luce rossa, verde, blu e chiara, e vede una mano che passa in alto, in basso, a sinistra o a destra. Parla con una scheda via I2C all'indirizzo 0x39.

Sta su una piccola scheda viola con un contenitore scuro e allungato con due finestre: una per un LED a infrarossi e una per i sensori. Il suo pin INT va a livello basso quando succede qualcosa, come un gesto o una mano che si avvicina. Funziona solo a 3,3 V: 5 V su VCC lo danneggiano.

Va bene per interruttori senza contatto, lampade che si accendono con un gesto e telefoni che spengono lo schermo quando li avvicini all'orecchio.
