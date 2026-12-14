## title

Scegli una porta OR

## summary

Qualsiasi chip OR accende un LED quando tieni premuto uno dei pulsanti.

## complete

Il chip OR accende il LED quando uno dei pulsanti è premuto. Un campanello con due porte funziona così. Il 74HCT32, il 74LS32 e il CD4071 danno tutti le stesse risposte.

## step:add-chip

Due **pulsanti** e i loro resistori da 10 kΩ sono pronti. Aggiungi un chip **porta OR** a cavallo dello spazio centrale, vicino ai pulsanti. Va bene qualsiasi chip OR: un 74HCT32, un 74LS32 o un CD4071.

## step:add-led

Aggiungi un **resistore** da 330 Ω e un **LED** verde dall’uscita del chip al lato −. Premi **Avvia** e tieni premuto solo il primo pulsante. Il LED si accende.

## hint:needs-gate

Trascina il chip della porta dal cassetto **Parti** nello spazio centrale della scheda.

## hint:short-circuit

I lati + e − sono collegati direttamente. Rimuovi il filo che li collega.

## hint:needs-led

Trascina un LED dal cassetto **Parti**.

## hint:led-off-when-it-should-be-on

Il LED è spento. Controlla che il chip sia alimentato, che stia dove indica il suggerimento fantasma e che il LED sia nel verso giusto.

## deeper:truth-table

OR è alto quando un ingresso qualsiasi è alto:

- A basso, B basso: basso
- A alto, B basso: alto
- A basso, B alto: alto
- A alto, B alto: alto
