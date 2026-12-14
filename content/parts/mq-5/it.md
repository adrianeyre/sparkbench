<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **modulo sensore di gas MQ-5** sente il **GPL e il gas naturale**, da circa 200 a 10000 ppm. Fa parte della famiglia MQ: la stessa scheda e gli stessi pin, con un elemento che reagisce molto al GPL e al metano e poco all'alcol o al fumo.

Dentro il cappuccio a rete un riscaldatore scalda un elemento all'ossido di stagno; quando il gas lo tocca, la sua resistenza scende e la tensione su AO sale. Il riscaldatore ha bisogno di 5 V e di circa 20 secondi per scaldarsi. DO va basso quando AO supera il livello impostato con il trimmer blu.

Serve solo per imparare: non usarlo mai al posto di un vero allarme gas.
