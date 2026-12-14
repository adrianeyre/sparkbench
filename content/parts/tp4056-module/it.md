<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **modulo TP4056** carica una cella agli ioni di litio da 5 V. Collega i 5 V a IN+ e IN−, e la cella a B+ e B−.

Prima carica con una corrente costante, stabilita dalla resistenza di programmazione. Quando la cella arriva a 4,2 V, tiene 4,2 V e la corrente scende piano piano. Quando la corrente è piccola, si ferma. La luce rossa vuol dire in carica e la luce blu vuol dire carica completa.

OUT+ e OUT− sono collegati alla cella, così un progetto può funzionare con essa. Se la cella si scarica troppo, il modulo stacca OUT− per proteggerla. Durante un'esecuzione la cella si carica, quindi la sua tensione sale.
