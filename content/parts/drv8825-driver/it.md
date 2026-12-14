<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **driver per motori passo-passo DRV8825** funziona come l'A4988: gli impulsi su STEP muovono un motore passo-passo bipolare e DIR sceglie il verso. Accetta fino a 45 V e può dividere ogni passo in 32 micropassi.

Si crea da solo l'alimentazione della logica da quella del motore, quindi non ha il pin VDD. M0, M1 e M2 scelgono la dimensione del micropasso e il pin FLT va basso se il chip si spegne.

Si usa quando un motore passo-passo ha bisogno di più tensione o di un movimento più fluido.
