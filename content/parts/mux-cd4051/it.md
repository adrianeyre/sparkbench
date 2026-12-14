<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **CD4051** è un multiplexer analogico: un selettore rotante elettronico a otto posizioni. Tre linee di indirizzo, A, B e C, scelgono uno dei canali da 0 a 7 e lo collegano a COM. I segnali passano nei due sensi, quindi può condividere un solo pin analogico tra otto manopole o sensori, oppure mandare un segnale a uno di otto posti.

È un chip a 16 pin che funziona da 3 a 18 V tra VDD e VSS. INH alto spegne tutti gli interruttori. VEE è la tensione più bassa che un segnale può raggiungere; collegalo a VSS per segnali tra 0 V e VDD. Ogni interruttore vale circa un centinaio di ohm quando è acceso, quindi va bene per tensioni e piccole correnti, non per motori o lampade potenti.

Per leggere un canale, imposta A, B e C al suo numero in binario, aspetta un attimo che l'interruttore commuti, poi leggi COM.
