<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **display a 7 segmenti a 4 cifre** contiene quattro cifre in un solo blocco, con soli 12 pin. In questa versione ad anodo comune, ogni cifra ha il suo pin comune (da D1 a D4), collegato agli anodi dei suoi otto LED. I pin dei segmenti (da a a g e dp) sono condivisi da tutte e quattro le cifre.

Questa è la differenza dalla versione a catodo comune: qui una cifra si sceglie portando il suo pin a livello **alto**, e un segmento si accende quando il suo pin è portato a livello **basso**. Un programma scritto per uno non mostrerà la cosa giusta sull'altro finché non si scambiano i livelli.

Per mostrare quattro cifre diverse, usa il **multiplexing**: scegli una cifra, imposta i suoi segmenti, aspetta qualche millisecondo, poi passa alla successiva. Se lo fai abbastanza in fretta, il tuo occhio le fonde in un numero fisso. Metti una resistenza su ogni pin di segmento.

Si usa per orologi, timer e contatori.
