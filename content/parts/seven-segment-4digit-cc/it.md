<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **display a 7 segmenti a 4 cifre** contiene quattro cifre in un solo blocco, con soli 12 pin. In questa versione a catodo comune, ogni cifra ha il suo pin comune (da D1 a D4), collegato ai catodi dei suoi otto LED. I pin dei segmenti (da a a g e dp) sono condivisi da tutte e quattro le cifre.

Quindi non puoi accendere tutte e quattro le cifre insieme con numeri diversi. Invece usi il **multiplexing**: porta basso il pin di una cifra, imposta i segmenti per il suo numero, aspetta qualche millisecondo, poi passa alla cifra successiva. Se lo fai abbastanza in fretta, il tuo occhio fonde i lampi e tutte e quattro le cifre sembrano accese. Questo si chiama persistenza della visione.

Metti una resistenza su ogni pin di segmento, non sui pin delle cifre, così ogni segmento riceve la stessa corrente sicura. Ogni cifra è accesa solo un quarto del tempo, quindi sembra un po' più debole di una cifra singola.

Si usa per orologi, timer e contatori.
