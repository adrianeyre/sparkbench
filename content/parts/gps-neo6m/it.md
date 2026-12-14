<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **modulo GPS NEO-6M** calcola dove si trova dai segnali dei satelliti sopra di lui. Una volta al secondo invia ciò che sa come righe di testo chiamate frasi NMEA via seriale a 9600 baud: l'ora, la data, la latitudine e la longitudine, e quanti satelliti vede. Ogni frase inizia con `$` e finisce con un checksum, per esempio `$GPRMC,093000.00,A,5130.04200,N,…`.

Sta su una piccola scheda con un'antenna a piastrina quadrata color sabbia, che deve guardare il cielo. Collega il suo TX all'RX della scheda (e il suo RX al TX della scheda se vuoi inviargli impostazioni) e unisci le masse. Una libreria come TinyGPS++ in C o micropyGPS in Python legge le frasi per te.

Nel simulatore scegli dove si trova con gli Stimoli **Latitudine** e **Longitudine**, e quanti satelliti vede. Finché **Posizione satellitare** non è attivo (e vede almeno tre satelliti), invia l'ora ma non la posizione, come fa uno vero al chiuso.

Va bene per tracker, mappe, tachimetri e orologi che si regolano da soli con i satelliti.
