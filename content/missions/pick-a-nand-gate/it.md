## title

Scegli una porta NAND

## summary

Qualsiasi chip NAND tiene acceso un LED, finché non tieni premuti entrambi i pulsanti.

## complete

NAND significa “non AND”. È l’opposto di AND: il LED è acceso a meno che entrambi i pulsanti siano tenuti premuti. Il 74HCT00, il 74LS00 e il CD4011 funzionano tutti allo stesso modo.

## step:add-chip

Due **pulsanti** e i loro resistori da 10 kΩ sono pronti. Aggiungi un chip **porta NAND** sull’incavo centrale, vicino ai pulsanti. Va bene qualsiasi chip NAND: un 74HCT00, un 74LS00 o un CD4011.

## step:add-led

Aggiungi un **resistore** da 330 Ω e un **LED** verde dall’uscita del chip al lato −. Premi **Avvia**. Senza tenere premuto nessun pulsante, il LED è acceso. Tieni premuti entrambi i pulsanti e si spegne.

## hint:needs-gate

Trascina il chip della porta dal cassetto **Parti** all’incavo centrale della basetta.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:needs-led

Trascina un LED dal cassetto **Parti**.

## hint:led-off-when-it-should-be-on

Il LED è spento. Controlla che il chip sia alimentato, che stia dove lo mostra il suggerimento trasparente e che il LED sia nel verso giusto.

## deeper:universal

Una porta NAND può costruire tutte le altre porte. Unisci i due ingressi di una e hai una porta NOT. Metti una NOT dopo una NAND e hai un AND. Ecco perché i produttori di chip la adorano.
