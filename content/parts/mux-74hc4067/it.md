<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **74HC4067** è un multiplexer analogico a sedici canali, qui su una piccola scheda breakout. Quattro linee di indirizzo, da S0 a S3, scelgono uno dei canali da C0 a C15 e lo collegano a SIG, in entrambe le direzioni. Un solo pin analogico può così leggere sedici manopole, cursori o sensori, uno alla volta.

La scheda ha i sedici pin dei canali lungo un bordo e SIG, S3, S2, S1, S0, EN, VCC e GND lungo l'altro. Funziona da 2 a 6 V. EN deve essere basso perché un canale sia attivo. Ogni interruttore vale circa 70 Ω quando è acceso a 5 V.

Per leggere il canale 5, imposta S0 alto, S1 basso, S2 alto e S3 basso (5 in binario), poi leggi SIG.
