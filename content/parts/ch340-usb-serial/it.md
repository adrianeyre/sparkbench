<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **modulo USB-seriale CH340** collega i pin seriali di una scheda al computer. Collegalo all'USB e il monitor seriale mostra quello che la scheda manda.

Incrocia le linee. Il TXD del modulo va all'RX della scheda, e il suo RXD va al TX della scheda. Collega insieme anche le masse.

Imposta il baud rate nelle sue impostazioni uguale a quello del programma. Se non corrispondono, il testo esce tutto pasticciato.

Un ponticello sceglie la logica a 5 V o a 3,3 V. Anche i pin 5V e 3V3 possono alimentare un piccolo circuito dall'USB.
