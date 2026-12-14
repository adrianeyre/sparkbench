<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**ADC0804** è un convertitore analogico-digitale (ADC) a 8 bit. Trasforma la tensione tra VIN(+) e VIN(−) in un numero da 0 a 255, e mette tutti gli otto bit sui suoi pin da DB0 a DB7 insieme. Questa è un'uscita parallela: nessun bus, solo otto fili.

È un chip a 20 pin che funziona a 5 V. Tre linee di controllo parlano con la scheda. Un impulso su **WR** avvia una lettura, **INTR** va a livello BASSO quando ha finito, e portare **RD** a livello BASSO mette il numero sui pin dati. **CS** deve essere BASSO per tutto questo. VREF/2 imposta l'intervallo completo: se lo lasci scollegato sta a metà di VCC, così 5 V si legge come 255. Il suo clock viene da una resistenza e un condensatore su CLK R e CLK IN, e una lettura dura circa 100 µs.

Mostra come un convertitore consegna il suo risultato. Con WR collegato a INTR, e CS e RD a massa, funziona da solo, e i LED sui pin dati contano in su mentre la tensione sale. Le sue uscite arrivano fino a 5 V, che è troppo per una scheda a 3,3 V.
