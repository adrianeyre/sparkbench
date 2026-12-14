<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **ricevitore IR** capta la luce infrarossa (IR) invisibile di un telecomando. Ascolta solo la luce che lampeggia 38.000 volte al secondo (38 kHz), quindi il sole e le lampade non lo ingannano. Toglie il lampeggio e ti dà solo lo schema delle raffiche.

È una piccola cupola nera su tre piedini. Con la cupola verso di te, i piedini sono OUT, GND e VCC, in quest'ordine. Funziona da 2,7 V a 5,5 V. OUT sta ALTO e va BASSO per tutta la durata di ogni raffica, quindi è **attivo basso**.

Un telecomando manda un **messaggio IR** nel codice NEC. Comincia con una raffica da 9 ms e una pausa da 4,5 ms. Poi arrivano 32 bit: l'indirizzo, l'indirizzo capovolto, il comando e il comando capovolto. Pause brevi tra le raffiche significano 0 e pause lunghe significano 1. Finché un tasto è tenuto premuto, il telecomando manda invece un breve codice di ripetizione.

Sul Banco, ogni ricevitore IR che non è coperto sente ogni messaggio IR, quindi non devi puntare niente. Spunta la sua impostazione **Coperto** per metterci sopra una mano: allora non sente più nulla.

Usalo per controllare lampade, robot e menu con un telecomando, o per far mandare messaggi da una scheda a un'altra con un LED a infrarossi.
