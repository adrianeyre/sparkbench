<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **modulo sensore di gas MQ-2** sente il **fumo** e i gas infiammabili come GPL, propano, metano e idrogeno, da circa 200 a 10000 ppm. Fa parte della famiglia MQ: la stessa scheda e gli stessi pin dell'MQ-7 e dell'MQ-135, con il suo elemento sensibile regolato per il fumo e i gas combustibili.

Dentro il cappuccio a rete un riscaldatore scalda un elemento all'ossido di stagno; quando il gas lo tocca, la sua resistenza scende e la tensione su AO sale. Il riscaldatore assorbe circa 150 mA a 5 V e ha bisogno di circa 20 secondi prima che le letture abbiano senso. DO va basso quando AO supera il livello impostato con il trimmer blu.

Serve solo per imparare: non usarlo mai al posto di un vero allarme per fumo o gas.
