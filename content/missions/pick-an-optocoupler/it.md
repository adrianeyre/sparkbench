## title

Scegli un optoaccoppiatore

## summary

Un optoaccoppiatore passa un segnale con la luce, quindi non c'è alcun filo tra i due lati.

## complete

Il pulsante ha acceso un minuscolo LED dentro il chip. La sua luce ha acceso un transistor sull'altro lato, che ha acceso il tuo LED. Il TLP521, l'LTV817, il 4N25 e il 4N35 fanno tutti questo. Il 4N25 e il 4N35 hanno sei pin, quindi controlla dove sono i pin di uscita.

## step:add-chip

Un **pulsante** e un resistore da 1 kΩ sono pronti sul lato ingresso. Aggiungi un chip **optoaccoppiatore** sopra lo spazio centrale, accanto a loro. Va bene uno qualsiasi: un TLP521, un LTV817, un 4N25 o un 4N35.

## step:add-led

Aggiungi un **resistore** da 1 kΩ e un **LED** verde dal lato + all'uscita del chip. Premi **Avvia** e tieni premuto il pulsante con **Tieni premuto**. Il LED si accende.

## hint:needs-chip

Trascina il chip optoaccoppiatore dal cassetto **Parti** nello spazio centrale.

## hint:short-circuit

I lati + e − sono uniti direttamente. Togli il Filo che li unisce.

## hint:needs-led

Trascina un LED dal cassetto **Parti**.

## hint:led-off-when-pressed

Il LED è spento. Tieni premuto il pulsante e controlla che il piedino corto del LED si unisca al pin di uscita del chip.

## deeper:isolation

I due lati di un optoaccoppiatore sono **isolati**: solo la luce attraversa lo spazio. Questo impedisce a un lato rumoroso o ad alta tensione di danneggiarne uno delicato. Il 4N35 fa passare più corrente del 4N25, a parità di corrente d'ingresso.
