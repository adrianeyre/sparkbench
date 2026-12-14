## title

Scegli una porta NOR

## summary

Qualsiasi chip NOR tiene acceso un LED, finché non tieni premuto uno dei pulsanti.

## complete

NOR significa «non OR». Il LED è acceso solo quando nessun pulsante è premuto. Il 74HCT02 e il CD4001 fanno entrambi così, anche se i loro piedini sono in posti diversi.

## step:add-chip

Due **pulsanti** e i loro resistori da 10 kΩ sono pronti. Aggiungi un chip **porta NOR** a cavallo dello spazio centrale, vicino ai pulsanti. Va bene qualsiasi chip NOR: un 74HCT02 o un CD4001.

## step:add-led

Aggiungi un **resistore** da 330 Ω e un **LED** verde dall’uscita del chip al lato −. Premi **Avvia**. Senza pulsanti premuti, il LED è acceso. Tieni premuto uno dei pulsanti e si spegne.

## hint:needs-gate

Trascina il chip della porta dal cassetto **Parti** nello spazio centrale della scheda.

## hint:short-circuit

I lati + e − sono collegati direttamente. Rimuovi il filo che li collega.

## hint:needs-led

Trascina un LED dal cassetto **Parti**.

## hint:led-off-when-it-should-be-on

Il LED è spento. Controlla che il chip sia alimentato, che stia dove indica il suggerimento fantasma e che il LED sia nel verso giusto.

## deeper:pins

Il 74HCT02 ha l’uscita per prima, sul piedino 1. Il CD4001 ha gli ingressi per primi, sui piedini 1 e 2. Leggi sempre il datasheet del chip che hai in mano. Non dare per scontato che tutte le porte abbiano la stessa disposizione.
