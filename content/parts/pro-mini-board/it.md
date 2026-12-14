<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **scheda in stile Pro Mini** è una scheda minuscola costruita attorno all'ATmega328P, lo stesso chip della scheda in stile Uno, ma senza presa USB e senza chip USB-seriale. Così resta piccola ed economica per i progetti in cui la scheda rimane dentro.

Per caricare un Programma o usare il monitor seriale, collega un **adattatore USB-seriale** al suo connettore di programmazione a sei pin: il TXD dell'adattatore all'RXI della scheda, il suo RXD al TXO della scheda, e GND con GND. Senza adattatore, il testo Serial della scheda non va da nessuna parte.

Alimentala con 5 V o 3,3 V stabili su VCC, o con 6–12 V su RAW attraverso il suo regolatore. La sua impostazione sceglie 5 V o 3,3 V. Più di 5,5 V su VCC, più di 12 V su RAW, o l'alimentazione al contrario la danneggiano.
