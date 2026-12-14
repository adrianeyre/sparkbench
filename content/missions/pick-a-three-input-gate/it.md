## title

Scegli una porta a tre ingressi

## summary

Una AND a tre ingressi accende un LED solo quando tutti e tre i pulsanti sono premuti.

## complete

La AND a 3 ingressi ha bisogno di tutti e tre i pulsanti. Tienine premuti solo due e il LED resta spento. Anche il 74HC10 (NAND) e il 74HC27 (NOR) hanno tre ingressi, ma rispondono in modo diverso.

## step:add-chip

Tre **pulsanti** e i loro resistori da 10 kΩ sono pronti. Aggiungi un chip di porta a tre ingressi a cavallo dello spazio centrale. Questa missione usa quella AND, il 74HC11. Il 74HC10 e il 74HC27 fanno parte dello stesso gruppo.

## step:add-led

Aggiungi un **resistore** da 330 Ω e un **LED** verde dall’uscita del chip al lato −. Premi **Avvia** e tieni premuti tutti e tre i pulsanti. Il LED si accende.

## hint:needs-gate

Trascina il chip della porta a 3 ingressi dal cassetto **Parti** nello spazio centrale.

## hint:short-circuit

I lati + e − sono collegati direttamente. Rimuovi il filo che li collega.

## hint:needs-led

Trascina un LED dal cassetto **Parti**.

## hint:led-off-when-it-should-be-on

Il LED è spento. Tieni premuti tutti e tre i pulsanti e controlla che il chip sia quello AND (74HC11).

## deeper:wider

Una porta con più ingressi fa semplicemente più domande. La NAND a 3 ingressi è bassa solo quando tutti e tre sono alti. La NOR a 3 ingressi è alta solo quando tutti e tre sono bassi.
