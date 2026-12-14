## title

Un generatore per la casa

## summary

In un lungo blackout un generatore può far andare la casa. Un commutatore lo rende sicuro.

## overview

Un **generatore** ha un motore che fa girare una bobina dentro un magnete, e produce corrente di rete.

Non devi mai collegare un generatore direttamente all'impianto di casa. Se tornasse la rete, i due si scontrerebbero. Peggio ancora, il generatore potrebbe mettere in tensione i cavi della strada, dove qualcuno forse sta lavorando per ripararli.

Per questo la casa ha un **commutatore**. In una posizione collega la casa alla rete. Nell'altra, al generatore. Non può mai collegarli entrambi.

## components

- **Rete elettrica**: spenta. C'è un blackout.
- **Generatore**: in funzione.
- **Commutatore di rete**: nella posizione **Rete**.
- **Lampada**: le luci di casa.

## circuit

Premi **Avvia**. La rete è spenta, quindi la casa è al buio.

Seleziona il commutatore e metti la sua **Posizione** su **Generatore**. La lampada si accende con il generatore.

Quando torna la rete, rimetti il commutatore su **Rete**. La posizione centrale, **Spento**, non collega la casa a nessuno dei due.

## maths

La lampada usa {{ lamp.wattage : W }}. Un generatore deve dare almeno la potenza totale di tutto quello che va insieme in casa:

$$ P_total = P_lamp + P_fridge + P_kettle $$

Un piccolo generatore da 2 kW può far andare le luci e un frigo, ma non una doccia elettrica.

## deeper:break-before-make

Un commutatore «apre prima di chiudere»: apre un lato prima di chiudere l'altro, quindi rete e generatore non si toccano mai, neanche per un istante. Commuta sia la fase sia il neutro. Un commutatore automatico fa lo stesso da solo: avvia il generatore quando manca la rete e torna indietro quando ritorna.
