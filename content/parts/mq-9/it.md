<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **modulo sensore di gas MQ-9** sente il **monossido di carbonio** e i gas infiammabili come metano e GPL. Fa parte della famiglia MQ: la stessa scheda e gli stessi pin, con un elemento che reagisce al CO a partire da circa 10 ppm, più in basso di quanto arrivino gli altri della famiglia.

Dentro il cappuccio a rete un riscaldatore scalda un elemento all'ossido di stagno; quando il gas lo tocca, la sua resistenza scende e la tensione su AO sale. Il riscaldatore ha bisogno di 5 V e di circa 30 secondi per scaldarsi. DO va basso quando AO supera il livello impostato con il trimmer blu.

Serve solo per imparare: non usarlo mai al posto di un vero allarme per monossido di carbonio.
