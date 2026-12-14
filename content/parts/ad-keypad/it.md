<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **tastierino AD** mette 5 pulsanti su un solo pin analogico. Dietro i pulsanti c'è una catena di resistenze, così ogni pulsante tira OUT giù fino alla propria tensione.

Con nessun pulsante premuto, OUT è alla tensione di alimentazione e analogRead dà 1023. Il pulsante 1 lo tira giù fino a circa 0. Gli altri pulsanti danno circa 145, 330, 505 e 740. Il programma legge OUT e controlla in quale intervallo cade il valore.

Se due pulsanti sono premuti insieme, vince quello più vicino all'inizio della catena.

Sul banco, premi un pulsante durante un'esecuzione per tenerlo premuto.
