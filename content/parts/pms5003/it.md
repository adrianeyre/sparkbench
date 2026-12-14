<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **PMS5003** conta le particelle nell'aria. Una piccola ventola tira l'aria dentro la sua scatola di metallo davanti a un laser, e un sensore di luce conta i lampi mentre passano granelli di polvere, fumo e polline. Dai conteggi calcola PM1.0, PM2.5 e PM10: la massa delle particelle più piccole di 1, 2,5 e 10 millesimi di millimetro in ogni metro cubo (µg/m³).

Manda un messaggio di 32 byte via seriale a 9600 baud una volta al secondo (modalità attiva), o quando glielo chiedi (modalità passiva). La sua ventola ha bisogno di 5 V, ma i suoi pin seriali usano 3,3 V. SET basso lo mette a dormire; RESET basso lo fa ripartire. Dopo l'accensione o il risveglio, la ventola ci mette circa 30 secondi a stabilizzarsi prima che le letture siano giuste.

Va bene per monitor della qualità dell'aria che avvisano di fumo, polline o gas di scarico del traffico.
