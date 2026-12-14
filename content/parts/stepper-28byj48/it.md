<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **motore passo-passo con riduttore 28BYJ-48** gira di un piccolo passo alla volta, così puoi portare il suo albero a un angolo esatto. Un riduttore all'interno fa circa 2048 passi per un giro dell'albero.

Ha cinque fili. Il rosso è il comune e va a 5 V; gli altri quattro sono le sue fasi. Una scheda driver come l'ULN2003 collega una fase alla volta a massa. Commutale nell'ordine giusto e l'albero avanza a passi; nell'ordine sbagliato trema soltanto, e se va troppo veloce salta dei passi.

Si usa spesso per movimenti lenti ed esatti: un indicatore, una valvola, un piccolo piatto girevole.
