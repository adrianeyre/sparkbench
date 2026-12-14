<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **DFPlayer Mini** è un minuscolo lettore MP3. Riproduce tracce numerate da una scheda microSD e ha un amplificatore da 3 W a bordo, quindi un piccolo altoparlante va collegato direttamente tra SPK_1 e SPK_2. Una scheda lo controlla via seriale a 9600 baud, con comandi da 10 byte come «riproduci traccia 3» o «volume 20». Il lettore risponde, per esempio quando una traccia finisce. BUSY è LOW mentre una traccia suona.

Qui la scheda contiene le melodie dell'app come tracce 1, 2, 3 e così via, e suonano come note ad onda quadra dall'altoparlante. Togli la spunta a **Scheda microSD inserita** nelle sue Impostazioni per vedere cosa fa un Programma quando manca la scheda. IO_1 e IO_2 passano alla traccia precedente e successiva quando li colleghi brevemente a GND.

Funziona da 3,2 V a 5 V. Con una scheda a 5 V, metti un resistore da 1 kΩ sulla linea dal TX della scheda all'RX del lettore. Senza, il lettore può captare il rumore della scheda, che si sente come un fruscio.
