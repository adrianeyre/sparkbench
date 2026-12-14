<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **contatore binario 74HCT393** contiene due contatori da 4 bit separati. Ognuno conta in binario gli impulsi sul suo ingresso di clock, da 0 fino a 15, poi riparte da 0.

È un chip a 14 pin con una tacca dal lato del pin 1. Ogni contatore ha un ingresso di clock, un pin di reset che lo riporta a 0 quando viene portato alto e quattro uscite. Il conteggio sale quando il clock scende da alto a basso. I chip HCT funzionano a 5 V e accettano i livelli di segnale TTL.

Ogni uscita va a metà della velocità di quella prima, quindi è comodo per dividere un clock.
