<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **scheda in stile Digispark** è una scheda minuscola costruita attorno all'ATtiny85, un chip a otto pin. Non ha una presa USB: l'estremità della scheda ha la forma di una spina USB, quindi si infila direttamente in un computer.

Ha sei pin, da P0 a P5, e nessuna porta seriale. Invece, la libreria DigiKeyboard la trasforma in una **tastiera USB**: un programma può scrivere testo e premere tasti sul computer. DigiKeyboard.delay aspetta mantenendo attiva la connessione USB.

P3 e P4 portano i segnali USB; P3 ha un pull-up da 1,5 kΩ, quindi legge HIGH quando non c'è niente collegato. Il suo LED è su P1. Alimentala dall'USB, oppure con 7–16 V su VIN.
