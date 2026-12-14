<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **scheda in stile Pico 2** è la sorella più veloce della scheda in stile Pico. Ha il chip RP2350, gli stessi 40 pin nello stesso ordine e la stessa logica a 3,3 V, quindi un Circuito costruito per la Pico funziona anche qui. Il suo LED è su GP25.

La grande differenza è che la maggior parte dei pin GPIO tollera i 5 V: un segnale a 5 V da un sensore può entrare dritto in un pin senza fargli male. I pin analogici GP26, GP27 e GP28 no, quindi tieni i 5 V lontani da loro. Le sue uscite funzionano comunque a 3,3 V.

Usala per progetti in MicroPython o C che hanno bisogno di più velocità, o che leggono sensori a 5 V come l'eco di un sensore di distanza a ultrasuoni.
