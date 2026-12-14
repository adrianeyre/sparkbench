## title

Scegli una porta XOR

## summary

Qualsiasi chip XOR accende un LED quando i due pulsanti sono diversi.

## complete

XOR significa “OR esclusivo”. Il LED si accende quando viene tenuto premuto esattamente un pulsante. Se sono premuti entrambi, o nessuno, resta spento. Il 74HCT86 e il CD4070 funzionano entrambi così.

## step:add-chip

Due **pulsanti** e i loro resistori da 10 kΩ sono pronti. Aggiungi un chip **porta XOR** sull’incavo centrale, vicino ai pulsanti. Va bene qualsiasi chip XOR: un 74HCT86 o un CD4070.

## step:add-led

Aggiungi un **resistore** da 330 Ω e un **LED** verde dall’uscita del chip al lato −. Premi **Avvia** e tieni premuto solo il primo pulsante. Il LED si accende.

## hint:needs-gate

Trascina il chip della porta dal cassetto **Parti** all’incavo centrale della scheda.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:needs-led

Trascina un LED dal cassetto **Parti**.

## hint:led-off-when-it-should-be-on

Il LED è spento. Controlla che il chip sia alimentato, che stia dove lo mostra il suggerimento fantasma e che il LED sia nel verso giusto.

## deeper:checking-bits

L’XOR ti dice quando due bit sono diversi. I computer lo usano per sommare i bit e per controllare che due numeri coincidano: se ogni uscita XOR è bassa, i numeri sono uguali.
