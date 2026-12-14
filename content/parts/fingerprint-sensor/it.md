<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **lettore ottico di impronte digitali** fotografa un dito attraverso un prisma di vetro e trasforma le creste in un modello che può confrontare. Conserva fino a 127 modelli nella sua memoria e parla con una scheda via seriale a 57600 baud, con i pacchetti che manda la libreria Adafruit Fingerprint.

I suoi fili sono V+ (3,6–6 V), TX, RX, GND, WAKEUP e 3.3VT. Incrocia le linee seriali: il TX della scheda va all'RX del lettore, e il TX del lettore va all'RX della scheda. WAKEUP va a livello alto mentre un dito è sul vetro. In questo simulatore la sua memoria parte con due dita registrate: A come #1 e B come #2.

Scegli il **Dito sul vetro** durante un'esecuzione: nessun dito, A, B o C, uno sconosciuto finché un programma non lo registra leggendolo due volte e salvando il modello.
