<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **adattatore USB-seriale** (spesso chiamato adattatore FTDI, dal chip di un produttore) trasforma l'USB del computer in una porta seriale. Ti permette di caricare programmi, e di usare il monitor seriale, su una scheda che non ha un'USB sua, come la scheda in stile Pro Mini.

Collegalo incrociato: il **TXD** dell'adattatore (quello che manda) all'RX della scheda, il suo **RXD** (quello che riceve) al TX della scheda, e **GND** a GND. Il suo VCC può alimentare la scheda. Un'impostazione a ponticello sceglie 5 V o 3,3 V per VCC e per i livelli dei segnali: falla corrispondere alla scheda, perché 5 V in una scheda a 3,3 V la danneggiano.

Il suo pin DTR va a LOW quando il computer apre la porta, e questo resetta la scheda, pronta per un nuovo programma.
