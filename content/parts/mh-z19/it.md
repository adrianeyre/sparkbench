<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**MH-Z19** misura l'anidride carbonica (CO₂) con la luce infrarossa (NDIR): la CO₂ assorbe un colore dell'infrarosso, quindi meno di quella luce attraversa la sua camera color oro, più CO₂ c'è. Legge da 400 a 5000 ppm. L'aria fresca all'aperto è circa 420 ppm; un'aula chiusa e soffocante può superare 1500.

Risponde a comandi di 9 byte via seriale a 9600 baud (livelli a 3,3 V, quindi funziona con schede a 5 V e a 3,3 V) e dà il livello anche in PWM: alto per 2 ms più 1 ms ogni 5 ppm in ogni ciclo di 1004 ms, da leggere con pulseIn. Ha bisogno di 5 V e si scalda per circa un minuto, leggendo 400 ppm fino ad allora. Tenere HD a livello basso per 7 secondi imposta il livello attuale come 400 ppm.

Va bene per misuratori di CO₂ che dicono quando aprire la finestra di una stanza.
