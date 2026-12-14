<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **contatore Geiger** conta le radiazioni ionizzanti. Il suo lungo tubo Geiger–Müller di vetro è pieno di gas a 400 V: ogni particella che lo attraversa crea una minuscola valanga di corrente, che la scheda trasforma in un clic del cicalino, un lampo del LED e un impulso sull'uscita.

Il suo connettore a tre pin ha GND, 5V e VIN. Nonostante il nome, VIN è l'uscita: con una resistenza di pull-up, va a livello basso per circa 100 µs a ogni conteggio. Collegalo a un pin della scheda e conta i fronti di discesa con un interrupt. I conteggi arrivano a caso: circa 151,5 al minuto per ogni µSv/h, quindi la radiazione di fondo (circa 0,1 µSv/h) dà circa 15 al minuto.

Imposta il **Livello di radiazione** in µSv/h durante un'esecuzione.
