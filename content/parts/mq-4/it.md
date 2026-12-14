<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **modulo sensore di gas MQ-4** sente il **metano** (gas naturale, CH₄), da circa 300 a 10000 ppm. Fa parte della famiglia MQ: la stessa scheda e gli stessi pin, ma il suo elemento reagisce molto più al metano che all'alcol o al fumo, quindi la sua curva è più piatta di quella dell'MQ-2.

Dentro il cappuccio a rete un riscaldatore scalda un elemento all'ossido di stagno; quando il metano lo tocca, la sua resistenza scende e la tensione su AO sale. Il riscaldatore ha bisogno di 5 V e di circa 30 secondi per scaldarsi. DO va basso quando AO supera il livello impostato con il trimmer blu.

Serve solo per imparare: non usarlo mai al posto di un vero allarme gas.
