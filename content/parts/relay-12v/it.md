<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **relè** è un interruttore azionato da un elettromagnete. Questo ha una bobina da 12 V: quando circa 12 V sono ai capi della bobina, tira un braccio metallico e l'interruttore commuta.

È una piccola scatola con due pin per la bobina e tre pin per l'interruttore: COM (comune), NO (normalmente aperto) e NC (normalmente chiuso). COM è collegato a NC quando la bobina è spenta e a NO quando è accesa. La bobina richiede più corrente di quanta ne dia un pin di un chip, quindi pilotala con un transistor, con un diodo ai capi della bobina per intercettare il picco quando si spegne.

Usalo per far commutare a un circuito a 12 V un altro carico, separato e più grande.
