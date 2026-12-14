## title

Scegli un flip-flop JK

## summary

Con J e K tenuti alti, un flip-flop JK cambia stato a ogni fronte del clock.

## complete

Ogni tocco ha invertito il LED: acceso, poi spento, poi di nuovo acceso. Con J e K entrambi alti il flip-flop JK commuta. Il 74HCT112 e il 74LS112 ne contengono due ciascuno.

## step:add-chip

Un **pulsante** è pronto a fare da clock. Aggiungi un chip **flip-flop JK** attraverso lo spazio al centro, vicino a lui. Va bene uno qualsiasi: un 74HCT112 o un 74LS112.

## step:add-led

Aggiungi un **resistore** da 330 Ω e un **LED** rosso dall'uscita Q al lato −. Premi **Avvia**. Tocca il pulsante una volta con **Tieni premuto**. Il LED si accende. Tocca di nuovo e si spegne.

## hint:needs-chip

Trascina il chip flip-flop JK dal cassetto **Parti** nello spazio al centro.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:needs-led

Trascina un LED dal cassetto **Parti**.

## hint:did-not-toggle

Il LED è spento. Tocca il pulsante del clock una volta e rilascia. Questo chip commuta quando il clock scende, cioè quando rilasci.

## deeper:toggle

Un flip-flop JK ha due ingressi di controllo. J=1, K=0 porta Q alto. J=0, K=1 lo porta basso. J=1, K=1 lo fa **commutare**. Questo chip reagisce quando il clock scende da alto a basso.
