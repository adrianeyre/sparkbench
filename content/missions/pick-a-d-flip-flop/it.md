## title

Scegli un flip-flop D

## summary

Un flip-flop D copia un interruttore solo quando premi il pulsante del clock, poi lo ricorda.

## complete

Il flip-flop D ha memorizzato un bit. L’interruttore diceva cosa salvare, e il pulsante del clock diceva quando. Il 74HCT74 e il 74LS74 ne contengono due ciascuno.

## step:add-chip

Un **interruttore a levetta** (acceso) e un **pulsante** sono pronti. Aggiungi un chip **flip-flop D** sopra lo spazio centrale, accanto a loro. Va bene uno qualsiasi: un 74HCT74 o un 74LS74, oppure il 74HC74.

## step:add-led

Aggiungi un **resistore** da 330 Ω e un **LED** verde dall’uscita Q al lato −. Premi **Avvia**. Tocca il pulsante con **Tieni premuto** e rilascia. Il LED si accende e resta acceso.

## hint:needs-chip

Trascina il chip flip-flop D dal cassetto **Parti** nello spazio centrale.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:needs-led

Trascina un LED dal cassetto **Parti**.

## hint:bit-not-stored

Il LED è spento. L’interruttore dei dati è acceso? Tocca una volta il pulsante del clock e rilascia.

## deeper:edge

Un flip-flop D copia D su Q solo nell’istante in cui il clock sale. Negli altri momenti ignora D. Così conserva un bit.
