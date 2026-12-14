<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **ricevitore a 433 MHz** è la metà che ascolta del collegamento radio a 433 MHz. Quando un trasmettitore a 433 MHz sulla stessa frequenza trasmette, il ricevitore copia i suoi impulsi sul suo pin DATA, così la scheda che riceve vede gli stessi HIGH e LOW creati dalla scheda che trasmette.

È una lunga scheda verde con quattro pin: VCC, DATA, DATA e GND (i due pin DATA sono uniti). Ha bisogno di 5 V: sotto circa 4,5 V non sente niente. La sua bobina verde con il nucleo di ottone lo sintonizza, e il suo chip LM358 trasforma il debole segnale radio in livelli logici puliti. Un filo da 17 cm sul foro ANT aiuta.

Quando nessuno trasmette, il ricevitore alza al massimo il guadagno e DATA balbetta con rumore casuale. Per questo un programma usa la libreria RadioHead (`RH_ASK`): aspetta uno schema di inizio, decodifica il messaggio e controlla la sua somma, così il rumore viene ignorato. Trasmettitore e ricevitore devono usare la stessa velocità, per esempio 2000 bit al secondo. Va bene per campanelli, telecomandi e segnalatori di sensori.
